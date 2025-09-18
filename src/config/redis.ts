import { logger } from '@/utils/logger';
import { createClient, RedisClientType } from 'redis';

let redisClient: RedisClientType | null = null;

export const getRedisClient = (): RedisClientType => {
  if (!redisClient) {
    redisClient = createClient({
      url:
        process.env.REDIS_URL ||
        `redis://${process.env.REDIS_HOST || '127.0.0.1'}:${process.env.REDIS_PORT || 6379}`,
      socket: {
        reconnectStrategy: (retries) => Math.min(retries * 50, 1000), // retry strategy
      },
    });

    redisClient.on('error', (err) => logger.error('❌ Redis Client Error:', err));
    redisClient.on('connect', () => logger.info('✅ Redis connected'));

    // Connect immediately
    (async () => {
      try {
        await redisClient?.connect();
      } catch (err) {
        logger.error('❌ Redis failed to connect:', err);
      }
    })();
  }

  return redisClient;
};
