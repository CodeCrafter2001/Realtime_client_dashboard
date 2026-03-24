import { NextFunction, Request, Response } from 'express';
import { verifyAccessToken } from '../utils/jwt.js';

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) return res.status(401).json({ message: 'Missing access token' });

  try {
    const decoded = verifyAccessToken(token);
    req.user = { id: decoded.id, role: decoded.role as any, email: decoded.email };
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired access token' });
  }
};
