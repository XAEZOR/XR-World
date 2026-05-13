import googleTrends from 'google-trends-api';

/**
 * Keywords to check interest over time — aligned with XR World content pillars.
 */
const INTEREST_KEYWORDS = ['AI', 'tech', 'startup', 'anime', 'programming'];

/**
 * Normalize a Google Trends interest value (0-100) to our scoring range.
 */
const normalizeInterest = (value) => Math.round((value / 100) * 80);

/**
 * Collect daily trending searches from Google Trends (US region).
 *
 * @returns {Array<{ topic, source, score, category, url, timestamp }>}
 */
const collectDailyTrends = async () => {
  try {
    const raw = await googleTrends.dailyTrends({ geo: 'US' });
    const parsed = JSON.parse(raw);
    const trendingStories =
      parsed?.default?.trendingSearchesDays?.[0]?.trendingSearches ?? [];

    return trendingStories.map((item) => ({
      topic: item.title?.query ?? '',
      source: 'google',
      score: normalizeInterest(parseInt(item.formattedTrafficSource || '50', 10)),
      category: 'news',
      url: item.shareUrl ?? '',
      timestamp: new Date(),
    })).filter((t) => t.topic.length > 0);
  } catch (err) {
    console.warn('[Trend] Google daily trends fetch failed:', err.message);
    return [];
  }
};

/**
 * Collect interest-over-time scores for our target keywords.
 *
 * @returns {Array<{ topic, source, score, category, url, timestamp }>}
 */
const collectInterestOverTime = async () => {
  const results = [];

  for (const keyword of INTEREST_KEYWORDS) {
    try {
      const raw = await googleTrends.interestOverTime({
        keyword,
        geo: 'US',
        startTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // past week
      });
      const parsed = JSON.parse(raw);
      const timelineData = parsed?.default?.timelineData ?? [];

      if (timelineData.length === 0) continue;

      // Average interest over the past week
      const avgValue =
        timelineData.reduce((sum, d) => sum + (d.value?.[0] ?? 0), 0) /
        timelineData.length;

      results.push({
        topic: keyword,
        source: 'google',
        score: normalizeInterest(Math.round(avgValue)),
        category: keyword === 'anime' ? 'anime' : 'tech',
        url: '',
        timestamp: new Date(),
      });
    } catch (err) {
      console.warn(`[Trend] Google interestOverTime failed for "${keyword}":`, err.message);
    }
  }

  return results;
};

/**
 * Main export — collect all Google Trend signals and merge them.
 *
 * @returns {Array<{ topic, source, score, category, url, timestamp }>}
 */
export const collectGoogleTrends = async () => {
  const [daily, interest] = await Promise.all([
    collectDailyTrends(),
    collectInterestOverTime(),
  ]);

  const combined = [...daily, ...interest];
  console.log(`[Trend] Google: collected ${combined.length} raw signals`);
  return combined;
};
