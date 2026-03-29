import React, { useState, useRef } from 'react'
import {
  GitMerge, CheckCircle, AlertTriangle, XCircle, Zap,
  Upload, FileText, ArrowRight, RotateCcw, ChevronRight,
} from 'lucide-react'
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import PageHeader from '../components/PageHeader.jsx'
import Button from '../components/Button.jsx'
import Toast from '../components/Toast.jsx'
import InfoBox from '../components/InfoBox.jsx'
import { apiFetch, apiFetchForm } from '../context/AuthContext.jsx'

// ─── Step definitions ────────────────────────────────────────────────────────
const STEPS = [
  { id: 0, label: 'Upload Files',   desc: 'Select your two CSV files' },
  { id: 1, label: 'Ingest',         desc: 'Parse & store transactions' },
  { id: 2, label: 'Normalize',      desc: 'Standardize the data' },
  { id: 3, label: 'Match',          desc: 'Run reconciliation engine' },
  { id: 4, label: 'Results',        desc: 'View match outcomes' },
]

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 10, padding: '10px 14px', fontSize: 13, color: 'var(--text)',
    }}>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.fill }}>{p.name}: <strong>{p.value}</strong></div>
      ))}
    </div>
  )
}

// ─── File drop zone ───────────────────────────────────────────────────────────
function FileZone({ label, sublabel, file, onFile, color }) {
  const [drag, setDrag] = useState(false)
  const ref = useRef()
  const handle = (f) => {
    if (f && f.name.endsWith('.csv')) onFile(f)
  }
  return (
    <div
      onDragOver={e => { e.preventDefault(); setDrag(true) }}
      onDragLeave={() => setDrag(false)}
      onDrop={e => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files[0]) }}
      onClick={() => ref.current.click()}
      style={{
        flex: 1, border: `2px dashed ${drag ? color : file ? 'var(--success)' : 'var(--border-light)'}`,
        borderRadius: 14, padding: '32px 20px', textAlign: 'center', cursor: 'pointer',
        background: drag ? `${color}08` : file ? 'rgba(16,185,129,0.05)' : 'var(--bg-card)',
        transition: 'all 0.2s',
      }}
    >
      <input ref={ref} type="file" accept=".csv" style={{ display: 'none' }}
        onChange={e => handle(e.target.files[0])} />
      {file ? (
        <>
          <div style={{
            width: 44, height: 44, borderRadius: 12, background: 'rgba(16,185,129,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px',
          }}>
            <FileText size={22} color="var(--success)" />
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--success)' }}>{file.name}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
            {(file.size / 1024).toFixed(1)} KB · click to change
          </div>
        </>
      ) : (
        <>
          <div style={{
            width: 44, height: 44, borderRadius: 12, background: `${color}18`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px',
          }}>
            <Upload size={22} color={color} />
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{label}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{sublabel}</div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 8 }}>
            Drop CSV here or click to browse
          </div>
        </>
      )}
    </div>
  )
}

