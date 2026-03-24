import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const signAccessToken = (payload: object) =>
  jwt.sign(payload, env.accessSecret, { expiresIn: '15m' });

export const signRefreshToken = (payload: object) =>
  jwt.sign(payload, env.refreshSecret, { expiresIn: '7d' });

export const verifyAccessToken = (token: string) =>
  jwt.verify(token, env.accessSecret) as { id: string; role: string; email: string };

export const verifyRefreshToken = (token: string) =>
  jwt.verify(token, env.refreshSecret) as { id: string; role: string; email: string };
