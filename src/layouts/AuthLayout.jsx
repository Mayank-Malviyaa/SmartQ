import { Link, useLocation } from 'react-router-dom'
import { QrCode, Clock, ShieldCheck, ArrowLeft, Sparkles } from 'lucide-react'
import { ThemeToggle } from '../components/ui'

const TRUST_BADGES = [
  { icon: QrCode, label: 'Scan & Join Instantly' },
  { icon: Clock, label: 'Live Queue Tracking' },
  { icon: ShieldCheck, label: 'Role-Based Security' },
]

export default function AuthLayout({ title, subtitle, children }) {
  const { pathname } = useLocation()
  const isLogin = pathname === '/login'
  const isRegister = pathname === '/register'

  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-[#051238] via-[#0A2875] to-[#1346D9] sq-animate-mesh text-white">
      {/* Animated Grid & Glowing Orbs */}
      <div className="pointer-events-none absolute inset-0 sq-grid-pattern opacity-35" />
      <div className="sq-animate-glow pointer-events-none -top-24 -left-24 absolute w-96 h-96 rounded-full bg-[#1A82F5]/30 blur-3xl" />
      <div className="sq-animate-glow pointer-events-none bottom-0 right-0 absolute w-96 h-96 rounded-full bg-[#6BB3FA]/25 blur-3xl" />

      {/* Top Bar */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 flex items-center justify-between gap-4">
        <Link to="/" className="inline-flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1A82F5] to-[#6BB3FA] border border-white/25 flex items-center justify-center font-bold text-sm shadow-md">
            SQ
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight block leading-none">
              SmartQ Campus
            </span>
            <span className="text-[11px] text-[#6BB3FA]">
              Less Waiting. More Doing.
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-medium text-blue-100 hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back to Home</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      {/* Centered Modern Glassmorphic Container */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-10">
        <div className="w-full max-w-lg sq-animate-fade-up">
          {/* Eyebrow + Quick Mode Switcher */}
          <div className="text-center mb-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#6BB3FA]/35 text-[#6BB3FA] text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Skip the physical line. Verify faster.
            </span>

            {(isLogin || isRegister) && (
              <div className="mt-2 inline-flex p-1 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md">
                <Link
                  to="/login"
                  className={`px-5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    isLogin
                      ? 'bg-white text-[#051238] shadow-sm'
                      : 'text-blue-100 hover:text-white'
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className={`px-5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    isRegister
                      ? 'bg-white text-[#051238] shadow-sm'
                      : 'text-blue-100 hover:text-white'
                  }`}
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>

          {/* Glass Form Card */}
          <div className="rounded-3xl bg-white/95 dark:bg-[#0A193F]/90 backdrop-blur-xl text-[#0F172A] dark:text-white border border-white/60 dark:border-[#6BB3FA]/25 shadow-2xl shadow-[#051238]/40 p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-extrabold text-[#051238] dark:text-white tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1.5 text-sm text-[#64748B] dark:text-blue-200/80">
                  {subtitle}
                </p>
              )}
            </div>
            {children}
          </div>

          {/* Horizontal Bento Feature Strip */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {TRUST_BADGES.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center justify-center gap-2 rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm px-3 py-2 text-xs text-blue-100"
              >
                <Icon className="w-3.5 h-3.5 text-[#6BB3FA] shrink-0" />
                <span className="truncate font-medium">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="relative z-10 text-center pb-5 px-4 text-xs text-blue-200/65">
        SmartQ Campus • Digital Queue & Verification Platform
      </footer>
    </div>
  )
}
