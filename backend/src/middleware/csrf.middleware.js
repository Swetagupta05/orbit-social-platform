import { env } from '../config/env.js';
import { AppError } from './error.middleware.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const buildAllowedOrigins = (origins, port, isProduction) => {
  const allowed = new Set(origins);
  if (!isProduction) {
    allowed.add(`http://localhost:${port}`);
    allowed.add(`http://127.0.0.1:${port}`);
  }
  return allowed;
};

/**
 * Protects cookie-authenticated state-changing endpoints against CSRF, including
 * production deployments where SameSite=None is required for cross-origin SPAs.
 */
export const createCsrfProtection = ({
  allowedOrigins = env.clientOrigins,
  port = env.port,
  isProduction = env.isProduction,
  cookieName = env.cookieName,
} = {}) => {
  const allowed = buildAllowedOrigins(allowedOrigins, port, isProduction);

  return (req, res, next) => {
    if (SAFE_METHODS.has(req.method)) {
      return next();
    }

    const origin = req.get('origin');
    if (origin !== undefined) {
      if (origin === 'null' || !allowed.has(origin)) {
        return next(
          new AppError('Cross-site request blocked: untrusted origin.', 403, 'CSRF_ORIGIN_REJECTED')
        );
      }
      return next();
    }

    const referer = req.get('referer');
    if (referer !== undefined) {
      try {
        const refererOrigin = new URL(referer).origin;
        if (!allowed.has(refererOrigin)) {
          return next(
            new AppError(
              'Cross-site request blocked: untrusted referer.',
              403,
              'CSRF_REFERER_REJECTED'
            )
          );
        }
        return next();
      } catch {
        return next(
          new AppError('Cross-site request blocked: invalid referer.', 403, 'CSRF_REFERER_INVALID')
        );
      }
    }

    const secFetchSite = req.get('sec-fetch-site');
    if (secFetchSite && secFetchSite !== 'same-origin') {
      return next(
        new AppError(
          'Cross-site request blocked: missing origin for browser fetch.',
          403,
          'CSRF_FETCH_SITE_REJECTED'
        )
      );
    }

    const hasAuthCookie = Boolean(req.cookies?.[cookieName]);
    if (isProduction && hasAuthCookie && !req.get('x-requested-with')) {
      return next(
        new AppError(
          'Cross-site request blocked: origin or X-Requested-With header required.',
          403,
          'CSRF_HEADER_REQUIRED'
        )
      );
    }

    return next();
  };
};

export const verifyCsrf = createCsrfProtection();
