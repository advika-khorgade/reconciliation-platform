import React, { useState, useEffect } from 'react'
import { GitMerge, CheckCircle, AlertTriangle, XCircle, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Button from '../components/Button.jsx'
import Toast from '../components/Toast.jsx'
import InfoBox from '../components/InfoBox.jsx'
import { apiFetch } from '../context/AuthContext.jsx'

const TYPE_META = {
  EXACT:    { color: '#10b981', icon: CheckCircle,  label: 'Exact' },
  FUZZY:    { color: '#f59e0b', icon: AlertTriangle, label: 'Fuzzy' },
  NO_MATCH: { color: '#ef4444', icon: XCircle,       label: 'No Match' },
}

function DiffField({ label, v1, v2, isMatch }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 }}>{label}</div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <div style={{
          flex: 1, padding: '8px 12px', borderRadius: 8, fontSize: 13, fontFamily: 'monospace',
          background: isMatch ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
          border: `1px solid ${isMatch ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
          color: 'var(--text)',
        }}>{String(v1)}</div>
        <div style={{ fontSize: 16, color: isMatch ? 'var(--success)' : 'var(--danger)', flexShrink: 0 }}>
          {isMatch ? '=' : '≠'}
        </div>
        <div style={{
          flex: 1, padding: '8px 12px', borderRadius: 8, fontSize: 13, fontFamily: 'monospace',
          background: isMatch ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
          border: `1px solid ${isMatch ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
          color: 'var(--text)',
        }}>{String(v2)}</div>
      </div>
    </div>
  )
}

