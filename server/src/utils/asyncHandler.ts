import type { NextFunction, Request, Response, RequestHandler } from 'express';

/**
 * Wraps an async controller so rejected promises flow into the error middleware
 * instead of crashing the process.
 */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
