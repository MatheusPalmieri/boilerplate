import { STATUS } from "@/lib/tokens"

export type UserRole = "ADMIN" | "EDITOR" | "VIEWER"
export type UserStatus = "ACTIVE" | "INACTIVE"

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  status: UserStatus
  color: string
  createdAt: string
  updatedAt: string
}

export interface Product {
  id: string
  name: string
  sku: string
  category: string
  price: string
  stock: number
  color: string
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface Paginated<T> {
  data: T[]
  total: number
  page: number
  limit: number
}

export interface DashboardSummary {
  totalUsers: number
  activeUsers: number
  totalProducts: number
  lowStockProducts: number
  inventoryValue: string
  usersByRole: { role: UserRole; count: number }[]
  recentUsers: User[]
  recentProducts: Product[]
  signupTrend: { month: string; total: number }[]
}

// ── Labels e cores ──────────────────────────────────────────────────────────
export const USER_ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrador",
  EDITOR: "Editor",
  VIEWER: "Visualizador",
}

export const USER_ROLE_HEX: Record<UserRole, string> = {
  ADMIN: STATUS.admin,
  EDITOR: STATUS.editor,
  VIEWER: STATUS.viewer,
}

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  ACTIVE: "Ativo",
  INACTIVE: "Inativo",
}

export const PRODUCT_CATEGORIES = ["Eletrônicos", "Vestuário", "Casa", "Esporte", "Livros", "Outro"]
