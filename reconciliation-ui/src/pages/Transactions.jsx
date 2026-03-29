import React, { useState, useEffect, useCallback } from 'react'
import { Search, Download, RefreshCw, Filter, X } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Button from '../components/Button.jsx'
import Toast from '../components/Toast.jsx'
import InfoBox from '../components/InfoBox.jsx'
import { apiFetch } from '../context/AuthContext.jsx'

export default function Transactions() {
  const [data, setData] = useState(null)
  const [sources, setSources] = useState([])
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const [filters, setFilters] = useState({
    sourceFile: '', dateFrom: '', dateTo: '',
    minAmount: '', maxAmount: '', reference: '',
  })
  const [page, setPage] = useState(0)
  const [showFilters, setShowFilters] = useState(false)

  const setF = (k, v) => { setFilters(f => ({ ...f, [k]: v })); setPage(0) }

  const buildQuery = (p = page) => {
    const params = new URLSearchParams({ page: p, size: 20 })
    if (filters.sourceFile) params.set('sourceFile', filters.sourceFile)
    if (filters.dateFrom)   params.set('dateFrom', filters.dateFrom)
    if (filters.dateTo)     params.set('dateTo', filters.dateTo)
    if (filters.minAmount)  params.set('minAmount', filters.minAmount)
    if (filters.maxAmount)  params.set('maxAmount', filters.maxAmount)
    if (filters.reference)  params.set('reference', filters.reference)
    return params.toString()
  }

  const load = useCallback(async (p = page) => {
    setLoading(true)
    try {
      const res = await apiFetch(`/api/transactions?${buildQuery(p)}`)
      const json = await res.json()
      setData(json.data)
    } catch {
      setToast({ message: 'Failed to load transactions.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }, [filters, page])

  useEffect(() => {
    apiFetch('/api/transactions/sources').then(r => r.json()).then(j => setSources(j.data || []))
  }, [])

  useEffect(() => { load(page) }, [page])

  const clearFilters = () => {
    setFilters({ sourceFile: '', dateFrom: '', dateTo: '', minAmount: '', maxAmount: '', reference: '' })
    setPage(0)
  }

  const activeFilterCount = Object.values(filters).filter(Boolean).length

  return (
    <div className="fade-in">
      <PageHeader
        title="Transaction Viewer"
        subtitle="Browse, search, and export all ingested transactions"
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button onClick={() => window.open('/api/transactions/export', '_blank')} variant="ghost" size="sm">
              <Download size={14} /> Export CSV
            </Button>
            <Button onClick={() => load(page)} loading={loading} variant="ghost" size="sm">
              <RefreshCw size={14} /> Refresh
            </Button>
          </div>
        }
      />

      <InfoBox>
        View all transactions ingested from your CSV files. Use filters to narrow by source file, date range, amount, or reference. Export filtered results to CSV for reporting.
      </InfoBox>

      {/* Filter bar */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 14, padding: '14px 18px', marginBottom: 20,
      }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Reference search */}
          <div style={{ position: 'relative', flex: 1, minWidth: 180 }}>
            <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
            <input value={filters.reference} onChange={e => setF('reference', e.target.value)}
              placeholder="Search reference..." style={{ ...inputSt, paddingLeft: 32 }} />
          </div>

          {/* Source file */}
          <select value={filters.sourceFile} onChange={e => setF('sourceFile', e.target.value)} style={inputSt}>
            <option value="">All sources</option>
            {sources.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          <Button onClick={() => setShowFilters(s => !s)} variant="ghost" size="sm">
            <Filter size={14} /> Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
          </Button>
          {activeFilterCount > 0 && (
            <Button onClick={clearFilters} variant="ghost" size="sm">
              <X size={14} /> Clear
            </Button>
          )}
          <Button onClick={() => load(0)} size="sm">Search</Button>
        </div>

        {showFilters && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginTop: 12 }}>
            <div>
              <label style={labelSt}>Date From</label>
              <input type="date" value={filters.dateFrom} onChange={e => setF('dateFrom', e.target.value)} style={inputSt} />
            </div>
            <div>
              <label style={labelSt}>Date To</label>
              <input type="date" value={filters.dateTo} onChange={e => setF('dateTo', e.target.value)} style={inputSt} />
            </div>
            <div>
              <label style={labelSt}>Min Amount</label>
              <input type="number" value={filters.minAmount} onChange={e => setF('minAmount', e.target.value)}
                placeholder="0.00" style={inputSt} />
            </div>
            <div>
              <label style={labelSt}>Max Amount</label>
              <input type="number" value={filters.maxAmount} onChange={e => setF('maxAmount', e.target.value)}
                placeholder="99999.00" style={inputSt} />
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-input)', borderBottom: '1px solid var(--border)' }}>
                {['ID', 'Date', 'Amount', 'Reference', 'Source File', 'Status'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12,
                    fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(6)].map((_, j) => (
                      <td key={j} style={{ padding: '12px 16px' }}>
                        <div style={{ height: 14, borderRadius: 4, background: 'var(--bg-hover)', animation: 'pulse 1.5s infinite' }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : data?.content?.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
                    No transactions found. Upload CSV files in the Matching tab.
                  </td>
                </tr>
              ) : data?.content?.map((t, i) => (
                <tr key={t.id} style={{
                  borderBottom: '1px solid var(--border)',
                  background: i % 2 === 0 ? 'transparent' : 'var(--bg-input)',
                }}>
                  <td style={tdSt}><span style={{ color: 'var(--text-muted)', fontSize: 12 }}>#{t.id}</span></td>
                  <td style={tdSt}>{t.transactionDate}</td>
                  <td style={tdSt}>
                    <span style={{ fontWeight: 600, color: 'var(--text)', fontFamily: 'monospace' }}>
                      {Number(t.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                  <td style={tdSt}>
                    <code style={{ fontSize: 12, background: 'var(--bg-hover)', padding: '2px 8px', borderRadius: 4 }}>
                      {t.reference}
                    </code>
                  </td>
                  <td style={tdSt}>
                    <span style={{ fontSize: 12, color: 'var(--text-sub)' }}>{t.sourceFile}</span>
                  </td>
                  <td style={tdSt}>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20,
                      background: t.normalized ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
                      color: t.normalized ? 'var(--success)' : 'var(--warning)',
                    }}>
                      {t.normalized ? 'Normalized' : 'Raw'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 16px', borderTop: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Showing {data.number * 20 + 1}–{Math.min((data.number + 1) * 20, data.totalElements)} of {data.totalElements}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <Button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} variant="ghost" size="sm">← Prev</Button>
              <span style={{ padding: '6px 12px', fontSize: 13, color: 'var(--text-sub)' }}>
                Page {page + 1} / {data.totalPages}
              </span>
              <Button onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages - 1} variant="ghost" size="sm">Next →</Button>
            </div>
          </div>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}

const inputSt = {
  padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)',
  background: 'var(--bg-input)', color: 'var(--text)', fontSize: 13, outline: 'none', width: '100%',
}
const labelSt = { fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }
const tdSt = { padding: '11px 16px', fontSize: 13, color: 'var(--text)' }
