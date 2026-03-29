import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import { Sun, Moon, TrendingUp, Shield, BarChart2, GitMerge } from 'lucide-react'

export default function Auth() {
  const { login, register } = useAuth()
  const { isDark, toggle } = useTheme()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.email || !form.password) return setError('Please fill in all fields.')
    if (mode === 'register') {
      if (!form.name) return setError('Name is required.')
      if (form.password.length < 6) return setError('Password must be at least 6 characters.')
      if (form.password !== form.confirm) return setError('Passwords do not match.')
    }
    setLoading(true)
    try {
      if (mode === 'login') await login(form.email, form.password)
      else await register(form.name, form.email, form.password)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const features = [
    { icon: TrendingUp, label: 'Smart Matching', desc: 'Exact & fuzzy reconciliation with configurable tolerances' },
    { icon: BarChart2,  label: 'Live Analytics', desc: 'Real-time charts and match rate dashboards' },
    { icon: GitMerge,   label: 'Case Management', desc: 'Auto-create and track mismatch cases' },
    { icon: Shield,     label: 'Audit Ready',    desc: 'Full transaction history and explanation logs' },
  ]

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: isDark
        ? 'linear-gradient(135deg, #0f1117 0%, #13151f 50%, #0d0f18 100%)'
        : 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #f0fdf4 100%)',
    }}>
      {/* Left panel */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '60px', display: window.innerWidth < 900 ? 'none' : 'flex',
      }}>
        <div style={{ maxWidth: 480 }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 48 }}>
            <div style={{
              width: 48, height: 48, borderRadius: 14,
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, fontWeight: 800, color: '#fff', boxShadow: '0 8px 24px rgba(99,102,241,0.4)',
            }}>R</div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>ReconPlatform</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Financial Reconciliation Suite</div>
            </div>
          </div>

          <h1 style={{ fontSize: 38, fontWeight: 800, color: 'var(--text)', lineHeight: 1.2, marginBottom: 16 }}>
            Reconcile smarter,<br />
            <span style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              not harder.
            </span>
          </h1>
          <p style={{ fontSize: 16, color: 'var(--text-sub)', lineHeight: 1.7, marginBottom: 48 }}>
            Upload CSV files, normalize data, run intelligent matching, and manage exceptions — all in one place.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                  background: 'var(--accent-soft)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={18} color="var(--accent)" />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{label}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div style={{
        width: 480, display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '40px', background: 'var(--bg-card)',
        borderLeft: '1px solid var(--border)',
        boxShadow: isDark ? '-20px 0 60px rgba(0,0,0,0.4)' : '-20px 0 60px rgba(0,0,0,0.06)',
      }}>
        {/* Theme toggle */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 32 }}>
          <button onClick={toggle} style={{
            width: 40, height: 40, borderRadius: 10, border: '1px solid var(--border)',
            background: 'var(--bg-input)', cursor: 'pointer', color: 'var(--text-sub)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>

        <div className="fade-in">
          <h2 style={{ fontSize: 26, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 32 }}>
            {mode === 'login'
              ? 'Sign in to access your reconciliation workspace'
              : 'Get started with your free account today'}
          </p>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {mode === 'register' && (
              <Field label="Full Name" type="text" value={form.name}
                onChange={v => set('name', v)} placeholder="John Smith" />
            )}
            <Field label="Email Address" type="email" value={form.email}
              onChange={v => set('email', v)} placeholder="you@company.com" />
            <Field label="Password" type="password" value={form.password}
              onChange={v => set('password', v)} placeholder="••••••••" />
            {mode === 'register' && (
              <Field label="Confirm Password" type="password" value={form.confirm}
                onChange={v => set('confirm', v)} placeholder="••••••••" />
            )}

            {error && (
              <div style={{
                padding: '12px 16px', borderRadius: 10,
                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                color: 'var(--danger)', fontSize: 13,
              }}>{error}</div>
            )}

            <button type="submit" disabled={loading} style={{
              padding: '13px', borderRadius: 12, border: 'none', cursor: 'pointer',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              color: '#fff', fontSize: 15, fontWeight: 600, marginTop: 4,
              boxShadow: '0 4px 16px rgba(99,102,241,0.4)',
              opacity: loading ? 0.7 : 1, transition: 'all 0.2s',
            }}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--text-muted)' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); setError('') }}
              style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 600, fontSize: 14 }}>
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </div>

          {mode === 'login' && (
            <div style={{
              marginTop: 24, padding: '14px 16px', borderRadius: 10,
              background: 'var(--bg-input)', border: '1px solid var(--border)',
              fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6,
            }}>
              <strong style={{ color: 'var(--text-sub)' }}>Demo:</strong> Register a new account to get started. Your data is stored locally in the browser.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Field({ label, type, value, onChange, placeholder }) {
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'
  return (
    <div>
      <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-sub)', display: 'block', marginBottom: 6 }}>
        {label}
      </label>
      <div style={{ position: 'relative' }}>
        <input
          type={isPassword && show ? 'text' : type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          style={{
            width: '100%', padding: '11px 14px', borderRadius: 10,
            background: 'var(--bg-input)', border: '1px solid var(--border)',
            color: 'var(--text)', fontSize: 14, outline: 'none',
            paddingRight: isPassword ? 44 : 14,
            transition: 'border-color 0.15s',
          }}
          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />
        {isPassword && (
          <button type="button" onClick={() => setShow(s => !s)} style={{
            position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-muted)', fontSize: 12,
          }}>{show ? 'Hide' : 'Show'}</button>
        )}
      </div>
    </div>
  )
}
