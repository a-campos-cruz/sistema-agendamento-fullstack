import { Request, Response } from 'express';
import { z } from 'zod';
import { AuthService } from '../services/AuthService';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      const schema = z.object({
        name: z.string().min(2),
        email: z.string().email(),
        password: z.string().min(6),
        role: z.enum(['CLIENT', 'PROFESSIONAL']).default('CLIENT'),
      });

      const { name, email, password, role } = schema.parse(req.body);
      const user = await authService.register(name, email, password, role);
      return res.status(201).json(user);
    } catch (error: any) {
      return res.status(400).json({ error: error.message || 'Erro ao cadastrar usuário.' });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const schema = z.object({
        email: z.string().email(),
        password: z.string(),
      });

      const { email, password } = schema.parse(req.body);
      const result = await authService.login(email, password);
      return res.json(result);
    } catch (error: any) {
      return res.status(401).json({ error: error.message || 'Falha na autenticação.' });
    }
  }
}
