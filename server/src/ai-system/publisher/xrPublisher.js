import { GeneratedContent } from '../../models/GeneratedContent.js';
import { AIPerformance } from '../../models/AIPerformance.js';
import { Message } from '../../models/Message.js';
import { Room } from '../../models/Room.js';
import { User } from '../../models/User.js';
import { Notification } from '../../models/Notification.js';
import { selectAgent } from '../agents/personaManager.js';
import { getUserSocketIds } from '../../config/socket.js';

/**
 * Notify all admin users (rank >= 8) that an AI post was auto-published.
 * Uses the existing Notification model with type 'news' and custom fields for the message.
 * Also pushes a real-time socket event if they are online.
 *
 * @param {Object} params
 * @param {string} params.topic
 * @param {string} params.postId
 * @param {Object} params.io - Socket.IO server instance (may be null in tests)
 */
const notifyAdmins = async ({ topic, postId, io }) => {
  try {
    // Find the System user to act as notifier
    const systemUser = await User.findOne({ email: 'system@ajzworld.local' });
    if (!systemUser) {
      console.warn('[Publisher] System user not found — skipping admin notification');
      return;
    }

    // Find all admins (rank >= 8) who aren't the system user
    const admins = await User.find({ rank: { $gte: 8 }, _id: { $ne: systemUser._id } }).select('_id');
    if (admins.length === 0) return;

    // Bulk create notifications
    const notifications = admins.map((admin) => ({
      notifier: systemUser._id,
      notified: admin._id,
      type: 'news',
      source: 'ai_system',
      sourceId: postId,
      custom: `🤖 AI auto-published: "${topic.slice(0, 60)}"`,
      custom2: 'Review it in Admin → AI Center',
    }));
    await Notification.insertMany(notifications, { ordered: false });

    // Increment naction on each admin + socket push
    for (const admin of admins) {
      await User.findByIdAndUpdate(admin._id, { $inc: { naction: 1 } });
      if (io) {
        const sockets = getUserSocketIds(admin._id.toString());
        for (const sid of sockets) {
          io.to(sid).emit('new_notification', { custom: notifications[0].custom });
        }
      }
    }

    console.log(`[Publisher] 🔔 Notified ${admins.length} admin(s) of AI publish`);
  } catch (err) {
    // Non-fatal — don't let notification failure kill the publish
    console.warn('[Publisher] Admin notification failed:', err.message);
  }
};

/**
 * Publish an approved GeneratedContent document to the XR Wall.
 *
 * Flow:
 *  1. Fetch the GeneratedContent doc (must be status: 'approved')
 *  2. Select the right AI agent persona
 *  3. Resolve the linked User account for the agent (News.author requires User._id)
 *  4. Create a News post authored by the agent's bot User
 *  5. Update GeneratedContent: status → published
 *  6. Create AIPerformance record at 0 engagement
 *  7. [semi mode] Notify admins via Notification + socket
 *
 * @param {string} contentId - MongoDB ObjectId of the GeneratedContent document
 * @param {{ notifyAdmins?: boolean, io?: Object }} [opts]
 * @returns {Promise<import('mongoose').Document>} The created Message document
 */
export const publishToXR = async (contentId, opts = {}) => {
  const { notifyAdmins: shouldNotify = false, io = null } = opts;

  // 1. Fetch approved content
  const content = await GeneratedContent.findById(contentId);
  if (!content) {
    throw new Error(`[Publisher] GeneratedContent not found: ${contentId}`);
  }
  if (content.status !== 'approved') {
    throw new Error(`[Publisher] Content is not approved (status: ${content.status})`);
  }

  // 2. Select AI agent persona
  const agent = await selectAgent(content.category);

  // 3. Resolve the linked User _id (News.author requires a User ObjectId)
  let authorId = agent.userId;
  if (!authorId) {
    // Fallback: look up bot user by username
    const botUser = await User.findOne({ username: agent.username, isBot: true });
    if (botUser) {
      authorId = botUser._id;
      // Backfill the missing userId
      await agent.constructor.findByIdAndUpdate(agent._id, { userId: botUser._id });
    } else {
      throw new Error(
        `[Publisher] No bot User found for agent: ${agent.username}. ` +
        'Restart server to re-run seedAIAgents.'
      );
    }
  }

  // 4. Build the post content with hashtags
  const hashtagString =
    content.hashtags?.length > 0
      ? '\n\n' + content.hashtags.map((h) => `#${h}`).join(' ')
      : '';
  const fullCaption = `${content.caption || ''}${hashtagString}`;

  // 5. Fetch the Main room
  const mainRoom = await Room.findOne({ name: 'Main' });
  if (!mainRoom) throw new Error('[Publisher] Main room not found');

  // 6. Create the Message
  const post = await Message.create({
    roomId: mainRoom._id,
    userId: authorId,
    content: fullCaption,
    type: 'public__message',
    hasFile: !!content.generatedImageUrl,
    createdByAI: true,
    aiImageUrl: content.generatedImageUrl || '',
  });

  // 7. Broadcast the message via Socket.IO
  if (io) {
    const populatedMsg = await Message.findById(post._id)
      .populate('userId', 'username avatar avatarThumb rank usernameColor usernameFont country gender isBot')
      .lean();
    io.to(`room:${mainRoom._id}`).emit('new_message', { message: populatedMsg });
  }

  // 8. Increment room activity
  await Room.findByIdAndUpdate(mainRoom._id, { $inc: { rcaction: 1 }, lastActivity: new Date() });

  // 6. Update GeneratedContent → published
  await GeneratedContent.findByIdAndUpdate(contentId, {
    status: 'published',
    published: true,
    publishedAt: new Date(),
    publishedPostId: post._id,
    aiAgent: agent._id,
  });

  // 7. Prime AIPerformance record
  await AIPerformance.create({
    agentId: agent._id,
    postId: post._id,
    likes: 0,
    views: 0,
    shares: 0,
    engagementScore: 0,
  });

  console.log(
    `[Publisher] ✅ Published — postId: ${post._id}, agent: ${agent.username}, user: ${authorId}`
  );

  // 8. Notify admins if in semi mode
  if (shouldNotify) {
    await notifyAdmins({ topic: content.topic, postId: post._id, io });
  }

  return post;
};
