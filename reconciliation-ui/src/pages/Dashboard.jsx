import React, { useEffect, useState } from 'react'
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  RadialBarChart, RadialBar,
} from 'recharts'
import { Database, CheckCircle, XCircle, AlertTriangle, FolderOpen, TrendingUp, RefreshCw } from 'lucide-react'
import StatCard from '../components/StatCard.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Button from '../components/Button.jsx'
import InfoBox from '../components/InfoBox.jsx'
import { useAuth, apiFetch } from '../context/AuthContext.jsx'

const COLORS = { exact: '#10b981', fuzzy: '#f59e0b', none: '#ef4444' }

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 10, padding: '10px 14px', fontSize: 13, color: 'var(--text)',
      boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
    }}>
      {label && <div style={{ fontWeight: 600, marginBottom: 6 }}>{label}</div>}
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || p.fill, marginTop: 2 }}>
          {p.name}: <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { user, logout } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    apiFetch('/api/analytics/summary')
      .then(r => {
        if (r.status === 401) { logout(); return null }
        return r.json()
      })
      .then(r => { if (r) { setData(r.data); } setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const pieData = data ? [
    { name: 'Exact Match', value: data.exactMatches,  fill: COLORS.exact },
    { name: 'Fuzzy Match', value: data.fuzzyMatches,  fill: COLORS.fuzzy },
    { name: 'No Match',    value: data.noMatches,     fill: COLORS.none  },
  ].filter(d => d.value > 0) : []

  const pipelineData = data ? [
    { name: 'Ingested',    value: data.totalTransactions,    fill: '#6366f1' },
    { name: 'Normalized',  value: data.normalizedTransactions, fill: '#8b5cf6' },
    { name: 'Matched',     value: data.exactMatches + data.fuzzyMatches, fill: '#10b981' },
    { name: 'Cases Open',  value: data.openCases,            fill: '#f97316' },
    { name: 'Resolved',    value: data.resolvedCases,        fill: '#06b6d4' },
  ] : []

  const radialData = data ? [{ name: 'Match Rate', value: data.matchPercentage, fill: '#6366f1' }] : []

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="fade-in">
      <PageHeader
        title={`${greeting}, ${user?.name?.split(' ')[0]} 👋`}
        subtitle="Here's your reconciliation overview for today"
        action={<Button onClick={load} loading={loading} variant="ghost" size="sm"><RefreshCw size={14} /> Refresh</Button>}
      />

      <InfoBox>
        This dashboard shows a live summary of your reconciliation pipeline. Upload CSVs in <strong>Ingestion</strong>, normalize them, run <strong>Matching</strong>, and manage exceptions in <strong>Cases</strong>.
      </InfoBox>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
          {[...Array(6)].map((_, i) => (
            <div key={i} style={{
              height: 120, borderRadius: 16, background: 'var(--bg-card)',
              border: '1px solid var(--border)', animation: 'pulse 1.5s infinite',
            }} />
          ))}
        </div>
      ) : !data ? (
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 16, padding: 40, textAlign: 'center',
        }}>
          <XCircle size={40} color="var(--danger)" style={{ margin: '0 auto 12px' }} />
          <div style={{ color: 'var(--text)', fontWeight: 600 }}>Could not reach the backend</div>
          <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 6 }}>
            Make sure Spring Boot is running on port 8080
          </div>
          <Button onClick={load} style={{ marginTop: 16 }} size="sm">Retry</Button>
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 16, marginBottom: 28 }}>
            <StatCard label="Total Transactions" value={data.totalTransactions}      icon={Database}      color="#6366f1" />
            <StatCard label="Normalized"         value={data.normalizedTransactions} icon={TrendingUp}    color="#8b5cf6" />
            <StatCard label="Exact Matches"      value={data.exactMatches}           icon={CheckCircle}   color="#10b981"
              sub={data.exactMatches > 0 ? 'Perfect matches' : 'None yet'} />
            <StatCard label="Fuzzy Matches"      value={data.fuzzyMatches}           icon={AlertTriangle} color="#f59e0b"
              sub="Within tolerance" />
            <StatCard label="No Matches"         value={data.noMatches}              icon={XCircle}       color="#ef4444"
              sub="Need review" />
            <StatCard label="Match Rate"         value={`${data.matchPercentage}%`}  icon={TrendingUp}    color="#06b6d4"
              sub={data.matchPercentage >= 70 ? '✓ Healthy' : '⚠ Below target'} />
          </div>

          {/* Charts row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 280px', gap: 20, marginBottom: 20 }}>
            {/* Pipeline bar */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Reconciliation Pipeline</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>
                How transactions flow through each stage
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={pipelineData} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {pipelineData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pie */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Match Distribution</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>
                Breakdown of match outcomes across all pairs
              </div>
              {pieData.length === 0 ? (
                <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                  No matching data yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                      dataKey="value" paddingAngle={3}>
                      {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-sub)' }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Radial match rate */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Match Rate</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                % of pairs successfully matched
              </div>
              <ResponsiveContainer width="100%" height={160}>
                <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%"
                  data={[{ value: data.matchPercentage, fill: '#6366f1' }]} startAngle={90} endAngle={-270}>
                  <RadialBar dataKey="value" cornerRadius={8} background={{ fill: 'var(--bg-hover)' }} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div style={{ textAlign: 'center', marginTop: -16 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--accent)' }}>{data.matchPercentage}%</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {data.matchPercentage >= 80 ? 'Excellent' : data.matchPercentage >= 60 ? 'Good' : 'Needs attention'}
                </div>
              </div>
            </div>
          </div>

          {/* Cases summary */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', marginBottom: 16 }}>Case Summary</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
              {[
                { label: 'Total Cases',    value: data.totalCases,    color: '#6366f1' },
                { label: 'Open',           value: data.openCases,     color: '#f97316' },
                { label: 'Resolved',       value: data.resolvedCases, color: '#10b981' },
                { label: 'Investigating',  value: data.totalCases - data.openCases - data.resolvedCases, color: '#f59e0b' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{
                  padding: '16px', borderRadius: 12,
                  background: `${color}11`, border: `1px solid ${color}33`,
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color }}>{Math.max(0, value)}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
