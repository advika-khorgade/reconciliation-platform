import React from 'react'
import {
  LayoutDashboard, Upload, Sliders, GitMerge, FolderOpen,
  Sun, Moon, LogOut, ChevronRight, Table, BarChart2,
  Shield, Settings,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const NAV_GROUPS = [
  {
    label: 'Main',
    items: [
      { id: 'dashboard',    label: 'Dashboard',       icon: LayoutDashboard, desc: 'Overview & analytics' },
      { id: 'matching',     label: 'Reconciliation',  icon: GitMerge,        desc: 'Upload & match files' },
    ],
  },
  {
    label: 'Data',
    items: [
      { id: 'transactions', label: 'Transactions',    icon: Table,           desc: 'Browse & export data' },
      { id: 'matchresults', label: 'Match Results',   icon: BarChart2,       desc: 'Drilldown into pairs' },
      { id: 'cases',        label: 'Cases',           icon: FolderOpen,      desc: 'Manage exceptions' },
    ],
  },
  {
    label: 'Tools',
    items: [
      { id: 'ingestion',     label: 'Ingestion',      icon: Upload,          desc: 'Upload single CSV' },
      { id: 'normalization', label: 'Normalization',  icon: Sliders,         desc: 'Standardize data' },
      { id: 'rules',         label: 'Rules Engine',   icon: Settings,        desc: 'Tolerance profiles', roles: ['ADMIN', 'ANALYST'] },
    ],
  },
  {
    label: 'Admin',
    items: [
      { id: 'audit', label: 'Audit Trail', icon: Shield, desc: 'Activity log', roles: ['ADMIN', 'ANALYST'] },
    ],
  },
]

export default function Sidebar({ activePage, onNavigate, userRole }) {
  const { isDark, toggle } = useTheme()
  const { user, logout } = useAuth()

  return (
    <aside style={{
      width: 256, flexShrink: 0,
      background: 'var(--bg-sidebar)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      position: 'sticky', top: 0, height: '100vh',
      boxShadow: isDark ? '4px 0 24px rgba(0,0,0,0.3)' : '4px 0 24px rgba(0,0,0,0.04)',
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 17, fontWeight: 800, color: '#fff',
            boxShadow: '0 4px 12px rgba(99,102,241,0.35)',
          }}>R</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>ReconPlatform</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Financial Suite</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px 10px', overflowY: 'auto' }}>
        {NAV_GROUPS.map(group => {
          const visibleItems = group.items.filter(item =>
            !item.roles || item.roles.includes(userRole)
          )
          if (visibleItems.length === 0) return null
          return (
            <div key={group.label} style={{ marginBottom: 8 }}>
              <div style={{
                fontSize: 10, fontWeight: 600, color: 'var(--text-muted)',
                letterSpacing: 1.2, textTransform: 'uppercase',
                padding: '6px 10px 4px',
              }}>{group.label}</div>
              {visibleItems.map(({ id, label, icon: Icon, desc }) => {
                const active = activePage === id
                return (
                  <button key={id} onClick={() => onNavigate(id)} style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                    padding: '9px 10px', borderRadius: 9, border: 'none', cursor: 'pointer',
                    marginBottom: 1, textAlign: 'left',
                    background: active ? 'var(--accent-soft)' : 'transparent',
                    borderLeft: `3px solid ${active ? 'var(--accent)' : 'transparent'}`,
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--bg-hover)' }}
                  onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: 7, flexShrink: 0,
                      background: active ? 'var(--accent-soft)' : 'var(--bg-hover)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Icon size={15} color={active ? 'var(--accent)' : 'var(--text-muted)'} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: active ? 600 : 400, color: active ? 'var(--accent)' : 'var(--text)' }}>
                        {label}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>{desc}</div>
                    </div>
                    {active && <ChevronRight size={13} color="var(--accent)" />}
                  </button>
                )
              })}
            </div>
          )
        })}
      </nav>

      {/* Bottom */}
      <div style={{ padding: '10px 10px', borderTop: '1px solid var(--border)' }}>
        <button onClick={toggle} style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 10,
          padding: '8px 10px', borderRadius: 9, border: 'none', cursor: 'pointer',
          background: 'var(--bg-hover)', marginBottom: 6, color: 'var(--text-sub)',
          fontSize: 12, fontWeight: 500,
        }}>
          {isDark ? <Sun size={14} /> : <Moon size={14} />}
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>

        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '9px 10px', borderRadius: 9, background: 'var(--bg-hover)',
        }}>
          <div style={{
            width: 30, height: 30, borderRadius: 7, flexShrink: 0,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 700, color: '#fff',
          }}>{user?.name?.[0]?.toUpperCase() || 'U'}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{user?.role}</div>
          </div>
          <button onClick={logout} title="Sign out" style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-muted)', padding: 3, borderRadius: 5,
            display: 'flex', alignItems: 'center',
          }}>
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </aside>
  )
}