function DrilldownPanel({ matchId, onClose }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch(`/api/matching/results/${matchId}/drilldown`)
      .then(r => r.json())
      .then(j => { setData(j.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [matchId])

  if (loading) return (
    <div style={{ padding: 20, color: 'var(--text-muted)', fontSize: 13 }}>Loading drilldown...</div>
  )
  if (!data) return null

  const { matchResult: mr, transaction1: t1, transaction2: t2 } = data
  const amountMatch = Number(t1.amount) === Number(t2.amount)
  const dateMatch = t1.transactionDate === t2.transactionDate
  const refMatch = t1.reference === t2.reference

  return (
    <div style={{
      padding: '20px 24px', borderTop: '1px solid var(--border)',
      background: 'var(--bg-input)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
          Side-by-side Comparison
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{
            padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700,
            background: `${TYPE_META[mr.matchType]?.color}22`,
            color: TYPE_META[mr.matchType]?.color,
          }}>
            Score: {mr.matchScore}/100
          </div>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-muted)', fontSize: 18, lineHeight: 1,
          }}>×</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        {[
          { label: 'File', t: t1, side: 'Transaction 1' },
          { label: 'File', t: t2, side: 'Transaction 2' },
        ].map(({ t, side }) => (
          <div key={side} style={{
            padding: '12px 16px', borderRadius: 10,
            background: 'var(--bg-card)', border: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>{side}</div>
            <div style={{ fontSize: 12, color: 'var(--text-sub)' }}>Source: {t.sourceFile}</div>
          </div>
        ))}
      </div>

      <DiffField label="Amount" v1={t1.amount} v2={t2.amount} isMatch={amountMatch} />
      <DiffField label="Date" v1={t1.transactionDate} v2={t2.transactionDate} isMatch={dateMatch} />
      <DiffField label="Reference" v1={t1.reference} v2={t2.reference} isMatch={refMatch} />

      <div style={{
        marginTop: 12, padding: '10px 14px', borderRadius: 8,
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        fontSize: 12, color: 'var(--text-sub)', lineHeight: 1.6,
      }}>
        <strong style={{ color: 'var(--text)' }}>Engine explanation:</strong> {mr.explanation}
      </div>
    </div>
  )
}

export default function MatchResults() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('')
  const [page, setPage] = useState(0)
  const [expanded, setExpanded] = useState(null)
  const [toast, setToast] = useState(null)

  const load = async (p = page) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: p, size: 20 })
      if (filter) params.set('matchType', filter)
      const res = await apiFetch(`/api/matching/results?${params}`)
      const json = await res.json()
      setData(json.data)
    } catch {
      setToast({ message: 'Failed to load match results.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(0) }, [filter])
  useEffect(() => { load(page) }, [page])

  return (
    <div className="fade-in">
      <PageHeader
        title="Match Results"
        subtitle="Drilldown into every transaction pair evaluated by the matching engine"
        action={<Button onClick={() => load(page)} loading={loading} variant="ghost" size="sm"><RefreshCw size={14} /> Refresh</Button>}
      />

      <InfoBox>
        Click any row to see a <strong>side-by-side comparison</strong> of the two transactions, with field-level diff highlighting showing exactly what matched and what didn't.
      </InfoBox>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {[
          { key: '', label: 'All Results', color: 'var(--accent)' },
          { key: 'EXACT',    label: 'Exact',    color: '#10b981' },
          { key: 'FUZZY',    label: 'Fuzzy',    color: '#f59e0b' },
          { key: 'NO_MATCH', label: 'No Match', color: '#ef4444' },
        ].map(({ key, label, color }) => (
          <button key={key} onClick={() => { setFilter(key); setPage(0) }} style={{
            padding: '7px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 13,
            fontWeight: filter === key ? 600 : 400,
            border: `1px solid ${filter === key ? color : 'var(--border)'}`,
            background: filter === key ? `${color}22` : 'var(--bg-card)',
            color: filter === key ? color : 'var(--text-muted)',
            transition: 'all 0.15s',
          }}>{label}</button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {loading ? (
          [...Array(5)].map((_, i) => (
            <div key={i} style={{ height: 60, borderRadius: 12, background: 'var(--bg-card)',
              border: '1px solid var(--border)', animation: 'pulse 1.5s infinite' }} />
          ))
        ) : data?.content?.length === 0 ? (
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 16, padding: '48px', textAlign: 'center',
          }}>
            <GitMerge size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>No match results yet. Run matching first.</div>
          </div>
        ) : data?.content?.map(mr => {
          const meta = TYPE_META[mr.matchType] || TYPE_META.NO_MATCH
          const Icon = meta.icon
          const isOpen = expanded === mr.id
          return (
            <div key={mr.id} style={{
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 12, overflow: 'hidden',
            }}>
              <div
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 18px', cursor: 'pointer',
                  borderLeft: `4px solid ${meta.color}`,
                }}
                onClick={() => setExpanded(isOpen ? null : mr.id)}
              >
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  padding: '3px 10px', borderRadius: 20, flexShrink: 0,
                  background: `${meta.color}22`, color: meta.color, fontSize: 12, fontWeight: 600,
                }}>
                  <Icon size={12} /> {meta.label}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
                    Tx #{mr.transaction1Id} ↔ Tx #{mr.transaction2Id}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    Match ID #{mr.id}
                  </div>
                </div>

                {/* Score bar */}
                <div style={{ width: 120, flexShrink: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Score</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: meta.color }}>{mr.matchScore}/100</span>
                  </div>
                  <div style={{ height: 4, borderRadius: 4, background: 'var(--bg-hover)' }}>
                    <div style={{
                      height: '100%', borderRadius: 4, background: meta.color,
                      width: `${mr.matchScore}%`, transition: 'width 0.3s',
                    }} />
                  </div>
                </div>

                {isOpen ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
              </div>

              {isOpen && <DrilldownPanel matchId={mr.id} onClose={() => setExpanded(null)} />}
            </div>
          )
        })}
      </div>

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
          <Button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} variant="ghost" size="sm">← Prev</Button>
          <span style={{ padding: '6px 12px', fontSize: 13, color: 'var(--text-sub)' }}>
            {page + 1} / {data.totalPages}
          </span>
          <Button onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages - 1} variant="ghost" size="sm">Next →</Button>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
