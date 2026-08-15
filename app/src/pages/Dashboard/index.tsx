import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { ArrowUpRight, Boxes, PackageX, UserCheck, Users as UsersIcon } from "lucide-react"
import { Link } from "react-router-dom"
import { Skeleton } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/ui/error-state"
import { ChartCard, ChartTooltip, StatCard } from "@/components/charts"
import { StatusBadge } from "@/components/crud/StatusBadge"
import { useDashboardSummary } from "@/lib/queries"
import { formatCurrencyCompact, formatDate, formatMonthLabel, formatNumberCompact } from "@/lib/format"
import { PALETTE, STATUS, tint } from "@/lib/tokens"
import { USER_ROLE_HEX, USER_ROLE_LABELS, type UserRole } from "@/types/entities"

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return "Bom dia"
  if (h < 18) return "Boa tarde"
  return "Boa noite"
}

export function Dashboard() {
  const { data, isLoading, isError, refetch } = useDashboardSummary()

  const roleData = (data?.usersByRole ?? []).map((r) => ({
    role: r.role,
    label: USER_ROLE_LABELS[r.role],
    color: USER_ROLE_HEX[r.role],
    count: r.count,
  }))

  return (
    <div className="flex flex-col gap-8">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{greeting()} 👋</h1>
        <p className="text-sm text-muted-foreground">Visão geral do sistema</p>
      </div>

      {isError ? (
        <ErrorState message="Não foi possível carregar o resumo." onRetry={() => refetch()} />
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
            ) : (
              <>
                <StatCard
                  label="Usuários"
                  value={formatNumberCompact(data?.totalUsers ?? 0)}
                  hint={`${data?.activeUsers ?? 0} ativos`}
                  icon={UsersIcon}
                  accent={PALETTE.indigo}
                  delay={0}
                />
                <StatCard
                  label="Usuários ativos"
                  value={formatNumberCompact(data?.activeUsers ?? 0)}
                  hint="com status ativo"
                  icon={UserCheck}
                  accent={STATUS.active}
                  delay={60}
                />
                <StatCard
                  label="Produtos"
                  value={formatNumberCompact(data?.totalProducts ?? 0)}
                  hint="no catálogo"
                  icon={Boxes}
                  accent={PALETTE.blue}
                  delay={120}
                />
                <StatCard
                  label="Estoque baixo"
                  value={formatNumberCompact(data?.lowStockProducts ?? 0)}
                  hint="produtos com menos de 5 un."
                  icon={PackageX}
                  accent={STATUS.warning}
                  delay={180}
                />
              </>
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-5">
            {/* Novos usuários */}
            <ChartCard title="Novos usuários" subtitle="Últimos 6 meses" className="lg:col-span-3" delay={220}>
              {isLoading ? (
                <Skeleton className="h-52 w-full" />
              ) : !data?.signupTrend.length ? (
                <EmptyChart />
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={data.signupTrend}>
                    <defs>
                      <linearGradient id="gradUsers" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={PALETTE.indigo} stopOpacity={0.25} />
                        <stop offset="95%" stopColor={PALETTE.indigo} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="month"
                      tickFormatter={formatMonthLabel}
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={30} allowDecimals={false} />
                    <Tooltip content={<ChartTooltip label="" />} />
                    <Area
                      type="monotone"
                      dataKey="total"
                      name="Novos usuários"
                      stroke={PALETTE.indigo}
                      strokeWidth={2}
                      fill="url(#gradUsers)"
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            {/* Usuários por função */}
            <ChartCard title="Por função" subtitle="Distribuição de usuários" className="lg:col-span-2" delay={260}>
              {isLoading ? (
                <Skeleton className="h-52 w-full" />
              ) : !roleData.length ? (
                <EmptyChart />
              ) : (
                <RolesPie data={roleData} />
              )}
            </ChartCard>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Usuários recentes */}
            <ChartCard
              title="Usuários recentes"
              subtitle="Últimos cadastrados"
              delay={300}
              action={
                <Link
                  to="/users"
                  className="flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Ver todos
                  <ArrowUpRight size={13} />
                </Link>
              }
            >
              <div className="-mx-1 flex flex-col">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} />)
                ) : !data?.recentUsers.length ? (
                  <p className="py-10 text-center text-sm text-muted-foreground">Nenhum usuário ainda</p>
                ) : (
                  data.recentUsers.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between gap-3 rounded-md px-1 py-2.5 transition-colors hover:bg-muted/40"
                    >
                      <div className="flex min-w-0 items-center gap-3">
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
                          <p className="truncate text-sm font-medium">{u.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{formatDate(u.createdAt)}</p>
                        </div>
                      </div>
                      <StatusBadge label={USER_ROLE_LABELS[u.role]} color={USER_ROLE_HEX[u.role]} />
                    </div>
                  ))
                )}
              </div>
            </ChartCard>

            {/* Produtos recentes */}
            <ChartCard
              title="Produtos recentes"
              subtitle="Últimos cadastrados"
              delay={340}
              action={
                <Link
                  to="/products"
                  className="flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Ver todos
                  <ArrowUpRight size={13} />
                </Link>
              }
            >
              <div className="-mx-1 flex flex-col">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} />)
                ) : !data?.recentProducts.length ? (
                  <p className="py-10 text-center text-sm text-muted-foreground">Nenhum produto ainda</p>
                ) : (
                  data.recentProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 rounded-md px-1 py-2.5 transition-colors hover:bg-muted/40"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex size-8 shrink-0 items-center justify-center rounded-lg"
                          style={{ backgroundColor: tint(p.color) }}
                        >
                          <span className="size-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{p.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{p.category}</p>
                        </div>
                      </div>
                      <span className="shrink-0 text-sm font-semibold tabular-nums">
                        {formatCurrencyCompact(p.price)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </ChartCard>
          </div>
        </>
      )}
    </div>
  )
}

// ── Sub-componentes ───────────────────────────────────────────────────────────
function EmptyChart() {
  return (
    <div className="flex h-52 items-center justify-center text-sm text-muted-foreground">
      Sem dados para exibir
    </div>
  )
}

function RowSkeleton() {
  return (
    <div className="flex items-center justify-between px-1 py-2.5">
      <div className="flex items-center gap-3">
        <Skeleton className="size-8 rounded-full" />
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <Skeleton className="h-4 w-16" />
    </div>
  )
}

function RolesPie({ data }: { data: { role: UserRole; label: string; color: string; count: number }[] }) {
  return (
    <div className="flex flex-col gap-3">
      <ResponsiveContainer width="100%" height={140}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="count" nameKey="label" strokeWidth={0}>
            {data.map((entry) => (
              <Cell key={entry.role} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-col gap-1.5">
        {data.map((item) => (
          <div key={item.role} className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="truncate text-xs text-muted-foreground">{item.label}</span>
            </div>
            <span className="text-xs font-medium tabular-nums">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
