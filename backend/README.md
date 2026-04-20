# EcoTrash Backend (MySQL + Hostinger)

## Requisitos

- Node.js 20+
- Banco MySQL provisionado na Hostinger

## Setup rapido

```bash
cp .env.example .env
npm install
npm run test:db
npm run start
```

## Scripts

- `npm run dev`: sobe API em modo desenvolvimento.
- `npm run start`: sobe API em modo normal.
- `npm run test:db`: valida conexao com o banco remoto.
- `npm run benchmark:db`: mede tempo de queries principais.
- `npm run migrate:auth`: cria/atualiza tabelas de auth e auditoria.
- `npm run test:auth-flow`: teste de integração básico do fluxo OAuth Google.

## Endpoints

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/google`
- `GET /api/auth/me`
- `GET /api/categories`
- `GET /api/points`
- `GET /api/points/:id`
- `POST /api/points`
- `GET /api/points/me/list`
- `PATCH /api/points/:id/approve` (admin)
- `PATCH /api/points/:id/reject` (admin)
- `PUT /api/points/:id`
- `DELETE /api/points/:id`
- `GET /api/admin/pending-points` (admin)
- `GET /api/admin/audit-logs` (admin)

## Regras de acesso

- Login/cadastro de usuário: apenas via Google OAuth.
- Apenas usuário autenticado pode criar ponto.
- Todo ponto novo entra em `pending`.
- Somente admin aprova/rejeita ponto.
- Listagem pública retorna apenas `approved`.
- Todas as ações críticas geram log em `audit_logs`.

## Usuário admin inicial (seed)

- Email: `admin@ecotrash.app`
- Senha: `Admin@1234`
- Trocar senha imediatamente em ambiente real.

## Configuracao OAuth Google

- Defina `GOOGLE_CLIENT_ID` no `.env` do backend.
- Defina `VITE_GOOGLE_CLIENT_ID` no `.env` do frontend.
- Endpoint utilizado pelo app: `POST /api/auth/google` com `credential` do Google.
- A tabela `users` armazena dados OAuth: `google_id`, `avatar_url`, `access_token`, `refresh_token`, `token_expires_at`.
