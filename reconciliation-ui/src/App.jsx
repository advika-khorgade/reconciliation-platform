import React, { useState } from 'react'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import Sidebar from './components/Sidebar.jsx'
import Chatbot from './components/Chatbot.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Ingestion from './pages/Ingestion.jsx'
import Normalization from './pages/Normalization.jsx'
import Matching from './pages/Matching.jsx'
import Cases from './pages/Cases.jsx'
import Transactions from './pages/Transactions.jsx'
import MatchResults from './pages/MatchResults.jsx'
import AuditLog from './pages/AuditLog.jsx'
import Rules from './pages/Rules.jsx'
import Auth from './pages/Auth.jsx'

const PAGES = {
  dashboard:     Dashboard,
  matching:      Matching,
  transactions:  Transactions,
  matchresults:  MatchResults,
  cases:         Cases,
  ingestion:     Ingestion,
  normalization: Normalization,
  rules:         Rules,
  audit:         AuditLog,
}

function AppInner() {
  const { user } = useAuth()
  const [activePage, setActivePage] = useState('dashboard')
  const Page = PAGES[activePage] || Dashboard

  if (!user) return <Auth />

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      <Sidebar activePage={activePage} onNavigate={setActivePage} userRole={user.role} />
      <main style={{ flex: 1, padding: '32px 36px', overflowY: 'auto', maxWidth: '100%' }}>
        <Page />
      </main>
      <Chatbot />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </ThemeProvider>
  )
}