// ─── Step indicator ───────────────────────────────────────────────────────────
function StepBar({ current }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 32 }}>
      {STEPS.map((s, i) => {
        const done = i < current
        const active = i === current
        return (
          <React.Fragment key={s.id}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 80 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', fontSize: 13, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: done ? 'var(--success)' : active ? 'var(--accent)' : 'var(--bg-hover)',
                color: done || active ? '#fff' : 'var(--text-muted)',
                border: `2px solid ${done ? 'var(--success)' : active ? 'var(--accent)' : 'var(--border)'}`,
                transition: 'all 0.3s',
              }}>
                {done ? '✓' : s.id + 1}
              </div>
              <div style={{ fontSize: 11, fontWeight: active ? 600 : 400, marginTop: 5, textAlign: 'center',
                color: active ? 'var(--text)' : done ? 'var(--success)' : 'var(--text-muted)' }}>
                {s.label}
              </div>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{
                flex: 1, height: 2, marginBottom: 18,
                background: i < current ? 'var(--success)' : 'var(--border)',
                transition: 'background 0.3s',
              }} />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

// ─── Log line ─────────────────────────────────────────────────────────────────
function LogLine({ icon, color, text, sub }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0',
      borderBottom: '1px solid var(--border)' }}>
      <span style={{ fontSize: 16 }}>{icon}</span>
      <div>
        <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>{text}</div>
        {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function Matching() {
  const [step, setStep] = useState(0)
  const [file1, setFile1] = useState(null)
  const [file2, setFile2] = useState(null)
  const [busy, setBusy] = useState(false)
  const [log, setLog] = useState([])
  const [result, setResult] = useState(null)
  const [toast, setToast] = useState(null)

  const addLog = (icon, text, sub) => setLog(l => [...l, { icon, text, sub }])

  const reset = () => {
    setStep(0); setFile1(null); setFile2(null)
    setBusy(false); setLog([]); setResult(null)
  }

  // Upload one file to ingestion endpoint
  const ingestFile = async (file) => {
    const form = new FormData()
    form.append('file', file)
    const res = await apiFetchForm('/api/ingestion/upload', form)
    const json = await res.json()
    if (!json.success) throw new Error(json.message || 'Ingestion failed')
    return json.data
  }

  const runAll = async () => {
    if (!file1 || !file2) return
    setBusy(true)
    setLog([])

    try {
      // ── Step 1: Ingest file 1 ──
      setStep(1)
      addLog('📂', `Ingesting "${file1.name}"...`)
      const r1 = await ingestFile(file1)
      addLog('✅', `"${file1.name}" ingested`, `${r1.successfulRecords} records stored, ${r1.failedRecords} skipped`)

      // ── Ingest file 2 ──
      addLog('📂', `Ingesting "${file2.name}"...`)
      const r2 = await ingestFile(file2)
      addLog('✅', `"${file2.name}" ingested`, `${r2.successfulRecords} records stored, ${r2.failedRecords} skipped`)

      // ── Step 2: Normalize ──
      setStep(2)
      addLog('🔧', 'Running normalization...')
      const normRes = await apiFetch('/api/normalization/run', { method: 'POST' })
      const normJson = await normRes.json()
      addLog('✅', 'Normalization complete', normJson.data?.message)

      // ── Step 3: Match ──
      setStep(3)
      addLog('⚡', 'Running reconciliation matching engine...')
      const matchRes = await apiFetch('/api/matching/run', { method: 'POST' })
      const matchJson = await matchRes.json()
      if (!matchJson.success) throw new Error(matchJson.message || 'Matching failed')
      addLog('✅', 'Matching complete', `${matchJson.data.totalPairsEvaluated} pairs evaluated`)

      setResult(matchJson.data)
      setStep(4)
      setToast({ message: 'Reconciliation complete!', type: 'success' })
    } catch (err) {
      addLog('❌', 'Error: ' + err.message)
      setToast({ message: err.message, type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const pieData = result ? [
    { name: 'Exact',    value: result.exactMatches,  fill: '#10b981' },
    { name: 'Fuzzy',    value: result.fuzzyMatches,  fill: '#f59e0b' },
    { name: 'No Match', value: result.noMatches,     fill: '#ef4444' },
  ].filter(d => d.value > 0) : []

  const matchRate = result && result.totalPairsEvaluated > 0
    ? Math.round(((result.exactMatches + result.fuzzyMatches) / result.totalPairsEvaluated) * 100)
    : 0

  return (
    <div className="fade-in">
      <PageHeader
        title="Reconciliation Matching"
        subtitle="Upload two CSV files and run the full reconciliation pipeline in one click"
        action={step > 0 && (
          <Button onClick={reset} variant="ghost" size="sm">
            <RotateCcw size={14} /> Start Over
          </Button>
        )}
      />

      <StepBar current={step} />

      {/* ── STEP 0: Upload ── */}
      {step === 0 && (
        <div className="slide-up">
          <InfoBox>
            Upload <strong>two CSV files</strong> — typically your <strong>bank statement</strong> and your <strong>internal ledger</strong>.
            The engine will ingest both, normalize the data, then compare every transaction from File 1 against every transaction from File 2 to find matches and flag discrepancies.
          </InfoBox>

          {/* How it works visual */}
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 16, padding: 24, marginBottom: 24,
          }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 16 }}>
              How the pipeline works
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {[
                { icon: '📂', label: 'Upload 2 CSVs', color: '#6366f1' },
                { icon: '→' },
                { icon: '💾', label: 'Ingest both files', color: '#8b5cf6' },
                { icon: '→' },
                { icon: '🔧', label: 'Normalize data', color: '#f59e0b' },
                { icon: '→' },
                { icon: '⚡', label: 'Match all pairs', color: '#10b981' },
                { icon: '→' },
                { icon: '📊', label: 'View results', color: '#06b6d4' },
              ].map((item, i) => item.icon === '→' ? (
                <ChevronRight key={i} size={16} color="var(--text-muted)" />
              ) : (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 7,
                  padding: '8px 14px', borderRadius: 10,
                  background: `${item.color}15`, border: `1px solid ${item.color}33`,
                }}>
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: item.color }}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* File zones */}
          <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
            <FileZone
              label="File 1 — Source"
              sublabel="e.g. bank_statement.csv"
              file={file1}
              onFile={setFile1}
              color="#6366f1"
            />
            <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'var(--bg-hover)', border: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <ArrowRight size={16} color="var(--text-muted)" />
              </div>
            </div>
            <FileZone
              label="File 2 — Target"
              sublabel="e.g. internal_ledger.csv"
              file={file2}
              onFile={setFile2}
              color="#8b5cf6"
            />
          </div>

          {/* Match type explainer */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24,
          }}>
            {[
              { color: '#10b981', icon: '✅', title: 'Exact Match',
                desc: 'Amount, date, and reference are identical. No discrepancy.' },
              { color: '#f59e0b', icon: '⚠️', title: 'Fuzzy Match',
                desc: 'Minor differences within tolerance (±2% amount, ±2 days, ≥70% ref similarity).' },
              { color: '#ef4444', icon: '❌', title: 'No Match',
                desc: 'Significant differences. A case is auto-created for your team to investigate.' },
            ].map(({ color, icon, title, desc }) => (
              <div key={title} style={{
                padding: '16px', borderRadius: 12,
                background: `${color}0d`, border: `1px solid ${color}33`,
              }}>
                <div style={{ fontSize: 18, marginBottom: 6 }}>{icon}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color, marginBottom: 4 }}>{title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>{desc}</div>
              </div>
            ))}
          </div>

          <Button
            onClick={runAll}
            disabled={!file1 || !file2}
            style={{ fontSize: 15, padding: '12px 28px' }}
          >
            <Zap size={16} /> Run Full Reconciliation
          </Button>
          {(!file1 || !file2) && (
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>
              {!file1 && !file2 ? 'Upload both files to continue.' : !file1 ? 'Upload File 1 to continue.' : 'Upload File 2 to continue.'}
            </div>
          )}
        </div>
      )}

      {/* ── STEPS 1–3: Progress ── */}
      {step >= 1 && step < 4 && (
        <div className="slide-up">
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 16, padding: 24, marginBottom: 20,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{
                width: 10, height: 10, borderRadius: '50%', background: 'var(--accent)',
                animation: busy ? 'pulse 1s infinite' : 'none',
              }} />
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>
                {busy ? `Running: ${STEPS[step].label}...` : 'Processing...'}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {log.map((l, i) => <LogLine key={i} {...l} />)}
            </div>
            {busy && (
              <div style={{
                marginTop: 12, height: 4, borderRadius: 4, background: 'var(--bg-hover)', overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%', borderRadius: 4,
                  background: 'linear-gradient(90deg, var(--accent), var(--purple))',
                  width: `${(step / 4) * 100}%`, transition: 'width 0.5s ease',
                }} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── STEP 4: Results ── */}
      {step === 4 && result && (
        <div className="slide-up">
          {/* Summary cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
            {[
              { label: 'Pairs Evaluated', value: result.totalPairsEvaluated, color: '#6366f1', icon: GitMerge },
              { label: 'Exact Matches',   value: result.exactMatches,        color: '#10b981', icon: CheckCircle },
              { label: 'Fuzzy Matches',   value: result.fuzzyMatches,        color: '#f59e0b', icon: AlertTriangle },
              { label: 'No Matches',      value: result.noMatches,           color: '#ef4444', icon: XCircle },
            ].map(({ label, value, color, icon: Icon }) => (
              <div key={label} style={{
                background: 'var(--bg-card)', border: `1px solid ${color}33`,
                borderRadius: 14, padding: '20px', textAlign: 'center',
              }}>
                <Icon size={26} color={color} style={{ margin: '0 auto 10px' }} />
                <div style={{ fontSize: 30, fontWeight: 800, color }}>{value}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Match Distribution</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>Proportion of each outcome</div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" paddingAngle={3}>
                    {pieData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-sub)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Match Counts</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>Side-by-side comparison</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={[
                  { name: 'Exact',    value: result.exactMatches,  fill: '#10b981' },
                  { name: 'Fuzzy',    value: result.fuzzyMatches,  fill: '#f59e0b' },
                  { name: 'No Match', value: result.noMatches,     fill: '#ef4444' },
                ]} barSize={48}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {[{ fill: '#10b981' }, { fill: '#f59e0b' }, { fill: '#ef4444' }].map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Outcome summary */}
          <div style={{
            background: matchRate >= 70 ? 'rgba(16,185,129,0.08)' : 'rgba(245,158,11,0.08)',
            border: `1px solid ${matchRate >= 70 ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
            borderRadius: 14, padding: '16px 20px', marginBottom: 16,
            fontSize: 14, color: 'var(--text-sub)', lineHeight: 1.7,
          }}>
            <strong style={{ color: 'var(--text)' }}>{matchRate}% match rate.</strong>{' '}
            {result.noMatches > 0
              ? `${result.noMatches} unmatched pair(s) have been automatically escalated to Cases for your team to review.`
              : 'All pairs were matched — no cases were created.'}
            {result.fuzzyMatches > 0 && ` ${result.fuzzyMatches} fuzzy match(es) were within tolerance and do not require action.`}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <Button onClick={reset} variant="ghost">
              <RotateCcw size={14} /> Run Again
            </Button>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
              Check the <strong style={{ color: 'var(--accent)', margin: '0 4px' }}>Cases</strong> tab to manage any flagged mismatches.
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
