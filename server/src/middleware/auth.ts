import { Request, Response, NextFunction } from 'express';
import { verifyToken, JWTPayload } from '../utils/jwt';
import { ApiResponse } from '../../../shared/types';

export interface AuthRequest extends Request {
  user?: JWTPayload;
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const token = req.cookies.token || req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Authentication required',
      };
      res.status(401).json(response);
      return;
    }

    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      message: 'Invalid or expired token',
    };
    res.status(401).json(response);
  }
}

