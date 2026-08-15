import { Laptop, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { SegmentedControl } from "@/components/charts"
import { useTheme } from "@/components/theme-provider"

export function Settings() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Configurações</h1>
        <p className="text-sm text-muted-foreground">Preferências da conta e da aplicação</p>
      </div>

      {/* Aparência */}
      <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
        <div>
          <h2 className="text-sm font-semibold">Aparência</h2>
          <p className="text-xs text-muted-foreground">
            Escolha o tema da interface. Atalho: pressione <kbd className="rounded border px-1">D</kbd>.
          </p>
        </div>
        <SegmentedControl
          value={theme}
          onChange={setTheme}
          options={[
            { value: "light", label: "Claro", icon: Sun },
            { value: "dark", label: "Escuro", icon: Moon },
            { value: "system", label: "Sistema", icon: Laptop },
          ]}
          className="w-fit"
        />
      </section>

      {/* Perfil */}
      <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
        <div>
          <h2 className="text-sm font-semibold">Perfil</h2>
          <p className="text-xs text-muted-foreground">
            Dados de exemplo — conecte a um endpoint de autenticação real.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label>Nome</Label>
            <Input defaultValue="Administrador" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>E-mail</Label>
            <Input defaultValue="admin@boilerplate.dev" type="email" />
          </div>
        </div>
        <div>
          <Button size="sm" disabled>
            Salvar alterações
          </Button>
        </div>
      </section>

      {/* Sobre */}
      <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
        <h2 className="text-sm font-semibold">Sobre</h2>
        <Separator />
        <dl className="grid grid-cols-2 gap-y-2 text-sm sm:grid-cols-4">
          <dt className="text-muted-foreground">Aplicação</dt>
          <dd className="col-span-3 font-medium">Boilerplate Admin</dd>
          <dt className="text-muted-foreground">Stack</dt>
          <dd className="col-span-3 font-medium">React 19 + Elysia + Drizzle + PostgreSQL</dd>
          <dt className="text-muted-foreground">Versão</dt>
          <dd className="col-span-3 font-medium">0.1.0</dd>
        </dl>
      </section>
    </div>
  )
}
