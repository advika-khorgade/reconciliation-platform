import React, { useState, useRef } from 'react'
import { Upload, FileText, CheckCircle, XCircle, AlertCircle, ChevronRight } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Button from '../components/Button.jsx'
import Toast from '../components/Toast.jsx'
import InfoBox from '../components/InfoBox.jsx'
import { apiFetchForm } from '../context/AuthContext.jsx'

const STEPS = ['Select File', 'Preview', 'Upload']

export default function Ingestion() {
  const [file, setFile] = useState(null)
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [toast, setToast] = useState(null)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef()

  const handleFile = (f) => {
    if (!f) return
    if (!f.name.endsWith('.csv')) return setToast({ message: 'Only CSV files are supported.', type: 'error' })
    setFile(f); setStep(1); setResult(null)
  }

  const handleUpload = async () => {
    if (!file) return
    setLoading(true); setStep(2)
    const form = new FormData()
    form.append('file', file)
    try {
      const res = await apiFetchForm('/api/ingestion/upload', form)
      const json = await res.json()
      if (json.success) {
        setResult(json.data)
        setToast({ message: `Successfully ingested ${json.data.successfulRecords} records!`, type: 'success' })
      } else {
        setToast({ message: json.message, type: 'error' })
      }
    } catch {
      setToast({ message: 'Cannot reach backend. Is Spring Boot running?', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const reset = () => { setFile(null); setStep(0); setResult(null) }

  return (
    <div className="fade-in">
      <PageHeader title="Data Ingestion" subtitle="Upload CSV transaction files to begin reconciliation" />

      <InfoBox>
        <strong>How it works:</strong> Upload a CSV file with columns <code style={{ background: 'var(--bg-hover)', padding: '1px 6px', borderRadius: 4 }}>date, amount, reference</code>. The system parses each row, validates the data, and stores valid transactions. Invalid rows are skipped and counted separately.
      </InfoBox>

      {/* Step indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28 }}>
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%', fontSize: 12, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: i <= step ? 'var(--accent)' : 'var(--bg-hover)',
                color: i <= step ? '#fff' : 'var(--text-muted)',
                border: `2px solid ${i <= step ? 'var(--accent)' : 'var(--border)'}`,
              }}>{i + 1}</div>
              <span style={{ fontSize: 13, color: i <= step ? 'var(--text)' : 'var(--text-muted)', fontWeight: i === step ? 600 : 400 }}>{s}</span>
            </div>
            {i < STEPS.length - 1 && <ChevronRight size={14} color="var(--text-muted)" />}
          </React.Fragment>
        ))}
      </div>

      {/* Drop zone */}
      {!result && (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]) }}
          onClick={() => inputRef.current.click()}
          style={{
            border: `2px dashed ${dragging ? 'var(--accent)' : file ? 'var(--success)' : 'var(--border-light)'}`,
            borderRadius: 16, padding: '52px 24px', textAlign: 'center', cursor: 'pointer',
            background: dragging ? 'var(--accent-soft)' : 'var(--bg-card)',
            transition: 'all 0.2s', marginBottom: 20,
          }}>
          <input ref={inputRef} type="file" accept=".csv" style={{ display: 'none' }}
            onChange={e => handleFile(e.target.files[0])} />
          {file ? (
            <>
              <div style={{
                width: 56, height: 56, borderRadius: 14, background: 'rgba(16,185,129,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px',
              }}>
                <FileText size={28} color="var(--success)" />
              </div>
              <div style={{ fontSize: 17, fontWeight: 600, color: 'var(--success)' }}>{file.name}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
                {(file.size / 1024).toFixed(1)} KB · Click to change file
              </div>
            </>
          ) : (
            <>
              <div style={{
                width: 56, height: 56, borderRadius: 14, background: 'var(--accent-soft)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px',
              }}>
                <Upload size={28} color="var(--accent)" />
              </div>
              <div style={{ fontSize: 17, fontWeight: 600, color: 'var(--text)' }}>Drop your CSV file here</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>or click to browse your files</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>
                Supported format: .csv · Max size: 50MB
              </div>
            </>
          )}
        </div>
      )}

      {file && !result && (
        <div style={{ display: 'flex', gap: 10 }}>
          <Button onClick={handleUpload} loading={loading}>
            <Upload size={15} /> Upload & Ingest
          </Button>
          <Button variant="ghost" onClick={reset}>Cancel</Button>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="slide-up">
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 16, padding: 28, marginBottom: 20,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <CheckCircle size={28} color="var(--success)" />
              <div>
                <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text)' }}>Ingestion Complete</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Source: {result.sourceFile}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
              {[
                { label: 'Total Rows',   value: result.totalRecords,      color: '#6366f1', icon: FileText,    desc: 'Rows found in CSV' },
                { label: 'Stored',       value: result.successfulRecords, color: '#10b981', icon: CheckCircle, desc: 'Valid records saved to DB' },
                { label: 'Skipped',      value: result.failedRecords,     color: '#ef4444', icon: XCircle,     desc: 'Invalid or malformed rows' },
              ].map(({ label, value, color, icon: Icon, desc }) => (
                <div key={label} style={{
                  padding: '18px', borderRadius: 12,
                  background: `${color}11`, border: `1px solid ${color}33`,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <Icon size={18} color={color} />
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</span>
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{desc}</div>
                </div>
              ))}
            </div>

            {result.failedRecords > 0 && (
              <div style={{
                display: 'flex', gap: 10, padding: '12px 14px', borderRadius: 10,
                background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
              }}>
                <AlertCircle size={16} color="var(--warning)" style={{ flexShrink: 0, marginTop: 1 }} />
                <div style={{ fontSize: 13, color: 'var(--text-sub)' }}>
                  {result.failedRecords} row(s) were skipped. Common reasons: missing columns, invalid date format, or non-numeric amount. Check your CSV and re-upload if needed.
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <Button onClick={reset} variant="ghost">Upload Another File</Button>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
              Next step: go to <strong style={{ color: 'var(--accent)', margin: '0 4px' }}>Normalization</strong> to standardize this data
            </div>
          </div>
        </div>
      )}

      {/* Format guide */}
      <div style={{
        marginTop: 24, background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 14, padding: 20,
      }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-sub)', marginBottom: 10 }}>
          📋 Expected CSV Format
        </div>
        <pre style={{
          fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace',
          background: 'var(--bg-input)', padding: '12px 16px', borderRadius: 8, lineHeight: 1.8,
        }}>
{`date,amount,reference
2024-01-15,1500.00,TXN-001
2024-01-16,2300.50,TXN-002
2024-01-17,750.00,TXN-003`}
        </pre>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10, lineHeight: 1.7 }}>
          Supported date formats: <code>yyyy-MM-dd</code>, <code>dd/MM/yyyy</code>, <code>MM/dd/yyyy</code>, <code>dd-MM-yyyy</code>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
