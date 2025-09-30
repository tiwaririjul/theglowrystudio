import '../config/env.js';
import { connectMongo } from '../loaders/mongo.js';
import { initRedis } from '../loaders/redis.js';
import { logger } from '../utils/logger.js';

export async function bootstrap() {
  try {
    logger.info('Starting application bootstrap...');
    
    await connectMongo();
    await initRedis();
    
    logger.info('Application bootstrap completed successfully');
  } catch (error) {
    logger.error('Bootstrap failed:', error);
    process.exit(1);
  }
}


