import { logger } from '@/utils/logger';
import { createClient, RedisClientType } from 'redis';

let redisClient: RedisClientType | null = null;

export async function getRedisClient(): Promise<RedisClientType> {
  if (!redisClient) {
    redisClient = createClient({
      url:
        process.env.REDIS_URL ||
        `redis://${process.env.REDIS_HOST || '127.0.0.1'}:${process.env.REDIS_PORT || 6379}`,
      socket: {
        reconnectStrategy: function (retries) {
          return Math.min(retries * 50, 1000);
        },
      },
    });

    redisClient.on('error', function (err) {
      logger.error('❌ Redis Client Error:', err);
    });

    redisClient.on('connect', function () {
      logger.info('✅ Redis connected');
    });

    // Connect explicitly
    try {
      await redisClient.connect();
    } catch (err) {
      logger.error('❌ Redis failed to connect:', err);
    }
  }

  return redisClient;
}
