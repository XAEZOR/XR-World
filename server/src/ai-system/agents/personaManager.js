import { AIAgent } from '../../models/AIAgent.js';

/**
 * Category → AI agent username mapping.
 * These must match the seeded usernames in AIAgent.js.
 */
const CATEGORY_AGENT_MAP = {
  meme: 'MemeLordXR',
  tech: 'TechOracleXR',
  psychology: 'DarkPsychXR',
  anime: 'AnimeMindXR',
  'news-card': 'TechOracleXR', // default to tech for news
  general: 'TechOracleXR',
};

/**
 * Select and return the appropriate AI agent for a given content category.
 * Updates the agent's `lastPostedAt` timestamp after selection.
 *
 * @param {string} category
 * @returns {Promise<import('mongoose').Document>} AIAgent document
 */
export const selectAgent = async (category) => {
  const username = CATEGORY_AGENT_MAP[category] ?? 'TechOracleXR';

  const agent = await AIAgent.findOne({ username, active: true });
  if (!agent) {
    throw new Error(`[Persona] No active agent found for username: ${username}`);
  }

  // Update lastPostedAt so cooldown logic can use it in future
  await AIAgent.findByIdAndUpdate(agent._id, { lastPostedAt: new Date() });

  console.log(`[Persona] Selected agent: ${agent.username} for category: ${category}`);
  return agent;
};
