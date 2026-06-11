import OpenAI from 'openai';
import { aiConfig } from '../config/aiConfig.js';

let currentKeyIndex = 0;

/**
 * Execute an LLM chat completion call with automatic key rotation and retries.
 * Supports comma-separated list of API keys in OPENROUTER_API_KEY.
 *
 * @param {Object} chatParams - Parameters for client.chat.completions.create
 * @param {number} maxRetries - Maximum number of attempts
 * @returns {Promise<Object>} The chat completion response
 */
export const callLLM = async (chatParams, maxRetries = 3) => {
  const keys = (aiConfig.OPENROUTER_API_KEY || '').split(',').map(k => k.trim()).filter(Boolean);
  
  if (keys.length === 0) {
    throw new Error('[AI System] No OpenRouter API keys configured in OPENROUTER_API_KEY');
  }

  let lastError = null;
  // If we have multiple keys, try at least each key once
  const attempts = Math.max(maxRetries, keys.length);

  for (let attempt = 1; attempt <= attempts; attempt++) {
    const key = keys[currentKeyIndex];
    try {
      const client = new OpenAI({
        apiKey: key,
        baseURL: aiConfig.OPENROUTER_BASE_URL,
        defaultHeaders: {
          'HTTP-Referer': 'https://xr-world.app',
          'X-Title': 'XR World AI System',
        },
      });

      const response = await client.chat.completions.create(chatParams);
      return response;
    } catch (err) {
      lastError = err;
      console.warn(`[OpenRouter Rotation] Attempt ${attempt}/${attempts} failed with key index ${currentKeyIndex}: ${err.message}`);
      
      if (keys.length > 1) {
        currentKeyIndex = (currentKeyIndex + 1) % keys.length;
        console.warn(`[OpenRouter Rotation] Rotated key. Next key index: ${currentKeyIndex}`);
      } else {
        // If there's only one key, wait a bit and retry
        if (attempt < attempts) {
          const delay = attempt * 2000;
          console.warn(`[OpenRouter Retry] Waiting ${delay}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
  }

  throw lastError || new Error('[AI System] LLM call failed after key rotation attempts');
};
