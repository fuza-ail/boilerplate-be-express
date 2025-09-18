import { prisma } from '@/config/db';
import app from './app';
import { getRedisClient } from './config/redis';
import { logger } from './utils/logger';

const PORT = process.env.PORT ?? 5000;

async function main() {
  try {
    // 1. Connect to PostgreSQL
    await prisma.$connect();
    logger.info('✅ Database connected');

    // 2. Connect to Redis
    const redis = await getRedisClient();
    // optional: wait until Redis is ready
    redis.ping();
    logger.info('✅ Redis connected');

    // 3. Start Express server
    app.listen(PORT, () => {
      logger.info(`Environment: ${process.env.NODE_ENV}`);
      logger.info(`🚀 Server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    logger.error({ err: error });
    process.exit(1);
  }
}

main();
