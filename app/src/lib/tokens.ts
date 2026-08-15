// Fonte ÚNICA de cores de dados/visualização da aplicação.
//
// Por que aqui (e não só no index.css)?
// - Cores armazenadas no banco (user.color, product.color) são hex.
// - O seletor de cor grava hex.
// - Recharts e estilos inline (`style={{ backgroundColor }}`) precisam de string.
// Logo, a paleta de DADOS vive em JS, como hex. Os tokens semânticos do tema
// (background, card, primary, etc.) vivem no index.css e são consumidos via
// classes Tailwind. Nenhum hex deve ser escrito solto fora deste arquivo.

// ── Paleta base (escala nomeada) ──────────────────────────────────────────────
export const PALETTE = {
  indigo: "#6366f1",
  blue: "#3b82f6",
  emerald: "#10b981",
  violet: "#8b5cf6",
  purple: "#a855f7",
  pink: "#ec4899",
  rose: "#f43f5e",
  red: "#ef4444",
  orange: "#f97316",
  amber: "#f59e0b",
  teal: "#14b8a6",
  cyan: "#06b6d4",
  slate: "#64748b",
  gray: "#6b7280",
} as const

// ── Cores semânticas de status ─────────────────────────────────────────────────
// Significado fixo — reutilizado por badges, gráficos e indicadores.
export const STATUS = {
  active: PALETTE.emerald,
  inactive: PALETTE.gray,
  warning: PALETTE.amber,
  danger: PALETTE.red,
  admin: PALETTE.violet,
  editor: PALETTE.blue,
  viewer: PALETTE.gray,
} as const

// ── Paleta ordenada para séries de gráfico ────────────────────────────────────
// Lidera com o indigo (cor da marca) e segue com acentos contrastantes.
export const CHART_PALETTE = [
  PALETTE.indigo,
  PALETTE.emerald,
  PALETTE.amber,
  PALETTE.violet,
  PALETTE.rose,
  PALETTE.cyan,
  PALETTE.orange,
  PALETTE.purple,
]

// ── Swatches do seletor de cor (CRUD de usuários / produtos) ──────────────────
export const PICKER_SWATCHES = [
  PALETTE.indigo,
  PALETTE.blue,
  PALETTE.emerald,
  PALETTE.violet,
  PALETTE.purple,
  PALETTE.pink,
  PALETTE.red,
  PALETTE.orange,
  PALETTE.amber,
  PALETTE.teal,
  PALETTE.cyan,
  PALETTE.gray,
]

// Cor padrão usada como fallback de formulário/seletor.
export const DEFAULT_PICKER_COLOR = PALETTE.indigo

// ── Helper de tingimento ──────────────────────────────────────────────────────
// Gera um fundo translúcido a partir de qualquer cor CSS válida.
export function tint(color: string, percent = 12) {
  return `color-mix(in oklch, ${color} ${percent}%, transparent)`
}
