import { connectSocket } from '@/services/socket'
import { defineStore } from 'pinia'

interface AuthState {
  token: string | null
  username: string | null
  userId?: string | null
}
function parseJwt(token: string | null) {
  if (!token) return null
  try {
    const base64 = token.split('.')[1]
    if (!base64) return null
    const json = atob(base64)
    return JSON.parse(json) as Record<string, any>
  } catch (e) {
    console.error('Failed to parse JWT', e)
    return null
  }
}
export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    token: null,
    username: null,
    userId: null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
  },

  actions: {
    loadFromLocalStorage() {
      this.token = localStorage.getItem('token')
      this.username = localStorage.getItem('username')
      this.userId = localStorage.getItem('userId')
    },

    async login(username: string, password: string) {
      const response = await fetch('http://localhost:3001/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (data.failed) {
        throw { type: 'api', code: data.code, extra: data.extra }
      }

      this.token = data.token
      this.username = username

      const payload = parseJwt(data.token)

      this.userId = payload?.user_id ?? payload?.sub ?? null

      localStorage.setItem('token', data.token)
      connectSocket(data.token)
      localStorage.setItem('username', username)

      if (this.userId) {
        localStorage.setItem('userId', this.userId)
      }
    },

    async register(username: string, password: string, confirmPassword: string) {
      const response = await fetch('http://localhost:3001/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (data.failed) {
        throw { type: 'api', code: data.code, extra: data.extra }
      }
      this.userId = data.user_id
      if (this.userId) {
        localStorage.setItem('userId', this.userId)
      }

      return true
    },

    logout() {
      this.token = null
      this.username = null
      this.userId = null
      localStorage.removeItem('token')
      localStorage.removeItem('username')
      localStorage.removeItem('userId')
    },
  },
})
