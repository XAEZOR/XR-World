Step 1 — Database Models
Goal: Create all 4 Mongo models. No logic yet, just schema.
Tell your AI agent:

Create the following Mongoose models inside server/src/models/. Do not touch any existing models.

Files to create:

AIAgent.model.ts
TrendCache.model.ts
GeneratedContent.model.ts
AIPerformance.model.ts

Exact instructions for each:
AIAgent.model.ts — fields: name, username, category (enum: meme|tech|anime|psychology|news), personality (string), contentStyle (string), promptStyle (string), postingFrequency (number, posts per day), active (boolean, default true), avatar (string), lastPostedAt (Date). Seed 4 documents: MemeLordXR, TechOracleXR, AnimeMindXR, DarkPsychXR.
TrendCache.model.ts — fields: topic, source (enum: reddit|google), score (number), category (string), used (boolean, default false), createdAt. Add a TTL index: createdAt expires after 172800 seconds (48 hours).
GeneratedContent.model.ts — fields: topic, category, prompt, generatedImageUrl, caption, hashtags (array of strings), aiAgent (ref to AIAgent), status (enum: pending|approved|rejected|published, default pending), qualityScore (number), published (boolean, default false), publishedAt (Date).
AIPerformance.model.ts — fields: agentId (ref AIAgent), postId (ref existing Post/News model), likes (number), views (number), shares (number), engagementScore (number). Add an index on agentId.
Verification: Run ts-node or your dev server and confirm all 4 models register in MongoDB without errors.

Step 2 — Scheduler
Goal: A cron job that wakes every 3 hours, logs a message, and does nothing else yet. Must have locking to prevent concurrent runs.
Files to create:

server/src/ai-system/scheduler/cronScheduler.ts
server/src/ai-system/config/aiConfig.ts

Tell your AI agent:

In aiConfig.ts, export a config object with: CRON_INTERVAL = "0 */3 * * *", MAX_RETRIES = 3, QUALITY_THRESHOLD = 75, IMAGE_PROVIDER = "pollinations", LLM_PROVIDER = "openrouter". Read sensitive values (API keys) from process.env.


In cronScheduler.ts:

Import node-cron. Install it if not present.
Maintain a module-level isRunning: boolean = false lock.
Define an async runAIPipeline() function. For now it just logs [AI System] Pipeline started and [AI System] Pipeline complete.
Schedule it with node-cron using CRON_INTERVAL.
At the start of each run: if isRunning === true, log [AI System] Skipping — previous job still running and return.
Set isRunning = true in a try block, isRunning = false in a finally block.
Wrap the whole run in try/catch and log errors with [AI System ERROR] prefix.
Export a startScheduler() function. Call it from server/src/index.ts after DB connects.


Verification: Start the server. You should see the pipeline log every 3 hours (or temporarily set to "*/1 * * * *" to test every minute, then revert).

Step 3 — Trend Engine
Goal: Collect real trends from Reddit and Google Trends, merge, deduplicate, score, and save to TrendCache. No content generation yet — only log output.
Files to create:

server/src/ai-system/trend-engine/redditCollector.ts
server/src/ai-system/trend-engine/googleTrendCollector.ts
server/src/ai-system/trend-engine/trendAnalyzer.ts

Tell your AI agent:

redditCollector.ts:

Install axios if not present.
Fetch top posts from these subreddits using the Reddit JSON API (no auth needed): technology, ProgrammerHumor, artificial, memes, anime, startups, coding, futurology. URL pattern: https://www.reddit.com/r/{sub}/hot.json?limit=10.
For each post extract: title, score, num_comments, url, subreddit, created_utc.
Filter out: posts with over_18: true, posts with score < 100, posts whose titles contain political keywords (maintain a small blocklist: ["trump", "biden", "election", "democrat", "republican", "politics"]).
Return an array of normalized objects: { topic, source: "reddit", score, category, url, timestamp }.



googleTrendCollector.ts:

Install google-trends-api package.
Fetch dailyTrends for region US.
Fetch interestOverTime for keywords: ["AI", "tech", "startup", "anime", "programming"].
Normalize results to same format: { topic, source: "google", score, category, url: "", timestamp }.



trendAnalyzer.ts:

Accept the merged array from both collectors.
Deduplicate by normalized topic string (lowercase, strip punctuation).
Check TrendCache model — skip topics already present and not yet used.
Score each trend 0–100 using this formula: viralityScore = (redditScore/1000 * 40) + (commentRatio * 25) + (recencyBonus * 20) + (categoryBonus * 15). For Gen Z / XR relevance, give +15 to categories meme, anime, AI.
Save all new trends to TrendCache.
Return the top 5 scored trends.



Wire this into runAIPipeline() in the scheduler: call collectTrends() → log the top 5 topics to console.

Verification: Trigger the pipeline. Console should show 5 trending topics with scores.

Step 4 — Content Planner
Goal: Take the top trend and use an LLM to generate a structured JSON content plan.
Files to create:

server/src/ai-system/planner/contentPlanner.ts
server/src/ai-system/planner/categorySelector.ts
server/src/ai-system/planner/duplicateChecker.ts

