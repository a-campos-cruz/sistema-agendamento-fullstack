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
      body: JSON.stringify({ name, durationMinutes: Number(durationMinutes), price: Number(price) }),
    });
    alert('Serviço cadastrado!');
    setName('');
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <header className="flex justify-between items-center border-b pb-4">
        <h1 className="text-2xl font-bold">Painel do Profissional</h1>
        <a href="/" onClick={() => localStorage.clear()} className="text-sm text-red-600">Sair</a>
      </header>

      <section className="bg-white p-6 rounded-xl shadow-sm border">
        <h2 className="font-semibold text-lg mb-4">Cadastrar Novo Serviço</h2>
        <form onSubmit={handleCreateService} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Ex: Corte de Cabelo"
            className="border p-2 rounded-lg"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Duração (min)"
            className="border p-2 rounded-lg"
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(Number(e.target.value))}
            required
          />
          <input
            type="number"
            placeholder="Preço (R$)"
            className="border p-2 rounded-lg"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            required
          />
          <button className="bg-blue-600 text-white font-semibold rounded-lg py-2">
            Salvar Serviço
          </button>
        </form>
      </section>

      <section className="bg-white p-6 rounded-xl shadow-sm border space-y-3">
        <h2 className="font-semibold text-lg">Agenda de Clientes</h2>
        {appointments.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhum cliente agendado ainda.</p>
        ) : (
          appointments.map((app) => (
            <div key={app.id} className="p-4 border rounded-lg flex justify-between items-center">
              <div>
                <div className="font-bold">{app.client?.name} — {app.service?.name}</div>
                <div className="text-sm text-slate-500">
                  Horário: {new Date(app.start_datetime).toLocaleString('pt-BR')}
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-100 text-blue-800">
                {app.status}
              </span>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
