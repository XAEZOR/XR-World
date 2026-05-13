import OpenAI from 'openai';
import { aiConfig } from '../config/aiConfig.js';
import { GeneratedContent } from '../../models/GeneratedContent.js';

/**
 * Lazy-initialized LLM client — same OpenRouter instance as contentPlanner.
 */
let _client = null;
const getClient = () => {
  if (!_client) {
    _client = new OpenAI({
      apiKey: aiConfig.OPENROUTER_API_KEY,
      baseURL: aiConfig.OPENROUTER_BASE_URL,
      defaultHeaders: {
        'HTTP-Referer': 'https://xr-world.app',
        'X-Title': 'XR World AI System',
      },
    });
  }
  return _client;
};

/**
 * Gen Z viral slang/phrases that signal high-engagement captions.
 */
const VIRAL_PHRASES = [
  'pov', 'no cap', 'fr fr', 'lowkey', 'highkey', 'slay', 'understood the assignment',
  'it\'s giving', 'rent free', 'era', 'ngl', 'based', 'goated', 'iykyk',
  'hits different', 'no way', 'this is wild', 'main character', 'W', 'L',
];

/**
 * Generate a short Gen Z caption and hashtags for the content plan.
 * Also updates the GeneratedContent document with the final caption.
 *
 * @param {Object} params
 * @param {string} params.topic
 * @param {string} params.category
 * @param {string} params.title
 * @param {string} params.contentDocId - MongoDB ID of the GeneratedContent doc
 * @param {string} [params.existingCaption] - Caption from the planner (if already good)
 * @returns {Promise<{ caption: string, hashtags: string[] }>}
 */
export const generateCaption = async ({
  topic,
  category,
  title,
  contentDocId,
  existingCaption = '',
}) => {
  // If the planner already gave us a solid caption, enhance it rather than replace
  const prompt = existingCaption
    ? `Improve this caption for a Gen Z social post. Make it punchier, add Gen Z slang/energy, keep under 250 chars. Return ONLY a JSON object: {"caption": "...", "hashtags": ["...", ...]}
Caption to improve: "${existingCaption}"
Topic: ${topic}, Category: ${category}`
    : `Write a viral Gen Z caption for a social post about "${topic}" in the ${category} category.
Title: "${title}"
Rules: max 250 chars, Gen Z tone, use relevant emojis, can use internet slang.
Return ONLY a JSON object: {"caption": "...", "hashtags": ["tag1", "tag2", ...]} with max 8 hashtags, no # prefix.`;

  let caption = existingCaption || title;
  let hashtags = [];

  try {
    const client = getClient();
    const response = await client.chat.completions.create({
      model: aiConfig.LLM_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.9,
      max_tokens: 300,
    });

    const raw = response.choices?.[0]?.message?.content?.trim() ?? '';
    const jsonStr = raw.replace(/^```json?\s*/i, '').replace(/```\s*$/i, '').trim();

    const parsed = JSON.parse(jsonStr);
    caption = parsed.caption?.slice(0, 250) || caption;
    hashtags = Array.isArray(parsed.hashtags) ? parsed.hashtags.slice(0, 8) : [];
  } catch (err) {
    console.warn('[Caption Gen] LLM call failed, using planner caption:', err.message);
    // Fall back to the planner caption — not a fatal error
    hashtags = [category, 'xrworld', topic.split(' ')[0].toLowerCase()];
  }

  // Check for viral phrase presence (used by quality scorer)
  const captionLower = caption.toLowerCase();
  const hasViralPhrase = VIRAL_PHRASES.some((p) => captionLower.includes(p));
  if (hasViralPhrase) {
    console.log('[Caption Gen] Viral phrase detected in caption ✓');
  }

  // Update the GeneratedContent document
  if (contentDocId) {
    await GeneratedContent.findByIdAndUpdate(contentDocId, {
      caption,
      hashtags,
    });
  }

  console.log(`[Caption Gen] Caption ready (${caption.length} chars), ${hashtags.length} hashtags`);
  return { caption, hashtags };
};

export { VIRAL_PHRASES };
