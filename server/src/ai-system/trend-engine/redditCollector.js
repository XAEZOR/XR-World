import axios from 'axios';

/**
 * Topics/keywords that should be filtered out for brand safety.
 * Kept minimal — anything clearly political or NSFW.
 */
const POLITICAL_BLOCKLIST = [
  'trump', 'biden', 'election', 'democrat', 'republican', 'politics',
  'congress', 'senate', 'gop', 'presidency', 'white house', 'midterm',
];

/**
 * Map subreddit names → XR category labels
 */
const SUBREDDIT_CATEGORY_MAP = {
  technology: 'tech',
  Futurology: 'tech',
  artificial: 'tech',
  startups: 'tech',
  coding: 'tech',
  ProgrammerHumor: 'meme',
  memes: 'meme',
  anime: 'anime',
  manga: 'anime',
};

const SUBREDDITS = [
  'technology',
  'ProgrammerHumor',
  'artificial',
  'memes',
  'anime',
  'startups',
  'coding',
  'Futurology',
  'btechtards',
  'developersindia',
  'HiAnimeZone',
  'mathematics',

];

const containsBlockedKeyword = (title) => {
  const lower = title.toLowerCase();
  return POLITICAL_BLOCKLIST.some((kw) => lower.includes(kw));
};

/**
 * Fetch hot posts from multiple subreddits using the public Reddit JSON API.
 * No auth needed — uses the anonymous read-only endpoint.
 *
 * @returns {Array<{ topic, source, score, category, url, timestamp }>}
 */

export const collectRedditTrends = async () => {
  const results = [];

  for (const sub of SUBREDDITS) {
    try {
      const url = `https://www.reddit.com/r/${sub}/hot.json?limit=10`;
      const { data } = await axios.get(url, {
        headers: { 'User-Agent': 'XRWorld-AIBot/1.0' },
        timeout: 8000,
      });

      const posts = data?.data?.children ?? [];

      for (const { data: post } of posts) {
        // [Dont for now , we have no filters for now] Skip NSFW content
        //if (post.over_18) continue;
        // [Dont for now , we have no filters for now] Skip low-engagement posts
        //if (post.score < 100) continue;
        // [Dont for now , we have no filters for now] Skip political content
        //if (containsBlockedKeyword(post.title)) continue;
        // [Dont for now , we have no filters for now] Skip stickied mod posts
        //if (post.stickied) continue;

        results.push({
          topic: post.title,
          source: 'reddit',
          score: post.score,
          numComments: post.num_comments,
          category: SUBREDDIT_CATEGORY_MAP[sub] ?? 'general',
          url: `https://reddit.com${post.permalink}`,
          timestamp: new Date(post.created_utc * 1000),
          subreddit: sub,
        });
      }
    } catch (err) {
      // Don't let one failed subreddit kill the whole collection
      console.warn(`[Trend] Reddit fetch failed for r/${sub}:`, err.message);
    }
  }

  console.log(`[Trend] Reddit: collected ${results.length} raw posts`);
  return results;
};
