import { tint } from "@/lib/tokens"

// Badge de status genérico — bolinha colorida + rótulo, reutilizado em
// Usuários (role/status) e Produtos (categoria/ativo).
export function StatusBadge({ label, color }: { label: string; color: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium"
      style={{ backgroundColor: tint(color, 14), color }}
    >
      <span className="size-1.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  )
}
