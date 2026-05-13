import { GeneratedContent } from '../../models/GeneratedContent.js';

/**
 * How far back to look when checking for duplicate topics (in ms).
 */
const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Extracts the first N significant words from a topic for fuzzy matching.
 *
 * @param {string} topic
 * @param {number} n
 * @returns {string[]}
 */
const significantWords = (topic, n = 3) =>
  topic
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, n);

/**
 * Check if a topic has already been generated in the past 24 hours.
 * Uses a case-insensitive regex match on the first 3 significant words.
 *
 * @param {string} topic
 * @returns {Promise<boolean>}
 */
export const isDuplicate = async (topic) => {
  const words = significantWords(topic, 3);
  if (words.length === 0) return false;

  // Build a regex that matches if all 3 words appear in the stored topic
  const pattern = words.join('.*');

  const cutoff = new Date(Date.now() - DUPLICATE_WINDOW_MS);

  const existing = await GeneratedContent.findOne({
    topic: { $regex: pattern, $options: 'i' },
    createdAt: { $gte: cutoff },
  });

  return !!existing;
};
