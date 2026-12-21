import {
  addCommentToPost,
  createPostRecord,
  likePostById,
  listPublicFeed,
  unlikePostById,
} from './post.service.js';

export const getFeed = async (req, res, next) => {
  try {
    const result = await listPublicFeed(req.query);
    return res.status(200).json({
      success: true,
      message: 'Public feed retrieved successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
};

export const createPost = async (req, res, next) => {
  try {
    const post = await createPostRecord({
      user: req.user,
      text: req.body.text,
      file: req.file,
    });
    return res.status(201).json({
      success: true,
      message: 'Post published successfully.',
      data: { post },
    });
  } catch (err) {
    return next(err);
  }
};

export const likePost = async (req, res, next) => {
  try {
    const { post, alreadyLiked } = await likePostById({
      postId: req.params.id,
      user: req.user,
    });
    return res.status(200).json({
      success: true,
      message: alreadyLiked ? 'Post already liked.' : 'Post liked.',
      data: { post },
    });
  } catch (err) {
    return next(err);
  }
};

export const unlikePost = async (req, res, next) => {
  try {
    const { post } = await unlikePostById({
      postId: req.params.id,
      user: req.user,
    });
    return res.status(200).json({
      success: true,
      message: 'Post unliked.',
      data: { post },
    });
  } catch (err) {
    return next(err);
  }
};

export const addComment = async (req, res, next) => {
  try {
    const result = await addCommentToPost({
      postId: req.params.id,
      user: req.user,
      text: req.body.text,
    });
    return res.status(201).json({
      success: true,
      message: 'Comment added successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
};
