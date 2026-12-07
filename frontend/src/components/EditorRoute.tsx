import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/** Wraps pages that only make sense for people who can change data; viewers go to the dashboard. */
export default function EditorRoute() {
  const { canEdit } = useAuth()
  return canEdit ? <Outlet /> : <Navigate to="/dashboard" replace />
}
