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
};
