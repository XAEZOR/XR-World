import { GeneratedContent } from '../../models/GeneratedContent.js';
import { AIPerformance } from '../../models/AIPerformance.js';
import { News } from '../../models/News.js';
import { selectAgent } from '../agents/personaManager.js';

/**
 * Publish an approved GeneratedContent document to the XR Wall.
 *
 * Flow:
 *  1. Fetch the GeneratedContent doc (must be status: 'approved')
 *  2. Select the right AI agent persona via personaManager
 *  3. Create a News post authored by the AI agent's user ID
 *  4. Update GeneratedContent: status → published, publishedAt, publishedPostId
 *  5. Create an AIPerformance record primed at 0 engagement
 *
 * NOTE: We reuse News.create() directly (same model as user posts) so AI posts
 * appear naturally in the wall feed. The `createdByAI: true` flag distinguishes them.
 *
 * @param {string} contentId - MongoDB ObjectId of the GeneratedContent document
 * @returns {Promise<import('mongoose').Document>} The created News document
 */
export const publishToXR = async (contentId) => {
  // 1. Fetch approved content
  const content = await GeneratedContent.findById(contentId).populate('aiAgent');
  if (!content) {
    throw new Error(`[Publisher] GeneratedContent not found: ${contentId}`);
  }
  if (content.status !== 'approved') {
    throw new Error(`[Publisher] Content is not approved (status: ${content.status})`);
  }

  // 2. Select AI agent persona
  const agent = await selectAgent(content.category);

  // 3. Build the post caption with hashtags appended
  const hashtagString =
    content.hashtags?.length > 0
      ? '\n\n' + content.hashtags.map((h) => `#${h}`).join(' ')
      : '';
  const fullCaption = `${content.caption}${hashtagString}`;

  // 4. Create the News post — authored by the AI agent's MongoDB _id
  //    AI agents use their AIAgent._id as their "userId" on the wall
  //    so the avatar + username shows as the agent's profile
  const post = await News.create({
    author: agent._id,     // AI agent acts as the author
    content: fullCaption,
    hasFile: !!content.generatedImageUrl,
    createdByAI: true,
    // Store the Cloudinary URL directly in the content field as an image ref
    // since News.fileId expects a local Upload document we bypass with content embedding
    aiImageUrl: content.generatedImageUrl,
  });

  // 5. Update GeneratedContent → published
  await GeneratedContent.findByIdAndUpdate(contentId, {
    status: 'published',
    published: true,
    publishedAt: new Date(),
    publishedPostId: post._id,
    aiAgent: agent._id,
  });

  // 6. Prime AIPerformance record (all metrics start at 0)
  await AIPerformance.create({
    agentId: agent._id,
    postId: post._id,
    likes: 0,
    views: 0,
    shares: 0,
    engagementScore: 0,
  });

  console.log(
    `[Publisher] ✅ Published to XR Wall — postId: ${post._id}, agent: ${agent.username}`
  );

  return post;
};
