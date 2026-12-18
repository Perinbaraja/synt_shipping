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
import { tenantService } from './services/tenant.service';

export function createApp(): Express {
  const app = express();

  // Respect X-Forwarded-* headers when deployed behind a reverse proxy.
  app.set('trust proxy', 1);

  app.use(helmet());
  const staticOrigins = new Set(
    env.CORS_ORIGIN.split(',').map((origin) =>
      origin.trim().replace(/\/$/, '')
    )
  );

  app.use(
    cors({
      origin: (requestOrigin, callback) => {
        if (!requestOrigin) {
          callback(null, true);
          return;
        }

        const normalizedOrigin = requestOrigin.trim().replace(/\/$/, '');
        if (staticOrigins.has(normalizedOrigin)) {
          callback(null, true);
          return;
        }

        let hostname = '';
        try {
          hostname = new URL(normalizedOrigin).hostname.toLowerCase();
        } catch {
          callback(new Error('Invalid CORS origin'));
          return;
        }

        if (
          env.NODE_ENV !== 'production' &&
          (hostname === 'localhost' ||
            hostname.endsWith('.localhost') ||
            hostname === '127.0.0.1')
        ) {
          callback(null, true);
          return;
        }

        void tenantService
          .isAllowedTenantDomain(hostname)
          .then((allowed) => {
            if (allowed) {
              callback(null, true);
            } else {
              callback(
                new Error(`Origin ${normalizedOrigin} is not allowed by CORS`)
              );
            }
          })
          .catch(() => {
            callback(new Error('CORS origin verification failed'));
          });
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Tenant-Domain'],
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
