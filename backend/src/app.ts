import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import {
  errorHandler,
  notFoundHandler,
} from './middleware/error.middleware';
import { apiRateLimiter } from './middleware/rateLimit.middleware';
import { apiRouter } from './routes';

export function createApp(): Express {
  const app = express();

  // Respect X-Forwarded-* headers when deployed behind a reverse proxy.
  app.set('trust proxy', 1);

  app.use(helmet());
  const allowedOrigins = env.CORS_ORIGIN.split(',').map((origin) =>
    origin.trim().replace(/\/$/, '')
  );

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '16kb' }));
  app.use(express.urlencoded({ extended: false, limit: '16kb' }));
  app.use(cookieParser());

  app.use(env.API_PREFIX, apiRateLimiter, apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
