import { Video } from '../models/Video.js';
import { uploadToCloudinary } from '../utils/cloudinary.js';

const FILTER_MAP = {
  latest:         { createdAt: -1 },
  oldest:         { createdAt: 1 },
  mostLiked:      { likesCount: -1 },  // see aggregation below
  mostCommented:  { commentsCount: -1 },
};

/**
 * GET /api/videos?filter=latest&page=1&limit=10
 */
export const getVideos = async (req, res) => {
  try {
    const { filter = 'latest', page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let videos;

    if (filter === 'random') {
      // $sample gives random docs
      videos = await Video.aggregate([
        { $match: { isDeleted: false } },
        { $sample: { size: Number(limit) } },
        {
          $lookup: {
            from: 'users',
            localField: 'uploader',
            foreignField: '_id',
            as: 'uploader',
            pipeline: [{ $project: { username: 1, avatar: 1, rank: 1 } }],
          },
        },
        { $unwind: { path: '$uploader', preserveNullAndEmpty: true } },
        { $addFields: { likesCount: { $size: '$likes' } } },
      ]);
    } else if (filter === 'mostLiked') {
      videos = await Video.aggregate([
        { $match: { isDeleted: false } },
        { $addFields: { likesCount: { $size: '$likes' } } },
        { $sort: { likesCount: -1, createdAt: -1 } },
        { $skip: skip },
        { $limit: Number(limit) },
        {
          $lookup: {
            from: 'users',
            localField: 'uploader',
            foreignField: '_id',
            as: 'uploader',
            pipeline: [{ $project: { username: 1, avatar: 1, rank: 1 } }],
          },
        },
        { $unwind: { path: '$uploader', preserveNullAndEmpty: true } },
      ]);
    } else {
      const sortField = FILTER_MAP[filter] || FILTER_MAP.latest;
      videos = await Video.find({ isDeleted: false })
        .sort(sortField)
        .skip(skip)
        .limit(Number(limit))
        .populate('uploader', 'username avatar rank')
        .lean();
      // Attach likesCount for consistency
      videos = videos.map(v => ({ ...v, likesCount: v.likes?.length || 0 }));
    }

    const total = await Video.countDocuments({ isDeleted: false });

    res.json({ videos, hasMore: page * limit < total, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/videos  (multipart: video file + title + description)
 */
export const uploadVideoFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No video file uploaded' });

    const { title = '', description = '' } = req.body;
    const fileName = req.file.filename;
    
    let url;
    try {
      url = await uploadToCloudinary(req.file.path, 'video');
    } catch (error) {
      return res.status(500).json({ error: 'Failed to upload video to cloud' });
    }

    if (!url) {
      return res.status(500).json({ error: 'Failed to upload video to cloud' });
    }

    const video = await Video.create({
      uploader: req.user._id,
      title,
      description,
      fileName,
      url,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });

    const populated = await Video.findById(video._id).populate('uploader', 'username avatar rank');

    res.status(201).json({ video: { ...populated.toJSON(), likesCount: 0 } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/videos/:id/like
 */
export const toggleLike = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video || video.isDeleted) return res.status(404).json({ error: 'Video not found' });

    const liked = video.likes.some(id => id.toString() === req.user._id.toString());
    if (liked) video.likes.pull(req.user._id);
    else video.likes.push(req.user._id);

    await video.save();
    res.json({ likes: video.likes, likesCount: video.likes.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/videos/:id/comment
 */
export const addComment = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content?.trim()) return res.status(400).json({ error: 'Comment cannot be empty' });

    const video = await Video.findById(req.params.id);
    if (!video || video.isDeleted) return res.status(404).json({ error: 'Video not found' });

    video.comments.push({ author: req.user._id, content });
    video.commentsCount = video.comments.length;
    await video.save();

    const populated = await Video.findById(video._id)
      .populate('comments.author', 'username avatar rank')
      .select('comments commentsCount');

    res.json({ comments: populated.comments, commentsCount: populated.commentsCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/videos/:id/view  (lightweight view count bump)
 */
export const incrementView = async (req, res) => {
  try {
    await Video.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * DELETE /api/videos/:id
 */
export const deleteVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video || video.isDeleted) return res.status(404).json({ error: 'Video not found' });

    const isOwn = video.uploader.toString() === req.user._id.toString();
    if (!isOwn && req.user.rank < 8) return res.status(403).json({ error: 'Not authorized' });

    video.isDeleted = true;
    await video.save();
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
