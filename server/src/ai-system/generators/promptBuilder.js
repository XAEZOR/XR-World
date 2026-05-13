/**
 * Prompt Builder
 * Takes the base image prompt from the LLM plan and enhances it
 * with style-specific suffixes to guide image generation.
 */

const STYLE_MAP = {
  meme: 'meme format, bold Impact font text overlay, high contrast colours, funny internet meme aesthetic, 16:9',
  cyberpunk: 'cyberpunk aesthetic, neon glow, futuristic city skyline, dark background, purple and cyan tones',
  anime: 'anime style art, vibrant saturated colours, Studio Ghibli inspired lighting, clean linework, expressive',
  'news-card': 'clean professional news card design, bold headline typography, minimal layout, crisp and readable',
  tech: 'clean tech infographic style, dark background, blue accent colours, modern sans-serif typography',
  psychology: 'dark moody aesthetic, deep purple and indigo tones, abstract mind/brain visual, cinematic lighting',
  default: 'high quality digital art, vibrant colours, modern aesthetic, trending on artstation',
};

/**
 * Build a final image generation prompt by appending the style suffix.
 *
 * @param {string} basePrompt - The raw imagePrompt from the LLM
 * @param {string} style - Category or style key
 * @returns {string} Enhanced prompt ready for Pollinations
 */
export const buildImagePrompt = (basePrompt, style) => {
  const suffix = STYLE_MAP[style] ?? STYLE_MAP.default;
  // Trim and combine — keep total under ~400 chars for Pollinations URL safety
  const combined = `${basePrompt.trim()}, ${suffix}`;
  return combined.slice(0, 400);
};
