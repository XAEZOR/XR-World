import { GeneratedContent } from '../models/GeneratedContent.js';
import { AIAgent } from '../models/AIAgent.js';
import { AIPerformance } from '../models/AIPerformance.js';
import { Setting } from '../models/Setting.js';
import { publishToXR } from '../ai-system/publisher/xrPublisher.js';
import { planContent } from '../ai-system/planner/contentPlanner.js';
import { buildImagePrompt } from '../ai-system/generators/promptBuilder.js';
import { generateImage } from '../ai-system/generators/imageGenerator.js';
import { uploadImageBuffer } from '../ai-system/publisher/cloudinaryUploader.js';
import { generateCaption } from '../ai-system/generators/captionGenerator.js';
import { getSchedulerState, triggerManualRun, reloadScheduler } from '../ai-system/scheduler/cronScheduler.js';
import { PipelineLog } from '../models/PipelineLog.js';


/**
 * GET /api/admin/ai/status
 * Returns the AI system's health snapshot.
 */
export const getStatus = async (req, res) => {
  try {
    const settings = await Setting.findOne({ key: 'global' });
    const totalGenerated = await GeneratedContent.countDocuments();
    const totalPublished = await GeneratedContent.countDocuments({ status: 'published' });
    const pendingApproval = await GeneratedContent.countDocuments({ status: 'approved' });
    const { isRunning, lastRun, lastRunStatus } = getSchedulerState();

    res.json({
      isRunning,
      lastRun,
      lastRunStatus,
      aiPostingEnabled: settings?.aiPostingEnabled ?? false,
      aiMode: settings?.aiMode ?? 'manual',
      totalGenerated,
      totalPublished,
      pendingApproval,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /api/admin/ai/queue
 * Returns all content docs with status pending or approved.
 */
export const getQueue = async (req, res) => {
  try {
    const queue = await GeneratedContent.find({
      status: { $in: ['pending', 'approved'] },
    })
      .populate('aiAgent', 'name username category avatar')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ queue });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/admin/ai/approve/:id
 */
export const approveContent = async (req, res) => {
  try {
    const content = await GeneratedContent.findByIdAndUpdate(
      req.params.id,
      { status: 'approved' },
      { new: true }
    );
    if (!content) return res.status(404).json({ error: 'Content not found' });
    res.json({ content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/admin/ai/reject/:id
 */
export const rejectContent = async (req, res) => {
  try {
    const content = await GeneratedContent.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    );
    if (!content) return res.status(404).json({ error: 'Content not found' });
    res.json({ content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/admin/ai/publish/:id
 * Manually publish an approved post to the XR Wall.
 */
export const publishContent = async (req, res) => {
  try {
    const content = await GeneratedContent.findById(req.params.id);
    if (!content) return res.status(404).json({ error: 'Content not found' });
    if (content.status !== 'approved') {
      return res.status(400).json({ error: `Content must be approved first (current: ${content.status})` });
    }

    const post = await publishToXR(req.params.id);
    res.json({ success: true, postId: post._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/admin/ai/regenerate/:id
 * Reset a rejected doc and re-run content planner + image gen for the same topic.
 */
export const regenerateContent = async (req, res) => {
  try {
    const original = await GeneratedContent.findById(req.params.id);
    if (!original) return res.status(404).json({ error: 'Content not found' });

    // Reset the document to pending
    await GeneratedContent.findByIdAndUpdate(req.params.id, {
      status: 'pending',
      qualityScore: 0,
      generatedImageUrl: '',
      caption: '',
      hashtags: [],
      retryCount: (original.retryCount || 0) + 1,
    });

    // Re-run plan → image → caption (async — don't block the response)
    setImmediate(async () => {
      try {
        const fakeTrend = {
          topic: original.topic,
          category: original.category,
          source: 'admin_regen',
          viralityScore: 60,
        };

        const plan = await planContent(fakeTrend);
        if (!plan) return;

        const enhancedPrompt = buildImagePrompt(plan.imagePrompt, plan.category);
        const { buffer, filename } = await generateImage(enhancedPrompt);
        const imageUrl = await uploadImageBuffer(buffer, filename);

        await GeneratedContent.findByIdAndUpdate(plan.contentDocId, {
          generatedImageUrl: imageUrl,
        });

        await generateCaption({
          topic: original.topic,
          category: original.category,
          title: plan.title,
          contentDocId: plan.contentDocId,
          existingCaption: plan.caption,
        });

        console.log(`[Admin] Regeneration complete for topic: ${original.topic}`);
      } catch (err) {
        console.error('[Admin] Regeneration failed:', err.message);
      }
    });

    res.json({ success: true, message: 'Regeneration started in background' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /api/admin/ai/settings
 */
export const getAISettings = async (req, res) => {
  try {
    const settings = await Setting.findOne({ key: 'global' });
    res.json({
      aiPostingEnabled: settings?.aiPostingEnabled ?? false,
      aiMode: settings?.aiMode ?? 'manual',
      aiInterval: settings?.aiInterval ?? 180,
      schedulerInterval: settings?.schedulerInterval ?? '0 */3 * * *',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * PATCH /api/admin/ai/settings
 */
export const updateAISettings = async (req, res) => {
  try {
    const { aiPostingEnabled, aiMode, schedulerInterval, aiInterval } = req.body;
    const update = {};
    if (aiPostingEnabled !== undefined) update.aiPostingEnabled = aiPostingEnabled;
    if (aiMode !== undefined) update.aiMode = aiMode;
    if (schedulerInterval !== undefined) update.schedulerInterval = schedulerInterval;
    if (aiInterval !== undefined) update.aiInterval = aiInterval;

    const settings = await Setting.findOneAndUpdate(
      { key: 'global' },
      update,
      { new: true, upsert: true }
    );

    // If interval was changed, restart the background timer
    if (aiInterval !== undefined) {
      await reloadScheduler();
    }

    res.json({
      aiPostingEnabled: settings.aiPostingEnabled,
      aiMode: settings.aiMode,
      aiInterval: settings.aiInterval,
      schedulerInterval: settings.schedulerInterval,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /api/admin/ai/agents
 * Returns all AI agent personas.
 */
export const getAgents = async (req, res) => {
  try {
    const agents = await AIAgent.find().sort({ category: 1 });
    res.json({ agents });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /api/admin/ai/failed
 * Returns rejected content for the "Failed Jobs" section.
 */
export const getFailedJobs = async (req, res) => {
  try {
    const failed = await GeneratedContent.find({ status: 'rejected' })
      .populate('aiAgent', 'name username category')
      .sort({ updatedAt: -1 })
      .limit(30);
    res.json({ failed });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/admin/ai/trigger
 * Immediately fire a pipeline run (ignores the cron schedule).
 */
export const triggerRun = async (req, res) => {
  try {
    const { isRunning } = getSchedulerState();
    if (isRunning) {
      return res.status(409).json({ error: 'Pipeline is already running — try again shortly' });
    }
    // Fire and don't await — pipeline runs in background
    triggerManualRun().catch((err) =>
      console.error('[Admin] Manual trigger failed:', err.message)
    );
    res.json({ success: true, message: 'Pipeline triggered — check server logs' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /api/admin/ai/logs
 * Returns the latest 50 pipeline logs.
 */
export const getPipelineLogs = async (req, res) => {
  try {
    const logs = await PipelineLog.find()
      .sort({ startTime: -1 })
      .limit(50);
    res.json({ logs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
