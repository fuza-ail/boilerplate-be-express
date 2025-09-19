import { requireAuth } from '@/middlewares/authMiddleware';
import { Router } from 'express';
import { AuthController } from './auth.controller';

const router = Router();

// Google OAuth routes
router.get('/google', AuthController.googleAuth);
router.get('/google/callback', AuthController.googleCallback);

// Authentication routes
router.get('/me', requireAuth, AuthController.getCurrentUser);
router.post('/logout', AuthController.logout);
router.get('/check', AuthController.checkAuth);

export { router as authRoutes };
