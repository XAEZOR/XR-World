import axios from 'axios';

// ── Hugging Face Inference API (free tier) ─────────────────────────────────────
// Model: TinyLlama-1.1B-Chat — 1.1B parameter instruction-tuned chat model
const HF_API_KEY = process.env.HF_API_KEY;
const HF_MODEL   = 'TinyLlama/TinyLlama-1.1B-Chat-v1.0';
const HF_API_URL = `https://api-inference.huggingface.co/models/${HF_MODEL}/v1/chat/completions`;

// ── Fallback LLM (OpenRouter / Featherless / OpenAI-compatible) ────────────────
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_BASE_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';
const LLM_MODEL = process.env.LLM_MODEL || 'deepseek/deepseek-chat';

const FEATHERLESS_API_KEY = process.env.FEATHERLESS_API_KEY;
const FEATHERLESS_BASE_URL = process.env.FEATHERLESS_BASE_URL || 'https://api.featherless.ai/v1';
const FEATHERLESS_MODEL = process.env.FEATHERLESS_MODEL || 'meta-llama/Meta-Llama-3.1-8B-Instruct';

const SYSTEM_PROMPT =
  `You are XARVIS (eXtended Augmented Reality Virtual Intelligence System), ` +
  `the AI assistant for XR-World — a futuristic Gen Z social platform with chat rooms, ` +
  `a social wall, short video scrolling, and more. ` +
  `Be sharp, concise, and helpful. Use markdown for code. Answer directly without preamble.`;

/**
 * Fallback to OpenRouter or Featherless if Hugging Face is slow, warming up, or failing
 */
const tryFallbackAI = async (messages) => {
  // Option 1: OpenRouter
  if (OPENROUTER_API_KEY) {
    try {
      const response = await axios.post(
        `${OPENROUTER_BASE_URL}/chat/completions`,
        {
          model: LLM_MODEL,
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
          max_tokens: 512,
          temperature: 0.7,
        },
        {
          headers: {
            Authorization: `Bearer ${OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://xr-world.local',
            'X-Title': 'XR-World XARVIS',
          },
          timeout: 25000,
        }
      );
      const choice = response.data?.choices?.[0];
      if (choice?.message?.content) {
        return {
          message: choice.message.content.trim(),
          model: response.data.model || LLM_MODEL,
          usage: response.data?.usage || null,
        };
      }
    } catch (fallbackErr) {
      console.warn('[XARVIS] OpenRouter fallback error:', fallbackErr.message);
    }
  }

  // Option 2: Featherless
  if (FEATHERLESS_API_KEY) {
    try {
      const response = await axios.post(
        `${FEATHERLESS_BASE_URL}/chat/completions`,
        {
          model: FEATHERLESS_MODEL,
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
          max_tokens: 512,
          temperature: 0.7,
        },
        {
          headers: {
            Authorization: `Bearer ${FEATHERLESS_API_KEY}`,
            'Content-Type': 'application/json',
          },
          timeout: 25000,
        }
      );
      const choice = response.data?.choices?.[0];
      if (choice?.message?.content) {
        return {
          message: choice.message.content.trim(),
          model: response.data.model || FEATHERLESS_MODEL,
          usage: response.data?.usage || null,
        };
      }
    } catch (featherlessErr) {
      console.warn('[XARVIS] Featherless fallback error:', featherlessErr.message);
    }
  }

  return null;
};

/**
 * POST /api/xarvis/chat
 * Body: { messages: [{ role: 'user'|'assistant', content: string }] }
 */
export const xarvisChat = async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    // Validate and clean messages
    const validMessages = messages
      .filter((m) => m && typeof m.role === 'string' && typeof m.content === 'string' && m.content.trim())
      .slice(-10); // keep last 10 turns

    if (validMessages.length === 0) {
      return res.status(400).json({ error: 'No valid messages provided' });
    }

    // Attempt Hugging Face if key exists
    if (HF_API_KEY) {
      try {
        const response = await axios.post(
          HF_API_URL,
          {
            model: HF_MODEL,
            messages: [
              { role: 'system', content: SYSTEM_PROMPT },
              ...validMessages,
            ],
            max_tokens: 512,
            temperature: 0.7,
            top_p: 0.9,
            stream: false,
          },
          {
            headers: {
              Authorization: `Bearer ${HF_API_KEY}`,
              'Content-Type': 'application/json',
            },
            timeout: 15000, // 15s timeout before trying fallback
          }
        );

        const choice = response.data?.choices?.[0];
        if (choice?.message?.content) {
          return res.json({
            message: choice.message.content.trim(),
            model: response.data?.model || HF_MODEL,
            usage: response.data?.usage || null,
          });
        }
      } catch (hfErr) {
        console.warn('[XARVIS] HF primary attempt failed, engaging resilient fallback:', hfErr.message);
      }
    }

    // Trigger resilient fallback (OpenRouter or Featherless)
    const fallbackResult = await tryFallbackAI(validMessages);
    if (fallbackResult) {
      return res.json(fallbackResult);
    }

    // If both failed or neither configured
    if (!HF_API_KEY && !OPENROUTER_API_KEY && !FEATHERLESS_API_KEY) {
      return res.status(503).json({ error: 'AI service not configured — missing API keys' });
    }

    return res.status(502).json({
      error: 'AI service is temporarily busy. Please try asking again in a few moments.',
    });

  } catch (err) {
    console.error('[XARVIS] Unexpected error:', err.message);
    return res.status(500).json({ error: 'Internal server error in XARVIS engine' });
  }
};
