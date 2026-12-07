import { createContext, useContext, useState, ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { authApi } from '../api/auth'
import { clearTokens, getAccessToken, saveTokens } from '../lib/tokens'
import type { AuthResponse, UserResponse } from '../types/auth'

interface AuthContextType {
  user:            UserResponse | null
  canEdit:         boolean         // false for VIEWER, who is read-only (the backend enforces it)
  isLoading:       boolean
  mfaPendingToken: string | null   // set when login still needs the MFA step
  startSession:    (auth: AuthResponse) => void
  requireMfa:      (pendingToken: string) => void
  logout:          () => void
}

const SESSION_KEY = ['session']

const AuthContext = createContext<AuthContextType | null>(null)

/** Holds who is signed in. The sign-in requests themselves live in hooks/useAuthMutations. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [hasSession, setHasSession]           = useState(() => !!getAccessToken())
  const [mfaPendingToken, setMfaPendingToken] = useState<string | null>(null)

  // Restores the session after a page reload; sign-in fills this cache entry directly
  const { data, isLoading } = useQuery({
    queryKey: SESSION_KEY,
    queryFn: async () => {
      try {
        return await authApi.getMe()
      } catch (error) {
        clearTokens()
        throw error
      }
    },
    enabled: hasSession,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  })

  const startSession = ({ accessToken, refreshToken, user }: AuthResponse) => {
    if (!accessToken || !refreshToken || !user) throw new Error('Sign-in response is missing the session')
    saveTokens(accessToken, refreshToken)
    queryClient.setQueryData(SESSION_KEY, user)
    setMfaPendingToken(null)
    setHasSession(true)
  }

  const logout = () => {
    clearTokens()
    setMfaPendingToken(null)
    setHasSession(false)
    // Drop everything cached so the next person to sign in never sees this account's data
    queryClient.clear()
  }

  const user = hasSession ? data ?? null : null

  return (
    <AuthContext.Provider
      value={{
        user,
        canEdit: !!user && user.role !== 'VIEWER',
        isLoading,
        mfaPendingToken,
        startSession,
        requireMfa: setMfaPendingToken,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
