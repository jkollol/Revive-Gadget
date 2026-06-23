import type { NextFunction, Request, Response, RequestHandler } from 'express';
import { verifyAccessToken } from '../services/tokenService';
import { env } from '../config/env';
import { unauthorized } from '../utils/errors';

export interface RequestUser {
  id: string;
  role: 'CUSTOMER' | 'ADMIN';
  email: string;
}

// Merge `user` onto Express's Request type.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: RequestUser;
    }
  }
}

/**
 * Extract a Bearer access token from the Authorization header and attach the
 * decoded user to `req.user`. Throws 401 if missing/invalid.
 */
export const requireAuth: RequestHandler = (req: _Request, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(unauthorized('Authentication required'));
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifyAccessToken(token);
  req.user = { id: payload.sub, role: payload.role, email: payload.email };
  next();
};

/**
 * Require an authenticated user AND a specific role.
 */
export const requireRole =
  (role: 'ADMIN' | 'CUSTOMER'): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) return next(unauthorized('Authentication required'));
    if (req.user.role !== role) {
      return next(unauthorized(`This action requires ${role} role`));
    }
    next();
  };

export const requireAdmin = requireRole('ADMIN');

/** Read the refresh token from the httpOnly cookie. */
export function readRefreshTokenFromCookie(req: Request): string | undefined {
  return req.cookies?.[env.jwt.refreshCookieName];
}

type _Request = Request;
type _Res = Response;
type _Next = NextFunction;
void (0 as unknown as _Res);
void (0 as unknown as _Next);
