import React, { useState, useEffect } from 'react'
import { Settings, Plus, Trash2, Edit2, Check, X } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Button from '../components/Button.jsx'
import Toast from '../components/Toast.jsx'
import InfoBox from '../components/InfoBox.jsx'
import { apiFetch } from '../context/AuthContext.jsx'

const DEFAULT_RULE = {
  profileName: '',
  amountTolerancePercent: 2.0,
  dateToleranceDays: 2,
  referenceSimilarityThreshold: 70,
  caseCreationThreshold: 70,
  description: '',
}

function RuleForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || DEFAULT_RULE)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div style={{
      background: 'var(--bg-input)', border: '1px solid var(--border-light)',
      borderRadius: 12, padding: 20, marginBottom: 12,
    }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <div>
          <label style={labelSt}>Profile Name *</label>
          <input value={form.profileName} onChange={e => set('profileName', e.target.value)}
            placeholder="e.g. Payroll, Vendor Payments" style={inputSt} />
        </div>
        <div>
          <label style={labelSt}>Description</label>
          <input value={form.description} onChange={e => set('description', e.target.value)}
            placeholder="Optional description" style={inputSt} />
        </div>
        <div>
          <label style={labelSt}>Amount Tolerance (%)</label>
          <input type="number" step="0.1" min="0" max="100"
            value={form.amountTolerancePercent} onChange={e => set('amountTolerancePercent', parseFloat(e.target.value))}
            style={inputSt} />
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>e.g. 2.0 = ±2% difference allowed</div>
        </div>
        <div>
          <label style={labelSt}>Date Tolerance (days)</label>
          <input type="number" min="0" max="30"
            value={form.dateToleranceDays} onChange={e => set('dateToleranceDays', parseInt(e.target.value))}
            style={inputSt} />
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>e.g. 2 = ±2 days difference allowed</div>
        </div>
        <div>
          <label style={labelSt}>Reference Similarity Threshold (0–100)</label>
          <input type="number" min="0" max="100"
            value={form.referenceSimilarityThreshold} onChange={e => set('referenceSimilarityThreshold', parseInt(e.target.value))}
            style={inputSt} />
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>Minimum Levenshtein similarity score</div>
        </div>
        <div>
          <label style={labelSt}>Case Creation Threshold (0–100)</label>
          <input type="number" min="0" max="100"
            value={form.caseCreationThreshold} onChange={e => set('caseCreationThreshold', parseInt(e.target.value))}
            style={inputSt} />
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>Pairs below this score auto-create a case</div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button onClick={() => onSave(form)} disabled={!form.profileName.trim()}>
          <Check size={14} /> Save Rule
        </Button>
        <Button variant="ghost" onClick={onCancel}><X size={14} /> Cancel</Button>
      </div>
    </div>
  )
}

export default function Rules() {
  const [rules, setRules] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [toast, setToast] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const res = await apiFetch('/api/rules')
      const json = await res.json()
      setRules(json.data || [])
    } catch {
      setToast({ message: 'Failed to load rules.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const save = async (form) => {
    try {
      const isEdit = editId !== null
      const res = await apiFetch(isEdit ? `/api/rules/${editId}` : '/api/rules', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(form),
      })
      const json = await res.json()
      if (json.success) {
        setToast({ message: isEdit ? 'Rule updated!' : 'Rule created!', type: 'success' })
        setShowForm(false); setEditId(null); load()
      } else {
        setToast({ message: json.message, type: 'error' })
      }
    } catch {
      setToast({ message: 'Save failed.', type: 'error' })
    }
  }

  const del = async (id) => {
    if (!confirm('Delete this rule?')) return
    await apiFetch(`/api/rules/${id}`, { method: 'DELETE' })
    setToast({ message: 'Rule deleted.', type: 'success' })
    load()
  }

  return (
    <div className="fade-in">
      <PageHeader
        title="Rules Engine"
        subtitle="Configure custom matching tolerance profiles for different transaction types"
        action={
          <Button onClick={() => { setShowForm(true); setEditId(null) }} size="sm">
            <Plus size={14} /> New Rule
          </Button>
        }
      />

      <InfoBox>
        Create named <strong>rule profiles</strong> with custom tolerances. For example, a "Payroll" profile might use ±0.5% amount tolerance, while a "Vendor" profile allows ±5%. These profiles are stored and can be referenced when running reconciliation.
      </InfoBox>

      {showForm && editId === null && (
        <RuleForm onSave={save} onCancel={() => setShowForm(false)} />
      )}

      {rules.length === 0 && !loading ? (
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 16, padding: '48px', textAlign: 'center',
        }}>
          <Settings size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px', opacity: 0.4 }} />
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>No rule profiles yet</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
            Create your first profile to customize matching tolerances
          </div>
          <Button onClick={() => setShowForm(true)} style={{ marginTop: 16 }} size="sm">
            <Plus size={14} /> Create First Rule
          </Button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {rules.map(rule => (
            <div key={rule.id}>
              {editId === rule.id ? (
                <RuleForm initial={rule} onSave={save} onCancel={() => setEditId(null)} />
              ) : (
                <div style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 14, padding: '18px 20px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>{rule.profileName}</div>
                      {rule.description && (
                        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{rule.description}</div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => setEditId(rule.id)} style={iconBtnSt('#6366f1')} title="Edit">
                        <Edit2 size={13} />
                      </button>
                      <button onClick={() => del(rule.id)} style={iconBtnSt('#ef4444')} title="Delete">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                    {[
                      { label: 'Amount Tolerance', value: `±${rule.amountTolerancePercent}%`, color: '#6366f1' },
                      { label: 'Date Tolerance',   value: `±${rule.dateToleranceDays} days`,  color: '#f59e0b' },
                      { label: 'Ref Similarity',   value: `≥${rule.referenceSimilarityThreshold}/100`, color: '#10b981' },
                      { label: 'Case Threshold',   value: `<${rule.caseCreationThreshold}/100`, color: '#ef4444' },
                    ].map(({ label, value, color }) => (
                      <div key={label} style={{
                        padding: '10px 14px', borderRadius: 10,
                        background: `${color}11`, border: `1px solid ${color}33`,
                      }}>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
                        <div style={{ fontSize: 15, fontWeight: 700, color }}>{value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}

const inputSt = {
  width: '100%', padding: '9px 12px', borderRadius: 8,
  border: '1px solid var(--border)', background: 'var(--bg-card)',
  color: 'var(--text)', fontSize: 13, outline: 'none',
}
const labelSt = { fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4, fontWeight: 500 }
const iconBtnSt = (color) => ({
  width: 30, height: 30, borderRadius: 7, border: `1px solid ${color}44`,
  background: `${color}11`, color, cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
})
