# Featherless AI Integration & AI Roadmap for XR-World

## 1. What is Featherless AI?

[Featherless.ai](https://featherless.ai) is a serverless AI inference platform hosting thousands of open-weights models from Hugging Face (such as **Llama 3.1 / 3.3**, **Mistral**, **Qwen 2.5**, **DeepSeek**, and specialized roleplay / creative writing models).

### Key Advantages for XR-World:
1. **100% OpenAI-Compatible**: The API base URL is:
   ```
   https://api.featherless.ai/v1
   ```
   It accepts standard `/chat/completions` requests. You can use your existing `openai` npm package or `axios` by simply switching the base URL and API key.
2. **Zero / Fast Cold Starts**: Unlike Hugging Face's free tier (which frequently hits `503 Service Unavailable: Model warming up`), Featherless serves open-source models with consistent sub-second to low-second latency.
3. **Massive Model Selection**: You can target models by their Hugging Face repository IDs (e.g., `meta-llama/Meta-Llama-3.1-8B-Instruct`, `Qwen/Qwen2.5-7B-Instruct`, `deepseek-ai/DeepSeek-V3`).

---

## 2. Where Featherless AI Fits into XR-World

Currently, XR-World uses AI in two distinct subsystems:

| Subsystem | Current Setup | Limitations | How Featherless Fits |
| :--- | :--- | :--- | :--- |
| **XARVIS Chatbot** (`Ask` Tab)<br>`server/src/controllers/xarvis.controller.js` | Hugging Face free tier (`TinyLlama-1.1B-Chat`) | Weak 1.1B reasoning, frequent `503` cold start timeouts, 60s delays | **Ideal Drop-in Replacement**: Swap HF with Featherless `Meta-Llama-3.1-8B-Instruct` or `Qwen2.5-7B-Instruct` for fast, high-IQ responses. |
| **Autonomous Content Pipeline**<br>`server/src/ai-system/utils/openAIClient.js` | OpenRouter (`deepseek-chat`) | Depends solely on OpenRouter credits/keys | **Secondary Provider / Persona Engine**: Can be used as a fallback LLM or to power specific personas (e.g., meme models for `MemeLordXR`). |

---

## 3. How to Integrate Featherless AI

### Step A: Add Environment Variables
Add the following to your `server/.env` and declare them in `server/src/config/env.js`:

```env
FEATHERLESS_API_KEY=your_featherless_api_key_here
FEATHERLESS_BASE_URL=https://api.featherless.ai/v1
FEATHERLESS_MODEL=meta-llama/Meta-Llama-3.1-8B-Instruct
```

---

### Step B: Upgrading XARVIS (`server/src/controllers/xarvis.controller.js`)

Instead of raw Hugging Face inference with cold-start retries, you can use standard OpenAI SDK or Axios pointed at Featherless.

```javascript
import OpenAI from 'openai';

const featherlessClient = new OpenAI({
  apiKey: process.env.FEATHERLESS_API_KEY,
  baseURL: process.env.FEATHERLESS_BASE_URL || 'https://api.featherless.ai/v1',
});

export const xarvisChat = async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    const completion = await featherlessClient.chat.completions.create({
      model: process.env.FEATHERLESS_MODEL || 'meta-llama/Meta-Llama-3.1-8B-Instruct',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages.slice(-10),
      ],
      max_tokens: 512,
      temperature: 0.7,
    });

    const aiMessage = completion.choices[0]?.message?.content || '';
    return res.json({
      message: aiMessage.trim(),
      model: completion.model,
      usage: completion.usage,
    });
  } catch (err) {
    console.error('[XARVIS Featherless Error]:', err.message);
    return res.status(500).json({ error: 'Failed to generate AI response' });
  }
};
```

---

### Step C: Multi-Provider Support in the AI Pipeline (`server/src/ai-system/utils/openAIClient.js`)

In your autonomous AI system, you can allow dynamic switching between `openrouter` and `featherless` in `server/src/ai-system/config/aiConfig.js`:

```javascript
export const aiConfig = {
  // ...
  LLM_PROVIDER: process.env.LLM_PROVIDER || 'featherless', // or 'openrouter'
  FEATHERLESS_API_KEY: process.env.FEATHERLESS_API_KEY || '',
  FEATHERLESS_BASE_URL: process.env.FEATHERLESS_BASE_URL || 'https://api.featherless.ai/v1',
  FEATHERLESS_MODEL: process.env.FEATHERLESS_MODEL || 'meta-llama/Meta-Llama-3.1-8B-Instruct',
  // ...
};
```

And in `server/src/ai-system/utils/openAIClient.js`, simply initialize with Featherless credentials when `LLM_PROVIDER === 'featherless'`.

---

## 4. Future Features Planned as per `ai-docs`

According to `ai-docs/ai-system-progress.md` and `ai-docs/implementations.md`, **Steps 1 through 6 are currently built**, leaving **Steps 7, 8, and 9** pending implementation:

### 🚀 Pending Core Steps

#### Step 7: Internal Publisher (`xrPublisher.js` & `personaManager.js`)
* **Persona Mapping**: Logic to route approved content to the matching AI persona:
  * `meme` → `MemeLordXR`
  * `tech` → `TechOracleXR`
  * `anime` → `AnimeMindXR`
  * `psychology` → `DarkPsychXR`
* **Feed Publishing**: A bridge calling your existing `News` creation pipeline to publish approved posts directly to the XR Wall feed with `createdByAI: true` and the persona's `userId`.

#### Step 8: Admin AI Center (Dashboard & Moderation UI)
* **Backend Admin Endpoints** (`server/src/routes/aiAdmin.routes.js`):
  * `GET /api/admin/ai/status`: Pipeline running state, last execution timestamp, total generated/published counts.
  * `GET /api/admin/ai/queue`: Content awaiting approval/rejection.
  * `POST /api/admin/ai/approve/:id`, `reject/:id`, `publish/:id`, `regenerate/:id`.
  * `GET/PATCH /api/admin/ai/settings`: Toggle posting on/off, switch posting mode, change schedule.
* **Frontend UI** (`client/src/pages/admin/AICenter.jsx`):
  * System status card and master kill-switch toggle.
  * 3-way mode switch: **Manual / Semi-Auto / Fully-Auto**.
  * Card-based review queue displaying generated image preview, caption, hashtags, and quality score with action buttons.
  * "Failed Jobs" section to inspect rejected/blocked content and trigger regenerations.

#### Step 9: Autonomous Posting Modes & Analytics
* **Enforcing Posting Modes**:
  * **Manual Mode**: Generated content sits in queue waiting for admin approval.
  * **Semi-Auto Mode**: System publishes automatically to the Wall, but emits a real-time notification to admins: *"AI published a post — [Title]"*.
  * **Auto Mode**: Silently publishes without admin intervention.
* **Engagement Tracking**:
  * Initializes an `AIPerformance` document for every published AI post to track likes, comments, and views.

---

### 🌟 Extended / Next-Horizon Features (from System Design)

1. **Scroll Tab Video Integration**:
   * Extending the generator pipeline beyond static images (Pollinations) to vertical short video generation (AI-generated Reels for the TikTok-like Scroll tab).
2. **Interactive Room AI Agents**:
   * Bringing personas like `MemeLordXR` or `TechOracleXR` into real-time Discord-like chat rooms (`Room.js`) where users can tag `@XARVIS` or `@MemeLordXR` for live AI banter.
3. **Per-Persona Fine-Tuned Models via Featherless**:
   * Leveraging Featherless's broad catalog to give each persona a distinct underlying model (e.g., an unfiltered creative model for `MemeLordXR`, a code/math model for `TechOracleXR`, and a dark fiction model for `DarkPsychXR`).
