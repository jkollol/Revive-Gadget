import rateLimit from 'express-rate-limit';

/** Generic API limiter — 100 requests / 15 min per IP. */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 429, message: 'Too many requests, please try again later.' } },
});

/** Stricter limiter on auth endpoints — 10 attempts / 10 min per IP. */
export const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 429, message: 'Too many auth attempts, please try again later.' } },
});
