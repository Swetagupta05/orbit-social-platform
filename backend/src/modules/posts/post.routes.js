import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { createRateLimiter } from '../../middleware/rateLimit.middleware.js';
import { uploadPostImage } from '../../middleware/upload.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { addComment, createPost, getFeed, likePost, unlikePost } from './post.controller.js';
import {
  createCommentSchema,
  createPostBodySchema,
  feedQuerySchema,
  postIdParamsSchema,
} from './post.schema.js';

const router = Router();

const writeRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 30,
  message: 'You are posting too quickly. Please slow down a little.',
});

router.get('/', validate(feedQuerySchema, 'query'), getFeed);

router.post(
  '/',
  requireAuth,
  writeRateLimiter,
  uploadPostImage,
  validate(createPostBodySchema),
  createPost
);

router.post('/:id/like', requireAuth, validate(postIdParamsSchema, 'params'), likePost);
router.delete('/:id/like', requireAuth, validate(postIdParamsSchema, 'params'), unlikePost);

router.post(
  '/:id/comments',
  requireAuth,
  writeRateLimiter,
  validate(postIdParamsSchema, 'params'),
  validate(createCommentSchema),
  addComment
);

export default router;
