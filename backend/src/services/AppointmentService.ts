import { prisma } from '../lib/prisma';

interface CreateAppointmentInput {
  clientId: string;
  professionalId: string;
  serviceId: string;
  startDatetime: Date;
}

export class AppointmentService {
  async create({ clientId, professionalId, serviceId, startDatetime }: CreateAppointmentInput) {
    const now = new Date();
    const minAllowedTime = new Date(now.getTime() + 60 * 60 * 1000);
    if (startDatetime < minAllowedTime) {
      throw new Error('O agendamento deve ter antecedência mínima de 1 hora.');
    }

    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) throw new Error('Serviço não encontrado.');

    const endDatetime = new Date(startDatetime.getTime() + service.duration_minutes * 60 * 1000);

    return await prisma.$transaction(async (tx) => {
      const conflict = await tx.appointment.findFirst({
        where: {
          professional_id: professionalId,
          status: 'CONFIRMED',
          AND: [
            { start_datetime: { lt: endDatetime } },
            { end_datetime: { gt: startDatetime } },
          ],
        },
      });

      if (conflict) {
        throw new Error('CONFLICT: Horário já ocupado para este profissional.');
      }

      return await tx.appointment.create({
        data: {
          client_id: clientId,
          professional_id: professionalId,
          service_id: serviceId,
          start_datetime: startDatetime,
          end_datetime: endDatetime,
          status: 'CONFIRMED',
        },
      });
    });
  }

  async listByUser(userId: string, role: 'CLIENT' | 'PROFESSIONAL') {
    return await prisma.appointment.findMany({
      where: role === 'CLIENT' ? { client_id: userId } : { professional_id: userId },
      include: { service: true, client: { select: { name: true, email: true } } },
      orderBy: { start_datetime: 'asc' },
    });
  }
}
