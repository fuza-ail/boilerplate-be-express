import { magicLinkStrategy } from '@/config/passport';
import { sessionMiddleware } from '@/config/session';
import authRoutes from '@/modules/auth/auth.routes';
import express from 'express';
import morgan from 'morgan';
import passport from 'passport';
import { errorHandler } from './middlewares/errorHandler';
import { loggerMiddleware } from './middlewares/logging';
import { applySecurityMiddleware } from './middlewares/security';

const app = express();

// Apply security middlewares first
applySecurityMiddleware(app);

// Body parser (must be **before** routes)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger
app.use(morgan('dev'));
app.use(loggerMiddleware);

// Initialize session (await at startup)
export async function initApp() {
  const session = await sessionMiddleware();
  app.use(session);

  // Passport
  app.use(passport.initialize());
  app.use(passport.session());
  passport.use(magicLinkStrategy);

  // Routes
  app.use('/api/auth', authRoutes);

  // Health check
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  // 404
  app.use((_req, res) => res.status(404).json({ success: false, message: 'Not found' }));

  // Error handler
  app.use(errorHandler);

  return app;
}
