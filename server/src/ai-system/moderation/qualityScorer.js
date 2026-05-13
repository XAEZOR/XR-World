import { GeneratedContent } from '../../models/GeneratedContent.js';
import { VIRAL_PHRASES } from '../generators/captionGenerator.js';
import { MIN_QUALITY_SCORE, MAX_RETRIES } from './moderationRules.js';

/**
 * Score a piece of generated content on a 0-100 scale.
 *
 * Scoring breakdown (from implementations.md):
 *   - Image present + valid URL        = 0-30 pts
 *   - Trend score normalized           = 0-25 pts
 *   - Viral keywords in caption        = 0-25 pts
 *   - Caption length (80-200 optimal)  = 0-20 pts
 *
 * @param {Object} content  - GeneratedContent document (plain obj or Mongoose doc)
 * @param {number} trendScore - The virality score from trendAnalyzer (0-100)
 * @returns {Promise<number>} Final quality score 0-100
 */
export const scoreContent = async (content, trendScore = 50) => {
  let total = 0;

  // ── 1. Image component (0-30) ────────────────────────────────────────────────
  const hasValidImage =
    content.generatedImageUrl &&
    typeof content.generatedImageUrl === 'string' &&
    content.generatedImageUrl.startsWith('https://');

  total += hasValidImage ? 30 : 0;

  // ── 2. Trend score component (0-25) ──────────────────────────────────────────
  const trendComponent = Math.round((Math.min(100, trendScore) / 100) * 25);
  total += trendComponent;

  // ── 3. Viral keyword component (0-25) ────────────────────────────────────────
  const captionLower = (content.caption || '').toLowerCase();
  const viralMatches = VIRAL_PHRASES.filter((p) => captionLower.includes(p)).length;
  // Each match = 5 pts, capped at 25
  const viralComponent = Math.min(25, viralMatches * 5);
  total += viralComponent;

  // ── 4. Caption length component (0-20) ───────────────────────────────────────
  const captionLen = (content.caption || '').length;
  let captionComponent = 0;
  if (captionLen >= 80 && captionLen <= 200) {
    captionComponent = 20; // Perfect range
  } else if (captionLen > 0) {
    // Proportional penalty for too short or too long
    if (captionLen < 80) {
      captionComponent = Math.round((captionLen / 80) * 20);
    } else {
      // Over 200 chars — scale down from 20 to 0 as length approaches 500
      captionComponent = Math.max(0, Math.round(20 - ((captionLen - 200) / 300) * 20));
    }
  }
  total += captionComponent;

  const finalScore = Math.min(100, Math.round(total));

  console.log(
    `[Quality] Score: ${finalScore}/100 ` +
    `[img:${hasValidImage ? 30 : 0} trend:${trendComponent} viral:${viralComponent} caption:${captionComponent}]`
  );

  // ── Persist the score ────────────────────────────────────────────────────────
  await GeneratedContent.findByIdAndUpdate(content._id, {
    qualityScore: finalScore,
  });

  return finalScore;
};

/**
 * Run the full moderation pipeline: validate → score → update status.
 * If score < threshold and retries remain, marks as rejected for regen.
 * If score >= threshold, marks as approved.
 *
 * @param {Object} content - GeneratedContent document
 * @param {number} trendScore
 * @param {Function} regenCallback - Optional async fn to trigger regeneration
 * @returns {Promise<{ approved: boolean, score: number, reason?: string }>}
 */
export const moderateAndScore = async (content, trendScore, regenCallback = null) => {
  const { validateContent } = await import('./contentValidator.js');

  // 1. Safety validation first
  const validation = await validateContent(content);
  if (!validation.valid) {
    console.log(`[Moderation] Rejected — ${validation.reason}: ${validation.detail}`);
    await GeneratedContent.findByIdAndUpdate(content._id, {
      status: 'rejected',
    });
    return { approved: false, score: 0, reason: validation.reason };
  }

  // 2. Quality scoring
  const score = await scoreContent(content, trendScore);

  if (score >= MIN_QUALITY_SCORE) {
    await GeneratedContent.findByIdAndUpdate(content._id, {
      status: 'approved',
      qualityScore: score,
    });
    console.log(`[AI System] Content approved — score: ${score}`);
    return { approved: true, score };
  }

  // 3. Below threshold — check retries
  const retryCount = (content.retryCount || 0) + 1;
  console.log(`[Moderation] Score ${score} below threshold ${MIN_QUALITY_SCORE}. Retry ${retryCount}/${MAX_RETRIES}`);

  if (retryCount < MAX_RETRIES && regenCallback) {
    await GeneratedContent.findByIdAndUpdate(content._id, {
      status: 'rejected',
      retryCount,
    });
    console.log('[Moderation] Triggering regeneration...');
    await regenCallback();
  } else {
    await GeneratedContent.findByIdAndUpdate(content._id, {
      status: 'rejected',
      retryCount,
    });
    console.log('[Moderation] Max retries reached — content rejected permanently');
  }

  return { approved: false, score, reason: 'quality_below_threshold' };
};
