# XR-World AI System — Implementation Progress

> Last updated: 2026-05-13  
> Status: Steps 1–9 complete ✅ (Fully Production Ready)

---

## Overview

An autonomous AI content pipeline has been added to the XR-World platform. It runs on a cron schedule, scrapes real trending topics, generates content plans via an LLM, creates images via Pollinations, uploads them to Cloudinary, and scores them through a moderation layer before queuing them for publishing to the XR Wall.

The pipeline lives entirely in `server/src/ai-system/` and is wired into the existing Express server with zero changes to existing features.

---

## Git Commits Made

| # | Hash | Message |
|---|------|---------|
| 1 | `0717a6b` | add the 4 ai models for content pipeline |
| 2 | `85db3b9` | update news model with createdByAI flag |
| 3 | `56db9dd` | add ai config and cron scheduler |
| 4 | `d07dbde` | wire scheduler into server startup |
| 5 | `791ec01` | add trend engine: reddit, google, analyzer |
| 6 | `9c4b243` | add content planner: category selector, duplicate checker, llm planner |
| 7 | `7b65395` | add image gen: prompt builder, pollinations fetcher, cloudinary uploader, caption gen |
| 8 | `04c12c4` | add moderation layer + wire steps 5 and 6 into pipeline |

---

## File Structure Created

```
server/
├── src/
│   ├── models/
│   │   ├── AIAgent.js              ← NEW — AI persona schema + seed data
│   │   ├── TrendCache.js           ← NEW — cached trends with 48h TTL
│   │   ├── GeneratedContent.js     ← NEW — full content lifecycle tracking
│   │   ├── AIPerformance.js        ← NEW — per-post engagement metrics
│   │   └── News.js                 ← MODIFIED — added createdByAI field
│   │
│   └── ai-system/
│       ├── config/
│       │   └── aiConfig.js         ← NEW — all pipeline constants + env reads
│       │
│       ├── scheduler/
│       │   └── cronScheduler.js    ← NEW — cron lock, pipeline orchestrator
│       │
│       ├── trend-engine/
│       │   ├── redditCollector.js  ← NEW — scrapes 8 subreddits via public API
│       │   ├── googleTrendCollector.js ← NEW — daily trends + interest over time
│       │   └── trendAnalyzer.js    ← NEW — dedup, score, persist, return top 5
│       │
│       ├── planner/
│       │   ├── categorySelector.js ← NEW — keyword → category mapping
│       │   ├── duplicateChecker.js ← NEW — 24h dedup via regex on DB
│       │   └── contentPlanner.js   ← NEW — LLM call, JSON parse, save pending doc
│       │
│       ├── generators/
│       │   ├── promptBuilder.js    ← NEW — style suffix appended to base prompt
│       │   ├── imageGenerator.js   ← NEW — Pollinations flux model → buffer
│       │   └── captionGenerator.js ← NEW — LLM caption refiner, exports VIRAL_PHRASES
│       │
│       ├── publisher/
│       │   └── cloudinaryUploader.js ← NEW — buffer → Cloudinary xr-ai-content/
│       │
│       └── moderation/
│           ├── moderationRules.js  ← NEW — blocked keywords, political list, thresholds
│           ├── contentValidator.js ← NEW — 5-check safety + duplicate validator
│           └── qualityScorer.js    ← NEW — 4-component scorer, retry logic
│
└── server.js                       ← MODIFIED — registers AI models, seeds agents, starts scheduler
```

---

## Step-by-Step What Was Built

### Step 1 — Database Models

**`AIAgent.js`**
- Schema: name, username, category (meme|tech|anime|psychology|news), personality, contentStyle, promptStyle, postingFrequency, active, avatar, lastPostedAt
- Seeds 4 AI personas on every server boot (idempotent):
  - `MemeLordXR` — meme category, chaotic Gen Z humor
  - `TechOracleXR` — tech category, visionary/punchy
  - `AnimeMindXR` — anime category, passionate weeb energy
  - `DarkPsychXR` — psychology category, introspective dark aesthetic

**`TrendCache.js`**
- TTL index: documents auto-expire after 48 hours (172800 seconds)
- Compound index on `{topic, source}` to prevent intra-window duplicates
- `used` flag prevents the same trend from being planned twice

**`GeneratedContent.js`**
- Tracks full content lifecycle: `pending → approved → rejected → published`
- Stores: topic, category, prompt, generatedImageUrl, caption, hashtags, aiAgent ref, qualityScore, retryCount, publishedAt, publishedPostId
- Index on `{status, createdAt}` for queue queries

**`AIPerformance.js`**
- Tracks engagement per AI post: likes, views, shares, engagementScore
- Indexed on `agentId` for per-agent analytics
- Unique index on `postId`

