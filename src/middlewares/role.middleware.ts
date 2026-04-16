import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';

export const roleMiddleware = (roles: string[]) => (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user?.role || !roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Forbidden' });
  }
  return next();
};
