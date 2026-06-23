import jwt, { JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env';
import { unauthorized } from '../utils/errors';

export interface AccessTokenPayload extends JwtPayload {
  sub: string; // user id
  role: 'CUSTOMER' | 'ADMIN';
  email: string;
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessTtl,
  });
}

export function signRefreshToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshTtl,
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    return jwt.verify(token, env.jwt.accessSecret) as AccessTokenPayload;
  } catch {
    throw unauthorized('Invalid or expired access token');
  }
}

export function verifyRefreshToken(token: string): AccessTokenPayload {
  try {
    return jwt.verify(token, env.jwt.refreshSecret) as AccessTokenPayload;
  } catch {
    throw unauthorized('Invalid or expired refresh token');
  }
}
