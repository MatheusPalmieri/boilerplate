import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query"
import { toast } from "sonner"
import { api, type ListProductsParams, type ListUsersParams, type ProductInput, type UserInput } from "./api"
import type { UserStatus } from "@/types/entities"

// ── Query keys ────────────────────────────────────────────────────────────────
export const keys = {
  users: {
    all: ["users"] as const,
    lists: () => [...keys.users.all, "list"] as const,
    list: (params: ListUsersParams) => [...keys.users.lists(), params] as const,
  },
  products: {
    all: ["products"] as const,
    lists: () => [...keys.products.all, "list"] as const,
    list: (params: ListProductsParams) => [...keys.products.lists(), params] as const,
  },
  dashboard: {
    all: ["dashboard"] as const,
    summary: () => [...keys.dashboard.all, "summary"] as const,
  },
}

// ── Users ─────────────────────────────────────────────────────────────────────
export function useUsers(params: ListUsersParams) {
  return useQuery({
    queryKey: keys.users.list(params),
    queryFn: () => api.users.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useCreateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: UserInput) => api.users.create(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.users.all })
      qc.invalidateQueries({ queryKey: keys.dashboard.all })
      toast.success("Usuário criado")
    },
    onError: (e: Error) => toast.error(e.message ?? "Erro ao criar usuário"),
  })
}

export function useUpdateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string } & UserInput) => api.users.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.users.all })
      toast.success("Usuário atualizado")
    },
    onError: (e: Error) => toast.error(e.message ?? "Erro ao atualizar usuário"),
  })
}

export function useUpdateUserStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: UserStatus }) =>
      api.users.updateStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.users.all })
      qc.invalidateQueries({ queryKey: keys.dashboard.all })
      toast.success("Status atualizado")
    },
    onError: (e: Error) => toast.error(e.message ?? "Erro ao atualizar status"),
  })
}

export function useDeleteUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.users.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.users.all })
      qc.invalidateQueries({ queryKey: keys.dashboard.all })
      toast.success("Usuário excluído")
    },
    onError: (e: Error) => toast.error(e.message ?? "Erro ao excluir usuário"),
  })
}

// ── Products ──────────────────────────────────────────────────────────────────
export function useProducts(params: ListProductsParams) {
  return useQuery({
    queryKey: keys.products.list(params),
    queryFn: () => api.products.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useCreateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: ProductInput) => api.products.create(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.products.all })
      qc.invalidateQueries({ queryKey: keys.dashboard.all })
      toast.success("Produto criado")
    },
    onError: (e: Error) => toast.error(e.message ?? "Erro ao criar produto"),
  })
}

export function useUpdateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string } & ProductInput) => api.products.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.products.all })
      qc.invalidateQueries({ queryKey: keys.dashboard.all })
      toast.success("Produto atualizado")
    },
    onError: (e: Error) => toast.error(e.message ?? "Erro ao atualizar produto"),
  })
}

export function useDeleteProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.products.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.products.all })
      qc.invalidateQueries({ queryKey: keys.dashboard.all })
      toast.success("Produto excluído")
    },
    onError: (e: Error) => toast.error(e.message ?? "Erro ao excluir produto"),
  })
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export function useDashboardSummary() {
  return useQuery({ queryKey: keys.dashboard.summary(), queryFn: api.dashboard.summary })
}
