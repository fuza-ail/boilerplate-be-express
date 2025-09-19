import { Account, Admin, User } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';

export interface AuthenticatedUser extends Account {
  user?: User | null;
  admin?: Admin | null;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required',
    });
  }
  return next();
}

export function requireUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.isAuthenticated() || !req.user?.user) {
    return res.status(401).json({
      success: false,
      message: 'User authentication required',
    });
  }
  return next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.isAuthenticated() || !req.user?.admin) {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }
  return next();
}