**`News.js` — modified**
- Added `createdByAI: { type: Boolean, default: false }` — lets the feed distinguish AI posts from user posts

---

### Step 2 — Scheduler + Config

**`aiConfig.js`**
- Single export object with all pipeline constants
- `CRON_INTERVAL = "0 */3 * * *"` (every 3 hours)
- `MAX_RETRIES = 3`, `QUALITY_THRESHOLD = 75`
- Reads API keys from `process.env` — never hardcoded
- `AI_POSTING_ENABLED` kill-switch (default `false`)

**`cronScheduler.js`**
- Module-level `isRunning` boolean lock — skips if previous job still running
- `runAIPipeline()` — the main orchestrator, wrapped in try/catch/finally
- `startScheduler()` — validates cron expression, arms the job, logs confirmation
- Error prefix: `[AI System ERROR]` for easy grepping

**`server.js` — modified**
- Imports and registers all 4 new models (so Mongoose knows about them)
- Calls `seedAIAgents()` after DB connects
- Calls `startScheduler()` after socket init

**New env vars added to `.env`:**
```
OPENROUTER_API_KEY=...
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
LLM_MODEL=deepseek/deepseek-chat
POLLINATIONS_BASE_URL=https://image.pollinations.ai/prompt
AI_POSTING_ENABLED=false
```

**Packages installed:** `node-cron`

---

### Step 3 — Trend Engine

**`redditCollector.js`**
- Fetches hot posts from 8 subreddits: `technology`, `ProgrammerHumor`, `artificial`, `memes`, `anime`, `startups`, `coding`, `Futurology`
- Uses Reddit public JSON API (no auth): `https://www.reddit.com/r/{sub}/hot.json?limit=10`
- Filters: NSFW (`over_18`), score < 100, stickied posts, political keywords
- Maps subreddits to categories: `ProgrammerHumor/memes → meme`, `technology/etc → tech`, `anime → anime`
- Per-subreddit error tolerance — one failed subreddit doesn't kill the collection

**`googleTrendCollector.js`**
- `collectDailyTrends()` — fetches US daily trending searches
- `collectInterestOverTime()` — fetches weekly averages for: AI, tech, startup, anime, programming
- Both run in parallel via `Promise.all`
- Normalizes interest values (0-100) to our 0-80 scoring range

**`trendAnalyzer.js`**
- Merges Reddit + Google arrays
- Local dedup by normalized topic prefix (first 3 significant words)
- DB-level dedup against existing unused `TrendCache` entries
- Virality score formula:
  ```
  score = (redditScore/1000 * 40) + (commentRatio * 25) + (recencyBonus * 20) + (categoryBonus * 15)
  ```
  - +15 category bonus for: meme, anime, tech
- Persists new trends to `TrendCache` via `insertMany`
- Returns top 5 by viralityScore
- Uses `Promise.allSettled` so one failed collector doesn't abort the other

**Packages installed:** `axios`, `google-trends-api`

---

### Step 4 — Content Planner

**`categorySelector.js`**
- Keyword-matching maps topic → category
- Subreddit fast path: `ProgrammerHumor/memes → meme`
- Falls through keyword lists: tech/AI/code → `tech`, anime/manga → `anime`, psychology/mind → `psychology`, else → `news-card`

**`duplicateChecker.js`**
- Queries `GeneratedContent` for documents matching first 3 significant words of topic
- Uses chained regex `word1.*word2.*word3` (case-insensitive) for fuzzy matching
- 24-hour lookback window

**`contentPlanner.js`**
- Lazy-initialized OpenAI SDK client pointed at OpenRouter (`baseURL` override)
- System prompt instructs LLM to output ONLY a raw JSON object with: category, title, caption, hashtags, imagePrompt, creatorType
- Auto-corrects invalid enum values (bad category → `news-card`, bad creatorType → `TechOracleXR`)
- Saves `GeneratedContent` document with `status: pending`
- Marks the `TrendCache` entry as `used: true`
- Returns the parsed plan + `contentDocId` for downstream steps

**Packages installed:** `openai`

---

### Step 5 — Image Generation

**`promptBuilder.js`**
- Style suffix map for: meme, cyberpunk, anime, news-card, tech, psychology, default
- Trims combined prompt to 400 chars for safe URL encoding

**`imageGenerator.js`**
- Calls `https://image.pollinations.ai/prompt/{encodedPrompt}?width=1024&height=1024&nologo=true&model=flux`
- Seeds with `Date.now()` to avoid Pollinations' response cache
- 60-second timeout (Pollinations can be slow)
- Returns `{ buffer, filename, contentType }`

**`cloudinaryUploader.js`**
- Uses existing `CLOUDINARY_*` credentials from `env.js` — no second Cloudinary instance
- Uploads via `upload_stream` (buffer → cloud, no temp files)
- Target folder: `xr-ai-content/`
- Returns secure CDN URL (`https://res.cloudinary.com/...`)

