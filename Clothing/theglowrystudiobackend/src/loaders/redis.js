import Redis from 'ioredis';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export let redisClient;

export async function initRedis() {
  try {
    if (redisClient) {
      logger.info('Redis already initialized');
      return redisClient;
    }
    
    redisClient = new Redis(env.redisUrl, env.redisTls ? { tls: {} } : {});
    
    redisClient.on('connect', () => {
      logger.info('Redis connected successfully');
    });
    
    redisClient.on('error', (err) => {
      logger.error('Redis connection error:', err);
    });
    
    await redisClient.ping();
    logger.info('Redis ping successful');
    return redisClient;
  } catch (error) {
    logger.error('Failed to initialize Redis:', error);
    throw error;
  }
}


