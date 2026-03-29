import React, { useState } from 'react'
import { Sliders, CheckCircle, ArrowRight, Type, Hash, Calendar } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Button from '../components/Button.jsx'
import Toast from '../components/Toast.jsx'
import InfoBox from '../components/InfoBox.jsx'
import { apiFetch } from '../context/AuthContext.jsx'

const RULES = [
  {
    icon: Type, color: '#6366f1', title: 'Reference Cleanup',
    before: '  TXN-001  ', after: 'txn-001',
    desc: 'Trims leading/trailing whitespace and converts to lowercase for consistent comparison.',
  },
  {
    icon: Hash, color: '#10b981', title: 'Amount Rounding',
    before: '1500.9876', after: '1500.99',
    desc: 'Rounds all amounts to 2 decimal places using HALF_UP rounding to avoid floating-point drift.',
  },
  {
    icon: Calendar, color: '#f59e0b', title: 'Date Standardization',
    before: '15/01/2024', after: '2024-01-15',
    desc: 'Ensures all dates are stored as ISO 8601 LocalDate format regardless of input format.',
  },
]

export default function Normalization() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [toast, setToast] = useState(null)

  const run = async () => {
    setLoading(true)
    try {
      const res = await apiFetch('/api/normalization/run', { method: 'POST' })
      const json = await res.json()
      setResult(json.data)
      setToast({ message: json.data.message, type: 'success' })
    } catch {
      setToast({ message: 'Cannot reach backend. Is Spring Boot running?', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fade-in">
      <PageHeader title="Normalization" subtitle="Standardize transaction data before running matching" />

      <InfoBox>
        <strong>Why normalize?</strong> Raw CSV data often has inconsistencies — extra spaces, mixed case, different date formats, or rounding differences. Normalization ensures all records are in a uniform format so the matching engine can compare them accurately.
      </InfoBox>

      {/* Rules */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16, marginBottom: 28 }}>
        {RULES.map(({ icon: Icon, color, title, before, after, desc }) => (
          <div key={title} style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 14, padding: 20,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 9,
                background: `${color}22`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={17} color={color} />
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{title}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <code style={{
                fontSize: 12, padding: '4px 10px', borderRadius: 6,
                background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', fontFamily: 'monospace',
              }}>{before}</code>
              <ArrowRight size={14} color="var(--text-muted)" />
              <code style={{
                fontSize: 12, padding: '4px 10px', borderRadius: 6,
                background: 'rgba(16,185,129,0.1)', color: 'var(--success)', fontFamily: 'monospace',
              }}>{after}</code>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>{desc}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
        <Button onClick={run} loading={loading} variant="success">
          <Sliders size={15} /> Run Normalization
        </Button>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          Only un-normalized records are processed — safe to run multiple times.
        </div>
      </div>

      {result && (
        <div className="slide-up" style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 16, padding: 24,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 52, height: 52, borderRadius: 14,
              background: 'rgba(16,185,129,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <CheckCircle size={28} color="var(--success)" />
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--success)' }}>
                {result.processedCount} records normalized
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{result.message}</div>
            </div>
          </div>

          {result.processedCount > 0 && (
            <div style={{
              marginTop: 16, padding: '12px 16px', borderRadius: 10,
              background: 'var(--bg-input)', border: '1px solid var(--border)',
              fontSize: 13, color: 'var(--text-sub)',
            }}>
              ✓ All {result.processedCount} records have been cleaned and are ready for matching.
              Head over to the <strong style={{ color: 'var(--accent)' }}>Matching</strong> page to run reconciliation.
            </div>
          )}
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
