import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../api/auth'
import { mfaApi } from '../api/mfa'
import { useAuth } from '../context/AuthContext'

// Each hook updates the session and navigates in the same callback, so no page
// renders in between with a half-finished sign-in.

export function useLogin() {
  const { startSession, requireMfa } = useAuth()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (auth) => {
      if (auth.mfaRequired && auth.mfaPendingToken) {
        requireMfa(auth.mfaPendingToken)
        navigate('/mfa-verify')
        return
      }
      startSession(auth)
      navigate('/dashboard')
    },
  })
}

export function useRegister() {
  const { startSession } = useAuth()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (auth) => {
      startSession(auth)
      navigate('/dashboard')
    },
  })
}

export function useVerifyMfa() {
  const { mfaPendingToken, startSession } = useAuth()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (code: string) => mfaApi.verify(mfaPendingToken!, code),
    onSuccess: (auth) => {
      startSession(auth)
      navigate('/dashboard', { replace: true })
    },
  })
}
