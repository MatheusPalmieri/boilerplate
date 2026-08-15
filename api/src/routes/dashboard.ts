import { Elysia } from "elysia"
import { desc, isNull, sql } from "drizzle-orm"
import { db } from "../db"
import { products, users } from "../db/schema"

export const dashboardRoute = new Elysia({ prefix: "/dashboard" }).get(
  "/summary",
  async () => {
    const [[userTotals], [productTotals], usersByRole, recentUsers, recentProducts, signupTrend] =
      await Promise.all([
        db
          .select({
            total: sql<number>`count(*)::int`,
            active: sql<number>`count(*) filter (where status = 'ACTIVE')::int`,
          })
          .from(users)
          .where(isNull(users.deletedAt)),

        db
          .select({
            total: sql<number>`count(*)::int`,
            lowStock: sql<number>`count(*) filter (where stock < 5)::int`,
            inventoryValue: sql<string>`coalesce(sum(price::numeric * stock), 0)`,
          })
          .from(products)
          .where(isNull(products.deletedAt)),

        db
          .select({ role: users.role, count: sql<number>`count(*)::int` })
          .from(users)
          .where(isNull(users.deletedAt))
          .groupBy(users.role),

        db.query.users.findMany({
          where: isNull(users.deletedAt),
          orderBy: [desc(users.createdAt)],
          limit: 5,
        }),

        db.query.products.findMany({
          where: isNull(products.deletedAt),
          orderBy: [desc(products.createdAt)],
          limit: 5,
        }),

        db.execute<{ month: string; total: string }>(sql`
          SELECT TO_CHAR(created_at, 'YYYY-MM') as month, COUNT(*) as total
          FROM users
          WHERE deleted_at IS NULL AND created_at >= NOW() - INTERVAL '6 months'
          GROUP BY TO_CHAR(created_at, 'YYYY-MM')
          ORDER BY month
        `),
      ])

    return {
      totalUsers: userTotals?.total ?? 0,
      activeUsers: userTotals?.active ?? 0,
      totalProducts: productTotals?.total ?? 0,
      lowStockProducts: productTotals?.lowStock ?? 0,
      inventoryValue: String(productTotals?.inventoryValue ?? 0),
      usersByRole: usersByRole.map((r) => ({ role: r.role, count: r.count })),
      recentUsers,
      recentProducts,
      signupTrend: signupTrend.map((r) => ({ month: r.month, total: Number(r.total) })),
    }
  }
)
