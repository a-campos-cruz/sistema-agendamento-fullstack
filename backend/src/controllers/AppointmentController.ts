import { Response } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../middlewares/authMiddleware';
import { AppointmentService } from '../services/AppointmentService';
import { prisma } from '../lib/prisma';

const appointmentService = new AppointmentService();

export class AppointmentController {
  async create(req: AuthRequest, res: Response) {
    try {
      const schema = z.object({
        professionalId: z.string().uuid(),
        serviceId: z.string().uuid(),
        startDatetime: z.string().datetime(),
      });

      const { professionalId, serviceId, startDatetime } = schema.parse(req.body);
      const appointment = await appointmentService.create({
        clientId: req.userId!,
        professionalId,
        serviceId,
        startDatetime: new Date(startDatetime),
      });

      return res.status(201).json(appointment);
    } catch (error: any) {
      if (error.message?.startsWith('CONFLICT')) {
        return res.status(409).json({ error: error.message });
      }
      return res.status(400).json({ error: error.message || 'Erro ao criar agendamento.' });
    }
  }

  async list(req: AuthRequest, res: Response) {
    const appointments = await appointmentService.listByUser(req.userId!, req.userRole!);
    return res.json(appointments);
  }

  async createService(req: AuthRequest, res: Response) {
    if (req.userRole !== 'PROFESSIONAL') {
      return res.status(403).json({ error: 'Apenas profissionais podem cadastrar serviços.' });
    }

    const schema = z.object({
      name: z.string().min(2),
      description: z.string().optional(),
      durationMinutes: z.number().int().positive(),
      price: z.number().positive(),
    });

    const data = schema.parse(req.body);
    const service = await prisma.service.create({
      data: {
        name: data.name,
        description: data.description,
        duration_minutes: data.durationMinutes,
        price: data.price,
        professional_id: req.userId!,
      },
    });

    return res.status(201).json(service);
  }

  async listServices(_req: AuthRequest, res: Response) {
    const services = await prisma.service.findMany({
      include: { professional: { select: { id: true, name: true } } },
    });
    return res.json(services);
  }
}
