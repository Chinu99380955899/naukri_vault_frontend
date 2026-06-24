import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import {
  getRecruiterAuthState, loginRecruiter, registerRecruiter,
  logoutRecruiter, fetchRecruiterProfile,
} from '../services/api'

const RecruiterContext = createContext(null)

export function RecruiterProvider({ children }) {
  const [recruiter, setRecruiter] = useState(null)
  const [isRecruiterLoggedIn, setIsRecruiterLoggedIn] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const auth = getRecruiterAuthState()
    if (auth.isLoggedIn) {
      fetchRecruiterProfile().then(r => {
        setRecruiter(r)
        setIsRecruiterLoggedIn(true)
      }).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const r = await loginRecruiter(email, password)
    setRecruiter(r)
    setIsRecruiterLoggedIn(true)
    return r
  }, [])

  const register = useCallback(async (data) => {
    const r = await registerRecruiter(data)
    setRecruiter(r)
    setIsRecruiterLoggedIn(true)
    return r
  }, [])

  const logout = useCallback(async () => {
    await logoutRecruiter()
    setRecruiter(null)
    setIsRecruiterLoggedIn(false)
  }, [])

  const refreshRecruiter = useCallback(async () => {
    const r = await fetchRecruiterProfile()
    setRecruiter(r)
    return r
  }, [])

  return (
    <RecruiterContext.Provider value={{
      recruiter, isRecruiterLoggedIn, loading,
      login, register, logout, refreshRecruiter,
    }}>
      {children}
    </RecruiterContext.Provider>
  )
}

export function useRecruiter() {
  const ctx = useContext(RecruiterContext)
  if (!ctx) throw new Error('useRecruiter must be used within RecruiterProvider')
  return ctx
}
