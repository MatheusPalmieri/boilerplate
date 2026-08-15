import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod/v4"
import { Package, Pencil, Plus, Search, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { FormModal } from "@/components/forms/FormModal"
import { DataTable, TablePagination, type DataTableColumn } from "@/components/crud/DataTable"
import { StatusBadge } from "@/components/crud/StatusBadge"
import { useCreateProduct, useDeleteProduct, useProducts, useUpdateProduct } from "@/lib/queries"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { DEFAULT_PICKER_COLOR, PICKER_SWATCHES, STATUS } from "@/lib/tokens"
import { PRODUCT_CATEGORIES, type Product } from "@/types/entities"

// ── Schema ────────────────────────────────────────────────────────────────────
const schema = z.object({
  name: z.string().min(1, "Informe o nome"),
  sku: z.string().min(1, "Informe o SKU"),
  category: z.string().min(1, "Selecione a categoria"),
  price: z.number({ error: "Informe o preço" }).nonnegative("Preço deve ser positivo"),
  stock: z.number({ error: "Informe o estoque" }).int().nonnegative("Estoque deve ser positivo"),
  color: z.string().optional(),
  active: z.boolean().optional(),
})

type FormValues = z.infer<typeof schema>

// ── Página ────────────────────────────────────────────────────────────────────
export function Products() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [filterCategory, setFilterCategory] = useState("")
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState<Product | null>(null)

  const { data, isLoading, isError, refetch } = useProducts({
    page,
    limit: 10,
    search: search || undefined,
    category: filterCategory || undefined,
  })
  const deleteMutation = useDeleteProduct()

  const columns: DataTableColumn<Product>[] = [
    {
      key: "name",
      header: "Produto",
      render: (p) => (
        <div className="flex items-center gap-3">
          <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} />
          <div className="min-w-0">
            <p className="truncate font-medium">{p.name}</p>
            <p className="truncate text-xs text-muted-foreground">{p.sku}</p>
          </div>
        </div>
      ),
    },
    { key: "category", header: "Categoria", render: (p) => p.category },
    {
      key: "price",
      header: "Preço",
      className: "tabular-nums",
      render: (p) => formatCurrency(p.price),
    },
    {
      key: "stock",
      header: "Estoque",
      render: (p) => (
        <span className={cn("tabular-nums", p.stock < 5 && "font-semibold text-destructive")}>
          {p.stock}
        </span>
      ),
    },
    {
      key: "active",
      header: "Status",
      render: (p) => (
        <StatusBadge
          label={p.active ? "Ativo" : "Inativo"}
          color={p.active ? STATUS.active : STATUS.inactive}
        />
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Produtos</h1>
          <p className="text-sm text-muted-foreground">
            {data?.total ?? 0} {data?.total === 1 ? "produto cadastrado" : "produtos cadastrados"}
          </p>
        </div>
        <Button onClick={() => setCreating(true)} size="sm" className="gap-2">
          <Plus size={15} />
          Novo produto
        </Button>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-48 flex-1">
          <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou SKU..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            className="pl-9"
          />
        </div>

        <Select
          value={filterCategory || "all"}
          onValueChange={(v) => {
            setFilterCategory(v === "all" ? "" : v)
            setPage(1)
          }}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as categorias</SelectItem>
            {PRODUCT_CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tabela */}
      <DataTable
        columns={columns}
        data={data?.data ?? []}
        getRowId={(p) => p.id}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
        emptyMessage={
          <span className="flex flex-col items-center gap-2">
            <Package size={28} className="text-muted-foreground/40" />
            Nenhum produto encontrado
          </span>
        }
        rowActions={(p) => (
          <>
            <button
              type="button"
              onClick={() => setEditing(p)}
              aria-label={`Editar ${p.name}`}
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Pencil size={14} />
            </button>
            <button
              type="button"
              onClick={() => setDeleting(p)}
              aria-label={`Excluir ${p.name}`}
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 size={14} />
            </button>
          </>
        )}
      />

      {data && <TablePagination page={page} limit={data.limit} total={data.total} onPageChange={setPage} />}

      {/* Modais */}
      {creating && <ProductModal open onClose={() => setCreating(false)} title="Novo produto" />}

      {editing && (
        <ProductModal open onClose={() => setEditing(null)} title="Editar produto" defaultValues={editing} />
      )}

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir produto?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{deleting?.name}</strong> será removido. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleting) deleteMutation.mutate(deleting.id, { onSuccess: () => setDeleting(null) })
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

// ── Modal de criar/editar ─────────────────────────────────────────────────────
function ProductModal({
  open,
  onClose,
  title,
  defaultValues,
}: {
  open: boolean
  onClose: () => void
  title: string
  defaultValues?: Product
}) {
  const create = useCreateProduct()
  const update = useUpdateProduct()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues
      ? {
          name: defaultValues.name,
          sku: defaultValues.sku,
          category: defaultValues.category,
          price: Number(defaultValues.price),
          stock: defaultValues.stock,
          color: defaultValues.color,
          active: defaultValues.active,
        }
      : { category: PRODUCT_CATEGORIES[0], color: DEFAULT_PICKER_COLOR, active: true, stock: 0 },
  })

  const selectedColor = watch("color") || DEFAULT_PICKER_COLOR

  const onSubmit = handleSubmit((values) => {
    const finish = () => {
      onClose()
      reset()
    }
    if (defaultValues) {
      update.mutate({ id: defaultValues.id, ...values }, { onSuccess: finish })
    } else {
      create.mutate(values, { onSuccess: finish })
    }
  })

  const isPending = create.isPending || update.isPending

  return (
    <FormModal
      open={open}
      onClose={() => {
        onClose()
        reset()
      }}
      title={title}
      formId="product-form"
      onSubmit={onSubmit}
      isPending={isPending}
    >
      <div className="flex flex-col gap-4 py-1">
        <div className="flex flex-col gap-1.5">
          <Label>Nome</Label>
          <Input placeholder="Ex: Fone Bluetooth" autoFocus {...register("name")} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label>SKU</Label>
            <Input placeholder="Ex: ELE-1234" {...register("sku")} />
            {errors.sku && <p className="text-xs text-destructive">{errors.sku.message}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Categoria</Label>
            <Select value={watch("category")} onValueChange={(v) => setValue("category", v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRODUCT_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label>Preço (R$)</Label>
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="0,00"
              {...register("price", { valueAsNumber: true })}
            />
            {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Estoque</Label>
            <Input type="number" min="0" step="1" {...register("stock", { valueAsNumber: true })} />
            {errors.stock && <p className="text-xs text-destructive">{errors.stock.message}</p>}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Cor</Label>
          <div className="flex flex-wrap gap-2">
            {PICKER_SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setValue("color", c)}
                aria-label={`Selecionar cor ${c}`}
                className={cn(
                  "size-9 rounded-full transition-transform hover:scale-110 sm:size-7",
                  selectedColor.toLowerCase() === c.toLowerCase() &&
                    "ring-2 ring-ring ring-offset-2 ring-offset-background scale-110"
                )}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5">
          <Checkbox
            checked={watch("active") ?? true}
            onCheckedChange={(c) => setValue("active", c === true)}
            className="mt-0.5"
          />
          <span className="flex flex-col">
            <span className="text-sm font-medium">Produto ativo</span>
            <span className="text-xs text-muted-foreground">
              Produtos inativos não aparecem para venda, mas continuam no catálogo.
            </span>
          </span>
        </label>
      </div>
    </FormModal>
  )
}
