import { TrendCache } from '../../models/TrendCache.js';

/**
 * Categories that get a bonus score because they align with XR World's Gen Z audience.
 */
const GEN_Z_BONUS_CATEGORIES = new Set(['meme', 'anime', 'tech']);

/**
 * Normalizes a topic string for deduplication comparison.
 * Lowercases, strips punctuation, collapses whitespace.
 *
 * @param {string} topic
 * @returns {string}
 */
const normalizeTopic = (topic) =>
  topic
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Compute the first N "significant" words from a topic (for duplicate matching).
 *
 * @param {string} topic
 * @param {number} n
 * @returns {string}
 */
const significantWords = (topic, n = 3) =>
  normalizeTopic(topic).split(' ').slice(0, n).join(' ');

/**
 * Calculate a virality score (0-100) for a single trend item.
 *
 * Formula from implementations.md:
 *   viralityScore = (redditScore/1000 * 40) + (commentRatio * 25) + (recencyBonus * 20) + (categoryBonus * 15)
 *
 * @param {Object} trend
 * @returns {number} 0-100
 */
const calcViralityScore = (trend) => {
  // Reddit score component (capped at 40 pts)
  const redditComponent =
    trend.source === 'reddit'
      ? Math.min(40, (trend.score / 1000) * 40)
      : Math.min(40, (trend.score / 100) * 40);

  // Comment ratio component (0-25)
  const commentRatio =
    trend.numComments && trend.score > 0
      ? Math.min(1, trend.numComments / trend.score)
      : 0;
  const commentComponent = commentRatio * 25;

  // Recency bonus (0-20): full points if < 6h old, scales down
  const ageHours = trend.timestamp
    ? (Date.now() - new Date(trend.timestamp).getTime()) / 3600000
    : 24;
  const recencyBonus = Math.max(0, 1 - ageHours / 24);
  const recencyComponent = recencyBonus * 20;

  // Category bonus (0-15): bonus for Gen Z / XR-relevant content
  const categoryBonus = GEN_Z_BONUS_CATEGORIES.has(trend.category) ? 15 : 0;

  const total =
    redditComponent + commentComponent + recencyComponent + categoryBonus;

  return Math.min(100, Math.round(total));
};

/**
 * Deduplicates an array of raw trend objects by normalized topic.
 * If two items have the same normalized prefix, the higher-scored one wins.
 *
 * @param {Array} trends
 * @returns {Array}
 */
const deduplicateLocally = (trends) => {
  const seen = new Map();

  for (const trend of trends) {
    const key = significantWords(trend.topic, 3);
    if (!seen.has(key) || trend.score > seen.get(key).score) {
      seen.set(key, trend);
    }
  }

  return Array.from(seen.values());
};

/**
 * Main entry: merge Reddit + Google results, deduplicate, score, persist, return top 5.
 *
 * @param {Array} redditItems
 * @param {Array} googleItems
 * @returns {Promise<Array>} Top 5 scored trends (with viralityScore attached)
 */
export const analyzeTrends = async (redditItems, googleItems) => {
  const merged = [...redditItems, ...googleItems];

  // 1. Local deduplication
  const deduplicated = deduplicateLocally(merged);

  // 2. DB-level deduplication — skip topics already cached and not yet used
  const cachedTopics = await TrendCache.find({ used: false }).select('topic');
  const cachedKeys = new Set(
    cachedTopics.map((t) => significantWords(t.topic, 3))
  );

  const newTrends = deduplicated.filter(
    (t) => !cachedKeys.has(significantWords(t.topic, 3))
  );

  // 3. Score each new trend
  const scored = newTrends.map((t) => ({
    ...t,
    viralityScore: calcViralityScore(t),
  }));

  // 4. Persist to TrendCache
  if (scored.length > 0) {
    await TrendCache.insertMany(
      scored.map((t) => ({
        topic: t.topic,
        source: t.source,
        score: t.viralityScore,
        category: t.category,
        used: false,
      })),
      { ordered: false } // don't fail on duplicate key edge cases
    );
    console.log(`[Trend] Saved ${scored.length} new trends to cache`);
  }

  // 5. Return top 5 by viralityScore
  const top5 = scored
    .sort((a, b) => b.viralityScore - a.viralityScore)
    .slice(0, 5);

  console.log('[Trend] Top 5 topics:');
  top5.forEach((t, i) =>
    console.log(`  ${i + 1}. [${t.viralityScore}] ${t.topic} (${t.category} / ${t.source})`)
  );

  return top5;
};

/**
 * Convenience wrapper — collects from both sources then analyzes.
 * This is what the scheduler calls.
 */
export const collectTrends = async () => {
  const { collectRedditTrends } = await import('./redditCollector.js');
  const { collectGoogleTrends } = await import('./googleTrendCollector.js');

  const [reddit, google] = await Promise.allSettled([
    collectRedditTrends(),
    collectGoogleTrends(),
  ]);

  const redditItems = reddit.status === 'fulfilled' ? reddit.value : [];
  const googleItems = google.status === 'fulfilled' ? google.value : [];

  if (reddit.status === 'rejected')
    console.warn('[Trend] Reddit collector failed:', reddit.reason?.message);
  if (google.status === 'rejected')
    console.warn('[Trend] Google collector failed:', google.reason?.message);

  return analyzeTrends(redditItems, googleItems);
};
