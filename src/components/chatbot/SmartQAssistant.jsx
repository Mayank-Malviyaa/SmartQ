import { useEffect, useRef, useState } from 'react'
import { Bot, Send, Trash2, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import {
  subscribeToCampusSettings,
  subscribeToQueueTokensToday,
  subscribeToStudentTokens,
  subscribeToTodayQueues,
} from '../../services/queueService'
import { generateAssistantReply } from '../../services/chatbotService'

const SUGGESTED_PUBLIC = [
  'How do I join a queue?',
  'How does QR scanning work?',
  'How do priority tokens work?',
  'What services are available?',
]

const SUGGESTED_STUDENT = [
  'What is my token status?',
  'How many students ahead of me?',
  'How do I cancel a token?',
  'Office timings?',
]

function getNowTimeLabel() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

const WELCOME_MSG = {
  id: 'welcome',
  sender: 'bot',
  text: 'Hi! I am SmartQ Assistant. Ask me how to join a queue, scan QR codes, track your token, or check your live waiting status.',
  time: getNowTimeLabel(),
}

export default function SmartQAssistant() {
  const { currentUser, userProfile } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([WELCOME_MSG])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)

  const [campusSettings, setCampusSettings] = useState({})
  const [liveQueues, setLiveQueues] = useState([])
  const [studentTokens, setStudentTokens] = useState([])
  const [queueTokens, setQueueTokens] = useState([])

  const listEndRef = useRef(null)

  const activeToken =
    studentTokens.find((t) => t.status === 'waiting' || t.status === 'serving') ||
    null

  useEffect(() => {
    const unsubSettings = subscribeToCampusSettings(setCampusSettings)
    const unsubQueues = subscribeToTodayQueues(setLiveQueues)
    return () => {
      unsubSettings()
      unsubQueues()
    }
  }, [])

  useEffect(() => {
    if (!currentUser?.uid || userProfile?.role !== 'student') {
      return undefined
    }
    return subscribeToStudentTokens(currentUser.uid, setStudentTokens)
  }, [currentUser?.uid, userProfile?.role])

  useEffect(() => {
    if (!activeToken?.queueId) return undefined
    return subscribeToQueueTokensToday(activeToken.queueId, setQueueTokens)
  }, [activeToken?.queueId])

  useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, typing, isOpen])

  const sendMessage = (textToSend) => {
    const clean = (textToSend || input).trim()
    if (!clean || typing) return

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: clean,
      time: getNowTimeLabel(),
    }

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setTyping(true)

    setTimeout(() => {
      const reply = generateAssistantReply({
        input: clean,
        userProfile,
        activeToken,
        queueTokens,
        campusSettings,
        liveQueues,
      })

      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: reply,
          time: getNowTimeLabel(),
        },
      ])
      setTyping(false)
    }, 350)
  }

  const handleClear = () => {
    setMessages([
      {
        ...WELCOME_MSG,
        id: `welcome-${Date.now()}`,
        time: getNowTimeLabel(),
      },
    ])
  }

  const suggestions =
    userProfile?.role === 'student' ? SUGGESTED_STUDENT : SUGGESTED_PUBLIC

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {/* Chat Window */}
      <div
        className={`mb-3 w-[calc(100vw-2.5rem)] sm:w-96 rounded-2xl bg-white dark:bg-[#0A193F] shadow-2xl border border-slate-200 dark:border-[#1E3A8A]/70 overflow-hidden transition-all duration-200 origin-bottom-right ${
          isOpen
            ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 scale-95 translate-y-3 pointer-events-none hidden'
        }`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-950 to-blue-800 text-white px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <Bot className="w-5 h-5 text-sky-200" />
            </div>
            <div>
              <h3 className="text-sm font-bold leading-none">SmartQ Assistant</h3>
              <p className="text-[11px] text-sky-200 mt-1">
                {userProfile?.role === 'student'
                  ? 'Connected to your live queue'
                  : 'Campus Queue Support'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleClear}
              title="Clear chat"
              className="p-1.5 rounded-lg text-sky-200 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close assistant"
              className="p-1.5 rounded-lg text-sky-200 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="h-80 overflow-y-auto p-4 space-y-3 bg-slate-50/70 dark:bg-[#051238]/70">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${
                m.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs ${
                  m.sender === 'user'
                    ? 'bg-gradient-to-r from-[#1346D9] to-[#1A82F5] text-white rounded-br-xs'
                    : 'bg-white dark:bg-[#0A2875]/70 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-[#1E3A8A]/60 rounded-bl-xs'
                }`}
              >
                {m.text}
              </div>
              <span className="text-[10px] text-slate-400 dark:text-blue-200/60 mt-1 px-1">
                {m.time}
              </span>
            </div>
          ))}

          {typing && (
            <div className="flex items-start">
              <div className="bg-white dark:bg-[#0A2875]/70 border border-slate-200 dark:border-[#1E3A8A]/60 rounded-2xl rounded-bl-xs px-3.5 py-2.5 text-xs text-slate-500 dark:text-blue-200">
                SmartQ Assistant is typing...
              </div>
            </div>
          )}
          <div ref={listEndRef} />
        </div>

        {/* Suggested Questions */}
        <div className="px-3 py-2 bg-white dark:bg-[#0A193F] border-t border-slate-100 dark:border-[#1E3A8A]/60 flex gap-1.5 overflow-x-auto">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => sendMessage(s)}
              className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full bg-sky-50 dark:bg-[#1346D9]/30 text-blue-900 dark:text-[#6BB3FA] border border-sky-200 dark:border-[#6BB3FA]/30 hover:bg-sky-100 dark:hover:bg-[#1346D9]/50 transition-colors cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            sendMessage()
          }}
          className="p-3 bg-white dark:bg-[#0A193F] border-t border-slate-200 dark:border-[#1E3A8A]/60 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question..."
            className="flex-1 rounded-xl border border-slate-300 dark:border-[#1E3A8A]/70 bg-white dark:bg-[#051238] px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-blue-200/50 focus:outline-none focus:ring-2 focus:border-[#1A82F5] focus:ring-[#1A82F5]/20"
          />
          <button
            type="submit"
            disabled={!input.trim() || typing}
            className="p-2 rounded-xl bg-blue-900 text-white hover:bg-blue-800 disabled:opacity-50 cursor-pointer"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Floating Launcher Button with Animated AI Mascot Character */}
      <div className="flex flex-col items-end gap-2">
        {!isOpen && (
          <div className="sq-animate-float flex items-center gap-2 pointer-events-none select-none">
            <span className="px-3 py-1 rounded-full bg-white dark:bg-[#0A193F] text-[#051238] dark:text-[#6BB3FA] text-[11px] font-bold shadow-lg border border-[#6BB3FA]/50">
              Hi! Ask AI
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="group relative ml-auto flex items-center gap-2.5 pl-3 pr-4 py-2.5 rounded-full bg-gradient-to-r from-[#0A2875] via-[#1346D9] to-[#1A82F5] text-white shadow-xl shadow-[#1346D9]/30 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-150 cursor-pointer border border-[#6BB3FA]/40"
          aria-label="Toggle SmartQ Assistant"
        >
          {isOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <span className="relative flex items-center justify-center w-8 h-8 rounded-full bg-white/15 border border-[#6BB3FA]/40">
              {/* Friendly Animated AI Bot Character SVG */}
              <svg
                viewBox="0 0 36 36"
                className="w-6 h-6 sq-animate-float"
                fill="none"
                aria-hidden="true"
              >
                <line
                  x1="18"
                  y1="3"
                  x2="18"
                  y2="8"
                  stroke="#6BB3FA"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle cx="18" cy="3" r="2.2" fill="#6BB3FA" />
                <rect
                  x="7"
                  y="8"
                  width="22"
                  height="18"
                  rx="7"
                  fill="#EFF6FF"
                  stroke="#6BB3FA"
                  strokeWidth="1.6"
                />
                <circle cx="14" cy="16.5" r="2.1" fill="#051238" />
                <circle cx="22" cy="16.5" r="2.1" fill="#051238" />
                <path
                  d="M14 21.2C15.2 22.5 20.8 22.5 22 21.2"
                  stroke="#1346D9"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M5 15V19M31 15V19"
                  stroke="#6BB3FA"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0A2875]" />
            </span>
          )}
          <span className="text-sm font-semibold hidden sm:inline">
            {isOpen ? 'Close Assistant' : 'SmartQ Assistant'}
          </span>
        </button>
      </div>
    </div>
  )
}
