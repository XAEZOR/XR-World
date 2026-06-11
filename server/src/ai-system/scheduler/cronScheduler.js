import cron from 'node-cron';
import { aiConfig } from '../config/aiConfig.js';
import { collectTrends } from '../trend-engine/trendAnalyzer.js';
import { planContent } from '../planner/contentPlanner.js';
import { buildImagePrompt } from '../generators/promptBuilder.js';
import { generateImage } from '../generators/imageGenerator.js';
import { uploadImageBuffer } from '../publisher/cloudinaryUploader.js';
import { generateCaption } from '../generators/captionGenerator.js';
import { moderateAndScore } from '../moderation/qualityScorer.js';
import { GeneratedContent } from '../../models/GeneratedContent.js';
import { publishToXR } from '../publisher/xrPublisher.js';
import { Setting } from '../../models/Setting.js';
import { PipelineLog } from '../../models/PipelineLog.js';

/**
 * Module-level lock — prevents concurrent pipeline runs.
 * Exported so the AI admin status endpoint can read it.
 */
let isRunning = false;
let lastRun = null;
let lastRunStatus = 'idle'; // 'idle' | 'running' | 'success' | 'failed' | 'disabled'

export const getSchedulerState = () => ({ isRunning, lastRun, lastRunStatus });

/**
 * Lazy-resolve the Socket.IO instance from the Express app.
 * We can't import it at module level because the app isn't initialised yet.
 */
let _io = null;
const getIO = () => {
  if (!_io) {
    // Dynamic require of app to get the io reference
    try {
      const { default: app } = require('../../app.js'); // CJS compat
      _io = app?.get('io') ?? null;
    } catch {
      // In ESM context, fall back to null — notifications skip gracefully
      _io = null;
    }
  }
  return _io;
};

/**
 * Main AI content pipeline.
 * Steps 3–7 all run here sequentially with full error handling.
 */
