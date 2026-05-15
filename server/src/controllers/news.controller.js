import { News } from '../models/News.js';
import { Friend } from '../models/Friend.js';
import { Upload } from '../models/Upload.js';
import { uploadToCloudinary } from '../utils/cloudinary.js';
import fs from 'fs';
import path from 'path';

/**
 * Get feed (Friends-only + self posts)
 */
export const getFeed = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    // Find accepted friends where req.user is hunter or target
    const friends = await Friend.find({
      $or: [{ hunter: req.user._id }, { target: req.user._id }],
      status: 3
    });
    
    // Extract friend IDs
    const friendIds = friends.map(f => 
      f.hunter.toString() === req.user._id.toString() ? f.target : f.hunter
    );
    // Include self
    const allowedAuthors = [...friendIds, req.user._id];

    const query = {
      $or: [
        { author: { $in: allowedAuthors } },
        { createdByAI: true }
      ],
      isDeleted: false
    };

    const posts = await News.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('author', 'username avatar rank')
      .populate('fileId', 'fileName url')
      .populate('replies.author', 'username avatar rank');

    const total = await News.countDocuments(query);

    res.json({ posts, hasMore: (page * limit) < total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Create Post
 */
export const createPost = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content && !req.file) return res.status(400).json({ error: 'Content or image required' });

    let uploadId = null;
    if (req.file) {
      let url;
      try {
        url = await uploadToCloudinary(req.file.path, 'image');
      } catch (err) {
        return res.status(500).json({ error: 'Failed to upload image' });
      }
      
      if (!url) return res.status(500).json({ error: 'Failed to upload image' });

      const up = await Upload.create({
        fileName: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        zone: 'wall',
        uploader: req.user._id,
        url: url
      });
      uploadId = up._id;
    }

    const post = await News.create({
      author: req.user._id,
      content: content || '',
      hasFile: !!req.file,
      fileId: uploadId
    });

    const populated = await News.findById(post._id)
      .populate('author', 'username avatar rank')
      .populate('fileId', 'fileName url');

    res.status(201).json({ post: populated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Toggle Like
 */
export const toggleLike = async (req, res) => {
  try {
    const post = await News.findById(req.params.id);
    if (!post || post.isDeleted) return res.status(404).json({ error: 'Post not found' });

    const liked = post.likes.includes(req.user._id);
    if (liked) {
      post.likes.pull(req.user._id);
    } else {
      post.likes.push(req.user._id);
    }
    await post.save();
    
    res.json({ likes: post.likes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Add Reply / Comment
 */
export const addReply = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: 'Reply cannot be empty' });

    const post = await News.findById(req.params.id);
    if (!post || post.isDeleted) return res.status(404).json({ error: 'Post not found' });

    post.replies.push({ author: req.user._id, content });
    await post.save();

    const populated = await News.findById(post._id).populate('replies.author', 'username avatar rank');
    res.json({ replies: populated.replies });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Delete Post 
 */
export const deletePost = async (req, res) => {
  try {
    const post = await News.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    // Only author or mod+ can delete
    if (post.author.toString() !== req.user._id.toString() && req.user.rank < 8) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    post.isDeleted = true;
    await post.save();
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
