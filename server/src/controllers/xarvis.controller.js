import axios from 'axios';

// ── Hugging Face Inference API (free tier) ─────────────────────────────────────
// Model: TinyLlama-1.1B-Chat — 1.1B parameter instruction-tuned chat model
// Endpoint format: /models/{model_id}/v1/chat/completions  (OpenAI-compatible)
const HF_API_KEY = process.env.HF_API_KEY;
const HF_MODEL   = 'TinyLlama/TinyLlama-1.1B-Chat-v1.0';
const HF_API_URL = `https://api-inference.huggingface.co/models/${HF_MODEL}/v1/chat/completions`;

const SYSTEM_PROMPT =
  `You are XARVIS (eXtended Augmented Reality Virtual Intelligence System), ` +
  `the AI assistant for XR-World — a futuristic Gen Z social platform with chat rooms, ` +
  `a social wall, short video scrolling, and more. ` +
  `Be sharp, concise, and helpful. Use markdown for code. Answer directly without preamble.`;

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

    if (!HF_API_KEY) {
      return res.status(503).json({ error: 'AI service not configured — HF_API_KEY missing' });
    }

    // Validate and clean messages
    const validMessages = messages
      .filter((m) => m && typeof m.role === 'string' && typeof m.content === 'string' && m.content.trim())
      .slice(-10); // keep last 10 turns — 1B models have small context windows

    if (validMessages.length === 0) {
      return res.status(400).json({ error: 'No valid messages provided' });
    }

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
        timeout: 60000, // HF cold-start can be slow on free tier
      }
    );

    const choice = response.data?.choices?.[0];
    if (!choice) {
      return res.status(502).json({ error: 'Empty response from AI model' });
    }

    const aiMessage = choice.message?.content || '';
    const model     = response.data?.model || HF_MODEL;

    return res.json({
      message: aiMessage.trim(),
      model,
      usage: response.data?.usage || null,
    });

  } catch (err) {
    if (err.response) {
      const { status, data } = err.response;
      console.error('[XARVIS] HF API error:', status, JSON.stringify(data));

      // Model is still loading (HF cold-start)
      if (status === 503) {
        const eta = data?.estimated_time ? ` (~${Math.ceil(data.estimated_time)}s)` : '';
        return res.status(503).json({
          error: `Model is warming up${eta}. Please try again in a few seconds.`,
        });
      }
      if (status === 429) {
        return res.status(429).json({ error: 'Rate limit hit. Please wait a moment.' });
      }
      if (status === 401) {
        return res.status(503).json({ error: 'HF API key is invalid or missing.' });
      }

      return res.status(502).json({
        error: data?.error || data?.message || 'AI service error. Please try again.',
      });
    }

    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      return res.status(504).json({ error: 'AI response timed out — model may be cold-starting. Try again.' });
    }

    console.error('[XARVIS] Unexpected error:', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
