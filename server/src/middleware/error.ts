import type { ErrorRequestHandler, NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors';
import { env } from '../config/env';
import { logger } from '../config/logger';

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  void req;
  void _next;

  // Known operational errors → use the attached status.
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.statusCode,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
  }

  // Zod validation errors (defensive — services also pre-format them).
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: 400,
        message: 'Validation failed',
        details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      },
    });
  }

  // Prisma errors → map to clean 4xx where it makes sense.
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const mapped = mapPrismaError(err);
    return res.status(mapped.status).json({
      error: { code: mapped.status, message: mapped.message },
    });
  }

  // Unknown error → log full detail, return generic 500.
  logger.error('Unhandled error', {
    message: err.message,
    stack: env.isDev ? err.stack : undefined,
  });

  return res.status(500).json({
    error: {
      code: 500,
      message: env.isProd ? 'Internal server error' : err.message,
    },
  });
};

function mapPrismaError(err: Prisma.PrismaClientKnownRequestError): {
  status: number;
  message: string;
} {
  switch (err.code) {
    case 'P2002': {
      const target = (err.meta?.target as string[] | undefined)?.join(', ') ?? 'field';
      return { status: 409, message: `Duplicate value for: ${target}` };
    }
    case 'P2025':
      return { status: 404, message: 'Record not found' };
    default:
      return { status: 400, message: `Database error (${err.code})` };
  }
}

// These are referenced to keep imports tidy under strict TS.
void (0 as unknown as NextFunction);
void (0 as unknown as Request);
void (0 as unknown as Response);
