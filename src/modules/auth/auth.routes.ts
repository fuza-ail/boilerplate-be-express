// src/modules/auth/auth.routes.ts
import { validateBody } from '@/middlewares/validate';
import { AuthController } from '@/modules/auth/auth.controller';
import { Router } from 'express';
import { RequestMagicLinkDTO, VerifyMagicLinkDTO } from './auth.dto';

const router = Router();

router.post('/user/email', validateBody(RequestMagicLinkDTO), AuthController.sendUserMagicLink);

router.post(
  '/user/email-verify',
  validateBody(VerifyMagicLinkDTO),
  AuthController.verifyUserMagicLink,
);

export default router;
