import { cors } from "@elysiajs/cors"
import { Elysia } from "elysia"
import { dashboardRoute } from "./routes/dashboard"
import { productsRoute } from "./routes/products"
import { usersRoute } from "./routes/users"

const app = new Elysia()
  .use(cors({ origin: "http://localhost:5173" }))
  .use(usersRoute)
  .use(productsRoute)
  .use(dashboardRoute)
  .listen(3001)

console.log(`🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`)
