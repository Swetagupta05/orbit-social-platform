import { env } from '../config/env.js';
import { AppError } from './error.middleware.js';

/**
 * Lightweight fixed-window in-memory rate limiter with periodic and high-water
 * cleanup of expired entries so memory usage stays bounded.
 */
export const createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  max = 30,
  message,
  skipInTest = true,
  cleanupIntervalMs = Math.min(windowMs, 60_000),
  maxEntries = 10_000,
} = {}) => {
  const hits = new Map();

  const pruneExpired = (now = Date.now()) => {
    let removed = 0;
    for (const [key, record] of hits.entries()) {
      if (now > record.resetAt) {
        hits.delete(key);
        removed += 1;
      }
    }
    return removed;
  };

  const cleanupTimer = setInterval(() => {
    pruneExpired();
  }, cleanupIntervalMs);

  // Never keep the Node process alive solely for cleanup ticks.
  cleanupTimer.unref();

  const middleware = (req, res, next) => {
    if (skipInTest && env.nodeEnv === 'test') {
      return next();
    }

    const now = Date.now();
    if (hits.size >= maxEntries) {
      pruneExpired(now);
    }

    const key = req.ip || 'unknown';
    const record = hits.get(key);

    if (!record || now > record.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (record.count >= max) {
      const retryAfterSec = Math.ceil((record.resetAt - now) / 1000);
      res.set('Retry-After', String(Math.max(retryAfterSec, 1)));
      return next(
        new AppError(
          message || 'Too many requests. Please wait a moment and try again.',
          429,
          'RATE_LIMIT_EXCEEDED'
        )
      );
    }

    record.count += 1;
    return next();
  };

  middleware.pruneExpired = pruneExpired;
  middleware.stopCleanup = () => clearInterval(cleanupTimer);
  middleware.size = () => hits.size;

  return middleware;
};
