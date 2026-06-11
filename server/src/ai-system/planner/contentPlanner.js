import { aiConfig } from '../config/aiConfig.js';
import { GeneratedContent } from '../../models/GeneratedContent.js';
import { selectCategory } from './categorySelector.js';
import { isDuplicate } from './duplicateChecker.js';
import { TrendCache } from '../../models/TrendCache.js';
import { callLLM } from '../utils/openAIClient.js';

/**
 * Build the LLM system prompt for content strategy.
 */
const SYSTEM_PROMPT = `You are a content strategist for XR World, a Gen Z social platform. 
Your job is to create viral, engaging content plans based on trending topics.
Given a trending topic, output ONLY a valid JSON object with these exact keys:
{
  "category": string (one of: meme, tech, anime, psychology, news-card),
  "title": string (punchy headline, max 80 chars),
  "caption": string (Gen Z tone, max 250 chars, can use relevant emojis),
  "hashtags": string[] (max 8 items, no # prefix),
  "imagePrompt": string (detailed visual description for image generation, max 200 chars),
  "creatorType": string (one of: MemeLordXR, TechOracleXR, AnimeMindXR, DarkPsychXR)
}
No preamble, no markdown fences, no explanation — just the raw JSON object.`;

/**
 * Build the user prompt for a specific trend + category.
 *
 * @param {string} topic
 * @param {string} category
 * @returns {string}
 */
const buildUserPrompt = (topic, category, memoryContext = '') => {
  const styleMap = {
    meme: 'meme',
    tech: 'news-card',
    anime: 'anime fan post',
    psychology: 'dark psychology insight',
    'news-card': 'news-card',
  };
  const postStyle = styleMap[category] ?? 'news-card';

  return `Trending topic: "${topic}"
Category hint: ${category}
Create a ${postStyle} post that will go viral on a Gen Z social platform.
Make it feel authentic, not corporate. Use current internet culture references where relevant.${memoryContext}`;
};

/**
 * Validate the JSON returned by the LLM has all required keys.
 *
 * @param {Object} obj
 * @throws {Error} if validation fails
 */
const validatePlan = (obj) => {
  const required = ['category', 'title', 'caption', 'hashtags', 'imagePrompt', 'creatorType'];
  const valid = {
    category: ['meme', 'tech', 'anime', 'psychology', 'news-card'],
    creatorType: ['MemeLordXR', 'TechOracleXR', 'AnimeMindXR', 'DarkPsychXR'],
  };

  for (const key of required) {
    if (obj[key] === undefined || obj[key] === null) {
      throw new Error(`Missing required key: ${key}`);
    }
  }

  if (!valid.category.includes(obj.category)) {
    // Auto-correct instead of throwing
    obj.category = 'news-card';
  }
  if (!valid.creatorType.includes(obj.creatorType)) {
    obj.creatorType = 'TechOracleXR';
  }
  if (!Array.isArray(obj.hashtags)) {
    obj.hashtags = [];
  }
  obj.hashtags = obj.hashtags.slice(0, 8);
};

/**
 * Call the LLM to generate a structured content plan for a trending topic.
 * Saves a GeneratedContent document with status 'pending'.
 *
 * @param {Object} trend - { topic, category, source, viralityScore, ... }
 * @returns {Promise<Object>} The parsed content plan
 */
export const planContent = async (trend) => {
  const { topic, category: rawCategory, subreddit, viralityScore } = trend;

  // 1. Resolve final category
  const category = rawCategory && rawCategory !== 'general'
    ? rawCategory
    : selectCategory(topic, subreddit);

  // 2. Check for duplicates
  const duplicate = await isDuplicate(topic);
  if (duplicate) {
    console.log(`[AI Planner] Skipping duplicate topic: "${topic}"`);
    return null;
  }

  // 2b. Retrieve recent posts in the same category for context memory
  let memoryContext = '';
  try {
    const recentItems = await GeneratedContent.find({ category })
      .sort({ createdAt: -1 })
      .limit(3)
      .select('topic caption');
    if (recentItems.length > 0) {
      memoryContext = '\n\nHere are the topics and captions you recently posted in this category. Do NOT repeat these themes or write similar captions:\n' +
        recentItems.map((item, idx) => `${idx + 1}. Topic: "${item.topic}" | Caption: "${item.caption}"`).join('\n');
    }
  } catch (err) {
    console.warn('[AI Planner] Failed to load recent content for memory context:', err.message);
  }

  // 3. Call the LLM
  console.log(`[AI Planner] Planning content for: "${topic}" (${category})`);

  const response = await callLLM({
    model: aiConfig.LLM_MODEL,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: buildUserPrompt(topic, category, memoryContext) },
    ],
    temperature: 0.85,
    max_tokens: 500,
  });

  const rawContent = response.choices?.[0]?.message?.content?.trim();
  if (!rawContent) {
    throw new Error('[AI Planner] LLM returned empty response');
  }

  // 4. Parse JSON — strip any accidental markdown fences
  const jsonStr = rawContent.replace(/^```json?\s*/i, '').replace(/```\s*$/i, '').trim();
  let plan;
  try {
    plan = JSON.parse(jsonStr);
  } catch {
    throw new Error(`[AI Planner] Failed to parse LLM JSON: ${rawContent.slice(0, 200)}`);
  }

  // 5. Validate and auto-correct
  validatePlan(plan);

  // 6. Save to DB as pending
  const doc = await GeneratedContent.create({
    topic,
    category: plan.category,
    prompt: plan.imagePrompt,
    caption: plan.caption,
    hashtags: plan.hashtags,
    status: 'pending',
    qualityScore: 0,
  });

  // 7. Mark the trend as used
  await TrendCache.findOneAndUpdate(
    { topic, source: trend.source },
    { used: true }
  );

  console.log(`[AI Planner] Plan created — ID: ${doc._id}`);
  console.log(`[AI Planner] Output:`, JSON.stringify(plan, null, 2));

  return { ...plan, _id: doc._id, contentDocId: doc._id };
};
