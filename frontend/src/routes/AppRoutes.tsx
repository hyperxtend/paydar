import { Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Spinner from '../components/ui/Spinner'
import { protectedRoutes } from './protectedRoutes'
import { publicRoutes } from './publicRoutes'

/** Every page is code-split; the spinner covers the first download of a page's chunk. */
export default function AppRoutes() {
  return (
    <Suspense fallback={<Spinner className="min-h-screen" />}>
      <Routes>
        {publicRoutes}
        {protectedRoutes}

        {/* "/" and unknown URLs: the dashboard, or login when signed out */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  )
}
