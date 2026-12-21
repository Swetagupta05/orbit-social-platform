import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../middleware/error.middleware.js';
import { User } from './user.model.js';

const BCRYPT_ROUNDS = 12;

const parseDurationMs = (duration) => {
  const match = /^(\d+)([smhd])$/.exec(String(duration).trim());
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const value = Number(match[1]);
  const unitMs = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[match[2]];
  return value * unitMs;
};

export const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? 'none' : 'lax',
  path: '/',
  maxAge: parseDurationMs(env.jwtExpiresIn),
});

export const getClearCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? 'none' : 'lax',
  path: '/',
});

const signToken = (user) =>
  jwt.sign(
    {
      sub: String(user._id),
      username: user.username,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

const formatUser = (user) => ({
  id: String(user._id),
  username: user.username,
  email: user.email,
  createdAt: user.createdAt,
});

export const signupUser = async ({ username, email, password }) => {
  const existing = await User.findOne({ email }).select('_id').lean();
  if (existing) {
    throw new AppError('An account with this email already exists.', 409, 'EMAIL_IN_USE');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await User.create({
    username,
    email,
    passwordHash,
  });

  const token = signToken(user);
  return { user: formatUser(user), token };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const token = signToken(user);
  return { user: formatUser(user), token };
};

export const getUserById = async (userId) => {
  const user = await User.findById(userId).select('_id username email createdAt').lean();
  if (!user) {
    throw new AppError('User account not found.', 404, 'USER_NOT_FOUND');
  }
  return formatUser(user);
};
