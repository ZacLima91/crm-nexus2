# Configuração manual do Prisma

Este pacote foi adaptado para o schema `User`/`Client`, mas o Prisma não foi instalado nas dependências.

## Schema usado

```prisma
model User {
  id        String   @id @default(uuid())
  userName  String   @unique
  password  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  Client Client[]
}

model Client {
  id          String @id @default(uuid())
  city        String
  excursao    String
  name        String
  observation String
  phone       String
  sector      String
  vacancy     String
  userId      String
  user        User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## Quando quiser configurar

```bash
npm install @prisma/client
npm install -D prisma
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

Configure o arquivo `.env` ou `.env.local`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/crm_nexus?schema=public"
AUTH_SECRET="troque-essa-chave-por-uma-string-grande-e-secreta"
```

A autenticação usa `userName` e `password`. A senha é salva com hash usando `bcryptjs`.
