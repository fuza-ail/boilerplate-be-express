import { RedisStore } from 'connect-redis';
import session from 'express-session';
import { getRedisClient } from './redis';

export const sessionMiddleware = async () => {
  const redisClient = await getRedisClient();
  const redisStore = new RedisStore({ client: redisClient });

  return session({
    store: redisStore,
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
  });
};
