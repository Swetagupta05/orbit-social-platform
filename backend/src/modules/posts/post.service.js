import { deleteImage, uploadImageBuffer } from '../../config/cloudinary.js';
import { AppError } from '../../middleware/error.middleware.js';
import { Post } from './post.model.js';

const formatPost = (post) => ({
  id: String(post._id),
  userId: String(post.userId),
  username: post.username,
  text: post.text || '',
  imageUrl: post.imageUrl || null,
  likes: (post.likes || []).map((like) => ({
    userId: String(like.userId),
    username: like.username,
    createdAt: like.createdAt,
  })),
  likesCount: (post.likes || []).length,
  comments: (post.comments || []).map((comment) => ({
    id: String(comment._id),
    userId: String(comment.userId),
    username: comment.username,
    text: comment.text,
    createdAt: comment.createdAt,
  })),
  commentsCount: (post.comments || []).length,
  createdAt: post.createdAt,
  updatedAt: post.updatedAt,
});

export const listPublicFeed = async ({ page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;

  const [posts, total] = await Promise.all([
    Post.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Post.countDocuments(),
  ]);

  return {
    posts: posts.map(formatPost),
    pagination: {
      page,
      limit,
      total,
      hasMore: skip + posts.length < total,
    },
  };
};

export const createPostRecord = async ({ user, text, file }) => {
  const trimmedText = (text || '').trim();

  if (!trimmedText && !file) {
    throw new AppError('Post cannot be empty. Add text, an image, or both.', 400, 'EMPTY_POST');
  }

  let uploaded = { imageUrl: null, imagePublicId: null };
  if (file) {
    uploaded = await uploadImageBuffer(file.buffer);
  }

  try {
    const post = await Post.create({
      userId: user.userId,
      username: user.username,
      text: trimmedText,
      imageUrl: uploaded.imageUrl,
      imagePublicId: uploaded.imagePublicId,
    });

    return formatPost(post.toObject());
  } catch (err) {
    if (uploaded.imagePublicId) {
      await deleteImage(uploaded.imagePublicId);
    }
    throw err;
  }
};

export const likePostById = async ({ postId, user }) => {
  const updated = await Post.findOneAndUpdate(
    { _id: postId, 'likes.userId': { $ne: user.userId } },
    {
      $push: {
        likes: {
          userId: user.userId,
          username: user.username,
          createdAt: new Date(),
        },
      },
    },
    { new: true }
  ).lean();

  if (updated) {
    return { post: formatPost(updated), alreadyLiked: false };
  }

  const existing = await Post.findById(postId).lean();
  if (!existing) {
    throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');
  }

  return { post: formatPost(existing), alreadyLiked: true };
};

export const unlikePostById = async ({ postId, user }) => {
  const updated = await Post.findOneAndUpdate(
    { _id: postId },
    {
      $pull: {
        likes: { userId: user.userId },
      },
    },
    { new: true }
  ).lean();

  if (!updated) {
    throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');
  }

  return { post: formatPost(updated) };
};

export const addCommentToPost = async ({ postId, user, text }) => {
  const updated = await Post.findByIdAndUpdate(
    postId,
    {
      $push: {
        comments: {
          userId: user.userId,
          username: user.username,
          text,
          createdAt: new Date(),
        },
      },
    },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');
  }

  const formatted = formatPost(updated);
  const newComment = formatted.comments[formatted.comments.length - 1] || null;

  return { post: formatted, comment: newComment };
};
