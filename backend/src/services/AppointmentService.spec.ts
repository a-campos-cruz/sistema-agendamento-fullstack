import { describe, it, expect, vi } from 'vitest';
import { AppointmentService } from './AppointmentService';
import { prisma } from '../lib/prisma';

describe('AppointmentService - Regras de Negócio (RN01 e RN02)', () => {
  it('deve bloquear agendamento com menos de 1 hora de antecedência (RN02)', async () => {
    const service = new AppointmentService();
    const pastOrNearDate = new Date(Date.now() + 10 * 60 * 1000);

    await expect(
      service.create({
        clientId: 'client-1',
        professionalId: 'prof-1',
        serviceId: 'serv-1',
        startDatetime: pastOrNearDate,
      })
    ).rejects.toThrow('antecedência mínima de 1 hora');
  });

  it('deve bloquear agendamento em horário já ocupado (RN01 - Overbooking)', async () => {
    const service = new AppointmentService();
    const futureDate = new Date(Date.now() + 3 * 60 * 60 * 1000);

    vi.spyOn(prisma.service, 'findUnique').mockResolvedValue({
      id: 'serv-1',
      name: 'Corte',
      description: null,
      duration_minutes: 30,
      price: 50 as any,
      professional_id: 'prof-1',
    });

    vi.spyOn(prisma, '$transaction').mockImplementation(async (callback: any) => {
      const txMock = {
        appointment: {
          findFirst: vi.fn().mockResolvedValue({ id: 'existing-appointment' }),
          create: vi.fn(),
        },
      };
      return callback(txMock);
    });

    await expect(
      service.create({
        clientId: 'client-2',
        professionalId: 'prof-1',
        serviceId: 'serv-1',
        startDatetime: futureDate,
      })
    ).rejects.toThrow('CONFLICT');
  });
});
