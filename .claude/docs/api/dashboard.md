---
title: API — Dashboard
area: api
updated: 2026-08-12
---

## Visão geral

Handler único em `api/src/routes/dashboard.ts`, plugin Elysia com prefixo `/dashboard`. Agrega métricas de `users` e `products` em uma única resposta, para alimentar `app/src/pages/Dashboard/index.tsx`. Todas as sub-queries rodam em paralelo via `Promise.all` — importante para performance, não serializar essas queries ao editar este arquivo.

## Contrato

| Método | Path | Descrição |
|---|---|---|
| GET | `/dashboard/summary` | Resumo agregado, sem parâmetros |

### Resposta

```json
{
  "totalUsers": 8,
  "activeUsers": 6,
  "totalProducts": 22,
  "lowStockProducts": 3,
  "inventoryValue": "12345.60",
  "usersByRole": [{ "role": "ADMIN", "count": 2 }, { "role": "EDITOR", "count": 3 }],
  "recentUsers": [ /* últimos 5, mesma forma de GET /users */ ],
  "recentProducts": [ /* últimos 5, mesma forma de GET /products */ ],
  "signupTrend": [{ "month": "2026-03", "total": 2 }]
}
```

| Campo | Origem |
|---|---|
| `totalUsers` / `activeUsers` | `COUNT(*)` / `COUNT(*) FILTER (WHERE status = 'ACTIVE')` em `users`, excluindo soft-deleted |
| `totalProducts` / `lowStockProducts` | `COUNT(*)` / `COUNT(*) FILTER (WHERE stock < 5)` em `products` |
| `inventoryValue` | `SUM(price::numeric * stock)` em `products` (string decimal) |
| `usersByRole` | `GROUP BY role` |
| `recentUsers` / `recentProducts` | 5 mais recentes por `created_at DESC` |
| `signupTrend` | usuários criados nos últimos 6 meses, agrupados por `TO_CHAR(created_at, 'YYYY-MM')` (SQL raw via `db.execute`) |

## Notas de implementação

- Todas as agregações filtram `deleted_at IS NULL` — usuários/produtos excluídos não entram em nenhuma métrica.
- Se uma nova entidade for adicionada ao boilerplate (via skill `/new-entity`), considere se ela deveria contribuir com um KPI ou lista aqui, mas **não é obrigatório** — mantenha este endpoint enxuto; métricas muito específicas merecem seu próprio endpoint.
