import { env } from '../../config/env.js';
import {
  getClearCookieOptions,
  getCookieOptions,
  getUserById,
  loginUser,
  signupUser,
} from './auth.service.js';

export const signup = async (req, res, next) => {
  try {
    const { user, token } = await signupUser(req.body);
    res.cookie(env.cookieName, token, getCookieOptions());
    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { user, token } = await loginUser(req.body);
    res.cookie(env.cookieName, token, getCookieOptions());
    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
};

export const logout = (req, res) => {
  res.clearCookie(env.cookieName, getClearCookieOptions());
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
    data: null,
  });
};

export const getMe = async (req, res, next) => {
  try {
    const user = await getUserById(req.user.userId);
    return res.status(200).json({
      success: true,
      message: 'Authenticated user retrieved.',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
};
