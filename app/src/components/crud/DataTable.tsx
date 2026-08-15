import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { ErrorState } from "@/components/ui/error-state"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export interface DataTableColumn<T> {
  key: string
  header: string
  render: (item: T) => ReactNode
  className?: string
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  data: T[]
  getRowId: (item: T) => string
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  emptyMessage: ReactNode
  rowActions?: (item: T) => ReactNode
  skeletonRows?: number
}

// Tabela genérica com estados de loading (skeleton), erro e vazio prontos —
// reutilizada pelas páginas de CRUD (Usuários, Produtos). Colunas e ações de
// linha são configuráveis via props; a página mantém o dono dos dados/modais.
export function DataTable<T>({
  columns,
  data,
  getRowId,
  isLoading,
  isError,
  onRetry,
  emptyMessage,
  rowActions,
  skeletonRows = 6,
}: DataTableProps<T>) {
  if (isError) {
    return <ErrorState message="Não foi possível carregar os dados." onRetry={onRetry} />
  }

  const colSpan = columns.length + (rowActions ? 1 : 0)

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((c) => (
              <TableHead key={c.key} className={c.className}>
                {c.header}
              </TableHead>
            ))}
            {rowActions && <TableHead className="w-px" />}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: skeletonRows }).map((_, i) => (
              <TableRow key={i} className="hover:bg-transparent">
                {columns.map((c) => (
                  <TableCell key={c.key}>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                ))}
                {rowActions && (
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                )}
              </TableRow>
            ))
          ) : data.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={colSpan} className="h-32 text-center text-sm text-muted-foreground">
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            data.map((item) => (
              <TableRow key={getRowId(item)}>
                {columns.map((c) => (
                  <TableCell key={c.key} className={c.className}>
                    {c.render(item)}
                  </TableCell>
                ))}
                {rowActions && (
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">{rowActions(item)}</div>
                  </TableCell>
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}

// ── Paginação ─────────────────────────────────────────────────────────────────
export function TablePagination({
  page,
  limit,
  total,
  onPageChange,
}: {
  page: number
  limit: number
  total: number
  onPageChange: (page: number) => void
}) {
  const totalPages = Math.max(1, Math.ceil(total / limit))
  if (total <= limit) return null

  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-muted-foreground">
        Página {page} de {totalPages} · {total} {total === 1 ? "registro" : "registros"}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Próxima
        </Button>
      </div>
    </div>
  )
}
