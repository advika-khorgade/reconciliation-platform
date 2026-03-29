import React, { useState, useEffect } from 'react'
import { FolderOpen, User, MessageSquare, RefreshCw, AlertCircle, CheckCircle, Clock, XCircle, Download } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Button from '../components/Button.jsx'
import Toast from '../components/Toast.jsx'
import InfoBox from '../components/InfoBox.jsx'
import { apiFetch } from '../context/AuthContext.jsx'

const STATUS_META = {
  OPEN:          { color: '#f97316', Icon: AlertCircle,  label: 'Open' },
  INVESTIGATING: { color: '#f59e0b', Icon: Clock,        label: 'Investigating' },
  RESOLVED:      { color: '#10b981', Icon: CheckCircle,  label: 'Resolved' },
  CLOSED:        { color: '#64748b', Icon: XCircle,      label: 'Closed' },
}

const STATUSES = ['OPEN', 'INVESTIGATING', 'RESOLVED', 'CLOSED']

function getStatusMeta(status) {
  return STATUS_META[status] || STATUS_META.OPEN
}

function formatDate(dateStr) {
  try {
    return new Date(dateStr).toLocaleDateString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric',
    })
  } catch {
    return dateStr || '—'
  }
}

export default function Cases() {
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('ALL')
  const [toast, setToast] = useState(null)
  const [modal, setModal] = useState(null)   // { type, caseId }
  const [input, setInput] = useState('')
  const [expanded, setExpanded] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const res = await apiFetch('/api/cases')
      const json = await res.json()
      setCases(Array.isArray(json.data) ? json.data : [])
    } catch (e) {
      setToast({ message: 'Failed to load cases. Is the backend running?', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const openModal = (type, caseId, defaultInput = '') => {
    setInput(defaultInput)
    setModal({ type, caseId })
  }

  const closeModal = () => {
    setModal(null)
    setInput('')
  }

  const submitModal = async () => {
    if (!input.trim() || !modal) return
    const { type, caseId } = modal
    const param = encodeURIComponent(input.trim())
    const urlMap = {
      assign:  `/api/cases/${caseId}/assign?assignedTo=${param}`,
      comment: `/api/cases/${caseId}/comment?comment=${param}`,
      status:  `/api/cases/${caseId}/status?status=${param}`,
    }
    try {
      const res = await apiFetch(urlMap[type], { method: 'POST' })
      const json = await res.json()
      if (json.success) {
        setToast({ message: 'Case updated successfully!', type: 'success' })
        closeModal()
        load()
      } else {
        setToast({ message: json.message || 'Update failed.', type: 'error' })
      }
    } catch {
      setToast({ message: 'Network error. Is the backend running?', type: 'error' })
    }
  }

  const filtered = filter === 'ALL' ? cases : cases.filter(c => c.status === filter)

  const countFor = (s) => cases.filter(c => c.status === s).length

  return (
    <div className="fade-in">
      <PageHeader
        title="Case Management"
        subtitle="Review and resolve reconciliation exceptions"
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button onClick={() => window.open('/api/cases/export', '_blank')} variant="ghost" size="sm">
              <Download size={14} /> Export CSV
            </Button>
            <Button onClick={load} loading={loading} variant="ghost" size="sm">
              <RefreshCw size={14} /> Refresh
            </Button>
          </div>
        }
      />

      <InfoBox>
        <strong>Cases are auto-created</strong> when the matching engine finds a transaction pair
        with a composite score below 70. Each case is linked to a transaction and can be assigned
        to a team member, commented on, and progressed through statuses until resolved.
      </InfoBox>

      {/* Status filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {[{ key: 'ALL', label: `All (${cases.length})`, color: 'var(--accent)' },
          ...STATUSES.map(s => ({ key: s, label: `${getStatusMeta(s).label} (${countFor(s)})`, color: getStatusMeta(s).color }))
        ].map(({ key, label, color }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            style={{
              padding: '7px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 13,
              fontWeight: filter === key ? 600 : 400,
              border: `1px solid ${filter === key ? color : 'var(--border)'}`,
              background: filter === key ? `${color}22` : 'var(--bg-card)',
              color: filter === key ? color : 'var(--text-muted)',
              transition: 'all 0.15s',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Cases list */}
      {loading ? (
        <div style={{ color: 'var(--text-muted)', fontSize: 14, padding: 20 }}>Loading cases...</div>
      ) : filtered.length === 0 ? (
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 16, padding: '52px', textAlign: 'center',
        }}>
          <FolderOpen size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px', opacity: 0.4 }} />
          <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>
            {filter === 'ALL' ? 'No cases yet' : `No ${getStatusMeta(filter).label} cases`}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
            {filter === 'ALL'
              ? 'Cases are auto-created when matching finds mismatches. Run matching first.'
              : 'Try a different filter above.'}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(c => {
            const sm = getStatusMeta(c.status)
            const StatusIcon = sm.Icon
            const isExpanded = expanded === c.id

            return (
              <div key={c.id} style={{
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 14, overflow: 'hidden', boxShadow: 'var(--shadow)',
              }}>
                {/* Row */}
                <div
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '16px 20px', cursor: 'pointer',
                    borderLeft: `4px solid ${sm.color}`,
                  }}
                  onClick={() => setExpanded(isExpanded ? null : c.id)}
                >
                  {/* Status badge */}
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '4px 10px', borderRadius: 20, flexShrink: 0,
                    background: `${sm.color}22`, color: sm.color, fontSize: 12, fontWeight: 600,
                  }}>
                    <StatusIcon size={12} />
                    {sm.label}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>
                      Case #{c.id} — Transaction #{c.transactionId}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      Created {formatDate(c.createdAt)}
                      {c.assignedTo && (
                        <span> · Assigned to{' '}
                          <strong style={{ color: 'var(--accent)' }}>{c.assignedTo}</strong>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action buttons — stop propagation so row click doesn't toggle expand */}
                  <div
                    style={{ display: 'flex', gap: 6, flexShrink: 0 }}
                    onClick={e => e.stopPropagation()}
                  >
                    <ActionBtn icon={User} color="#6366f1" title="Assign to someone"
                      onClick={() => openModal('assign', c.id)} />
                    <ActionBtn icon={RefreshCw} color="#f59e0b" title="Update status"
                      onClick={() => openModal('status', c.id, c.status)} />
                    <ActionBtn icon={MessageSquare} color="#10b981" title="Add comment"
                      onClick={() => openModal('comment', c.id)} />
                  </div>

                  <span style={{ color: 'var(--text-muted)', fontSize: 14, marginLeft: 4, userSelect: 'none' }}>
                    {isExpanded ? '▲' : '▼'}
                  </span>
                </div>

                {/* Expanded comments */}
                {isExpanded && (
                  <div style={{
                    padding: '16px 20px', borderTop: '1px solid var(--border)',
                    background: 'var(--bg-input)',
                  }}>
                    <div style={{
                      fontSize: 11, fontWeight: 600, color: 'var(--text-muted)',
                      textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8,
                    }}>
                      Comments &amp; Notes
                    </div>
                    {c.comments ? (
                      <pre style={{
                        fontSize: 13, color: 'var(--text-sub)', fontFamily: 'inherit',
                        whiteSpace: 'pre-wrap', lineHeight: 1.7, margin: 0,
                      }}>{c.comments}</pre>
                    ) : (
                      <div style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                        No comments yet. Click the chat icon to add one.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, backdropFilter: 'blur(4px)',
          }}
          onClick={closeModal}
        >
          <div
            className="slide-up"
            style={{
              background: 'var(--bg-card)', border: '1px solid var(--border-light)',
              borderRadius: 18, padding: 28, width: 400,
              boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>
              {modal.type === 'assign'  && '👤 Assign Case'}
              {modal.type === 'status'  && '🔄 Update Status'}
              {modal.type === 'comment' && '💬 Add Comment'}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
              {modal.type === 'assign'  && 'Enter the name of the person to assign this case to.'}
              {modal.type === 'status'  && 'Select the new status for this case.'}
              {modal.type === 'comment' && 'Add a note or update about this case.'}
            </div>

            {modal.type === 'status' ? (
              <select
                value={input}
                onChange={e => setInput(e.target.value)}
                style={{
                  width: '100%', padding: '11px 14px', borderRadius: 10,
                  background: 'var(--bg-input)', border: '1px solid var(--border-light)',
                  color: 'var(--text)', fontSize: 14, outline: 'none',
                }}
              >
                {STATUSES.map(s => (
                  <option key={s} value={s}>{getStatusMeta(s).label}</option>
                ))}
              </select>
            ) : (
              <input
                autoFocus
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && submitModal()}
                placeholder={modal.type === 'assign' ? 'e.g. Jane Smith' : 'Enter your note...'}
                style={{
                  width: '100%', padding: '11px 14px', borderRadius: 10,
                  background: 'var(--bg-input)', border: '1px solid var(--border-light)',
                  color: 'var(--text)', fontSize: 14, outline: 'none',
                }}
              />
            )}

            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <Button onClick={submitModal} disabled={!input.trim()}>Confirm</Button>
              <Button variant="ghost" onClick={closeModal}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}

function ActionBtn({ icon: Icon, color, title, onClick }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        width: 32, height: 32, borderRadius: 8, flexShrink: 0,
        border: `1px solid ${color}44`, background: `${color}11`,
        color, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background 0.15s',
      }}
      onMouseEnter={e => { e.currentTarget.style.background = `${color}33` }}
      onMouseLeave={e => { e.currentTarget.style.background = `${color}11` }}
    >
      <Icon size={14} />
    </button>
  )
}
