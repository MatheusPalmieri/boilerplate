import { cn } from "@/lib/utils"
import { PALETTE } from "@/lib/tokens"

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id="logo-grad" x1="0" y1="0" x2="40" y2="40">
          <stop offset="0%" stopColor={PALETTE.indigo} />
          <stop offset="100%" stopColor={PALETTE.violet} />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#logo-grad)" />
      {/* Símbolo de cubo/bloco — representa o "bloco de construção" do boilerplate */}
      <path d="M20 9L30 14.5V25.5L20 31L10 25.5V14.5L20 9Z" stroke="white" strokeWidth="2.4" strokeLinejoin="round" fill="none" />
      <path d="M20 20L30 14.5M20 20L10 14.5M20 20V31" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Logo({ collapsed }: { collapsed?: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center transition-all duration-300",
        collapsed ? "gap-0" : "gap-2.5"
      )}
    >
      <LogoMark className="size-9" />
      {!collapsed && (
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm leading-tight font-semibold tracking-tight">
            Boilerplate
          </span>
          <span className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase">
            Admin
          </span>
        </div>
      )}
    </div>
  )
}
