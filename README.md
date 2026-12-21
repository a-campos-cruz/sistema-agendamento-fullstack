# Sistema de Gestão de Agendamentos Full Stack

Aplicação web Full Stack desenvolvida como Trabalho de Conclusão de Curso (TCC) na Pós-Graduação em Desenvolvimento Full Stack da **PUCRS**. O sistema centraliza o catálogo de serviços e o controle de horários, impedindo conflitos de agenda (*overbooking*) por meio de transações atômicas no banco de dados.
## Demonstração Online (Deploy)
* **Aplicação Web (Front-end - Vercel):** https://sistema-agendamento-fullstack.vercel.app
* **API REST (Back-end - Render):** https://sistema-agendamento-fullstack.onrender.com

> **Nota sobre o ambiente gratuito:** Como a API está hospedada no plano gratuito do Render, a primeira requisição após um período de inatividade pode levar cerca de 30 a 50 segundos para inicializar o servidor.

## Tecnologias Utilizadas
- **Front-end:** Next.js, React, TypeScript, Tailwind CSS
- **Back-end:** Node.js, Express, TypeScript, Zod, JWT
- **Banco de Dados:** PostgreSQL com Prisma ORM
- **Infraestrutura & Testes:** Docker, Docker Compose, Vitest

## Estrutura do Projeto (Monorepo)
```text
sistema-agendamento-fullstack/
├── backend/          # API RESTful em camadas (Controllers, Services, Routes, Prisma)
├── frontend/         # Interface web responsiva (Next.js App Router)
├── docker-compose.yml # Orquestração do banco PostgreSQL
└── README.md
```

## Principais Endpoints da API
- `POST /api/auth/register` — Cadastro de usuários (`CLIENT` ou `PROFESSIONAL`)
- `POST /api/auth/login` — Autenticação e geração de token JWT
- `GET /api/services` — Listagem pública de serviços disponíveis
- `POST /api/services` — Cadastro de serviços (Rota protegida: `PROFESSIONAL`)
- `POST /api/appointments` — Criação de agendamento com bloqueio de conflito (Rota protegida)
- `GET /api/appointments` — Listagem de agendamentos do usuário autenticado

## Como Executar Localmente

### Pré-requisitos
- Node.js (v20 ou superior)
- Docker e Docker Compose

### Passo a passo
1. **Suba o banco de dados PostgreSQL:**
   ```bash
   docker compose up -d
   ```

2. **Configure e inicie o Back-end:**
   ```bash
   cd backend
   npm install
   echo 'DATABASE_URL="file:./dev.db"' > .env
   echo 'JWT_SECRET="chave-secreta-local"' >> .env
   npx prisma db push
   npx tsx watch src/server.ts
   ```


3. **Execute os testes automatizados (opcional):**
   ```bash
   cd backend
   npx vitest run
   ```

4. **Inicie o Front-end (em outro terminal):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Acesse `http://localhost:3000` no navegador.

   > **Nota sobre o Banco de Dados:** A arquitetura oficial do projeto utiliza **PostgreSQL** via `docker-compose.yml`. Para execução local simplificada sem Docker, o `schema.prisma` está configurado com **SQLite** (`file:./dev.db`), mantendo total compatibilidade com as transações do Prisma ORM.

