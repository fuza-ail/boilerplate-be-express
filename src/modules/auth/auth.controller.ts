// auth.controller.ts
import { Account } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import passport from 'passport';

export class AuthController {
  static async verifyUserMagicLink(req: Request, res: Response, next: NextFunction) {
    passport.authenticate(
      'magiclink',
      { action: 'acceptToken' },
      (_err: unknown, user: Account | false, info: { message?: string }) => {
        if (!user) {
          return next({ message: info?.message });
        }
        return res.status(200).json({ message: 'Email verified', success: true });
      },
    )(req, res, next);
  }

  static sendUserMagicLink(req: Request, res: Response, next: NextFunction) {
    passport.authenticate(
      'magiclink',
      { action: 'requestToken' },
      (err: unknown, _user: Account | false, _info: { message?: string }) => {
        if (err) return next({ message: 'Error sending magic link' });
      },
    )(req, res, () => {
      return res
        .status(200)
        .json({ message: `Magic link sent to ${req.body.email}`, success: true });
    });
  }
}
