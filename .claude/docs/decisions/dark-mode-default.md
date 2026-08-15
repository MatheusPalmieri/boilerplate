---
title: ADR — Tema escuro por padrão
area: decisions
updated: 2026-08-12
---

## Contexto

Requisito do boilerplate: a aplicação deve abrir sempre em modo escuro, mesmo mantendo a troca de tema disponível (não é um produto "dark-only").

## Decisão

- `ThemeProvider` (`components/theme-provider.tsx`) recebe `defaultTheme="dark"` — usado sempre que não há preferência salva em `localStorage` (`theme`). Uma vez que o usuário troca o tema manualmente, a escolha persiste normalmente (claro, escuro ou sistema).
- `app/index.html` já nasce com `<html class="dark">` e um splash screen com paleta escura fixa, para eliminar o flash de tela clara entre o primeiro paint e o React aplicar a classe via `ThemeProvider`.

## Consequências

- Se o produto final precisar ser "só escuro" (sem opção de trocar), remover o toggle de `Sidebar.tsx`/`MobileTopbar.tsx`/`Settings` e a lógica de `system`/`light` do `ThemeProvider` — não fizemos isso aqui porque manter as três opções é mais valioso para um boilerplate genérico do que travar o tema.
- Testes visuais e screenshots de QA devem assumir modo escuro como estado inicial padrão.
