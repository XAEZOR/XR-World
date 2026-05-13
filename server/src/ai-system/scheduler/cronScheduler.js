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

/**
 * Module-level lock — prevents concurrent pipeline runs.
 * If the previous job is still running when the next tick fires, we skip.
 */
let isRunning = false;

/**
 * The main AI content pipeline.
 * Right now it just logs start/complete — each subsequent step
 * (trend engine, content planner, image gen, moderation, publisher)
 * will be wired in here one step at a time.
 */
const runAIPipeline = async () => {
  if (isRunning) {
    console.log('[AI System] Skipping — previous job still running');
    return;
  }

  isRunning = true;

  try {
    // ── Kill-switch check ──────────────────────────────────────────────────────
    const settings = await Setting.findOne({ key: 'global' });
    if (!settings?.aiPostingEnabled) {
      console.log('[AI System] Posting disabled — skipping');
      return;
    }
    const aiMode = settings.aiMode || 'manual';

    console.log('[AI System] Pipeline started');

    // ── Step 3: collect trending topics ─────────────────────────────────────
    const topTrends = await collectTrends();
    if (!topTrends || topTrends.length === 0) {
      console.log('[AI System] No new trends found — pipeline done early');
      return;
    }

    // ── Step 4: content planner — plan for the top trend ────────────────────
    const plan = await planContent(topTrends[0]);
    if (!plan) {
      console.log('[AI System] Content plan skipped (duplicate or error)');
      return;
    }
    console.log(`[AI System] Content plan ready — category: ${plan.category}, creator: ${plan.creatorType}`);

    // ── Step 5: image generation + upload + caption ──────────────────────────
    const enhancedPrompt = buildImagePrompt(plan.imagePrompt, plan.category);
    const { buffer, filename } = await generateImage(enhancedPrompt);
    const imageUrl = await uploadImageBuffer(buffer, filename);

    // Update GeneratedContent with the CDN image URL
    await GeneratedContent.findByIdAndUpdate(plan.contentDocId, {
      generatedImageUrl: imageUrl,
    });

    // Generate / refine the caption using LLM
    const { caption, hashtags } = await generateCaption({
      topic: topTrends[0].topic,
      category: plan.category,
      title: plan.title,
      contentDocId: plan.contentDocId,
      existingCaption: plan.caption,
    });

    // ── Step 6: moderation + quality scoring ──────────────────────────────
    const freshContent = await GeneratedContent.findById(plan.contentDocId);
    const modResult = await moderateAndScore(freshContent, topTrends[0].viralityScore);

    if (!modResult.approved) {
      console.log(`[AI System] Content did not pass moderation — reason: ${modResult.reason}`);
      return;
    }

    // ── Step 7: publish to XR Wall (mode-aware) ──────────────────────────────
    if (aiMode === 'manual') {
      console.log('[AI System] Ready to publish — awaiting admin approval (manual mode)');
    } else {
      // semi or auto: publish immediately
      await publishToXR(plan.contentDocId);
      console.log(`[AI System] Published automatically (mode: ${aiMode})`);
    }

    console.log('[AI System] Pipeline complete');
  } catch (err) {
    console.error('[AI System ERROR]', err.message || err);
  } finally {
    isRunning = false;
  }
};

/**
 * Start the cron scheduler.
 * Call this once from server.js AFTER the DB connection is established.
 */
export const startScheduler = () => {
  if (!cron.validate(aiConfig.CRON_INTERVAL)) {
    console.error('[AI System] Invalid cron interval:', aiConfig.CRON_INTERVAL);
    return;
  }

  cron.schedule(aiConfig.CRON_INTERVAL, () => {
    runAIPipeline().catch((err) => {
      console.error('[AI System ERROR] Unhandled scheduler error:', err);
    });
  });

  console.log(`[AI System] Scheduler armed — running on "${aiConfig.CRON_INTERVAL}"`);
};
