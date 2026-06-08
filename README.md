# CRM Nexus 2.0

Sistema CRM e ERP desenvolvido para gestão de clientes, pedidos, estoque e operações comerciais.

## Tecnologias

* Next.js 16
* React
* TypeScript
* Tailwind CSS
* Prisma ORM
* PostgreSQL
* Docker
* React Query
* Lucide Icons

## Funcionalidades

### Clientes

* Cadastro de clientes
* Edição de clientes
* Exclusão de clientes
* Pesquisa rápida
* Impressão de etiquetas

### Produtos

* Cadastro de produtos
* Categorias
* Variações por cor e tamanho
* Upload de múltiplas imagens
* Controle de SKU
* Ativação e desativação de produtos

### Estoque

* Controle de estoque por variação
* Movimentações de entrada
* Movimentações de saída
* Ajustes de estoque
* Estoque mínimo
* Alertas de estoque baixo

### Pedidos

* Criação de pedidos
* Associação com clientes
* Controle de status
* Controle de pagamento
* Cancelamento com devolução automática de estoque
* Impressão de pedidos

### Separação (Picking)

* Lista de separação
* Conferência de produtos
* Fluxo de preparação para envio

### Financeiro

* Faturamento total
* Pedidos pagos
* Pedidos pendentes
* Ticket médio
* Relatórios financeiros

### Segurança

* Autenticação
* Controle de permissões
* Perfis:

  * ADMIN
  * CLIENTS
  * STOCK

## Estrutura do Projeto

```text
src/
├── app/
├── components/
├── hooks/
├── lib/
├── providers/
└── generated/
```

## Instalação

### Clonar projeto

```bash
git clone git@github.com:ZacLima91/crm-nexus2.git
cd crm-nexus2
```

### Instalar dependências

```bash
npm install
```

### Configurar ambiente

Criar arquivo:

```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/crm_nexus"
```

### Prisma

```bash
npx prisma generate
npx prisma migrate deploy
```

### Executar

```bash
npm run dev
```

## Docker

Build:

```bash
docker compose build
```

Executar:

```bash
docker compose up -d
```

Logs:

```bash
docker logs -f crm-app
```

## Roadmap

* Dashboard avançado
* Relatórios de lucro
* Integração WhatsApp
* Integração Loja Virtual
* Automação de pedidos
* Business Intelligence

## Autor

Zac Lima

Desenvolvido para gestão comercial, estoque e operação de confecção.
