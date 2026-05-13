/**
 * AI System Configuration
 * All tunable parameters for the AI content pipeline live here.
 * Sensitive values (API keys) are read from process.env.
 */
export const aiConfig = {
  // Cron schedule — every 3 hours
  CRON_INTERVAL: '0 */3 * * *',

  // Retry / quality settings
  MAX_RETRIES: 3,
  QUALITY_THRESHOLD: 75,

  // External providers
  IMAGE_PROVIDER: 'pollinations',
  LLM_PROVIDER: 'openrouter',

  // API endpoints (overridable via env)
  POLLINATIONS_BASE_URL:
    process.env.POLLINATIONS_BASE_URL || 'https://image.pollinations.ai/prompt',
  OPENROUTER_BASE_URL:
    process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',

  // API keys — MUST be set in .env before Steps 3+ work
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY || '',

  // LLM model to use via OpenRouter
  LLM_MODEL: process.env.LLM_MODEL || 'deepseek/deepseek-chat',

  // Master kill-switch — if false, scheduler runs but skips posting
  AI_POSTING_ENABLED: process.env.AI_POSTING_ENABLED === 'true',
};
