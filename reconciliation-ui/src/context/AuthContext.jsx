import React, { createContext, useContext, useState } from 'react'

const AuthContext = createContext()

// Helper: attach JWT to every fetch automatically
export function apiFetch(url, options = {}) {
  const token = localStorage.getItem('recon_token')
  const headers = {
    ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  }
  return fetch(url, { ...options, headers })
}

// For multipart (file upload) — no Content-Type header so browser sets boundary
export function apiFetchForm(url, formData) {
  const token = localStorage.getItem('recon_token')
  return fetch(url, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  })
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('recon_user')
    return saved ? JSON.parse(saved) : null
  })

  const saveUser = (data) => {
    localStorage.setItem('recon_token', data.token)
    const u = { id: data.userId, name: data.name, email: data.email, role: data.role }
    localStorage.setItem('recon_user', JSON.stringify(u))
    setUser(u)
    return u
  }

  const login = async (email, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const json = await res.json()
    if (!json.success) throw new Error(json.message || 'Login failed.')
    return saveUser(json.data)
  }

  const register = async (name, email, password) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })
    const json = await res.json()
    if (!json.success) throw new Error(json.message || 'Registration failed.')
    return saveUser(json.data)
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('recon_user')
    localStorage.removeItem('recon_token')
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
