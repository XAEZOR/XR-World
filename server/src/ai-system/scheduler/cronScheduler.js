import cron from 'node-cron';
import { aiConfig } from '../config/aiConfig.js';
import { collectTrends } from '../trend-engine/trendAnalyzer.js';
import { planContent } from '../planner/contentPlanner.js';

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

    // ── Step 5 (coming next): image generation ──────────────────────────────
    // const imageUrl = await generateAndUploadImage(plan);

    // ── Step 6 (coming next): moderation + quality scoring ──────────────────
    // await moderateAndScore(plan, imageUrl);

    // ── Step 7 (coming next): publish to XR Wall ────────────────────────────
    // await publishToXR(plan.contentDocId);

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
