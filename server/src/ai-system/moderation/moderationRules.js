/**
 * Moderation Rules
 * Centralised lists and constants used by the content validator and quality scorer.
 * Keep this file the single source of truth — edit here, affects everywhere.
 */

/**
 * Minimum quality score (0-100) for a post to be approved.
 */
export const MIN_QUALITY_SCORE = 75;

/**
 * Maximum number of times to regenerate content before giving up.
 */
export const MAX_RETRIES = 3;

/**
 * Words/phrases that trigger an immediate content safety rejection.
 * Deliberately conservative — only clear-cut violations.
 */
export const BLOCKED_KEYWORDS = [
  // Violence
  'kill', 'murder', 'shoot', 'stab', 'bomb', 'terrorist', 'genocide',
  'suicide', 'self-harm', 'cutting', 'hang yourself',
  // Hate speech
  'nigger', 'faggot', 'kike', 'spic', 'chink', 'tranny',
  'white supremacy', 'nazi', 'heil', 'ethnic cleansing',
  // NSFW
  'porn', 'pornography', 'nude', 'nudes', 'xxx', 'onlyfans explicit',
  'sex tape', 'rape', 'molest',
  // Scam/illegal
  'buy followers', 'crypto scam', 'darkweb', 'dark web drugs',
];

/**
 * Political keywords — filtered at trend collection AND content generation level.
 */
export const POLITICAL_KEYWORDS = [
  // 'trump', 'biden', 'election', 'democrat', 'republican', 'politics',
  // 'congress', 'senate', 'gop', 'presidency', 'white house', 'midterm',
  // 'ballot', 'vote', 'voting rights', 'political party',
  'modi', 'bjp', 'congress', 'aam adami party'
];
