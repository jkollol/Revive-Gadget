/**
 * Minimal structured logger. Swappable for pino/winston later.
 * In prod we emit JSON-ish lines; in dev we keep it human-readable.
 */
type Level = 'info' | 'warn' | 'error' | 'debug';

function emit(level: Level, message: string, meta?: Record<string, unknown>) {
  const ts = new Date().toISOString();
  const payload = meta ? ` ${JSON.stringify(meta)}` : '';
  if (level === 'error') {
    // eslint-disable-next-line no-console
    console.error(`[${ts}] ${level.toUpperCase()} ${message}${payload}`);
  } else {
    // eslint-disable-next-line no-console
    console.log(`[${ts}] ${level.toUpperCase()} ${message}${payload}`);
  }
}

export const logger = {
  info: (msg: string, meta?: Record<string, unknown>) => emit('info', msg, meta),
  warn: (msg: string, meta?: Record<string, unknown>) => emit('warn', msg, meta),
  error: (msg: string, meta?: Record<string, unknown>) => emit('error', msg, meta),
  debug: (msg: string, meta?: Record<string, unknown>) => {
    if (process.env.NODE_ENV !== 'production') emit('debug', msg, meta);
  },
};
