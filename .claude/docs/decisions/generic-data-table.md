---
title: ADR — DataTable genérico em vez de tabela por entidade
area: decisions
updated: 2026-08-12
---

## Contexto

O projeto de referência deste boilerplate (um app de finanças pessoais) resolvia CRUDs simples com um componente `ColorEntityCrud<T>` totalmente genérico — grid de cards, um único formulário nome+cor. Usuários e Produtos têm formas muito diferentes (avatar+e-mail+função vs. SKU+preço+estoque), então generalizar o *formulário* teria criado uma abstração frágil, cheia de props condicionais.

## Decisão

Generalizar apenas a **casca de listagem** (`components/crud/DataTable.tsx`: tabela com colunas configuráveis, loading/erro/vazio prontos, mais `TablePagination`), e deixar cada página dona de:
- suas colunas (`DataTableColumn<T>[]`, com `render` livre por coluna),
- seu modal de criar/editar (`FormModal` como casca, campos livres),
- seus filtros específicos.

## Consequências

- Adicionar uma entidade nova (via skill `/new-entity`) sempre envolve escrever um modal próprio — não é plug-and-play como seria com um `ColorEntityCrud`. Essa é uma troca deliberada: menos "mágica", mais previsível para uma IA generativa estender.
- Se no futuro 3+ entidades convergirem para o mesmo formato de formulário (ex: todas só têm nome+cor), vale extrair um componente equivalente ao `ColorEntityCrud` do projeto de referência — mas não antecipar isso agora (regra geral do projeto: não abstrair antes de ter 3 casos reais).
