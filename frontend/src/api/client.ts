import axios from 'axios'
import { clearTokens, getAccessToken } from '../lib/tokens'

const apiClient = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

// Attach access token to every request
apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// On 401, clear tokens and redirect to login. Sign-in requests are left alone: there a 401
// means a wrong password or code, and reloading would wipe the form's error message.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isSignIn = error.config?.url?.startsWith('/auth/')
    if (error.response?.status === 401 && !isSignIn) {
      clearTokens()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default apiClient
