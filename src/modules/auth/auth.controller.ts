import { sanitizeAccount } from '@/utils/sanitizer';
import { NextFunction, Request, Response } from 'express';
import passport from 'passport';
import { AuthenticatedRequest } from '../../middlewares/authMiddleware';

export class AuthController {
  // Initiate Google OAuth
  static googleAuth(req: Request, res: Response, next: NextFunction) {
    passport.authenticate('google', {
      scope: ['profile', 'email'],
    })(req, res, next);
  }
  // Google OAuth callback
  static googleCallback(req: Request, res: Response, next: NextFunction) {
    passport.authenticate('google', {
      successRedirect: process.env.CLIENT_SUCCESS_URL!,
      failureRedirect: process.env.CLIENT_ERROR_URL!,
    })(req, res, next);
  }

  // Get current user
  static async getCurrentUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      console.log(req.user);
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Not authenticated',
        });
      }

      // Remove sensitive data using helper function
      const safeUser = sanitizeAccount(req.user);

      return res.status(200).json({
        success: true,
        data: {
          user: safeUser,
        },
      });
    } catch (error) {
      console.log('---------');
      return next(error);
    }
  }

  // Logout
  static async logout(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      req.logout((err) => {
        if (err) {
          return next(err);
        }

        req.session.destroy((err) => {
          if (err) {
            return next(err);
          }

          res.clearCookie('sessionId');
          res.json({
            success: true,
            message: 'Logged out successfully',
          });
        });
      });
    } catch (error) {
      return next(error);
    }
  }

  // Check authentication status
  static async checkAuth(req: AuthenticatedRequest, res: Response) {
    res.json({
      success: true,
      data: {
        isAuthenticated: req.isAuthenticated(),
        user: req.user
          ? {
              id: req.user.id,
              email: req.user.email,
              accountType: req.user.accountType,
              emailVerified: req.user.emailVerified,
            }
          : null,
      },
    });
  }
}
