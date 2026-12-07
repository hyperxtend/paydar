import { lazy } from 'react'
import { Navigate, Route } from 'react-router-dom'

const AuthLayout = lazy(() => import('../components/auth/AuthLayout'))
const MfaVerifyPage = lazy(() => import('../pages/MfaVerifyPage'))
const PublicInvoicePage = lazy(() => import('../pages/PublicInvoicePage'))

/** Pages that don't need a session. */
export const publicRoutes = (
  <>
    {/* Login and register are tabs of one page (AuthLayout renders both forms) */}
    <Route path="/login" element={<AuthLayout />}>
      <Route index element={null} />
      <Route path="register" element={null} />
    </Route>
    <Route path="/register" element={<Navigate to="/login/register" replace />} />
    <Route path="/mfa-verify" element={<MfaVerifyPage />} />
    <Route path="/invoice/:token" element={<PublicInvoicePage />} />
  </>
)
