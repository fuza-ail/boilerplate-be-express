import { requireAuth } from '@/middlewares/authMiddleware';
import { validateBody } from '@/middlewares/validate';
import { MagicLinkRequestSchema, MagicLinkVerifySchema } from '@/modules/auth/auth.dto';
import { Router } from 'express';
import { AuthController } from './auth.controller';

const router = Router();

// Google OAuth routes
router.get('/user/google', AuthController.googleAuth);
router.get('/user/google/callback', AuthController.googleCallback);

// Magic link
router.post(
  '/user/magic-link/request',
  validateBody(MagicLinkRequestSchema),
  AuthController.requestMagicLink,
);
router.post(
  '/user/magic-link/verify',
  validateBody(MagicLinkVerifySchema),
  AuthController.verifyMagicLink,
);

// Admin
// router.get('/admin/login', (req, res) => {});

// Authentication routes
router.get('/me', requireAuth, AuthController.getCurrentUser);
router.post('/logout', AuthController.logout);
router.get('/check', AuthController.checkAuth);
// router.post('/reset-password', (req, res) => {});

export { router as authRoutes };
