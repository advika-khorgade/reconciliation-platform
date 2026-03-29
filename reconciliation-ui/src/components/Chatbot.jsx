import React, { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Bot, User } from 'lucide-react'

// ─── Knowledge base ───────────────────────────────────────────────────────────
const KB = [
  {
    patterns: ['what is reconciliation', 'what does this app do', 'what is this', 'explain'],
    answer: `Financial reconciliation is the process of comparing two sets of transaction records — typically your bank statement and your internal ledger — to make sure they match. This platform automates that process using exact and fuzzy matching algorithms.`,
  },
  {
    patterns: ['how many files', 'how many csv', 'how many uploads', 'two files', '2 files'],
    answer: `You upload exactly **2 CSV files**:\n• **File 1 (Source)** — e.g. your bank statement\n• **File 2 (Target)** — e.g. your internal ledger\n\nThe engine then compares every transaction from File 1 against every transaction from File 2 to find matches.`,
  },
  {
    patterns: ['csv format', 'what format', 'columns', 'headers', 'how to format'],
    answer: `Your CSV must have these 3 columns (with a header row):\n\n\`date, amount, reference\`\n\nExample:\n\`\`\`\ndate,amount,reference\n2024-01-15,1500.00,TXN-001\n2024-01-16,2300.50,TXN-002\n\`\`\`\n\nSupported date formats: yyyy-MM-dd, dd/MM/yyyy, MM/dd/yyyy, dd-MM-yyyy`,
  },
  {
    patterns: ['exact match', 'what is exact'],
    answer: `An **Exact Match** means the two transactions are identical:\n• Same amount (to the cent)\n• Same date\n• Identical reference string\n\nScore: 100/100. No action needed.`,
  },
  {
    patterns: ['fuzzy match', 'what is fuzzy', 'fuzzy'],
    answer: `A **Fuzzy Match** means the transactions are likely the same but have minor differences within tolerance:\n• Amount within ±2%\n• Date within ±2 days\n• Reference similarity ≥70%\n\nThese are considered matched and don't create cases.`,
  },
  {
    patterns: ['no match', 'mismatch', 'what is no match'],
    answer: `A **No Match** means the transactions have significant differences that exceed the tolerance thresholds. A **Case** is automatically created for your team to investigate and resolve.`,
  },
  {
    patterns: ['case', 'cases', 'what is a case', 'case management'],
    answer: `Cases are automatically created when a transaction pair scores below 70 (No Match). In the **Cases** tab you can:\n• Assign a case to a team member\n• Update its status (Open → Investigating → Resolved → Closed)\n• Add comments and notes`,
  },
  {
    patterns: ['score', 'how is score calculated', 'scoring', 'composite score'],
    answer: `The match score (0–100) is calculated as:\n\n**Amount match** × 40%\n+ **Date proximity** × 30%\n+ **Reference similarity** × 30%\n\n= Composite score\n\n• 100 = Exact match\n• 70–99 = Fuzzy match\n• < 70 = No match (case created)`,
  },
  {
    patterns: ['normalization', 'normalize', 'what is normalization'],
    answer: `Normalization standardizes your raw data before matching:\n• **References** are trimmed and lowercased\n• **Amounts** are rounded to 2 decimal places\n• **Dates** are converted to ISO format (yyyy-MM-dd)\n\nThis ensures consistent comparison regardless of how the data was originally formatted.`,
  },
  {
    patterns: ['ingestion', 'ingest', 'upload', 'what is ingestion'],
    answer: `Ingestion is the process of reading your CSV file and storing valid transactions in the database. Invalid rows (wrong format, missing columns, bad dates) are skipped and counted separately. You'll see a summary of stored vs skipped records after upload.`,
  },
  {
    patterns: ['tolerance', 'threshold', 'settings', 'configuration'],
    answer: `The default matching tolerances are:\n• **Amount tolerance:** ±2%\n• **Date tolerance:** ±2 days\n• **Fuzzy threshold:** score ≥ 70/100\n• **Auto-case threshold:** score < 70\n\nThese can be changed in the backend \`application.properties\` file.`,
  },
  {
    patterns: ['dashboard', 'analytics', 'summary'],
    answer: `The **Dashboard** shows a live overview of your reconciliation pipeline:\n• Total transactions ingested\n• Normalized count\n• Exact, fuzzy, and no-match counts\n• Match rate percentage\n• Open and resolved cases\n\nIt refreshes when you click the Refresh button.`,
  },
  {
    patterns: ['steps', 'workflow', 'how to use', 'get started', 'process'],
    answer: `The recommended workflow is:\n\n1. Go to **Matching** tab\n2. Upload your 2 CSV files\n3. Click **Run Full Reconciliation** — it automatically ingests, normalizes, and matches\n4. Review results on the same page\n5. Go to **Cases** to manage any flagged mismatches\n6. Check **Dashboard** for the full summary`,
  },
  {
    patterns: ['backend', 'server', 'spring boot', 'port 8080', 'not working', 'error'],
    answer: `If you're seeing connection errors, make sure the Spring Boot backend is running:\n\n1. Open a terminal in the \`reconciliation-platform\` folder\n2. Run: \`./mvnw.cmd spring-boot:run\`\n3. Wait for "Started ReconciliationPlatformApplication"\n4. The API runs on port 8080`,
  },
  {
    patterns: ['h2', 'database', 'data', 'where is data stored'],
    answer: `The app uses an **H2 embedded database** — no installation needed. Data is stored in a \`data/\` folder next to where you run the backend, so it persists between restarts.\n\nYou can browse the database at: http://localhost:8080/h2-console\n(JDBC URL: \`jdbc:h2:file:./data/reconciliation_db\`, username: \`sa\`, password: blank)`,
  },
  {
    patterns: ['hello', 'hi', 'hey', 'help'],
    answer: `Hi there! 👋 I'm the ReconBot. I can answer questions about:\n• How reconciliation works\n• CSV file format\n• Match types (exact, fuzzy, no match)\n• Scoring and tolerances\n• Cases and workflow\n\nJust ask me anything!`,
  },
]

