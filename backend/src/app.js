import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { getDbStatus } from './config/db.js';
import { env, isCloudinaryConfigured } from './config/env.js';
import { verifyCsrf } from './middleware/csrf.middleware.js';
import { AppError, errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import authRoutes from './modules/auth/auth.routes.js';
import postRoutes from './modules/posts/post.routes.js';

const app = express();

app.set('trust proxy', 1);

app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.clientOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new AppError('Origin not allowed by CORS policy.', 403, 'CORS_BLOCKED'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Requested-With'],
  })
);

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(cookieParser());
app.use(verifyCsrf);

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Orbit API is running.',
    data: {
      status: 'ok',
      environment: env.nodeEnv,
      database: getDbStatus(),
      cloudinaryConfigured: isCloudinaryConfigured(),
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
