import React, { useEffect } from 'react'
import { CheckCircle, XCircle, Info } from 'lucide-react'

const ICONS = { success: CheckCircle, error: XCircle, info: Info }
const COLORS = { success: 'var(--success)', error: 'var(--danger)', info: 'var(--accent)' }

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000)
    return () => clearTimeout(t)
  }, [onClose])

  const Icon = ICONS[type]
  const color = COLORS[type]

  return (
    <div className="slide-up" style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
      background: 'var(--bg-card)', border: `1px solid ${color}44`,
      borderLeft: `4px solid ${color}`,
      borderRadius: 12, padding: '14px 18px',
      color: 'var(--text)', fontSize: 14, maxWidth: 380,
      boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <Icon size={18} color={color} />
      <span>{message}</span>
      <button onClick={onClose} style={{
        marginLeft: 'auto', background: 'none', border: 'none',
        cursor: 'pointer', color: 'var(--text-muted)', fontSize: 16, lineHeight: 1,
      }}>×</button>
    </div>
  )
}