const runAIPipeline = async () => {
  if (isRunning) {
    console.log('[AI System] Skipping — previous job still running');
    return;
  }

  isRunning = true;
  lastRunStatus = 'running';
  lastRun = new Date();

  // Create pipeline execution log
  const logDoc = await PipelineLog.create({
    startTime: lastRun,
    status: 'running',
    stepsCompleted: [],
    metadata: {},
  });

  try {
    // ── Kill-switch: check DB setting before doing anything ─────────────────
    const settings = await Setting.findOne({ key: 'global' });
    if (!settings?.aiPostingEnabled) {
      console.log('[AI System] Posting disabled — skipping');
      lastRunStatus = 'disabled';
      
      logDoc.status = 'success';
      logDoc.endTime = new Date();
      logDoc.durationMs = logDoc.endTime - logDoc.startTime;
      logDoc.metadata.skipped = 'posting_disabled';
      await logDoc.save();
      return;
    }
    const aiMode = settings.aiMode || 'manual';
    logDoc.metadata.aiMode = aiMode;
    await logDoc.save();

    console.log(`[AI System] Pipeline started (mode: ${aiMode})`);

    // ── Step 3: collect trending topics ─────────────────────────────────────
    const topTrends = await collectTrends();
    if (!topTrends || topTrends.length === 0) {
      console.log('[AI System] No new trends found — pipeline done early');
      lastRunStatus = 'success';

      logDoc.status = 'success';
      logDoc.endTime = new Date();
      logDoc.durationMs = logDoc.endTime - logDoc.startTime;
      logDoc.metadata.skipped = 'no_trends';
      logDoc.stepsCompleted.push('collectTrends');
      await logDoc.save();
      return;
    }
    logDoc.stepsCompleted.push('collectTrends');
    logDoc.metadata.trend = topTrends[0];
    await logDoc.save();

    // ── Step 4: content planner ──────────────────────────────────────────────
    const plan = await planContent(topTrends[0]);
    if (!plan) {
      console.log('[AI System] Content plan skipped (duplicate or LLM error)');
      lastRunStatus = 'success';

      logDoc.status = 'success';
      logDoc.endTime = new Date();
      logDoc.durationMs = logDoc.endTime - logDoc.startTime;
      logDoc.metadata.skipped = 'duplicate_or_planner_error';
      logDoc.stepsCompleted.push('planContent');
      await logDoc.save();
      return;
    }
    console.log(`[AI System] Plan ready — category: ${plan.category}, creator: ${plan.creatorType}`);
    logDoc.stepsCompleted.push('planContent');
    logDoc.metadata.plan = {
      category: plan.category,
      title: plan.title,
      creatorType: plan.creatorType,
      imagePrompt: plan.imagePrompt,
      contentDocId: plan.contentDocId,
    };
    await logDoc.save();

    // ── Step 5: image generation + Cloudinary upload + caption ──────────────
    const enhancedPrompt = buildImagePrompt(plan.imagePrompt, plan.category);
    const { buffer, filename } = await generateImage(enhancedPrompt);
    logDoc.stepsCompleted.push('generateImage');
    await logDoc.save();

    const imageUrl = await uploadImageBuffer(buffer, filename);
    logDoc.stepsCompleted.push('uploadImage');
    logDoc.metadata.imageUrl = imageUrl;
    await logDoc.save();

    await GeneratedContent.findByIdAndUpdate(plan.contentDocId, {
      generatedImageUrl: imageUrl,
    });

    const { caption } = await generateCaption({
      topic: topTrends[0].topic,
      category: plan.category,
      title: plan.title,
      contentDocId: plan.contentDocId,
      existingCaption: plan.caption,
    });
    console.log(`[AI System] Image uploaded + caption ready (${caption?.length ?? 0} chars)`);
    logDoc.stepsCompleted.push('generateCaption');
    logDoc.metadata.caption = caption;
    await logDoc.save();

    // ── Step 6: moderation + quality scoring ─────────────────────────────────
    const freshContent = await GeneratedContent.findById(plan.contentDocId);
    const modResult = await moderateAndScore(freshContent, topTrends[0].viralityScore);

    logDoc.stepsCompleted.push('moderate');
    logDoc.metadata.moderation = {
      approved: modResult.approved,
      reason: modResult.reason,
      score: modResult.score,
    };
    await logDoc.save();

    if (!modResult.approved) {
      console.log(`[AI System] Moderation rejected — reason: ${modResult.reason}`);
      lastRunStatus = 'success'; // Not a crash — just a low-quality result

      logDoc.status = 'success';
      logDoc.endTime = new Date();
      logDoc.durationMs = logDoc.endTime - logDoc.startTime;
      await logDoc.save();
      return;
    }

    // ── Step 7: publish (mode-aware) ─────────────────────────────────────────
    if (aiMode === 'manual') {
      // Leave it as 'approved' in DB — admin publishes manually from AI Center
      console.log('[AI System] Manual mode — post queued, awaiting admin publish');
    } else {
      // 'semi' → publish + notify admins
      // 'auto' → publish silently
      const notifyOnPublish = aiMode === 'semi';
      const io = notifyOnPublish ? getIO() : null;

      await publishToXR(plan.contentDocId, {
        notifyAdmins: notifyOnPublish,
        io,
      });
      console.log(`[AI System] Auto-published (${aiMode} mode)`);
    }
    logDoc.stepsCompleted.push('publish');

    lastRunStatus = 'success';
    console.log('[AI System] Pipeline complete ✅');

    logDoc.status = 'success';
    logDoc.endTime = new Date();
    logDoc.durationMs = logDoc.endTime - logDoc.startTime;
    await logDoc.save();
  } catch (err) {
    lastRunStatus = 'failed';
    console.error('[AI System ERROR]', err.message || err);

    logDoc.status = 'failed';
    logDoc.error = err.message || String(err);
    logDoc.endTime = new Date();
    logDoc.durationMs = logDoc.endTime - logDoc.startTime;
    await logDoc.save();
  } finally {
    isRunning = false;
  }
};

let timerInstance = null;

/**
 * Start the AI scheduler loop based on the DB interval setting.
 * Call once from server.js after DB is connected.
 */
export const startScheduler = async () => {
  try {
    const settings = await Setting.findOne({ key: 'global' });
    const intervalMinutes = settings?.aiInterval || 180; // default 3 hours
    
    if (timerInstance) clearInterval(timerInstance);
    
    // Enforce an absolute minimum of 2 minutes for safety
    const safeMinutes = Math.max(2, intervalMinutes);
    const ms = safeMinutes * 60 * 1000;
    
    timerInstance = setInterval(() => {
      runAIPipeline().catch((err) => {
        console.error('[AI System ERROR] Unhandled scheduler error:', err);
      });
    }, ms);
    
    console.log(`[AI System] Scheduler armed — interval: ${safeMinutes} minutes`);
  } catch (err) {
    console.error('[AI System] Failed to start scheduler:', err);
  }
};

/**
 * Reload the scheduler (called when admin updates the interval).
 */
export const reloadScheduler = async () => {
  console.log('[AI System] Reloading scheduler timer...');
  await startScheduler();
};

/**
 * Trigger a single manual pipeline run (used for testing from admin panel).
 */
export const triggerManualRun = () => {
  console.log('[AI System] Manual trigger requested');
  return runAIPipeline();
};