Tell your AI agent:

categorySelector.ts:

Export a function selectCategory(topic: string, source: string): string.
Use keyword matching to map topics to categories: if topic contains AI/code/dev/tech → "tech", anime/manga/otaku → "anime", psychology/mind/dopamine → "psychology", anything from ProgrammerHumor or memes subreddit → "meme", else → "news-card".



duplicateChecker.ts:

Export isDuplicate(topic: string): Promise<boolean>.
Query GeneratedContent model for a document with a similar topic published in the last 24 hours (use a case-insensitive regex match on the first 3 significant words).



contentPlanner.ts:

Install openai package (works with OpenRouter by setting baseURL).
Build a system prompt: "You are a content strategist for XR World, a Gen Z social platform. Given a trending topic, output ONLY a JSON object with these keys: category, title, caption, hashtags (array, max 8), imagePrompt, creatorType. No preamble, no markdown, just the JSON."
Build a user prompt: "Trending topic: [TOPIC]. Category hint: [CATEGORY]. Create a [meme/news-card/motivational] post."
Call the LLM API (use gpt-4o-mini via OpenRouter or DeepSeek-chat — configure via aiConfig.ts).
Parse and validate the JSON response. If parsing fails, throw an error (the scheduler retry logic will handle it).
Save a new GeneratedContent document with status pending.
Return the parsed plan.



Wire into scheduler: after trend collection, run contentPlanner on the top trend. Log the output JSON. No image generation yet.

Verification: The pipeline should log a valid JSON plan like { category: "meme", title: "...", imagePrompt: "...", creatorType: "MemeLordXR" }.

Step 5 — Image Generation
Goal: Use the image prompt from the planner, generate an image via Pollinations, upload to Cloudinary, and store the CDN URL.
Files to create:

server/src/ai-system/generators/promptBuilder.ts
server/src/ai-system/generators/imageGenerator.ts
server/src/ai-system/generators/captionGenerator.ts
server/src/ai-system/publisher/cloudinaryUploader.ts

Tell your AI agent:

promptBuilder.ts:

Export buildImagePrompt(basePrompt: string, style: string): string.
Style map: meme → append "meme format, bold Impact font overlay, high contrast, funny"; cyberpunk → append "cyberpunk aesthetic, neon, futuristic city"; anime → append "anime style, vibrant, Studio Ghibli inspired"; news-card → append "clean news card, bold headline, minimal design"; dark aesthetic → append "dark moody aesthetic, deep purple tones, psychology".



imageGenerator.ts:

Use Pollinations API: https://image.pollinations.ai/prompt/{encodedPrompt}?width=1024&height=1024&nologo=true&model=flux.
Fetch the image as a buffer using axios with responseType: "arraybuffer".
Return the buffer and a suggested filename.



cloudinaryUploader.ts:

