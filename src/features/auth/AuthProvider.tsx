import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { apiRequest } from '../../core/http/apiClient'
import { appConfig } from '../../core/config'
import { tokenVault } from '../../core/security/tokenVault'

export type AuthUser = {
  userId: string
  organizationId: string
  name: string
  role: string
}

type AuthResponse = {
  accessToken: string
  refreshToken: string
  expiresAt: string
  user: AuthUser
}

type AuthContextValue = {
  user: AuthUser | null
  login: (email: string, password: string, turnstileToken?: string) => Promise<void>
  loginWithGoogle: (credential: string, turnstileToken?: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)
const sessionKey = 'leadorbit.active-session'

function restoreSession(): AuthResponse | null {
  try {
    const raw = window.sessionStorage.getItem(sessionKey)
    if (!raw) return null
    const session = JSON.parse(raw) as AuthResponse
    if (!session.accessToken || !session.refreshToken || !session.user?.userId) throw new Error('Invalid session')
    tokenVault.set(session)
    return session
  } catch {
    window.sessionStorage.removeItem(sessionKey)
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => restoreSession()?.user ?? null)

  const logout = useCallback(async () => {
    const refreshToken = tokenVault.get()?.refreshToken
    tokenVault.clear()
    window.sessionStorage.removeItem(sessionKey)
    setUser(null)
    if (refreshToken) {
      await apiRequest<void>('/api/v1/auth/logout', {
        method: 'POST',
        body: { refreshToken },
        anonymous: true,
      }).catch(() => undefined)
    }
  }, [])

  const acceptSession = useCallback((response: AuthResponse) => {
    tokenVault.set(response)
    window.sessionStorage.setItem(sessionKey, JSON.stringify(response))
    setUser(response.user)
  }, [])

  const login = useCallback(async (email: string, password: string, turnstileToken?: string) => {
    const normalizedEmail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) {
      throw new Error('Enter a valid email address.')
    }
    if (password.length < 8 || password.length > 128) {
      throw new Error('Password must contain between 8 and 128 characters.')
    }
    const response = await apiRequest<AuthResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: { email: normalizedEmail, password, turnstileToken },
      anonymous: true,
    })
    acceptSession(response)
  }, [acceptSession])

  const loginWithGoogle = useCallback(async (credential: string, turnstileToken?: string) => {
    if (!credential) throw new Error('Google did not return a valid sign-in credential.')
    const response = await apiRequest<AuthResponse>('/api/v1/auth/google', {
      method: 'POST', body: { credential, turnstileToken }, anonymous: true,
    })
    acceptSession(response)
  }, [acceptSession])

  useEffect(() => {
    if (!user) return
    let timer = window.setTimeout(logout, appConfig.inactivityTimeoutMs)
    const reset = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(logout, appConfig.inactivityTimeoutMs)
    }
    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'scroll', 'touchstart']
    events.forEach(event => window.addEventListener(event, reset, { passive: true }))
    return () => {
      window.clearTimeout(timer)
      events.forEach(event => window.removeEventListener(event, reset))
    }
  }, [logout, user])

  const value = useMemo(() => ({ user, login, loginWithGoogle, logout }), [login, loginWithGoogle, logout, user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider.')
  return context
}

