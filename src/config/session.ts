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
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    },
  });
};
