import React from 'react'
import { Info } from 'lucide-react'

export default function InfoBox({ children, color = 'var(--accent)' }) {
  return (
    <div style={{
      display: 'flex', gap: 12, padding: '14px 16px', borderRadius: 12,
      background: `${color}11`, border: `1px solid ${color}33`, marginBottom: 24,
    }}>
      <Info size={16} color={color} style={{ flexShrink: 0, marginTop: 1 }} />
      <div style={{ fontSize: 13, color: 'var(--text-sub)', lineHeight: 1.6 }}>{children}</div>
    </div>
  )
}
