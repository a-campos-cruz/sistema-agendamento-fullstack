import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: 'CLIENT' | 'PROFESSIONAL';
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Token não fornecido.' });

  const [, token] = authHeader.split(' ');
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
      id: string;
      role: 'CLIENT' | 'PROFESSIONAL';
    };
    req.userId = decoded.id;
    req.userRole = decoded.role;
    return next();
  } catch {
    return res.status(401).json({ error: 'Token inválido.' });
  }
}
