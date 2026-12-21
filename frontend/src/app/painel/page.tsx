'use client';
import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';

export default function PainelProfissional() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [price, setPrice] = useState(50);

  async function loadAppointments() {
    const data = await apiFetch('/appointments');
    setAppointments(data);
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  async function handleCreateService(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch('/services', {
      method: 'POST',
      body: JSON.stringify({
        name,
        durationMinutes: Number(durationMinutes),
        price: Number(price),
      }),
    });
    alert('Serviço cadastrado!');
    setName('');
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <header className="flex justify-between items-center border-b pb-4">
        <h1 className="text-2xl font-bold">Painel do Profissional</h1>
        <a href="/" onClick={() => localStorage.clear()} className="text-sm text-red-600">
          Sair
        </a>
      </header>

      {/* Formulário: Cadastrar Novo Serviço */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Cadastrar Novo Serviço</h2>
        <form onSubmit={handleCreateService} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Nome do Serviço
            </label>
            <input
              type="text"
              placeholder="Ex: Corte de Cabelo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Duração (minutos)
            </label>
            <div className="relative">
              <input
                type="number"
                min="5"
                step="5"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <span className="absolute right-3 top-2 text-xs text-gray-400">min</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Valor (R$)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-xs text-gray-500">R$</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition cursor-pointer"
          >
            Salvar Serviço
          </button>
        </form>
      </div>

      {/* Listagem: Agenda de Clientes */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Agenda de Clientes</h2>

        {appointments.length === 0 ? (
          <p className="text-sm text-gray-500">Nenhum agendamento registrado ainda.</p>
        ) : (
          <div className="space-y-3">
            {appointments.map((apt: any) => {
                            const rawStart =
                apt.startDatetime ??
                apt.start_datetime ??
                apt.startTime ??
                apt.start_time ??
                apt.startDate ??
                apt.date ??
                apt.scheduledAt ??
                Object.entries(apt).find(
                  ([k, v]) =>
                    typeof v === 'string' &&
                    !k.toLowerCase().includes('created') &&
                    !k.toLowerCase().includes('updated') &&
                    !k.toLowerCase().includes('end') &&
                    /^\d{4}-\d{2}-\d{2}/.test(v)
                )?.[1];

              const startDate = rawStart ? new Date(rawStart) : null;

              const duration =
                apt.service?.durationMinutes ??
                apt.service?.duration_minutes ??
                apt.service?.duration;


              return (
                <div
                  key={apt.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition gap-2"
                >
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">
                      {apt.client?.name} — {apt.service?.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Horário:{' '}
                      {startDate && !isNaN(startDate.getTime())
                        ? startDate.toLocaleString('pt-BR')
                        : 'Horário não informado'}
                    </p>
                    {apt.service && (
                      <div className="flex items-center gap-3 mt-1.5 text-xs">
                        {duration ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-medium">
                            Duração: {duration} min
                          </span>
                        ) : null}
                        {apt.service.price !== undefined && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">
                            Valor:{' '}
                            {Number(apt.service.price).toLocaleString('pt-BR', {
                              style: 'currency',
                              currency: 'BRL',
                            })}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <span className="self-start sm:self-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                    {apt.status}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
