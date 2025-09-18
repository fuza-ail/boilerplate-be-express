// src/modules/auth/auth.routes.ts
import { validateBody } from '@/middlewares/validate';
import { AuthController } from '@/modules/auth/auth.controller';
import { Account } from '@prisma/client';
import { Router } from 'express';
import passport from 'passport';
import { RequestMagicLinkDTO } from './auth.dto';

const router = Router();

router.post(
  '/user/email',
  validateBody(RequestMagicLinkDTO),
  (req, res, next) => {
    // This is the correct way to use passport.authenticate with a custom callback
    passport.authenticate(
      'magiclink',
      { action: 'requestToken' },
      (err: unknown, user: Account | false, info: { message?: string }) => {
        if (err) {
          return next(err); // Pass error to the next middleware
        }

        if (!user) {
          const message = info.message || 'Authentication failed';
          return res.status(401).json({ message });
        }

        return next();
      },
    )(req, res, next);
  },
  AuthController.userMagicLinkSent,
);

export default router;
