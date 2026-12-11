import { Link } from 'react-router-dom'
import { QrCode, Clock, ShieldCheck, CheckCircle2, Ticket } from 'lucide-react'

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
  return (
    <div className="min-h-screen flex bg-[#F8FAFC] relative overflow-hidden">
      {/* Left Brand Panel (Desktop) */}
      <div className="hidden lg:flex lg:w-5/12 xl:w-[46%] bg-gradient-to-br from-[#051238] via-[#0A2875] to-[#1346D9] text-white p-10 xl:p-12 flex-col justify-between relative overflow-hidden">
        {/* Soft Animated Gradient Orbs */}
        <div className="sq-animate-glow pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#1A82F5]/30 blur-3xl" />
        <div className="sq-animate-glow pointer-events-none absolute bottom-10 -left-24 w-80 h-80 rounded-full bg-[#6BB3FA]/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(107,179,250,0.14),transparent_55%)]" />

        <div className="relative z-10">
          {/* Logo & Tagline */}
          <Link to="/" className="inline-flex items-center gap-3 group">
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
          <div className="mt-10 max-w-md sq-animate-fade-up">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#6BB3FA]/30 text-[#6BB3FA] text-xs font-semibold mb-4">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Zero-Crowd Campus Administration
            </span>
            <h1 className="text-3xl xl:text-4xl font-extrabold leading-tight tracking-tight">
              Skip the physical line. Verify faster.
            </h1>
            <p className="mt-3 text-blue-100/85 text-sm leading-relaxed">
              Manage examination forms, scholarships, document submissions, and
              administrative approvals with live digital tokens.
            </p>
          </div>

          {/* 3 Key Features */}
          <div className="mt-8 space-y-4 max-w-md">
            {FEATURES.map(({ icon: Icon, title: featTitle, desc }) => (
              <div
                key={featTitle}
                className="flex items-start gap-3.5 rounded-2xl bg-white/5 border border-white/10 p-3.5 backdrop-blur-xs"
              >
                <div className="w-9 h-9 rounded-xl bg-[#1A82F5]/25 border border-[#6BB3FA]/30 flex items-center justify-center shrink-0 mt-0.5">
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

          {/* Original Campus Queue Visual Composition */}
          <div className="mt-8 max-w-md rounded-2xl bg-white/10 border border-white/15 p-4 backdrop-blur-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6BB3FA] to-[#1A82F5] text-[#051238] flex items-center justify-center shrink-0">
                <Ticket className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#6BB3FA] font-semibold">
                  Sample Queue Pass
                </p>
                <p className="text-sm font-bold text-white">
                  Token A052 • Est. 25m
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-400/20 text-emerald-200 border border-emerald-300/30">
              Live Sync
            </span>
          </div>
        </div>

        <p className="relative z-10 text-xs text-blue-200/65 pt-6">
          SmartQ Campus • Digital Queue & Verification Platform
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col justify-center py-8 px-4 sm:px-8 lg:px-12 relative bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF]/60 to-[#F8FAFC]">
        <div className="pointer-events-none absolute top-12 right-12 w-64 h-64 rounded-full bg-[#6BB3FA]/15 blur-3xl" />

        <div className="w-full max-w-md mx-auto relative z-10 sq-animate-fade-up">
          {/* Mobile Brand Header */}
          <Link
            to="/"
            className="flex items-center gap-2.5 mb-6 lg:hidden"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0A2875] to-[#1A82F5] text-white flex items-center justify-center font-bold text-sm shadow-xs">
              SQ
            </div>
            <div>
              <span className="text-lg font-bold text-[#051238] block leading-none">
                SmartQ Campus
              </span>
              <span className="text-xs text-[#64748B]">
                Less Waiting. More Doing.
              </span>
            </div>
          </Link>

          {/* Subtle Glassmorphism Card */}
          <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-[#E2E8F0] shadow-xl shadow-[#051238]/5 p-7 sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-extrabold text-[#051238] tracking-tight">
                {title}
              </h2>
              {subtitle && (
                <p className="mt-1.5 text-sm text-[#64748B]">{subtitle}</p>
              )}
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
