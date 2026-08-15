import { Elysia, t } from "elysia"
import { and, count, desc, eq, ilike, isNull, or } from "drizzle-orm"
import { db } from "../db"
import { products } from "../db/schema"
import { isUniqueViolation } from "../lib/db-errors"

const productBody = t.Object({
  name: t.String({ minLength: 1 }),
  sku: t.String({ minLength: 1 }),
  category: t.String({ minLength: 1 }),
  price: t.Number(),
  stock: t.Number(),
  color: t.Optional(t.String()),
  active: t.Optional(t.Boolean()),
})

export const productsRoute = new Elysia({ prefix: "/products" })
  .get(
    "/",
    async ({ query }) => {
      const page = Math.max(1, Number(query.page) || 1)
      const limit = Math.min(100, Number(query.limit) || 10)
      const offset = (page - 1) * limit

      const conditions = [isNull(products.deletedAt)]
      if (query.search)
        conditions.push(
          or(ilike(products.name, `%${query.search}%`), ilike(products.sku, `%${query.search}%`))!
        )
      if (query.category) conditions.push(eq(products.category, query.category))
      if (query.active === "true") conditions.push(eq(products.active, true))
      if (query.active === "false") conditions.push(eq(products.active, false))

      const where = and(...conditions)

      const [data, [{ total }]] = await Promise.all([
        db
          .select()
          .from(products)
          .where(where)
          .orderBy(desc(products.createdAt))
          .limit(limit)
          .offset(offset),
        db.select({ total: count() }).from(products).where(where),
      ])

      return { data, total, page, limit }
    },
    {
      query: t.Object({
        page: t.Optional(t.String()),
        limit: t.Optional(t.String()),
        search: t.Optional(t.String()),
        category: t.Optional(t.String()),
        active: t.Optional(t.String()),
      }),
    }
  )
  .get("/:id", async ({ params, status }) => {
    const product = await db.query.products.findFirst({
      where: and(eq(products.id, params.id), isNull(products.deletedAt)),
    })
    if (!product) return status(404, { message: "Produto não encontrado" })
    return product
  })
  .post(
    "/",
    async ({ body, status }) => {
      try {
        const [product] = await db
          .insert(products)
          .values({
            name: body.name,
            sku: body.sku,
            category: body.category,
            price: String(body.price),
            stock: body.stock,
            color: body.color ?? "#6366f1",
            active: body.active ?? true,
          })
          .returning()
        return product
      } catch (err) {
        if (isUniqueViolation(err)) return status(409, { message: "Já existe um produto com este SKU" })
        throw err
      }
    },
    { body: productBody }
  )
  .put(
    "/:id",
    async ({ params, body, status }) => {
      try {
        const [product] = await db
          .update(products)
          .set({
            name: body.name,
            sku: body.sku,
            category: body.category,
            price: String(body.price),
            stock: body.stock,
            color: body.color,
            active: body.active,
          })
          .where(and(eq(products.id, params.id), isNull(products.deletedAt)))
          .returning()
        if (!product) return status(404, { message: "Produto não encontrado" })
        return product
      } catch (err) {
        if (isUniqueViolation(err)) return status(409, { message: "Já existe um produto com este SKU" })
        throw err
      }
    },
    { body: productBody }
  )
  .delete("/:id", async ({ params, status }) => {
    const [product] = await db
      .update(products)
      .set({ deletedAt: new Date() })
      .where(and(eq(products.id, params.id), isNull(products.deletedAt)))
      .returning()
    if (!product) return status(404, { message: "Produto não encontrado" })
    return { success: true }
  })
