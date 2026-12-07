import apiClient from './client'
import type { AuthResponse } from '../types/auth'

export const mfaApi = {
  status: async (): Promise<{ mfaEnabled: boolean }> => {
    const res = await apiClient.get('/mfa/status')
    return res.data
  },

  beginEnrol: async (): Promise<{ secret: string; qrCodeBase64: string; otpAuthUrl: string }> => {
    const res = await apiClient.post('/mfa/enrol')
    return res.data
  },

  confirmEnrol: async (code: number): Promise<string[]> => {
    const res = await apiClient.post('/mfa/enrol/confirm', { code })
    return res.data // array of backup codes
  },

  disable: async (code: number): Promise<void> => {
    await apiClient.post('/mfa/disable', { code })
  },

  verify: async (mfaPendingToken: string, code: string): Promise<AuthResponse> => {
    const res = await apiClient.post<AuthResponse>('/auth/mfa-verify', { mfaPendingToken, code })
    return res.data
  },
}
