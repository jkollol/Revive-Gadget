import { ZodError, ZodSchema } from 'zod';
import { badRequest } from './errors';

/**
 * Validate `target` against `schema`. Throws 400 with a friendly message on failure.
 */
export function validate<T>(schema: ZodSchema<T>, target: unknown): T {
  const result = schema.safeParse(target);
  if (!result.success) {
    throw badRequest('Validation failed', formatZodError(result.error));
  }
  return result.data;
}

function formatZodError(error: ZodError): Array<{ path: string; message: string }> {
  return error.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }));
}
