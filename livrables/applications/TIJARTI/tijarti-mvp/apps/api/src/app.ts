import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { errorMiddleware } from './middleware/error.middleware';
import { rateLimiter } from './middleware/rate-limit.middleware';
import { logger } from './utils/logger';

import { authRouter } from './modules/auth';
import { productRouter } from './modules/product';
import { inventoryRouter } from './modules/inventory';
import { saleRouter } from './modules/sale';
import { customerRouter } from './modules/customer';
import { authMiddleware } from './middleware/auth.middleware';
import { tenantMiddleware } from './middleware/tenant.middleware';

export function createApp(): Application {
  const app = express();

  app.use(helmet());
  app.use(cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use(rateLimiter);

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/v1/auth', authRouter);

  app.use(authMiddleware);
  app.use(tenantMiddleware);

  app.use('/api/v1/products', productRouter);
  app.use('/api/v1/inventory', inventoryRouter);
  app.use('/api/v1/sales', saleRouter);
  app.use('/api/v1/customers', customerRouter);

  app.use(errorMiddleware);

  logger.info('Application Express configurée');
  return app;
}
