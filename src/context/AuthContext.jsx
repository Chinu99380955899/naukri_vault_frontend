import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getAuthState, loginUser, registerUser, logoutUser, fetchUserProfile } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const auth = getAuthState()
    if (auth.isLoggedIn) {
      fetchUserProfile().then(u => {
        setUser(u)
        setIsLoggedIn(true)
      }).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const u = await loginUser(email, password)
    setUser(u)
    setIsLoggedIn(true)
    return u
  }, [])

  const register = useCallback(async (data) => {
    const u = await registerUser(data)
    setUser(u)
    setIsLoggedIn(true)
    return u
  }, [])

  const logout = useCallback(async () => {
    await logoutUser()
    setUser(null)
    setIsLoggedIn(false)
  }, [])

  const refreshUser = useCallback(async () => {
    const u = await fetchUserProfile()
    setUser(u)
    return u
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoggedIn, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
