---
title: Frontend — Layout e navegação
area: frontend
updated: 2026-08-12
---

## Visão geral

Casca da aplicação: sidebar fixa no desktop, drawer no mobile, ambos alimentados pela mesma fonte de navegação. Tema escuro por padrão.

## Componentes

| Arquivo | Função |
|---|---|
| `components/layout/AppLayout.tsx` | Shell: `<Sidebar />` + coluna com `<MobileTopbar />` + `<main>` centralizado (`max-w-7xl`) contendo `<Outlet />` dentro de `<Suspense>` (fallback: spinner `Loader2`) |
| `components/layout/Sidebar.tsx` | Navegação fixa desktop (`hidden ... lg:flex`). Colapsável (`w-60` ↔ `w-18`), estado persistido em `localStorage` (`sidebar-collapsed`), atalho de teclado `B`. Colapsada: ícones centralizados + `Tooltip` à direita. Rodapé com toggle de tema (`D`) e toggle de colapso |
| `components/layout/MobileTopbar.tsx` | Header fixo `< lg`, abre `Sheet` (drawer) lateral com a navegação completa |
| `components/layout/Logo.tsx` | `LogoMark` (SVG, gradiente indigo→violeta) + wordmark "Boilerplate / Admin" que some quando colapsado |
| `components/layout/nav.ts` | Fonte única dos itens de navegação (`navItems`) — consumida por Sidebar, MobileTopbar **e** `usePageTitle` |

## Navegação atual

| Path | Label | Ícone | Página |
|---|---|---|---|
| `/` | Dashboard | `LayoutDashboard` | `pages/Dashboard` |
| `/users` | Usuários | `Users` | `pages/Users` |
| `/products` | Produtos | `Package` | `pages/Products` |
| `/settings` | Configurações | `Settings` | `pages/Settings` |

Para adicionar uma rota nova, edite `nav.ts` **e** `App.tsx` (ver `frontend/pages.md`) — são duas fontes que precisam ficar sincronizadas manualmente.

## Título da aba (`hooks/usePageTitle.ts`)

Chamado em `AppLayout`. Atualiza `document.title` a cada troca de rota usando `navItems` como fonte: `"{label} | Boilerplate"`. Rota sem correspondência mantém apenas `"Boilerplate"`. Constante `APP_NAME` está hardcoded neste arquivo — é um dos pontos a trocar ao renomear o boilerplate (ver `README.md`).

## Tema

`components/theme-provider.tsx` — contexto `light | dark | system`, persistido em `localStorage` (`theme`), **`defaultTheme="dark"`** (ver `decisions/dark-mode-default.md`). Atalho de teclado `D` alterna tema (ignora quando o foco está em campo editável). Hook: `useTheme()`.

`index.html` já nasce com `<html class="dark">` e um splash screen escuro, para não haver flash de tela clara antes do React montar.