function findAnswer(query) {
  const q = query.toLowerCase().trim()
  for (const entry of KB) {
    if (entry.patterns.some(p => q.includes(p))) {
      return entry.answer
    }
  }
  return `I'm not sure about that one. Try asking about:\n• CSV format\n• Match types\n• How scoring works\n• Cases\n• The workflow\n\nOr check the info boxes on each page for detailed explanations.`
}

// ─── Render markdown-ish text ─────────────────────────────────────────────────
function MsgText({ text }) {
  const lines = text.split('\n')
  return (
    <div style={{ fontSize: 13, lineHeight: 1.7, color: 'inherit' }}>
      {lines.map((line, i) => {
        if (line.startsWith('```')) return null
        if (line.startsWith('• ')) return (
          <div key={i} style={{ display: 'flex', gap: 6, marginTop: 2 }}>
            <span style={{ color: 'var(--accent)', flexShrink: 0 }}>•</span>
            <span dangerouslySetInnerHTML={{ __html: line.slice(2).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code style="background:rgba(255,255,255,0.1);padding:1px 5px;border-radius:4px;font-family:monospace;font-size:12px">$1</code>') }} />
          </div>
        )
        if (line === '') return <div key={i} style={{ height: 6 }} />
        return (
          <div key={i} dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code style="background:rgba(255,255,255,0.1);padding:1px 5px;border-radius:4px;font-family:monospace;font-size:12px">$1</code>') }} />
        )
      })}
    </div>
  )
}

// ─── Suggested questions ──────────────────────────────────────────────────────
const SUGGESTIONS = [
  'How does matching work?',
  'What CSV format do I need?',
  'What is a fuzzy match?',
  'How do I get started?',
  'What is a case?',
]

// ─── Main chatbot component ───────────────────────────────────────────────────
export default function Chatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: `Hi! I'm **ReconBot** 🤖\n\nI can help you understand how this platform works. Ask me anything, or pick a question below!`,
    },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [unread, setUnread] = useState(0)
  const bottomRef = useRef()

  useEffect(() => {
    if (open) {
      setUnread(0)
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
    }
  }, [open, messages])

  const send = (text) => {
    const q = (text || input).trim()
    if (!q) return
    setInput('')
    setMessages(m => [...m, { role: 'user', text: q }])
    setTyping(true)
    setTimeout(() => {
      const answer = findAnswer(q)
      setMessages(m => [...m, { role: 'bot', text: answer }])
      setTyping(false)
      if (!open) setUnread(u => u + 1)
    }, 600)
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 2000,
          width: 52, height: 52, borderRadius: '50%', border: 'none', cursor: 'pointer',
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          boxShadow: '0 4px 20px rgba(99,102,241,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'transform 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        {open ? <X size={22} color="#fff" /> : <MessageCircle size={22} color="#fff" />}
        {!open && unread > 0 && (
          <div style={{
            position: 'absolute', top: -4, right: -4,
            width: 18, height: 18, borderRadius: '50%',
            background: '#ef4444', color: '#fff',
            fontSize: 10, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>{unread}</div>
        )}
      </button>

      {/* Chat window */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 88, right: 24, zIndex: 2000,
          width: 360, height: 520,
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          animation: 'slideUp 0.25s ease',
        }}>
          {/* Header */}
          <div style={{
            padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 10,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'rgba(255,255,255,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Bot size={20} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>ReconBot</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80' }} />
                Always online
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={{
              marginLeft: 'auto', background: 'rgba(255,255,255,0.15)', border: 'none',
              borderRadius: 8, width: 28, height: 28, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
            }}>
              <X size={14} />
            </button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {messages.map((m, i) => (
              <div key={i} style={{
                display: 'flex', gap: 8,
                flexDirection: m.role === 'user' ? 'row-reverse' : 'row',
                alignItems: 'flex-end',
              }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                  background: m.role === 'bot'
                    ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                    : 'var(--bg-hover)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {m.role === 'bot'
                    ? <Bot size={14} color="#fff" />
                    : <User size={14} color="var(--text-muted)" />}
                </div>
                <div style={{
                  maxWidth: '78%', padding: '10px 14px', borderRadius: 14,
                  borderBottomLeftRadius: m.role === 'bot' ? 4 : 14,
                  borderBottomRightRadius: m.role === 'user' ? 4 : 14,
                  background: m.role === 'bot' ? 'var(--bg-input)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  color: m.role === 'bot' ? 'var(--text)' : '#fff',
                  border: m.role === 'bot' ? '1px solid var(--border)' : 'none',
                }}>
                  <MsgText text={m.text} />
                </div>
              </div>
            ))}

            {typing && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Bot size={14} color="#fff" />
                </div>
                <div style={{
                  padding: '12px 16px', borderRadius: 14, borderBottomLeftRadius: 4,
                  background: 'var(--bg-input)', border: '1px solid var(--border)',
                  display: 'flex', gap: 4, alignItems: 'center',
                }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{
                      width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)',
                      animation: `pulse 1s infinite ${i * 0.2}s`,
                    }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestions */}
          {messages.length <= 2 && (
            <div style={{ padding: '0 14px 10px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {SUGGESTIONS.map(s => (
                <button key={s} onClick={() => send(s)} style={{
                  padding: '5px 10px', borderRadius: 20, fontSize: 11, cursor: 'pointer',
                  background: 'var(--accent-soft)', border: '1px solid var(--accent)44',
                  color: 'var(--accent)', fontWeight: 500, transition: 'all 0.15s',
                }}>
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{
            padding: '12px 14px', borderTop: '1px solid var(--border)',
            display: 'flex', gap: 8,
          }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Ask me anything..."
              style={{
                flex: 1, padding: '9px 14px', borderRadius: 10,
                background: 'var(--bg-input)', border: '1px solid var(--border)',
                color: 'var(--text)', fontSize: 13, outline: 'none',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
            <button
              onClick={() => send()}
              disabled={!input.trim()}
              style={{
                width: 38, height: 38, borderRadius: 10, border: 'none', cursor: 'pointer',
                background: input.trim() ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'var(--bg-hover)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.15s', flexShrink: 0,
              }}
            >
              <Send size={15} color={input.trim() ? '#fff' : 'var(--text-muted)'} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
