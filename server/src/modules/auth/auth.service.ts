import bcrypt from 'bcryptjs';
import { prisma } from '../../config/prisma';
import { conflict, unauthorized } from '../../utils/errors';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../../services/tokenService';

export interface AuthResult {
  user: {
    id: string;
    email: string;
    fullName: string;
    role: 'CUSTOMER' | 'ADMIN';
  };
  accessToken: string;
  refreshToken: string;
}

export async function register(input: {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}): Promise<AuthResult> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw conflict('An account with this email already exists');

  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await prisma.user.create({
    data: {
      email: input.email.toLowerCase(),
      passwordHash,
      fullName: input.fullName,
      phone: input.phone,
      role: 'CUSTOMER',
      // Provision an empty cart so GET /cart works out of the box.
      cart: { create: {} },
    },
    select: { id: true, email: true, fullName: true, role: true },
  });

  return issueTokens(user);
}

export async function login(input: { email: string; password: string }): Promise<AuthResult> {
  const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (!user || !user.isActive) throw unauthorized('Invalid credentials');

  const ok = await bcrypt.compare(input.password, user.passwordHash);
  if (!ok) throw unauthorized('Invalid credentials');

  return issueTokens({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  });
}

export async function refresh(refreshToken: string): Promise<AuthResult> {
  const payload = verifyRefreshToken(refreshToken);
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || !user.isActive) throw unauthorized('Invalid refresh token');

  return issueTokens({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  });
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      phone: true,
      isActive: true,
      createdAt: true,
      addresses: true,
    },
  });
  if (!user) throw unauthorized('User not found');
  return user;
}

async function issueTokens(user: {
  id: string;
  email: string;
  fullName: string;
  role: 'CUSTOMER' | 'ADMIN';
}): Promise<AuthResult> {
  const payload = { sub: user.id, role: user.role, email: user.email };
  return {
    user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}
