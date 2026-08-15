import { db } from "./index"
import { products, users, type NewProduct, type NewUser } from "./schema"

const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]
const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min
const randFloat = (min: number, max: number) => Number((Math.random() * (max - min) + min).toFixed(2))

const COLORS = ["#10b981", "#3b82f6", "#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#14b8a6", "#6b7280"]

// ── Usuários ─────────────────────────────────────────────────────────────────
const usersData: NewUser[] = [
  { name: "Ana Beatriz Souza", email: "ana.souza@example.com", role: "ADMIN", status: "ACTIVE", color: "#10b981" },
  { name: "Bruno Carvalho", email: "bruno.carvalho@example.com", role: "EDITOR", status: "ACTIVE", color: "#3b82f6" },
  { name: "Carla Mendes", email: "carla.mendes@example.com", role: "EDITOR", status: "ACTIVE", color: "#ec4899" },
  { name: "Diego Ferreira", email: "diego.ferreira@example.com", role: "VIEWER", status: "INACTIVE", color: "#f59e0b" },
  { name: "Elisa Ramos", email: "elisa.ramos@example.com", role: "VIEWER", status: "ACTIVE", color: "#8b5cf6" },
  { name: "Felipe Nogueira", email: "felipe.nogueira@example.com", role: "ADMIN", status: "ACTIVE", color: "#14b8a6" },
  { name: "Gabriela Lima", email: "gabriela.lima@example.com", role: "EDITOR", status: "INACTIVE", color: "#6366f1" },
  { name: "Henrique Alves", email: "henrique.alves@example.com", role: "VIEWER", status: "ACTIVE", color: "#6b7280" },
]

// ── Produtos ─────────────────────────────────────────────────────────────────
const categories = ["Eletrônicos", "Vestuário", "Casa", "Esporte", "Livros"]
const productNames: Record<string, string[]> = {
  Eletrônicos: ["Fone Bluetooth", "Carregador USB-C", "Mouse sem fio", "Teclado mecânico", "Webcam HD"],
  Vestuário: ["Camiseta básica", "Jaqueta jeans", "Tênis casual", "Boné", "Meia esportiva"],
  Casa: ["Luminária de mesa", "Jogo de panelas", "Cortina blackout", "Organizador de gavetas"],
  Esporte: ["Tapete de yoga", "Halteres 5kg", "Garrafa térmica", "Corda de pular"],
  Livros: ["Romance best-seller", "Livro técnico", "HQ", "Biografia"],
}

const productsData: NewProduct[] = []
for (const category of categories) {
  for (const name of productNames[category] ?? []) {
    productsData.push({
      name,
      sku: `${category.slice(0, 3).toUpperCase()}-${randInt(1000, 9999)}`,
      category,
      price: String(randFloat(19.9, 899.9)),
      stock: randInt(0, 60),
      color: pick(COLORS),
      active: Math.random() > 0.1,
    })
  }
}

console.log("Inserindo usuários...")
await db.insert(users).values(usersData)

console.log("Inserindo produtos...")
await db.insert(products).values(productsData)

console.log("Seed concluída.")
process.exit(0)
