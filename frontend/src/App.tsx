import { AuthBootstrap } from "@/auth/AuthBootstrap"
import { Route, Routes } from "react-router-dom"
import { AppLayout } from "@/components/layout/AppLayout"
import { ProtectedRoute } from "@/components/routes/ProtectedRoute"
import type { Role } from "@/types"
import LoginPage from "@/pages/LoginPage"
import NotFoundPage from "@/pages/NotFoundPage"

const ALL_ROLES: Role[] = ["admin", "bendahara", "pengelola_aset", "pemeriksa", "pimpinan"]

export default function App() {
  return (
    <AuthBootstrap>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute roles={ALL_ROLES} />}>
          <Route path="/*" element={<AppLayout />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthBootstrap>
  )
}