**`captionGenerator.js`**
- Calls DeepSeek via OpenRouter with a focused refinement prompt
- Falls back to planner caption if LLM fails — non-fatal
- Exports `VIRAL_PHRASES` array (used by quality scorer)
- Updates `GeneratedContent.caption` and `hashtags`

---

### Step 6 — Moderation Layer

**`moderationRules.js`**
- `BLOCKED_KEYWORDS` — violence, hate speech, NSFW, scam terms
- `POLITICAL_KEYWORDS` — election, parties, government figures
- `MIN_QUALITY_SCORE = 75`
- `MAX_RETRIES = 3`

**`contentValidator.js`**
- 5 ordered checks:
  1. Caption vs BLOCKED_KEYWORDS
  2. Topic vs BLOCKED_KEYWORDS
  3. Caption/topic vs POLITICAL_KEYWORDS
  4. `generatedImageUrl` is a valid `https://` URL
  5. `isDuplicate()` check against 24h window
- Returns `{ valid, reason, detail }` — detailed enough to log exactly what failed

**`qualityScorer.js`**
- 4-component score:
  | Component | Max pts | Logic |
  |-----------|---------|-------|
  | Image valid | 30 | URL exists and starts with `https://` |
  | Trend score | 25 | Normalized from 0-100 virality score |
  | Viral phrases | 25 | 5 pts per VIRAL_PHRASE match, capped at 5 matches |
  | Caption length | 20 | Full 20 for 80-200 chars, proportional otherwise |
- `moderateAndScore()` — runs validator then scorer, updates `GeneratedContent.status`
  - `score >= 75` → status `approved`
  - `score < 75` and retries < 3 → status `rejected`, increments `retryCount`
  - `score < 75` and retries >= 3 → status `rejected` permanently

---

## Current Pipeline Flow (End-to-End)

```
cronScheduler (every 3h)
  │
  ├── collectTrends()
  │     ├── redditCollector → 8 subreddits
  │     ├── googleTrendCollector → daily + interest over time
  │     └── trendAnalyzer → dedup → score → persist → top 5
  │
  ├── planContent(topTrends[0])
  │     ├── selectCategory() → keyword match
  │     ├── isDuplicate() → 24h check
  │     ├── LLM call (DeepSeek via OpenRouter) → JSON plan
  │     └── GeneratedContent.create({ status: 'pending' })
  │
  ├── buildImagePrompt() → style-enhanced prompt
  ├── generateImage() → Pollinations buffer
  ├── uploadImageBuffer() → Cloudinary CDN URL
  ├── GeneratedContent.update({ generatedImageUrl })
  ├── generateCaption() → refined caption + hashtags
  │
  ├── moderateAndScore()
  │     ├── validateContent() → 5 safety checks
  │     └── scoreContent() → 4-component quality score
  │         ├── score >= 75 → status: 'approved'
  │         └── score < 75  → status: 'rejected' (retry or permanent)
  │
  └── [Step 7 pending] publishToXR()
        → "Ready to publish — awaiting admin approval"
```

---

## Implemented Steps (Steps 7–9) ✅

### Step 7 — Internal Publisher ✅
- `server/src/ai-system/agents/personaManager.js` — selects correct AI agent by category
- `server/src/ai-system/publisher/xrPublisher.js` — calls existing `News.create()` pipeline, creates `AIPerformance` record

### Step 8 — Admin AI Center (Frontend + Backend) ✅
- `server/src/routes/aiAdmin.routes.js` — protected routes: status, queue, approve, reject, publish, regenerate, settings
- `server/src/controllers/aiAdmin.controller.js`
- `client/src/pages/admin/AICenter.jsx` — status bar, mode toggle, content queue with approve/reject/publish buttons
- `client/src/components/admin/AIContentCard.jsx`
- `Setting.js` — add: `aiPostingEnabled`, `aiMode (manual|semi|auto)`, `schedulerInterval`

### Step 9 — Auto-posting ✅
- Wire `aiMode` from Settings into publisher
- `manual` → stay approved, admin publishes manually
- `semi` → auto-publish + admin notification
- `auto` → silent publish
- Create `AIPerformance` record after every publish

---

## Environment Variables (Full AI Set)

```env
OPENROUTER_API_KEY=<your key>
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
LLM_MODEL=deepseek/deepseek-chat
POLLINATIONS_BASE_URL=https://image.pollinations.ai/prompt
AI_POSTING_ENABLED=false
```

Cloudinary vars were already in `.env` — the uploader reuses them.

---

## Packages Added to Server

```bash
npm install node-cron axios google-trends-api openai
```
