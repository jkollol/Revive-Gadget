import { buildApp } from './app';
import { env } from './config/env';
import { logger } from './config/logger';

const app = buildApp();

const server = app.listen(env.port, () => {
  logger.info(`GadgetHub API listening on http://localhost:${env.port}`, {
    env: env.nodeEnv,
    clientOrigin: env.clientOrigin,
  });
});

async function shutdown(signal: string) {
  logger.info(`${signal} received — shutting down`);
  server.close(() => process.exit(0));
  // Force-exit after 10s if something hangs.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', { reason });
});
process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception', { message: err.message, stack: err.stack });
  process.exit(1);
});
