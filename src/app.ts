import { sessionMiddleware } from '@/config/session';
import { applySecurityMiddleware } from '@/middlewares/security';
import express, { json } from 'express';
import morgan from 'morgan';
import passport from 'passport';
import { errorHandler } from './middlewares/errorHandler';
import { loggerMiddleware } from './middlewares/logging';

const app = express();

// Global middlewares
applySecurityMiddleware(app);
app.use(json());
app.use(morgan('dev'));
app.use(loggerMiddleware);
app.use(async (req, res, next) => {
  const session = await sessionMiddleware();
  session(req, res, next);
});

app.use(passport.initialize());
app.use(passport.session());

// Health endpoint
app.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// API routes
// app.use('/api/user');

// 404
app.use((_req, res) => res.status(404).json({ message: 'Not found' }));

// Error handler
app.use(errorHandler);

export default app;