Use the existing Cloudinary config from the project (do not create a second Cloudinary instance — import the existing config from wherever it's used in the current codebase).
Export uploadImageBuffer(buffer: Buffer, filename: string): Promise<string>.
Upload to folder xr-ai-content/.
Return the secure CDN URL.



captionGenerator.ts:

Use the same LLM client as the planner.
Given { topic, category, title }, generate: a short caption (max 250 chars, Gen Z tone) and up to 8 hashtags.
Return { caption, hashtags }.
Update the GeneratedContent document with the generated image URL and caption.



Wire into scheduler: after planning, generate image → upload → generate caption → update the GeneratedContent record.

Verification: After a pipeline run, check Cloudinary dashboard and MongoDB — you should see a new GeneratedContent document with a real image URL and caption.

Step 6 — Moderation Layer
Goal: Score and validate content before it can be published. Reject or flag anything below threshold.
Files to create:

server/src/ai-system/moderation/moderationRules.ts
server/src/ai-system/moderation/contentValidator.ts
server/src/ai-system/moderation/qualityScorer.ts

Tell your AI agent:

moderationRules.ts:

Export a BLOCKED_KEYWORDS array: violence, hate speech, NSFW terms (maintain a reasonable list).
Export POLITICAL_KEYWORDS array (same as trend filter).
Export MIN_QUALITY_SCORE = 75 and MAX_RETRIES = 3.



contentValidator.ts:

Export validateContent(content: GeneratedContent): { valid: boolean, reason?: string }.
Check caption and title against BLOCKED_KEYWORDS — if any match, return { valid: false, reason: "content_safety" }.
Check if generatedImageUrl is a valid URL — if not, return { valid: false, reason: "missing_image" }.
Check isDuplicate() — if true, return { valid: false, reason: "duplicate" }.



qualityScorer.ts:

Export scoreContent(content: GeneratedContent, trendScore: number): number.
Scoring: image present and URL valid = 30 pts; trend score normalized to 0–25 pts; viral keywords in caption (trending slang, "POV", "no way", "this is wild") = 0–25 pts; caption length 80–200 chars = 20 pts, else proportionally less.
Update GeneratedContent.qualityScore.
If score < 75 and retry count < 3: mark status rejected, trigger regeneration (call content planner again).
If score >= 75: mark status approved.



Wire into scheduler: after generation, run validation → scoring → update status.

Verification: Pipeline should now log [AI System] Content approved — score: 82 or trigger a retry.

Step 7 — Internal Publisher
Goal: Publish approved content to XR Wall using the existing post creation pipeline.
Files to create:

server/src/ai-system/publisher/xrPublisher.ts
server/src/ai-system/agents/personaManager.ts

Tell your AI agent:

personaManager.ts:

Export selectAgent(category: string): Promise<AIAgent>.
Logic: meme → find MemeLordXR; tech → TechOracleXR; psychology → DarkPsychXR; anime → AnimeMindXR; default → TechOracleXR.
Query AIAgent model by username. Update lastPostedAt after selection.



xrPublisher.ts:

Do NOT duplicate post logic. Import and call the existing post/news creation service or controller directly (find it in server/src/controllers/ or server/src/services/).
Export publishToXR(contentId: string): Promise<void>.
Fetch the GeneratedContent document by ID with status approved.
Select the agent via personaManager.
Call the existing post creation function with: { title, caption as body, mediaUrl: generatedImageUrl, category, userId: agent._id, createdByAI: true }.
Update GeneratedContent status to published, set publishedAt = new Date(), set published = true.
Add createdByAI: true field to the existing Post/News model if it doesn't exist yet (add it as an optional boolean with default false).



Wire into scheduler: after moderation approval, call publishToXR(). At this stage it only fires if admin has set mode to manual — skip auto-publish for now, just log [AI System] Ready to publish — awaiting admin approval.

Verification: Manually set a GeneratedContent document's status to approved in MongoDB, then trigger the publisher directly via a test script. Confirm the post appears on XR Wall.

Step 8 — Admin Panel
Goal: Add an "AI Center" section to the existing admin panel in the frontend.
Backend — new files:

server/src/routes/aiAdmin.routes.ts
server/src/controllers/aiAdmin.controller.ts

Frontend — new files:

client/src/pages/admin/AICenter.tsx (or .jsx)
client/src/components/admin/AIContentCard.tsx

Tell your AI agent:

Backend:
Create a protected admin-only router at /api/admin/ai with these endpoints:

GET /status — returns { isRunning, lastRun, totalGenerated, totalPublished, pendingApproval }.
GET /queue — returns all GeneratedContent docs with status pending or approved, populated with aiAgent.
POST /approve/:id — sets status to approved.
POST /reject/:id — sets status to rejected.
POST /publish/:id — calls publishToXR(id) directly.
POST /regenerate/:id — resets the content document and re-runs content planner + image generator for that topic.
GET /settings — returns current AI settings from the Setting model (add fields: aiPostingEnabled, aiMode enum manual|semi|auto, schedulerInterval).
PATCH /settings — updates those fields.
Protect all routes with your existing admin auth middleware.



Frontend:
Create an AICenter page in the admin panel with these sections:

A status bar showing system on/off, last run time, posts in queue.
A toggle to enable/disable AI posting (calls PATCH /settings).
A mode selector: Manual / Semi-auto / Fully auto (calls PATCH /settings).
A content queue showing cards for each pending post: image preview, caption, quality score, agent name, approve/reject/publish buttons.
A "Failed Jobs" section showing rejected content with a "Regenerate" button.
Match the existing admin panel's visual style exactly — use the same components, colors, and layout patterns already present.


Verification: Navigate to Admin → AI Center. You should see the queue, be able to approve a post, and see it appear on XR Wall.

Step 9 — Enable Auto-posting
Goal: Wire the pipeline's final step so that in semi or auto mode, approved content publishes without admin action.
Tell your AI agent:

In xrPublisher.ts and cronScheduler.ts:

After moderation approval, fetch aiMode from the Setting model.
If aiMode === "manual": set status to approved, stop. Admin publishes manually from the queue.
If aiMode === "semi": publish automatically, but send a notification to admins (use your existing notification system) saying "AI published a post — [title]".
If aiMode === "auto": publish silently with no notification.
Ensure aiPostingEnabled is true before any of this runs — if false, the scheduler should log [AI System] Posting disabled — skipping and exit.



Also add: after publishing, create an AIPerformance record with postId linked to the new post, and engagementScore = 0. This primes the performance tracking for future use.

Verification: Set mode to semi in Admin → AI Center, enable AI posting, wait for the next cron cycle (or trigger manually). A post should appear on XR Wall and an admin notification should fire.

Environment Variables to Add
OPENROUTER_API_KEY=
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
LLM_MODEL=deepseek/deepseek-chat
POLLINATIONS_BASE_URL=https://image.pollinations.ai/prompt
AI_POSTING_ENABLED=false

Packages to Install
bash# Backend
npm install node-cron google-trends-api openai axios
npm install --save-dev @types/node-cron

Order Your AI Agent Must Follow
Never give your agent more than one step at a time. After each step, verify it works before proceeding. If you give the agent all 9 steps at once, it will mix concerns, skip wiring steps, and create hard-to-debug coupling. The sequence is strict for a reason — each step has a minimal testable output.