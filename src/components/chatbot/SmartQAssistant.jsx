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

      {/* Floating Launcher Button with Large Peeking & Waving AI Bot Character */}
      <div className="relative flex flex-col items-end">
        {!isOpen && (
          <div className="relative flex items-end justify-end pr-3 -mb-3.5 z-0 pointer-events-none select-none">
            {/* Speech Bubble */}
            <div className="sq-animate-float mb-6 mr-1 px-3 py-1 rounded-2xl rounded-br-xs bg-white dark:bg-[#0A193F] text-[#051238] dark:text-[#6BB3FA] text-xs font-extrabold shadow-lg border border-[#6BB3FA]/60 whitespace-nowrap">
              Hi! Ask AI 👋
            </div>

            {/* Large Peeking Bot SVG popping out from behind the banner */}
            <svg
              viewBox="0 0 88 76"
              className="w-20 h-[68px] drop-shadow-lg sq-animate-float"
              fill="none"
              aria-hidden="true"
            >
              {/* Waving Left Arm & Hand */}
              <g className="sq-animate-wave">
                <path
                  d="M20 50 C11 43, 8 34, 13 27"
                  stroke="#6BB3FA"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <circle cx="13" cy="25" r="5.5" fill="#EFF6FF" stroke="#1346D9" strokeWidth="2" />
              </g>

              {/* Right Arm resting on banner */}
              <path
                d="M66 52 C74 53, 78 58, 76 64"
                stroke="#6BB3FA"
                strokeWidth="6"
                strokeLinecap="round"
              />

              {/* Antenna */}
              <line
                x1="44"
                y1="7"
                x2="44"
                y2="17"
                stroke="#6BB3FA"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle cx="44" cy="6" r="4.5" fill="#1A82F5" stroke="#EFF6FF" strokeWidth="2" />

              {/* Bot Head */}
              <rect
                x="20"
                y="17"
                width="48"
                height="38"
                rx="16"
                fill="url(#sqBotHead)"
                stroke="#6BB3FA"
                strokeWidth="2.5"
              />

              {/* Visor Screen */}
              <rect
                x="27"
                y="25"
                width="34"
                height="20"
                rx="9"
                fill="#051238"
              />

              {/* Glowing Eyes & Smile */}
              <circle cx="37" cy="34" r="3.4" fill="#6BB3FA" />
              <circle cx="51" cy="34" r="3.4" fill="#6BB3FA" />
              <circle cx="38" cy="33" r="1.1" fill="#FFFFFF" />
              <circle cx="52" cy="33" r="1.1" fill="#FFFFFF" />
              <path
                d="M39 40.5 C41.5 43, 46.5 43, 49 40.5"
                stroke="#6BB3FA"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Torso peeking behind banner */}
              <path
                d="M26 54 H62 L66 74 H22 Z"
                fill="#0A2875"
                stroke="#6BB3FA"
                strokeWidth="2"
              />

              <defs>
                <linearGradient id="sqBotHead" x1="20" y1="17" x2="68" y2="55" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#EFF6FF" />
                  <stop offset="1" stopColor="#DBEAFE" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="relative z-10 ml-auto flex items-center gap-2.5 px-5 py-3 rounded-full bg-gradient-to-r from-[#0A2875] via-[#1346D9] to-[#1A82F5] text-white shadow-xl shadow-[#1346D9]/35 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-150 cursor-pointer border border-[#6BB3FA]/45"
          aria-label="Toggle SmartQ Assistant"
        >
          {isOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Bot className="w-5 h-5 text-[#6BB3FA]" />
          )}
          <span className="text-sm font-bold">
            {isOpen ? 'Close Assistant' : 'SmartQ Assistant'}
          </span>
          {!isOpen && (
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0A2875]" />
          )}
        </button>
      </div>
    </div>
  )
}
