import { PrismaClient } from '@prisma/client';
import { env } from './env';

/**
 * Single PrismaClient instance per process.
 * In dev we stash it on globalThis to survive tsx watch reloads.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: env.isDev ? ['warn', 'error'] : ['error'],
  });

if (env.isDev) {
  globalForPrisma.prisma = prisma;
}
