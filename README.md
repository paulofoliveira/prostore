# Prostore

Plataforma de e-commerce full stack desenvolvida durante o curso **Next.js Ecommerce: Build a Shopping Platform from Scratch**. O projeto usa **Next.js 16** e **React 19** para oferecer catálogo de produtos, carrinho persistente, checkout, pagamentos, área do cliente e painel administrativo.

## Funcionalidades

- Catálogo com produtos em destaque, busca, filtros por categoria, preço e avaliação, ordenação e paginação.
- Página de produto com galeria de imagens, controle de estoque e avaliações de clientes.
- Carrinho persistente para visitantes e usuários autenticados; o carrinho de sessão é associado à conta após o login.
- Cadastro, login por credenciais, perfil, endereço de entrega e método de pagamento com Auth.js (NextAuth).
- Checkout com criação de pedidos, cálculo de itens, impostos, frete e total.
- Pagamentos por PayPal e Stripe, incluindo webhook do Stripe para confirmar o pagamento.
- E-mail de confirmação do pedido com Resend e template React Email.
- Upload de imagens de produtos protegido por autenticação, com UploadThing.
- Área administrativa para produtos, usuários, pedidos, estoque e visão de vendas.
- Avaliações de produtos com recálculo da média e da quantidade de reviews.
- Dados iniciais para desenvolvimento e testes de integração do PayPal.

## Tecnologias

| Área | Tecnologias |
| --- | --- |
| Framework e UI | Next.js 16.4, React 19.3, TypeScript 5, Tailwind CSS 4, shadcn/ui, Base UI, Lucide, Embla Carousel e Recharts |
| Dados | PostgreSQL, Prisma ORM 8 RC (`@prisma/orm-postgres`), schema Prisma e migrations versionadas |
| Autenticação | NextAuth v5 (Auth.js), provider de credenciais e `bcrypt-ts` |
| Formulários e validação | React Hook Form, Zod e `@hookform/resolvers` |
| Pagamentos | PayPal Checkout e Stripe (Checkout Elements + webhook) |
| Arquivos e e-mail | UploadThing, Resend, React Email e `@react-email/components` |
| Qualidade | ESLint, Jest, ts-jest e TypeScript em modo estrito |

## Pré-requisitos

- Node.js 20.19 ou superior
- npm 10 ou superior
- PostgreSQL 15 ou superior
- Contas/chaves dos serviços que desejar habilitar: PayPal, Stripe, Resend e UploadThing

## Instalação

```bash
git clone <url-do-repositorio>
cd prostore
npm install
```

Crie um arquivo `.env` na raiz do projeto e preencha as variáveis abaixo. O arquivo é ignorado pelo Git: não inclua chaves reais no repositório.

```env
# Aplicação
NEXT_PUBLIC_APP_NAME=Prostore
NEXT_PUBLIC_APP_DESCRIPTION="A modern ecommerce platform built with Next.js"
NEXT_PUBLIC_SERVER_URL=http://localhost:3000
LATEST_PRODUCTS_LIMIT=4
PAGE_SIZE=12
USER_ROLES="admin, user"

# Banco de dados
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"

# Checkout
PAYMENT_METHODS="PayPal, Stripe, CashOnDelivery"
DEFAULT_PAYMENT_METHOD=PayPal

# PayPal
PAYPAL_API_URL=https://api-m.sandbox.paypal.com
PAYPAL_CLIENT_ID=...
PAYPAL_APP_SECRET=...

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# E-mail
RESEND_API_KEY=re_...
SENDER_EMAIL=onboarding@resend.dev

# Auth.js / NextAuth
NEXTAUTH_SECRET=...
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_URL_INTERNAL=http://localhost:3000

# UploadThing
UPLOADTHING_TOKEN=...
UPLOADTHING_APPID=...
UPLOADTHING_SECRET=...
```

As variáveis com o prefixo `NEXT_PUBLIC_` são expostas ao navegador. Mantenha todas as demais, especialmente segredos de pagamento e `RESEND_API_KEY`, apenas no servidor.

