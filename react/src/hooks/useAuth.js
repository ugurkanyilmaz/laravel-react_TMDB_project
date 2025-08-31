import { useEffect, useState } from 'react'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export const useAuth = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Register hook
  const register = async (countryCode, phone, password) => {
    setLoading(true)
    setError(null)
    
    try {
      const fullPhone = countryCode + phone.replace(/\D/g, '')
      
      const response = await fetch(`${API_BASE_URL}/api/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          phone: fullPhone,
          password: password
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'register failed')
      }

      return { success: true, data }
    } catch (err) {
      setError(err.message)
      return { success: false, error: err.message }
    } finally {
      setLoading(false)
    }
  }

  // Login hook
  const login = async (countryCode, phone, password) => {
    setLoading(true)
    setError(null)
    
    try {
      const fullPhone = countryCode + phone.replace(/\D/g, '')
      
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          phone: fullPhone,
          password: password
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Giriş başarısız')
      }

      return { success: true, data }
    } catch (err) {
      setError(err.message)
      return { success: false, error: err.message }
    } finally {
      setLoading(false)
    }
  }

  // Logout hook
  const logout = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/logout`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Çıkış başarısız')
      }

      return { success: true }
    } catch (err) {
      setError(err.message)
      return { success: false, error: err.message }
    } finally {
      setLoading(false)
    }
  }

  return {
    register,
    login,
    logout,
    loading,
    error,
    clearError: () => setError(null)
  }
}

export const useAuthGuard = () => {
  const [checking, setChecking] = useState(true)
  const [user, setUser] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function run() {
      setChecking(true)
      setError(null)
      try {
        const res = await fetch(`${API_BASE_URL}/api/me`, {
          credentials: 'include',
          headers: { 'Accept': 'application/json' },
        })
        if (res.ok) {
          const json = await res.json()
          if (!cancelled) setUser(json.user)
        } else {
          if (!cancelled) setUser(null)
        }
      } catch (e) {
        if (!cancelled) setError(e.message)
      } finally {
        if (!cancelled) setChecking(false)
      }
    }
    run()
    return () => { cancelled = true }
  }, [])

  return { checking, user, error }
}
