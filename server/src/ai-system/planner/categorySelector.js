/**
 * Category Selector
 * Maps a trending topic to one of XR World's content categories
 * using simple keyword matching — fast, deterministic, no API call needed.
 */

const TECH_KEYWORDS = [
  'ai', 'artificial intelligence', 'machine learning', 'gpt', 'llm',
  'code', 'coding', 'developer', 'dev', 'tech', 'software', 'hardware',
  'startup', 'open source', 'github', 'programming', 'algorithm',
  'cloud', 'cyber', 'robot', 'automation', 'quantum', 'chip', 'nvidia',
];

const ANIME_KEYWORDS = [
  'anime', 'manga', 'otaku', 'naruto', 'one piece', 'dragon ball',
  'attack on titan', 'demon slayer', 'jujutsu', 'chainsaw man',
  'studio ghibli', 'cosplay', 'weeb', 'isekai', 'shounen',
];

const PSYCHOLOGY_KEYWORDS = [
  'psychology', 'mental health', 'mind', 'brain', 'dopamine', 'serotonin',
  'anxiety', 'depression', 'therapy', 'mindset', 'ego', 'trauma',
  'cognitive', 'behavior', 'habit', 'motivation', 'dark triad',
];

const MEME_SUBREDDITS = new Set(['ProgrammerHumor', 'memes']);

/**
 * Determine the XR World content category for a given topic.
 *
 * @param {string} topic - The trend topic string
 * @param {string} [subreddit] - The source subreddit (if from Reddit)
 * @returns {string} Category: 'tech' | 'anime' | 'psychology' | 'meme' | 'news-card'
 */
export const selectCategory = (topic, subreddit = '') => {
  // Subreddit-based fast path
  if (MEME_SUBREDDITS.has(subreddit)) return 'meme';

  const lower = topic.toLowerCase();

  if (TECH_KEYWORDS.some((kw) => lower.includes(kw))) return 'tech';
  if (ANIME_KEYWORDS.some((kw) => lower.includes(kw))) return 'anime';
  if (PSYCHOLOGY_KEYWORDS.some((kw) => lower.includes(kw))) return 'psychology';

  return 'news-card';
};
