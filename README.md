# boilerplate

Boilerplate de dashboard admin: monorepo com dois CRUDs completos (Usuários e Produtos), dashboard com gráficos e tela de configurações. Tema escuro por padrão.

## Estrutura

- `app/` — React 19 + TypeScript + Vite (frontend)
- `api/` — Elysia + Bun + Drizzle ORM (backend)

## Setup

```bash
docker compose up -d
cp api/.env.example api/.env
cd api && bun install && bun run db:push && bun run db:seed
cd api && bun run dev
# outro terminal:
cd app && bun install && bun run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## O que já vem pronto

- **Dashboard** — KPIs, gráfico de área (tendência), gráfico de pizza (distribuição), listas de recentes
- **Usuários** — CRUD completo com tabela, busca, filtros (função/status), paginação, soft delete, toggle de status
- **Produtos** — CRUD completo com tabela, busca, filtro por categoria, paginação, soft delete
- **Configurações** — troca de tema (claro/escuro/sistema), seção de perfil (placeholder), sobre
- **~15 componentes shadcn/ui** prontos (button, dialog, table, select, sheet, dropdown, alert-dialog, etc.)
- **Componentes de CRUD reutilizáveis** — `DataTable`, `TablePagination`, `StatusBadge`, `FormModal`
- **React Query** configurado com toasts (sonner) de sucesso/erro em todas as mutações
- **Cliente API** tipado (`lib/api.ts`) + hooks (`lib/queries.ts`)
- **Tema escuro por padrão**, com sidebar colapsável (atalho `B`) e alternância de tema (atalho `D`)
- **Layout responsivo** — sidebar fixa no desktop, drawer no mobile

## Infraestrutura de IA (`.claude/`)

Este boilerplate já vem com a infraestrutura para trabalhar com Claude Code desde o primeiro commit — pensada para projetos onde a maior parte do código é escrita por IA:

- **`.claude/docs/`** — documentação completa e viva: cada entidade (`domain/`), cada rota/handler (`api/`), cada página/componente (`frontend/`), infra (`infra/`) e decisão técnica não-óbvia (`decisions/`) tem sua própria página. Serve tanto humanos quanto agentes de IA lendo o projeto pela primeira vez.
- **`.claude/skills/docs`** — skill `/docs` para ler, criar e atualizar essa documentação seguindo um template fixo.
- **`.claude/skills/new-entity`** — skill `/new-entity` que documenta o passo a passo exato para adicionar um novo CRUD (schema → rota → seed → tipos → API client → queries → página → navegação → docs), replicando o padrão de `users`/`products`.
- **`.claude/agents/docs-writer.md`** — subagente dedicado a manter a documentação em dia (útil para delegar sem gastar contexto da conversa principal).
- **`.claude/agents/entity-builder.md`** — subagente que implementa um CRUD novo de ponta a ponta (backend + frontend + docs) seguindo a skill acima.
- **`.claude/settings.json`** — hook que roda `lint` + `typecheck` automaticamente após qualquer edição em `app/src/**`, pegando erros antes de reportar uma tarefa como concluída.

**Regra do projeto**: toda mudança de código termina com a documentação correspondente atualizada — ver `CLAUDE.md`.

## Renomeando o boilerplate

1. Troque "Boilerplate" em `app/src/components/layout/Logo.tsx`, `app/src/hooks/usePageTitle.ts` e `app/index.html`.
2. Ajuste a cor de marca em `app/src/index.css` (`--primary`) e `app/src/lib/tokens.ts` (`PALETTE.indigo`).
3. Renomeie `users`/`products` para as entidades reais do seu domínio: schema (`api/src/db/schema.ts`), rotas (`api/src/routes/`), tipos (`app/src/types/entities.ts`), API client e queries (`app/src/lib/`), páginas (`app/src/pages/`) — ou use a skill `/new-entity` para adicionar entidades novas do zero.
4. Atualize `docker-compose.yml` e `api/.env.example` com o nome do banco do novo projeto.
5. Atualize `.claude/docs/` e `CLAUDE.md` para refletir o novo domínio — os docs de `users`/`products` podem servir de referência de formato mesmo depois de removidos.
