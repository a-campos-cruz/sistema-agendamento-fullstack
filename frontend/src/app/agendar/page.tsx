'use client';
import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';

export default function AgendarPage() {
  const [services, setServices] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [dateTime, setDateTime] = useState('');
  const [message, setMessage] = useState('');

  async function loadData() {
    const [srvData, appData] = await Promise.all([
      apiFetch('/services'),
      apiFetch('/appointments'),
    ]);
    setServices(srvData);
    setAppointments(appData);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    try {
      await apiFetch('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          professionalId: selectedService.professional_id,
          serviceId: selectedService.id,
          startDatetime: new Date(dateTime).toISOString(),
        }),
      });
      setMessage('Agendamento confirmado com sucesso!');
      setDateTime('');
      loadData();
    } catch (err: any) {
      setMessage(`Erro: ${err.message}`);
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-8">
      <header className="flex justify-between items-center border-b pb-4">
        <h1 className="text-2xl font-bold">Novo Agendamento</h1>
        <a href="/" onClick={() => localStorage.clear()} className="text-sm text-red-600">Sair</a>
      </header>

      {message && <div className="p-3 rounded bg-blue-50 border border-blue-200 text-sm">{message}</div>}

      <section className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
        <h2 className="font-semibold text-lg">1. Escolha o Serviço</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {services.map((srv) => (
            <button
              key={srv.id}
              onClick={() => setSelectedService(srv)}
              className={`p-4 border rounded-lg text-left transition ${
                selectedService?.id === srv.id ? 'border-blue-600 bg-blue-50' : 'hover:bg-slate-50'
              }`}
            >
              <div className="font-bold">{srv.name}</div>
              <div className="text-sm text-slate-500">
                Profissional: {srv.professional?.name} • {srv.duration_minutes} min
              </div>
              <div className="text-blue-600 font-semibold mt-1">R$ {Number(srv.price).toFixed(2)}</div>
            </button>
          ))}
        </div>

        {selectedService && (
          <form onSubmit={handleBook} className="pt-4 border-t space-y-4">
            <h2 className="font-semibold text-lg">2. Escolha Data e Horário</h2>
            <input
              type="datetime-local"
              className="border p-2.5 rounded-lg w-full"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              required
            />
            <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-lg font-semibold">
              Confirmar Reserva
            </button>
          </form>
        )}
      </section>

      <section className="bg-white p-6 rounded-xl shadow-sm border space-y-3">
        <h2 className="font-semibold text-lg">Meus Agendamentos</h2>
        {appointments.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhum agendamento encontrado.</p>
        ) : (
          appointments.map((app) => (
            <div key={app.id} className="p-3 border rounded-lg flex justify-between items-center">
              <div>
                <div className="font-semibold">{app.service?.name}</div>
                <div className="text-sm text-slate-500">
                  {new Date(app.start_datetime).toLocaleString('pt-BR')}
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded bg-green-100 text-green-800">
                {app.status}
              </span>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
