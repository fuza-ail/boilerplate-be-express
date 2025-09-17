import { applySecurityMiddleware } from '@/middlewares/security';
import express, { json } from 'express';
import morgan from 'morgan';
import { errorHandler } from './middlewares/errorHandler';
import { loggerMiddleware } from './middlewares/logging';
import authRoutes from './modules/auth/auth.routes';

const app = express();

// Global middlewares
applySecurityMiddleware(app);
app.use(json());
app.use(morgan('dev'));
app.use(loggerMiddleware);

// Health endpoint
app.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// API routes
app.use('/api/auth', authRoutes);

// 404
app.use((_req, res) => res.status(404).json({ message: 'Not found' }));

// Error handler
app.use(errorHandler);

export default app;
