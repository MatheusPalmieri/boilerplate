import { lazy } from "react"
import { createBrowserRouter, RouterProvider } from "react-router-dom"

import { AppLayout } from "@/components/layout/AppLayout"

const Dashboard = lazy(() =>
  import("@/pages/Dashboard").then((m) => ({ default: m.Dashboard }))
)
const Users = lazy(() => import("@/pages/Users").then((m) => ({ default: m.Users })))
const Products = lazy(() =>
  import("@/pages/Products").then((m) => ({ default: m.Products }))
)
const Settings = lazy(() =>
  import("@/pages/Settings").then((m) => ({ default: m.Settings }))
)

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "users", element: <Users /> },
      { path: "products", element: <Products /> },
      { path: "settings", element: <Settings /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
