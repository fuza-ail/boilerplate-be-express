// src/modules/auth/auth.controller.ts
import { Request, Response } from 'express';

export class AuthController {
  static userMagicLinkSent(req: Request, res: Response) {
    const { email } = req.body;
    res.status(200).json({ success: true, message: `Verification email sent to ${email}` });
  }
}