### Banco de dados e dados iniciais

Após configurar `DATABASE_URL`, aplique as migrations presentes no repositório e carregue os dados de exemplo:

```bash
npx prisma db migrate
npm run seed
```

O seed cria os produtos de demonstração e estas contas locais:

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Administrador | `admin@example.com` | `123456` |
| Cliente | `user@example.com` | `123456` |

Use essas credenciais somente no ambiente local. Antes de publicar, troque/remova os dados de demonstração e use senhas próprias.

O contrato de tipos do Prisma é emitido automaticamente no `postinstall`. Caso o schema seja alterado, execute:

```bash
npx prisma contract emit
```

Detalhes sobre a configuração híbrida do Prisma 8 estão em [prisma-8.md](./prisma-8.md).

## Executando o projeto

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Para testar uma build de produção:

```bash
npm run build
npm start
```

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o ambiente de desenvolvimento do Next.js. |
| `npm run build` | Gera a build de produção. |
| `npm start` | Inicia a aplicação compilada. |
| `npm run lint` | Executa o ESLint. |
| `npm test` | Executa os testes Jest. Os testes do PayPal exigem credenciais sandbox válidas e acesso à rede. |
| `npm run test:watch` | Executa o Jest em modo observação. |
| `npm run seed` | Limpa e carrega produtos e usuários de exemplo no banco. |
| `npm run email` | Abre o preview dos templates React Email em `http://localhost:3001`. |

## Integrações

### PayPal

Use credenciais de sandbox durante o desenvolvimento e mantenha `PAYPAL_API_URL` apontando para `https://api-m.sandbox.paypal.com`. Para produção, configure as credenciais live e a URL correspondente da API do PayPal.

### Stripe

Cadastre o endpoint `POST /api/webhooks/stripe` no painel do Stripe e copie o segredo do endpoint para `STRIPE_WEBHOOK_SECRET`. O pagamento é marcado como concluído após o evento `charge.succeeded` ser validado pelo webhook.

### Resend e React Email

O template de recibo fica em [`email/purchase-receipt.tsx`](./email/purchase-receipt.tsx) e é enviado após a confirmação do pagamento. Em desenvolvimento, `SENDER_EMAIL=onboarding@resend.dev` funciona com as limitações da conta de testes do Resend; em produção, use um domínio verificado.

### UploadThing

O upload de imagens é autorizado apenas para usuários autenticados. Configure as credenciais do projeto UploadThing no ambiente de deploy conforme a documentação do serviço.

## Estrutura do projeto

```text
app/                 Rotas, páginas, Route Handlers e áreas protegidas
components/          Componentes de interface e componentes compartilhados
db/                  Dados de exemplo e script de seed
email/               Templates React Email e envio via Resend
lib/actions/         Server Actions de carrinho, pedido, produto, usuário e reviews
lib/                 Validações, integrações e utilitários
prisma/              Schema e migrations do banco
src/prisma/          Cliente e contrato gerado do Prisma ORM
tests/               Testes Jest
```

## Segurança e publicação

- Nunca versione `.env` nem exponha valores `NEXT_PUBLIC_` que sejam secretos.
- Configure `NEXTAUTH_SECRET`, URLs públicas e chaves de produção diretamente no provedor de hospedagem.
- Verifique o domínio remetente no Resend e o endpoint do webhook no Stripe antes de aceitar pagamentos reais.
- Execute `npm run lint`, `npm test` e `npm run build` antes de publicar.

## Curso

Projeto construído como parte do curso **Next.js Ecommerce: Build a Shopping Platform from Scratch**. O material-base e a implementação de referência estão em [bradtraversy/prostore](https://github.com/bradtraversy/prostore).

Este repositório é uma implementação de estudo, atualizada para Next.js 16 e React 19. Além do acompanhamento do curso, ele recebe componentes e customizações próprias para aprofundar o aprendizado de Next.js, React, arquitetura full stack e integrações de e-commerce.
