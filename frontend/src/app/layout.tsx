import React from 'react';

export const metadata = {
  title: 'Agendamento Full Stack - TCC PUCRS',
  description: 'Sistema de Gestão de Agendamentos',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <script src="https://tailwindcss.com"></script>
      </head>
      <body className="bg-slate-50 text-slate-900 min-h-screen">{children}</body>
    </html>
  );
}
