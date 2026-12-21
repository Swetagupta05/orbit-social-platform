import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const PLACEHOLDER_VALUES = new Set([
  '',
  'your_cloud_name',
  'your_api_key',
  'your_api_secret',
  'replace-with-a-strong-random-secret-at-least-32-chars',
]);

const isPlaceholder = (value) =>
  !value ||
  PLACEHOLDER_VALUES.has(value.trim()) ||
  value.trim().startsWith('replace-with-') ||
  value.includes('<username>');

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  MONGODB_URI: z.string().optional().default(''),
  JWT_SECRET: z.string().optional().default(''),
  JWT_EXPIRES_IN: z.string().min(1).default('7d'),
  COOKIE_NAME: z.string().min(1).default('orbit_token'),
  CLIENT_URL: z.string().min(1).default('http://localhost:5173'),
  DNS_SERVERS: z.string().optional().default(''),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const raw = parsed.data;

if (raw.NODE_ENV === 'production') {
  if (isPlaceholder(raw.MONGODB_URI)) {
    throw new Error('MONGODB_URI must be configured in production.');
  }
  if (isPlaceholder(raw.JWT_SECRET) || raw.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production.');
  }
}

const devFallbackSecret = 'orbit-dev-only-jwt-secret-change-before-production';

export const env = {
  port: raw.PORT,
  nodeEnv: raw.NODE_ENV,
  isProduction: raw.NODE_ENV === 'production',
  mongodbUri: isPlaceholder(raw.MONGODB_URI) ? '' : raw.MONGODB_URI,
  jwtSecret: isPlaceholder(raw.JWT_SECRET) ? devFallbackSecret : raw.JWT_SECRET,
  jwtExpiresIn: raw.JWT_EXPIRES_IN,
  cookieName: raw.COOKIE_NAME,
  clientOrigins: raw.CLIENT_URL.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  dnsServers: raw.DNS_SERVERS.split(',')
    .map((server) => server.trim())
    .filter(Boolean),
  cloudinary: {
    cloudName: isPlaceholder(raw.CLOUDINARY_CLOUD_NAME) ? '' : raw.CLOUDINARY_CLOUD_NAME,
    apiKey: isPlaceholder(raw.CLOUDINARY_API_KEY) ? '' : raw.CLOUDINARY_API_KEY,
    apiSecret: isPlaceholder(raw.CLOUDINARY_API_SECRET) ? '' : raw.CLOUDINARY_API_SECRET,
  },
};

export const isCloudinaryConfigured = () =>
  Boolean(env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret);
