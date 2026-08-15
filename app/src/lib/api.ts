import type {
  DashboardSummary,
  Paginated,
  Product,
  User,
  UserRole,
  UserStatus,
} from "@/types/entities"

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001"

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.message ?? `Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export interface ListUsersParams {
  page?: number
  limit?: number
  search?: string
  role?: UserRole | ""
  status?: UserStatus | ""
}

export interface UserInput {
  name: string
  email: string
  role: UserRole
  color?: string
}

export interface ListProductsParams {
  page?: number
  limit?: number
  search?: string
  category?: string
  active?: "true" | "false" | ""
}

export interface ProductInput {
  name: string
  sku: string
  category: string
  price: number
  stock: number
  color?: string
  active?: boolean
}

export const api = {
  users: {
    list: (params: ListUsersParams = {}) => {
      const q = new URLSearchParams()
      if (params.page) q.set("page", String(params.page))
      if (params.limit) q.set("limit", String(params.limit))
      if (params.search) q.set("search", params.search)
      if (params.role) q.set("role", params.role)
      if (params.status) q.set("status", params.status)
      return request<Paginated<User>>(`/users?${q}`)
    },
    get: (id: string) => request<User>(`/users/${id}`),
    create: (body: UserInput) =>
      request<User>("/users", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: UserInput) =>
      request<User>(`/users/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    updateStatus: (id: string, status: UserStatus) =>
      request<User>(`/users/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    delete: (id: string) => request<{ success: boolean }>(`/users/${id}`, { method: "DELETE" }),
  },

  products: {
    list: (params: ListProductsParams = {}) => {
      const q = new URLSearchParams()
      if (params.page) q.set("page", String(params.page))
      if (params.limit) q.set("limit", String(params.limit))
      if (params.search) q.set("search", params.search)
      if (params.category) q.set("category", params.category)
      if (params.active) q.set("active", params.active)
      return request<Paginated<Product>>(`/products?${q}`)
    },
    get: (id: string) => request<Product>(`/products/${id}`),
    create: (body: ProductInput) =>
      request<Product>("/products", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: ProductInput) =>
      request<Product>(`/products/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    delete: (id: string) => request<{ success: boolean }>(`/products/${id}`, { method: "DELETE" }),
  },

  dashboard: {
    summary: () => request<DashboardSummary>("/dashboard/summary"),
  },
}
