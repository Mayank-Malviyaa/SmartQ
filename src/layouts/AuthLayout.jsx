import { Link, useLocation } from 'react-router-dom'
import { QrCode, Clock, ShieldCheck, CheckCircle2, ArrowLeft } from 'lucide-react'
import { ThemeToggle } from '../components/ui'

const FEATURES = [
  {
    icon: QrCode,
    title: 'Scan & Join Instantly',
    desc: 'Scan department QR codes to generate your digital verification token.',
  },
  {
    icon: Clock,
    title: 'Live Queue Tracking',
    desc: 'Monitor your exact position and estimated waiting time in real time.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Verification',
    desc: 'Dedicated portals for Students, Verification Staff, and Campus Admins.',
  },
]

export default function AuthLayout({ title, subtitle, children }) {
  const { pathname } = useLocation()
  const isLogin = pathname === '/login'
  const isRegister = pathname === '/register'

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#051238] relative overflow-hidden transition-colors">
      {/* Left Brand Panel (Desktop) */}
      <div className="hidden lg:flex lg:w-5/12 xl:w-[46%] bg-gradient-to-br from-[#051238] via-[#0A2875] to-[#1346D9] text-white p-10 xl:p-12 flex-col justify-between relative overflow-hidden">
        <div className="sq-animate-glow pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#1A82F5]/30 blur-3xl" />
        <div className="sq-animate-glow pointer-events-none absolute bottom-10 -left-24 w-80 h-80 rounded-full bg-[#6BB3FA]/20 blur-3xl" />

        <div className="relative z-10">
          {/* Logo & Tagline */}
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#1A82F5] to-[#6BB3FA] border border-white/25 flex items-center justify-center font-bold text-base shadow-md">
              SQ
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight block leading-none">
                SmartQ Campus
              </span>
              <span className="text-xs text-[#6BB3FA]">
                Less Waiting. More Doing.
              </span>
            </div>
          </Link>

          {/* Headline */}
          <div className="mt-8 max-w-md sq-animate-fade-up">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#6BB3FA]/30 text-[#6BB3FA] text-xs font-semibold mb-3">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Zero-Crowd Campus Administration
            </span>
            <h1 className="text-3xl xl:text-4xl font-extrabold leading-tight tracking-tight">
              Skip the physical line. Verify faster.
            </h1>
          </div>

          {/* Custom 3D Campus Illustration */}
          <div className="mt-6 max-w-md relative rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-[#051238]/60">
            <img
              src="/auth-campus.jpg"
              alt="SmartQ Campus Digital Queue Illustration"
              className="w-full h-48 object-cover"
            />
            <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-[#051238]/75 backdrop-blur-md border border-white/15 px-3.5 py-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-white">
                QR Check-In & Live Queue
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-300/30 font-semibold text-[11px]">
                Real-Time Sync
              </span>
            </div>
          </div>

          {/* 3 Key Features */}
          <div className="mt-6 space-y-3 max-w-md">
            {FEATURES.map(({ icon: Icon, title: featTitle, desc }) => (
              <div
                key={featTitle}
                className="flex items-start gap-3 rounded-2xl bg-white/8 border border-white/12 p-3 backdrop-blur-xs"
              >
                <div className="w-8 h-8 rounded-xl bg-[#1A82F5]/25 border border-[#6BB3FA]/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4 text-[#6BB3FA]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {featTitle}
                  </h3>
                  <p className="text-xs text-blue-100/75 mt-0.5 leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-blue-200/65 pt-4">
          SmartQ Campus • Digital Queue & Verification Platform
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col justify-between py-6 px-4 sm:px-8 lg:px-12 relative bg-gradient-to-br from-[#EFF6FF]/70 via-[#F8FAFC] to-[#DBEAFE]/50 dark:from-[#051238] dark:via-[#0A193F] dark:to-[#0A2875]">
        <div className="pointer-events-none absolute inset-0 sq-grid-pattern opacity-45" />
        <div className="pointer-events-none absolute top-16 right-12 w-72 h-72 rounded-full bg-[#6BB3FA]/20 blur-3xl" />

        {/* Top Utility Bar */}
        <div className="relative z-10 flex items-center justify-between gap-3 max-w-md w-full mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] dark:text-blue-200 hover:text-[#1346D9] dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>

          <div className="flex items-center gap-2">
            {(isLogin || isRegister) && (
              <div className="inline-flex p-0.5 rounded-xl bg-white/80 dark:bg-[#051238]/80 border border-slate-200 dark:border-[#1E3A8A]/70">
                <Link
                  to="/login"
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    isLogin
                      ? 'bg-[#1346D9] text-white shadow-2xs'
                      : 'text-[#64748B] dark:text-blue-200'
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    isRegister
                      ? 'bg-[#1346D9] text-white shadow-2xs'
                      : 'text-[#64748B] dark:text-blue-200'
                  }`}
                >
                  Register
                </Link>
              </div>
            )}
            <ThemeToggle />
          </div>
        </div>

        {/* Form Container */}
        <div className="w-full max-w-md mx-auto relative z-10 my-auto py-6 sq-animate-fade-up">
          {/* Mobile Brand Header */}
          <Link to="/" className="flex items-center gap-2.5 mb-5 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0A2875] to-[#1A82F5] text-white flex items-center justify-center font-bold text-sm shadow-xs">
              SQ
            </div>
            <div>
              <span className="text-lg font-bold text-[#051238] dark:text-white block leading-none">
                SmartQ Campus
              </span>
              <span className="text-xs text-[#64748B] dark:text-[#6BB3FA]">
                Less Waiting. More Doing.
              </span>
            </div>
          </Link>

          <div className="bg-white/92 dark:bg-[#0A193F]/90 backdrop-blur-xl rounded-2xl border border-[#E2E8F0] dark:border-[#1E3A8A]/70 shadow-xl shadow-[#051238]/8 p-7 sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-extrabold text-[#051238] dark:text-white tracking-tight">
                {title}
              </h2>
              {subtitle && (
                <p className="mt-1.5 text-sm text-[#64748B] dark:text-blue-200/80">
                  {subtitle}
                </p>
              )}
            </div>
            {children}
          </div>
        </div>

        <div className="h-2" />
      </div>
    </div>
  )
}
