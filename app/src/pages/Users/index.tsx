import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod/v4"
import { Pencil, Plus, Search, Trash2, Users as UsersIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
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
import {
  useCreateUser,
  useDeleteUser,
  useUpdateUser,
  useUpdateUserStatus,
  useUsers,
} from "@/lib/queries"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { DEFAULT_PICKER_COLOR, PICKER_SWATCHES } from "@/lib/tokens"
import {
  USER_ROLE_HEX,
  USER_ROLE_LABELS,
  USER_STATUS_LABELS,
  type User,
  type UserRole,
  type UserStatus,
} from "@/types/entities"

// ── Schema ────────────────────────────────────────────────────────────────────
const schema = z.object({
  name: z.string().min(1, "Informe o nome"),
  email: z.email("Informe um e-mail válido"),
  role: z.enum(["ADMIN", "EDITOR", "VIEWER"]),
  color: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

// ── Página ────────────────────────────────────────────────────────────────────
export function Users() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [filterRole, setFilterRole] = useState<UserRole | "">("")
  const [filterStatus, setFilterStatus] = useState<UserStatus | "">("")
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [deleting, setDeleting] = useState<User | null>(null)

  const { data, isLoading, isError, refetch } = useUsers({
    page,
    limit: 10,
    search: search || undefined,
    role: filterRole || undefined,
    status: filterStatus || undefined,
  })
  const updateStatus = useUpdateUserStatus()
  const deleteMutation = useDeleteUser()

  const columns: DataTableColumn<User>[] = [
    {
      key: "name",
      header: "Usuário",
      render: (u) => (
        <div className="flex items-center gap-3">
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
            style={{ backgroundColor: u.color }}
          >
            {u.name
              .split(" ")
              .map((p) => p[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium">{u.name}</p>
            <p className="truncate text-xs text-muted-foreground">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Função",
      render: (u) => <StatusBadge label={USER_ROLE_LABELS[u.role]} color={USER_ROLE_HEX[u.role]} />,
    },
    {
      key: "status",
      header: "Status",
      render: (u) => (
        <button
          type="button"
          onClick={() =>
            updateStatus.mutate({ id: u.id, status: u.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" })
          }
          className="inline-flex items-center gap-1 transition-opacity hover:opacity-70"
          title="Alternar status"
        >
          <StatusBadge
            label={USER_STATUS_LABELS[u.status]}
            color={u.status === "ACTIVE" ? "#10b981" : "#6b7280"}
          />
        </button>
      ),
    },
    {
      key: "createdAt",
      header: "Criado em",
      className: "text-muted-foreground",
      render: (u) => formatDate(u.createdAt),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Usuários</h1>
          <p className="text-sm text-muted-foreground">
            {data?.total ?? 0} {data?.total === 1 ? "usuário cadastrado" : "usuários cadastrados"}
          </p>
        </div>
        <Button onClick={() => setCreating(true)} size="sm" className="gap-2">
          <Plus size={15} />
          Novo usuário
        </Button>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-48 flex-1">
          <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            className="pl-9"
          />
        </div>

        <Select
          value={filterRole || "all"}
          onValueChange={(v) => {
            setFilterRole(v === "all" ? "" : (v as UserRole))
            setPage(1)
          }}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Função" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as funções</SelectItem>
            {(Object.entries(USER_ROLE_LABELS) as [UserRole, string][]).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filterStatus || "all"}
          onValueChange={(v) => {
            setFilterStatus(v === "all" ? "" : (v as UserStatus))
            setPage(1)
          }}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todo status</SelectItem>
            {(Object.entries(USER_STATUS_LABELS) as [UserStatus, string][]).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tabela */}
      <DataTable
        columns={columns}
        data={data?.data ?? []}
        getRowId={(u) => u.id}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
        emptyMessage={
          <span className="flex flex-col items-center gap-2">
            <UsersIcon size={28} className="text-muted-foreground/40" />
            Nenhum usuário encontrado
          </span>
        }
        rowActions={(u) => (
          <>
            <button
              type="button"
              onClick={() => setEditing(u)}
              aria-label={`Editar ${u.name}`}
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Pencil size={14} />
            </button>
            <button
              type="button"
              onClick={() => setDeleting(u)}
              aria-label={`Excluir ${u.name}`}
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 size={14} />
            </button>
          </>
        )}
      />

      {data && <TablePagination page={page} limit={data.limit} total={data.total} onPageChange={setPage} />}

      {/* Modais */}
      {creating && <UserModal open onClose={() => setCreating(false)} title="Novo usuário" />}

      {editing && (
        <UserModal open onClose={() => setEditing(null)} title="Editar usuário" defaultValues={editing} />
      )}

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir usuário?</AlertDialogTitle>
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
function UserModal({
  open,
  onClose,
  title,
  defaultValues,
}: {
  open: boolean
  onClose: () => void
  title: string
  defaultValues?: User
}) {
  const create = useCreateUser()
  const update = useUpdateUser()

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
          email: defaultValues.email,
          role: defaultValues.role,
          color: defaultValues.color,
        }
      : { role: "VIEWER", color: DEFAULT_PICKER_COLOR },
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
      formId="user-form"
      onSubmit={onSubmit}
      isPending={isPending}
    >
      <div className="flex flex-col gap-4 py-1">
        <div className="flex flex-col gap-1.5">
          <Label>Nome</Label>
          <Input placeholder="Ex: Ana Beatriz Souza" autoFocus {...register("name")} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>E-mail</Label>
          <Input type="email" placeholder="ana@empresa.com" {...register("email")} />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>Função</Label>
          <Select value={watch("role")} onValueChange={(v) => setValue("role", v as UserRole)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.entries(USER_ROLE_LABELS) as [UserRole, string][]).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Cor do avatar</Label>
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
      </div>
    </FormModal>
  )
}
