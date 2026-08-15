import { relations, sql } from "drizzle-orm"
import {
  boolean,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"

export const userRoleEnum = pgEnum("user_role", ["ADMIN", "EDITOR", "VIEWER"])

export const userStatusEnum = pgEnum("user_status", ["ACTIVE", "INACTIVE"])

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    role: userRoleEnum("role").default("VIEWER").notNull(),
    status: userStatusEnum("status").default("ACTIVE").notNull(),
    color: varchar("color", { length: 7 }).default("#6366f1").notNull(),
    // Soft delete — nunca remove a linha, apenas marca a data de exclusão
    deletedAt: timestamp("deleted_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdateFn(() => new Date())
      .notNull(),
  },
  (table) => [
    // E-mail único entre usuários não excluídos (soft delete libera o e-mail p/ reuso)
    uniqueIndex("users_email_active_unique").on(table.email).where(sql`deleted_at IS NULL`),
    index("users_status_idx").on(table.status),
    index("users_role_idx").on(table.role),
  ]
)

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    sku: varchar("sku", { length: 100 }).notNull(),
    category: varchar("category", { length: 100 }).notNull(),
    price: numeric("price", { precision: 12, scale: 2 }).default("0").notNull(),
    stock: integer("stock").default(0).notNull(),
    color: varchar("color", { length: 7 }).default("#6366f1").notNull(),
    active: boolean("active").default(true).notNull(),
    // Soft delete — nunca remove a linha, apenas marca a data de exclusão
    deletedAt: timestamp("deleted_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdateFn(() => new Date())
      .notNull(),
  },
  (table) => [
    // SKU único entre produtos não excluídos (soft delete libera o SKU p/ reuso)
    uniqueIndex("products_sku_active_unique").on(table.sku).where(sql`deleted_at IS NULL`),
    index("products_category_idx").on(table.category),
  ]
)

// ── Relations ────────────────────────────────────────────────────────────────
// (nenhuma FK entre as entidades — dois CRUDs independentes de propósito)
export const usersRelations = relations(users, () => ({}))
export const productsRelations = relations(products, () => ({}))

// ── Types ─────────────────────────────────────────────────────────────────────
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type UserRole = (typeof userRoleEnum.enumValues)[number]
export type UserStatus = (typeof userStatusEnum.enumValues)[number]

export type Product = typeof products.$inferSelect
export type NewProduct = typeof products.$inferInsert
