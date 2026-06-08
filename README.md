# CRM Nexus 2.0 — Next.js 16 + Prisma

Projeto convertido para Next.js 16 usando App Router e Prisma no lugar do Supabase.

## Tecnologias

- Next.js 16
- React 19
- Prisma ORM
- PostgreSQL
- Tailwind CSS 4
- TanStack Query

## Configuração local

### 1. Instalar dependências

```bash
npm install
```

### 2. Criar `.env.local`

```bash
cp .env.example .env.local
```

Exemplo usando o PostgreSQL do Docker Compose:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/crm_nexus?schema=public"
NODE_ENV="development"
```

### 3. Subir PostgreSQL local

```bash
docker compose up -d
```

### 4. Criar tabelas com Prisma

```bash
npx prisma generate
npx prisma migrate dev --name init
```

Ou, para apenas sincronizar sem criar migration:

```bash
npx prisma db push
```

### 5. Rodar o projeto

```bash
npm run dev
```

Acesse:

```txt
http://localhost:3000
```

## Autenticação

O projeto agora usa autenticação própria com:

- tabela `User`
- tabela `Session`
- senha criptografada com `bcryptjs`
- cookie HTTP-only `crm_nexus_session`

Rotas principais:

- `POST /api/auth/signup`
- `POST /api/auth/signin`
- `POST /api/auth/signout`
- `GET /api/auth/me`

## Clientes

Os clientes ficam na tabela `Customer`, relacionados ao usuário logado por `ownerId`.

Rotas principais:

- `GET /api/customers`
- `POST /api/customers`
- `DELETE /api/customers/[id]`
