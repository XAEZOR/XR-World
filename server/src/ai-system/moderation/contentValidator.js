import { BLOCKED_KEYWORDS, POLITICAL_KEYWORDS } from './moderationRules.js';
import { isDuplicate } from '../planner/duplicateChecker.js';

/**
 * URL validation — checks it's a non-empty https:// string.
 *
 * @param {string} url
 * @returns {boolean}
 */
const isValidUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Check a text string against a keyword blocklist.
 *
 * @param {string} text
 * @param {string[]} keywords
 * @returns {string|null} The matched keyword, or null if clean
 */
const findBlockedKeyword = (text, keywords) => {
  const lower = (text || '').toLowerCase();
  return keywords.find((kw) => lower.includes(kw)) ?? null;
};

/**
 * Validate a GeneratedContent document before it can be approved.
 *
 * Checks (in order):
 * 1. Caption / title safety against BLOCKED_KEYWORDS
 * 2. Political content check
 * 3. Image URL presence and validity
 * 4. Duplicate check against recent 24h content
 *
 * @param {Object} content - Mongoose document or plain object
 * @returns {Promise<{ valid: boolean, reason?: string, detail?: string }>}
 */
export const validateContent = async (content) => {
  const { caption = '', topic = '', generatedImageUrl = '' } = content;

  // 1. Content safety — caption
  const blockedInCaption = findBlockedKeyword(caption, BLOCKED_KEYWORDS);
  if (blockedInCaption) {
    return {
      valid: false,
      reason: 'content_safety',
      detail: `Blocked keyword in caption: "${blockedInCaption}"`,
    };
  }

  // 2. Content safety — topic/title
  const blockedInTopic = findBlockedKeyword(topic, BLOCKED_KEYWORDS);
  if (blockedInTopic) {
    return {
      valid: false,
      reason: 'content_safety',
      detail: `Blocked keyword in topic: "${blockedInTopic}"`,
    };
  }

  // 3. Political content
  const political =
    findBlockedKeyword(caption, POLITICAL_KEYWORDS) ||
    findBlockedKeyword(topic, POLITICAL_KEYWORDS);
  if (political) {
    return {
      valid: false,
      reason: 'political_content',
      detail: `Political keyword detected: "${political}"`,
    };
  }

  // 4. Image URL
  if (!isValidUrl(generatedImageUrl)) {
    return {
      valid: false,
      reason: 'missing_image',
      detail: 'generatedImageUrl is empty or not a valid https URL',
    };
  }

  // 5. Duplicate check
  const duplicate = await isDuplicate(topic);
  if (duplicate) {
    return {
      valid: false,
      reason: 'duplicate',
      detail: `Similar topic already generated in past 24h: "${topic}"`,
    };
  }

  return { valid: true };
};
