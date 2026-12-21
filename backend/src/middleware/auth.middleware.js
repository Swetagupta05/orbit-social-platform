import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../modules/auth/user.model.js';
import { AppError } from './error.middleware.js';

export const requireAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.[env.cookieName];
    if (!token) {
      return next(new AppError('Authentication required. Please log in.', 401, 'UNAUTHORIZED'));
    }

    const payload = jwt.verify(token, env.jwtSecret);
    if (!payload?.sub) {
      return next(new AppError('Invalid authentication token.', 401, 'INVALID_TOKEN'));
    }

    const user = await User.findById(payload.sub).select('_id username email').lean();
    if (!user) {
      return next(new AppError('User account no longer exists.', 401, 'USER_NOT_FOUND'));
    }

    req.user = {
      userId: user._id,
      username: user.username,
      email: user.email,
    };

    return next();
  } catch (err) {
    return next(err);
  }
};
