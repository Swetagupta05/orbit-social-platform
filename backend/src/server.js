import app from './app.js';
import { connectDB } from './config/db.js';
import { env, isCloudinaryConfigured } from './config/env.js';

const startServer = async () => {
  try {
    await connectDB();
    console.log('[Orbit] Connected to MongoDB.');

    if (!isCloudinaryConfigured()) {
      console.warn(
        '[Orbit] Cloudinary credentials not configured. Text-only posts are active; image uploads will return 503.'
      );
    }

    const server = app.listen(env.port, () => {
      console.log(`[Orbit] Server listening on port ${env.port} (${env.nodeEnv})`);
    });

    const shutdown = (signal) => {
      console.log(`[Orbit] Received ${signal}. Closing HTTP server...`);
      server.close(() => {
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error(`[Orbit] Startup aborted: ${err.message}`);
    process.exit(1);
  }
};

startServer();
