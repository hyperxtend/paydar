import { lazy } from 'react'
import { Route } from 'react-router-dom'
import EditorRoute from '../components/EditorRoute'
import ProtectedRoute from '../components/ProtectedRoute'

const AppLayout = lazy(() => import('../components/layout/AppLayout'))
const DashboardPage = lazy(() => import('../pages/DashboardPage'))
const InvoicesPage = lazy(() => import('../pages/InvoicesPage'))
const InvoiceDetailPage = lazy(() => import('../pages/InvoiceDetailPage'))
const CreateInvoicePage = lazy(() => import('../pages/CreateInvoicePage'))
const ClientsPage = lazy(() => import('../pages/ClientsPage'))
const NotificationsPage = lazy(() => import('../pages/NotificationsPage'))
const NotificationRulesPage = lazy(() => import('../pages/NotificationRulesPage'))
const ReportsPage = lazy(() => import('../pages/ReportsPage'))
const AccountPage = lazy(() => import('../pages/AccountPage'))
const MfaSetupPage = lazy(() => import('../pages/MfaSetupPage'))

/** Pages inside the sidebar layout; signed-out visitors are sent to /login. */
export const protectedRoutes = (
  <Route
    element={
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    }
  >
    <Route path="/dashboard" element={<DashboardPage />} />
    <Route path="/invoices" element={<InvoicesPage />} />
    <Route element={<EditorRoute />}>
      <Route path="/invoices/new" element={<CreateInvoicePage />} />
    </Route>
    <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
    <Route path="/clients" element={<ClientsPage />} />
    <Route path="/notifications" element={<NotificationsPage />} />
    <Route path="/notification-rules" element={<NotificationRulesPage />} />
    <Route path="/reports" element={<ReportsPage />} />
    <Route path="/account" element={<AccountPage />} />
    <Route path="/account/mfa" element={<MfaSetupPage />} />
  </Route>
)
