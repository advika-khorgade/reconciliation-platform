import React, { useState, useEffect } from 'react'
import { Shield, RefreshCw, Filter } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Button from '../components/Button.jsx'
import Toast from '../components/Toast.jsx'
import InfoBox from '../components/InfoBox.jsx'
import { apiFetch } from '../context/AuthContext.jsx'

const CATEGORY_COLORS = {
  INGESTION:     '#6366f1',
  NORMALIZATION: '#f59e0b',
  MATCHING:      '#10b981',
  CASE:          '#f97316',
  AUTH:          '#8b5cf6',
}

function formatTs(ts) {
  try { return new Date(ts).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }
  catch { return ts }
}

export default function AuditLog() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(0)
  const [toast, setToast] = useState(null)

  const load = async (p = page) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: p, size: 25 })
      if (category) params.set('category', category)
      const res = await apiFetch(`/api/audit?${params}`)
      const json = await res.json()
      setData(json.data)
    } catch {
      setToast({ message: 'Failed to load audit logs.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(0) }, [category])
  useEffect(() => { load(page) }, [page])

  return (
    <div className="fade-in">
      <PageHeader
        title="Audit Trail"
        subtitle="Complete timestamped log of every action performed in the system"
        action={<Button onClick={() => load(page)} loading={loading} variant="ghost" size="sm"><RefreshCw size={14} /> Refresh</Button>}
      />

      <InfoBox>
        Every significant action — file uploads, normalization runs, match executions, case updates — is recorded here with a timestamp and the user who performed it. This provides full traceability for compliance and auditing.
      </InfoBox>

      {/* Category filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['', 'INGESTION', 'NORMALIZATION', 'MATCHING', 'CASE', 'AUTH'].map(cat => {
          const color = cat ? CATEGORY_COLORS[cat] : 'var(--accent)'
          return (
            <button key={cat} onClick={() => { setCategory(cat); setPage(0) }} style={{
              padding: '6px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 12,
              fontWeight: category === cat ? 600 : 400,
              border: `1px solid ${category === cat ? color : 'var(--border)'}`,
              background: category === cat ? `${color}22` : 'var(--bg-card)',
              color: category === cat ? color : 'var(--text-muted)',
              transition: 'all 0.15s',
            }}>{cat || 'All'}</button>
          )
        })}
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 24, color: 'var(--text-muted)', fontSize: 13 }}>Loading audit logs...</div>
        ) : data?.content?.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center' }}>
            <Shield size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>No audit logs yet. Start using the platform to generate logs.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {data?.content?.map((log, i) => {
              const color = CATEGORY_COLORS[log.category] || 'var(--accent)'
              return (
                <div key={log.id} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 14,
                  padding: '14px 18px',
                  borderBottom: i < data.content.length - 1 ? '1px solid var(--border)' : 'none',
                  background: i % 2 === 0 ? 'transparent' : 'var(--bg-input)',
                }}>
                  {/* Category dot */}
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%', background: color,
                    flexShrink: 0, marginTop: 5,
                  }} />

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20,
                        background: `${color}22`, color,
                      }}>{log.category}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{log.action}</span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-sub)', marginTop: 4 }}>{log.description}</div>
                  </div>

                  <div style={{ flexShrink: 0, textAlign: 'right' }}>
                    <div style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 500 }}>{log.performedBy}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{formatTs(log.timestamp)}</div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {data && data.totalPages > 1 && (
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '12px 18px', borderTop: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              {data.totalElements} total entries
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <Button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} variant="ghost" size="sm">← Prev</Button>
              <span style={{ padding: '6px 12px', fontSize: 13, color: 'var(--text-sub)' }}>{page + 1} / {data.totalPages}</span>
              <Button onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages - 1} variant="ghost" size="sm">Next →</Button>
            </div>
          </div>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
