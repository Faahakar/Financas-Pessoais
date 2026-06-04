# 💰 Finanças Pessoais

Sistema de controle financeiro pessoal full-stack com dashboard interativo, gráficos de receitas e despesas, autenticação JWT e gerenciamento de categorias.

---

## Funcionalidades

- **Autenticação** — cadastro e login com JWT; senhas hasheadas com bcrypt
- **Dashboard** — resumo mensal de receitas, despesas e saldo; navegação por mês/ano
- **Gráfico de barras** — receitas vs. despesas ao longo do ano
- **Gráficos de pizza (donut)** — distribuição de gastos e receitas por categoria
- **Transações** — CRUD completo com filtro por período e busca por descrição
- **Categorias** — CRUD com seletor de cores; separadas por tipo (receita/despesa)
- **UX otimista** — deleções refletem na UI instantaneamente via `useOptimistic` (React 19)
- **Animações de navegação** — View Transitions CSS entre páginas
- **Isolamento por usuário** — cada conta acessa apenas seus próprios dados

---

## Stack

### Backend
| Tecnologia | Papel |
|---|---|
| [NestJS](https://nestjs.com/) | Framework Node.js modular |
| [TypeORM](https://typeorm.io/) | ORM com suporte a migrations e entidades |
| [PostgreSQL](https://www.postgresql.org/) | Banco de dados relacional |
| [Passport + JWT](https://docs.nestjs.com/security/authentication) | Autenticação stateless |
| [class-validator](https://github.com/typestack/class-validator) | Validação de DTOs |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | Hash de senhas |

### Frontend
| Tecnologia | Papel |
|---|---|
| [Next.js 16](https://nextjs.org/) | Framework React com App Router e Turbopack |
| [React 19.2](https://react.dev/) | UI com React Compiler e `useOptimistic` |
| [Tailwind CSS](https://tailwindcss.com/) | Estilização utilitária |
| [Recharts](https://recharts.org/) | Gráficos de barras e pizza |
| [Axios](https://axios-http.com/) | Cliente HTTP com interceptors JWT |
| [Lucide React](https://lucide.dev/) | Ícones |

### Infraestrutura
| Tecnologia | Papel |
|---|---|
| [Docker + Docker Compose](https://docs.docker.com/) | PostgreSQL em container isolado |

---

## Pré-requisitos

- [Node.js](https://nodejs.org/) 20.9+
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- npm 10+

---

## Instalação e execução

### 1. Clone o repositório

```bash
git clone <url-do-repositorio>
cd finances
```

### 2. Configure as variáveis de ambiente

**Backend:**
```bash
cp backend/.env.example backend/.env
```

Edite `backend/.env` e preencha os valores:

```env
DATABASE_HOST=localhost
DATABASE_PORT=5433
DATABASE_USER=finances_user
DATABASE_PASSWORD=finances_pass   # deve coincidir com o docker-compose
DATABASE_NAME=finances_db

JWT_SECRET=troque-por-uma-chave-segura
JWT_EXPIRES_IN=7d

PORT=3001
```

**Frontend:**
```bash
cp frontend/.env.example frontend/.env.local
```

`frontend/.env.local` já vem configurado para desenvolvimento local — nenhuma alteração necessária.

### 3. Suba o banco de dados

```bash
docker-compose up -d
```

Aguarde o container ficar `healthy`:
```bash
docker inspect finances_postgres --format "{{.State.Health.Status}}"
# healthy
```

### 4. Instale as dependências e inicie o backend

```bash
cd backend
npm install
npm run start:dev
```

O servidor sobe em `http://localhost:3001/api`.  
O TypeORM cria as tabelas automaticamente na primeira execução (`synchronize: true`).

### 5. Instale as dependências e inicie o frontend

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:3000` — você será redirecionado para a tela de login.

---

## Estrutura do projeto

```
finances/
├── docker-compose.yml          # PostgreSQL na porta 5433
│
├── backend/                    # API NestJS (porta 3001)
│   └── src/
│       ├── auth/               # Login, registro, JWT strategy
│       ├── users/              # Entidade e serviço de usuários
│       ├── categories/         # CRUD de categorias
│       ├── transactions/       # CRUD de transações
│       ├── dashboard/          # Agregações para os gráficos
│       └── common/             # Enums compartilhados
│
└── frontend/                   # App Next.js (porta 3000)
    └── src/
        ├── app/
        │   ├── (auth)/         # /login e /register
        │   └── (dashboard)/    # /dashboard, /transactions, /categories
        ├── components/
        │   ├── Sidebar.tsx
        │   └── charts/         # MonthlyChart, CategoryChart
        ├── lib/
        │   ├── api.ts          # Axios com interceptor JWT
        │   └── auth.ts         # Funções de login/logout/getUser
        └── types/              # Tipagens compartilhadas
```

---

## Endpoints da API

Todos os endpoints (exceto autenticação) exigem o header:
```
Authorization: Bearer <token>
```

### Autenticação
| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/auth/register` | Cria nova conta |
| `POST` | `/api/auth/login` | Retorna token JWT |
| `GET` | `/api/auth/me` | Dados do usuário autenticado |

### Categorias
| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/categories` | Lista categorias do usuário |
| `POST` | `/api/categories` | Cria categoria |
| `PUT` | `/api/categories/:id` | Atualiza categoria |
| `DELETE` | `/api/categories/:id` | Remove categoria |

### Transações
| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/transactions?year=&month=` | Lista transações (filtro opcional por mês/ano) |
| `POST` | `/api/transactions` | Cria transação |
| `PUT` | `/api/transactions/:id` | Atualiza transação |
| `DELETE` | `/api/transactions/:id` | Remove transação |

### Dashboard
| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/dashboard/summary?year=&month=` | Total de receitas, despesas e saldo |
| `GET` | `/api/dashboard/monthly?year=` | Dados mensais do ano (12 meses) |
| `GET` | `/api/dashboard/by-category?year=&month=` | Totais agrupados por categoria |

---

## Modelo de dados

```
User
 ├── id (uuid)
 ├── name
 ├── email (único)
 └── password (bcrypt)

Category
 ├── id (uuid)
 ├── name
 ├── type  (income | expense)
 ├── color (hex)
 └── userId → User

Transaction
 ├── id (uuid)
 ├── description
 ├── amount (decimal 15,2)
 ├── type   (income | expense)
 ├── date
 ├── userId      → User
 └── categoryId  → Category (nullable)
```

---

## Scripts disponíveis

### Backend
```bash
npm run start:dev   # desenvolvimento com hot-reload
npm run build       # compila para dist/
npm run start       # produção (requer build)
```

### Frontend
```bash
npm run dev         # desenvolvimento com Turbopack
npm run build       # build de produção
npm run start       # serve o build de produção
```

### Docker
```bash
docker-compose up -d        # sobe o PostgreSQL
docker-compose down         # para os containers
docker-compose down -v      # para e remove os volumes (apaga dados)
```

---

## Variáveis de ambiente

### `backend/.env`
| Variável | Descrição | Padrão |
|---|---|---|
| `DATABASE_HOST` | Host do PostgreSQL | `localhost` |
| `DATABASE_PORT` | Porta do PostgreSQL | `5433` |
| `DATABASE_USER` | Usuário do banco | `finances_user` |
| `DATABASE_PASSWORD` | Senha do banco | — |
| `DATABASE_NAME` | Nome do banco | `finances_db` |
| `JWT_SECRET` | Chave secreta para assinar tokens | — |
| `JWT_EXPIRES_IN` | Expiração do token | `7d` |
| `PORT` | Porta da API | `3001` |

### `frontend/.env.local`
| Variável | Descrição | Padrão |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | URL base da API | `http://localhost:3001/api` |

---

## Decisões técnicas

**Por que porta 5433?**
O Docker Compose expõe o PostgreSQL na porta `5433` para evitar conflito com instalações locais do PostgreSQL que geralmente ocupam a `5432`.

**`synchronize: true`**
Ativo em desenvolvimento para que o TypeORM crie/atualize as tabelas automaticamente. Em produção, substitua por migrations explícitas.

**React Compiler**
Habilitado via `reactCompiler: true` no `next.config.ts`. Memoiza componentes automaticamente, eliminando a necessidade de `useCallback`/`useMemo` manuais.

**`useOptimistic`**
Usado nas páginas de transações e categorias para que deleções reflitam na UI imediatamente, sem aguardar a resposta da API. Se a requisição falhar, o React reverte o estado automaticamente.
