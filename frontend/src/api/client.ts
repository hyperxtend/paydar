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

// On 401, clear tokens and redirect to login, except for requests that handle it themselves:
// - sign-in: a 401 means a wrong password or code, and reloading would wipe the form's error
// - session restore: AuthContext clears the tokens, and public pages must stay open
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url ?? ''
    const handlesOwn401 = url.startsWith('/auth/') || url === '/users/me'
    if (error.response?.status === 401 && !handlesOwn401) {
      clearTokens()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default apiClient
