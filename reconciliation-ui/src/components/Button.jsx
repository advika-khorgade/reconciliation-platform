import React from 'react'

export default function Button({ children, onClick, loading, variant = 'primary', disabled, style = {}, size = 'md' }) {
  const sizes = { sm: '8px 14px', md: '10px 20px', lg: '13px 28px' }
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: 8,
    padding: sizes[size], borderRadius: 10, border: 'none',
    fontSize: size === 'sm' ? 13 : 14, fontWeight: 600,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.6 : 1,
    transition: 'all 0.15s', whiteSpace: 'nowrap',
    ...style,
  }
  const variants = {
    primary: { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', boxShadow: '0 4px 12px rgba(99,102,241,0.3)' },
    success: { background: 'linear-gradient(135deg, var(--success), #059669)', color: '#fff', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' },
    danger:  { background: 'linear-gradient(135deg, var(--danger), #b91c1c)', color: '#fff' },
    ghost:   { background: 'var(--bg-hover)', color: 'var(--text-sub)', border: '1px solid var(--border)' },
    outline: { background: 'transparent', color: 'var(--accent)', border: '1px solid var(--accent)' },
  }
  return (
    <button onClick={onClick} disabled={disabled || loading} style={{ ...base, ...variants[variant] }}>
      {loading ? '⏳ Loading...' : children}
    </button>
  )
}
