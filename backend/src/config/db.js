import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';

const DEV_FALLBACK_DNS_SERVERS = ['1.1.1.1', '8.8.8.8'];

const isLoopbackDns = (server) =>
  server === '127.0.0.1' || server === '::1' || server.startsWith('127.');

const isSrvDnsFailure = (err) =>
  err?.syscall === 'querySrv' || /querySrv\s+(ECONNREFUSED|ETIMEOUT|ESERVFAIL)/i.test(err?.message || '');

const configureDnsForDevIfNeeded = () => {
  if (env.dnsServers.length > 0) {
    dns.setServers(env.dnsServers);
    return;
  }

  // On Windows, Node's c-ares resolver can default to loopback DNS (127.0.0.1),
  // which rejects Atlas SRV lookups in local development. Never override production DNS implicitly.
  if (!env.isProduction && env.mongodbUri.startsWith('mongodb+srv://')) {
    const currentServers = dns.getServers();
    if (currentServers.length > 0 && currentServers.every(isLoopbackDns)) {
      dns.setServers(DEV_FALLBACK_DNS_SERVERS);
      console.warn(
        '[Orbit] Loopback-only local DNS detected; using 1.1.1.1, 8.8.8.8 for Atlas SRV lookup in development.'
      );
    }
  }
};

export const connectDB = async () => {
  if (!env.mongodbUri) {
    throw new Error(
      'MONGODB_URI is missing or still uses placeholder credentials. Copy backend/.env.example to backend/.env and set a valid MongoDB Atlas connection string.'
    );
  }

  configureDnsForDevIfNeeded();
  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 8000,
    });
  } catch (err) {
    // Fallback once in non-production if local ISP/router DNS refuses SRV queries.
    if (
      !env.isProduction &&
      env.dnsServers.length === 0 &&
      env.mongodbUri.startsWith('mongodb+srv://') &&
      isSrvDnsFailure(err)
    ) {
      dns.setServers(DEV_FALLBACK_DNS_SERVERS);
      console.warn(
        '[Orbit] Local DNS SRV lookup failed; retrying Atlas connection with 1.1.1.1, 8.8.8.8 in development.'
      );
      await mongoose.connect(env.mongodbUri, {
        serverSelectionTimeoutMS: 8000,
      });
    } else {
      throw err;
    }
  }

  return mongoose.connection;
};

export const getDbStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
};
