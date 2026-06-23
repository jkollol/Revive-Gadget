import type { CookieOptions, Request, Response } from 'express';
import { env } from '../../config/env';
import { asyncHandler } from '../../utils/asyncHandler';
import { validate } from '../../utils/validate';
import { readRefreshTokenFromCookie } from '../../middleware/auth';
import { badRequest, unauthorized } from '../../utils/errors';
import * as authService from './auth.service';
import { loginSchema, refreshSchema, registerSchema } from './auth.dto';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const input = validate(registerSchema, req.body);
  const result = await authService.register(input);
  setRefreshCookie(res, result.refreshToken);
  res.status(201).json(result);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const input = validate(loginSchema, req.body);
  const result = await authService.login(input);
  setRefreshCookie(res, result.refreshToken);
  res.json(result);
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  validate(refreshSchema, req.body);
  const token = readRefreshTokenFromCookie(req) ?? (req.body?.refreshToken as string | undefined);
  if (!token) throw badRequest('Refresh token missing');
  const result = await authService.refresh(token);
  setRefreshCookie(res, result.refreshToken);
  res.json(result);
});

export const logout = (_req: Request, res: Response) => {
  clearRefreshCookie(res);
  res.json({ message: 'Logged out' });
};

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw unauthorized('Not authenticated');
  const profile = await authService.getProfile(req.user.id);
  res.json({ data: profile });
});

function setRefreshCookie(res: Response, token: string) {
  res.cookie(env.jwt.refreshCookieName, token, refreshCookieOptions());
}

function clearRefreshCookie(res: Response) {
  res.clearCookie(env.jwt.refreshCookieName, refreshCookieOptions());
}

function refreshCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'strict' : 'lax',
    path: '/api/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days (matches refresh TTL)
  };
}
