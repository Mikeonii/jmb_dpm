import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '../api/dpm'

export const useAuthStore = defineStore('auth', () => {
  const user = ref((() => {
    try { return JSON.parse(localStorage.getItem('dpm_user')) } catch { return null }
  })())
  const token = ref(localStorage.getItem('dpm_token') || null)
  const loading = ref(false)

  const isAuthenticated = computed(() => !!token.value)

  async function login(username, password) {
    loading.value = true
    try {
      const res = await authApi.login(username, password)
      const t = res.data
      localStorage.setItem('dpm_token', t)
      token.value = t
      const userRes = await authApi.attempt()
      const u = userRes.data
      localStorage.setItem('dpm_user', JSON.stringify(u))
      user.value = u
      loading.value = false
      return { success: true }
    } catch (error) {
      loading.value = false
      return { success: false, message: error.response?.data?.message || 'Login failed' }
    }
  }

  async function attempt() {
    try {
      const res = await authApi.attempt()
      const u = res.data
      localStorage.setItem('dpm_user', JSON.stringify(u))
      user.value = u
    } catch {
      user.value = null
      token.value = null
      localStorage.removeItem('dpm_token')
      localStorage.removeItem('dpm_user')
    }
  }

  async function logout() {
    try {
      await authApi.logout()
    } catch {
      // ignore
    }
    localStorage.removeItem('dpm_token')
    localStorage.removeItem('dpm_user')
    user.value = null
    token.value = null
  }

  return { user, token, loading, isAuthenticated, login, attempt, logout }
})
