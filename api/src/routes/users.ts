import { Elysia, t } from "elysia"
import { and, count, desc, eq, ilike, isNull } from "drizzle-orm"
import { db } from "../db"
import { users } from "../db/schema"
import { isUniqueViolation } from "../lib/db-errors"

const userBody = t.Object({
  name: t.String({ minLength: 1 }),
  email: t.String({ minLength: 1, format: "email" }),
  role: t.Union([t.Literal("ADMIN"), t.Literal("EDITOR"), t.Literal("VIEWER")]),
  color: t.Optional(t.String()),
})

export const usersRoute = new Elysia({ prefix: "/users" })
  .get(
    "/",
    async ({ query }) => {
      const page = Math.max(1, Number(query.page) || 1)
      const limit = Math.min(100, Number(query.limit) || 10)
      const offset = (page - 1) * limit

      const conditions = [isNull(users.deletedAt)]
      if (query.search) conditions.push(ilike(users.name, `%${query.search}%`))
      if (query.role === "ADMIN" || query.role === "EDITOR" || query.role === "VIEWER")
        conditions.push(eq(users.role, query.role))
      if (query.status === "ACTIVE" || query.status === "INACTIVE")
        conditions.push(eq(users.status, query.status))

      const where = and(...conditions)

      const [data, [{ total }]] = await Promise.all([
        db
          .select()
          .from(users)
          .where(where)
          .orderBy(desc(users.createdAt))
          .limit(limit)
          .offset(offset),
        db.select({ total: count() }).from(users).where(where),
      ])

      return { data, total, page, limit }
    },
    {
      query: t.Object({
        page: t.Optional(t.String()),
        limit: t.Optional(t.String()),
        search: t.Optional(t.String()),
        role: t.Optional(t.String()),
        status: t.Optional(t.String()),
      }),
    }
  )
  .get("/:id", async ({ params, status }) => {
    const user = await db.query.users.findFirst({
      where: and(eq(users.id, params.id), isNull(users.deletedAt)),
    })
    if (!user) return status(404, { message: "Usuário não encontrado" })
    return user
  })
  .post(
    "/",
    async ({ body, status }) => {
      try {
        const [user] = await db
          .insert(users)
          .values({
            name: body.name,
            email: body.email,
            role: body.role,
            color: body.color ?? "#6366f1",
          })
          .returning()
        return user
      } catch (err) {
        if (isUniqueViolation(err))
          return status(409, { message: "Já existe um usuário com este e-mail" })
        throw err
      }
    },
    { body: userBody }
  )
  .put(
    "/:id",
    async ({ params, body, status }) => {
      try {
        const [user] = await db
          .update(users)
          .set({
            name: body.name,
            email: body.email,
            role: body.role,
            color: body.color,
          })
          .where(and(eq(users.id, params.id), isNull(users.deletedAt)))
          .returning()
        if (!user) return status(404, { message: "Usuário não encontrado" })
        return user
      } catch (err) {
        if (isUniqueViolation(err))
          return status(409, { message: "Já existe um usuário com este e-mail" })
        throw err
      }
    },
    { body: userBody }
  )
  .patch(
    "/:id/status",
    async ({ params, body, status }) => {
      const [user] = await db
        .update(users)
        .set({ status: body.status })
        .where(and(eq(users.id, params.id), isNull(users.deletedAt)))
        .returning()
      if (!user) return status(404, { message: "Usuário não encontrado" })
      return user
    },
    {
      body: t.Object({
        status: t.Union([t.Literal("ACTIVE"), t.Literal("INACTIVE")]),
      }),
    }
  )
  .delete("/:id", async ({ params, status }) => {
    const [user] = await db
      .update(users)
      .set({ deletedAt: new Date() })
      .where(and(eq(users.id, params.id), isNull(users.deletedAt)))
      .returning()
    if (!user) return status(404, { message: "Usuário não encontrado" })
    return { success: true }
  })
