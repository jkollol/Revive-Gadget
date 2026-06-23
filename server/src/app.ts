import express, { Router } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { logger } from './config/logger';
import { apiLimiter } from './middleware/rateLimit';
import { errorHandler } from './middleware/error';
import { notFoundHandler } from './middleware/notFound';
import authRoutes from './modules/auth/auth.routes';
import productRoutes from './modules/products/products.routes';
import cartRoutes from './modules/cart/cart.routes';
import orderRoutes from './modules/orders/orders.routes';
import userRoutes from './modules/users/users.routes';

export function buildApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientOrigin.split(','),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(morgan(env.isDev ? 'dev' : 'combined', { stream: morganStream() }));
  app.use('/api', apiLimiter);

  // Health probe (load balancer / Docker).
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', uptime: process.uptime(), ts: Date.now() });
  });

  const api = Router();
  api.use('/auth', authRoutes);
  api.use('/products', productRoutes);
  api.use('/cart', cartRoutes);
  api.use('/orders', orderRoutes);
  api.use('/users', userRoutes);
  app.use('/api', api);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

function morganStream() {
  return { write: (msg: string) => logger.info(msg.trim()) };
}
