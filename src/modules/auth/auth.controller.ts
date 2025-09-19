import { AuthService } from '@/modules/auth/auth.service';
import emailService from '@/services/email.service';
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
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Not authenticated',
        });
      }

      const { id, email, isActive, emailVerified, user } = req.user;

      return res.status(200).json({
        success: true,
        data: {
          account: {
            id,
            email,
            isActive,
            emailVerified,
            user: {
              id: user?.id,
              firstName: user?.firstName,
              lastName: user?.lastName,
              avatar: user?.avatar,
              creditBalance: user?.creditBalance,
              totalCreditEarned: user?.totalCreditsEarned,
              totalCreditSpent: user?.totalCreditsSpent,
            },
          },
        },
      });
    } catch (error) {
      return next(error);
    }
  }

  static async requestMagicLink(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      const clientIp = req.ip || req.connection.remoteAddress || '';

      const result = await AuthService.generateMagicLink(email);

      await emailService.sendMagicLink(result.email, result.magicToken);

      // Log the magic link generation attempt
      await AuthService.logLoginAttempt(email, true, clientIp, undefined, req.get('User-Agent'));

      res.json({
        success: true,
        message: 'Magic link sent to your email',
        data: {
          isNewUser: result.isNewUser,
        },
      });
    } catch (error: unknown) {
      next(error);
    }
  }

  // NEW: Verify magic link and login
  static async verifyMagicLink(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.body;
      const clientIp = req.ip || req.connection.remoteAddress || '';

      const account = await AuthService.verifyMagicLink(token);

      // Log successful login
      await AuthService.logLoginAttempt(
        account.email,
        true,
        clientIp,
        account.id,
        req.get('User-Agent'),
      );

      // Log the user in using Passport
      req.login(account, (err) => {
        if (err) {
          next(err);
        }

        const safeUser = sanitizeAccount(account);

        res.json({
          success: true,
          message: 'Successfully logged in',
          data: {
            user: safeUser,
            isNewUser: !account.user?.firstName, // Check if profile needs completion
          },
        });
      });
    } catch (error: unknown) {
      const clientIp = req.ip || req.connection.remoteAddress || '';
      await AuthService.logLoginAttempt(
        'unknown',
        false,
        clientIp,
        undefined,
        req.get('User-Agent'),
      );

      next(error);
    }
  }

  // NEW: Complete user profile (for new users after magic link)
  completeProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return next({
          status: 401,
          message: 'Not authenticated',
        });
      }

      const { firstName, lastName, timezone } = req.body;

      const updatedUser = await AuthService.updateUserProfile(req.user.id, {
        firstName,
        lastName,
        timezone,
      });

      res.json({
        success: true,
        message: 'Profile completed successfully',
        data: {
          user: updatedUser,
        },
      });
    } catch (error: unknown) {
      next(error);
    }
  };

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
