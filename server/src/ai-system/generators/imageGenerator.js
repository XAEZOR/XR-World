import axios from 'axios';
import { aiConfig } from '../config/aiConfig.js';

/**
 * Generate an image via the Pollinations API and return it as a Buffer.
 * Pollinations is free, no API key needed — just a well-formed URL.
 *
 * API docs: https://pollinations.ai/
 * Model: flux (high-quality, fast)
 *
 * @param {string} prompt - The fully built image prompt
 * @returns {Promise<{ buffer: Buffer, filename: string }>}
 */
export const generateImage = async (prompt) => {
  const encodedPrompt = encodeURIComponent(prompt);
  const url = `${aiConfig.POLLINATIONS_BASE_URL}/${encodedPrompt}?width=1024&height=1024&nologo=true&model=flux&seed=${Date.now()}`;

  console.log(`[Image Gen] Requesting image from Pollinations...`);

  const maxRetries = aiConfig.MAX_RETRIES || 3;
  let lastError = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 60000, // Pollinations can be slow — give it 60s
        headers: {
          'Accept': 'image/jpeg, image/png, image/*',
        },
      });

      const contentType = response.headers['content-type'] ?? 'image/jpeg';
      const ext = contentType.includes('png') ? 'png' : 'jpg';
      const filename = `ai-content-${Date.now()}.${ext}`;
      const buffer = Buffer.from(response.data);

      console.log(`[Image Gen] Received image — ${(buffer.length / 1024).toFixed(1)} KB`);

      return { buffer, filename, contentType };
    } catch (err) {
      lastError = err;
      console.warn(`[Image Gen] Attempt ${attempt}/${maxRetries} failed: ${err.message}`);
      if (attempt < maxRetries) {
        // Exponential backoff with jitter
        const delay = Math.pow(2, attempt) * 2000 + Math.random() * 1000;
        console.warn(`[Image Gen] Waiting ${Math.round(delay)}ms before retry...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw new Error(`[Image Gen] Image generation failed after ${maxRetries} attempts. Last error: ${lastError.message}`);
};
