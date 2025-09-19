// src/middleware/security.ts
import cors from 'cors';
import { Express } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';

export function applySecurityMiddleware(app: Express) {
  // 1. Set secure HTTP headers
  app.use(helmet());

  // 2. Enable CORS (restrict origins in production!)
  app.use(
    cors({
      origin: process.env.CLIENT_URL,
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true,
    }),
  );

  // 3. Rate limiting (prevent brute-force attacks)
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // limit each IP
    message: 'Too many requests, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use(limiter);

  // 4. Basic input size limit (prevent DOS with huge payloads)
  app.use((req, res, next) => {
    const contentLength = parseInt(req.headers['content-length'] || '0', 10);
    if (contentLength > 1e6) {
      // 1MB
      return res.status(413).json({ error: 'Payload too large' });
    }
    return next();
  });
}
