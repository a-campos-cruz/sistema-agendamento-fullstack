'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '../lib/api';

export default function AuthPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'CLIENT' | 'PROFESSIONAL'>('CLIENT');
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await apiFetch('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password, role }),
        });
        alert('Cadastro realizado! Agora faça login.');
        setIsRegister(false);
        return;
      }

      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      router.push(data.user.role === 'PROFESSIONAL' ? '/painel' : '/agendar');
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <main className="flex items-center justify-center min-h-screen p-4">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md border border-slate-200">
        <h1 className="text-2xl font-bold text-center mb-2">AgendaFácil</h1>
        <p className="text-sm text-slate-500 text-center mb-6">
          {isRegister ? 'Crie sua conta para começar' : 'Acesse sua conta'}
        </p>

        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <>
              <input
                type="text"
                placeholder="Nome completo"
                className="w-full border p-2.5 rounded-lg"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <select
                className="w-full border p-2.5 rounded-lg bg-white"
                value={role}
                onChange={(e) => setRole(e.target.value as 'CLIENT' | 'PROFESSIONAL')}
              >
                <option value="CLIENT">Sou Cliente (Quero agendar)</option>
                <option value="PROFESSIONAL">Sou Profissional (Quero atender)</option>
              </select>
            </>
          )}

          <input
            type="email"
            placeholder="E-mail"
            className="w-full border p-2.5 rounded-lg"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Senha (mínimo 6 caracteres)"
            className="w-full border p-2.5 rounded-lg"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition"
          >
            {isRegister ? 'Cadastrar' : 'Entrar'}
          </button>
        </form>

        <button
          onClick={() => setIsRegister(!isRegister)}
          className="w-full text-sm text-blue-600 mt-4 hover:underline"
        >
          {isRegister ? 'Já tenho conta? Fazer login' : 'Não tem conta? Cadastre-se'}
        </button>
      </div>
    </main>
  );
}
