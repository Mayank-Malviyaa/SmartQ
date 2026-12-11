import { QrCode, Clock, ShieldCheck, CheckCircle2 } from 'lucide-react'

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
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Left Brand Panel (Desktop) */}
      <div className="hidden lg:flex lg:w-5/12 xl:w-1/2 bg-gradient-to-br from-[#101F46] via-[#152B62] to-[#1E40AF] text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-sky-400/10 blur-2xl" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-blue-400/10 blur-2xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center font-bold text-lg">
              SQ
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight block">
                SmartQ Campus
              </span>
              <span className="text-xs text-sky-200">
                Digital Queue & Verification System
              </span>
            </div>
          </div>

          <div className="mt-14 max-w-md">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-400/15 border border-sky-300/25 text-sky-200 text-xs font-medium mb-4">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Zero-Crowd Campus Administration
            </span>
            <h1 className="text-3xl xl:text-4xl font-extrabold leading-tight">
              Skip the physical line. Verify faster.
            </h1>
            <p className="mt-4 text-sky-100/85 text-sm leading-relaxed">
              Manage examination forms, scholarships, document submissions, and
              administrative approvals with live digital tokens.
            </p>
          </div>

          <div className="mt-10 space-y-5 max-w-md">
            {FEATURES.map(({ icon: Icon, title: featTitle, desc }) => (
              <div key={featTitle} className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4 text-sky-300" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">{featTitle}</h3>
                  <p className="text-xs text-sky-200/80 mt-0.5 leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-sky-200/70">
          SmartQ Campus • Final-Year B.Tech Project
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col justify-center py-10 px-4 sm:px-8 lg:px-12">
        <div className="w-full max-w-md mx-auto">
          {/* Mobile Brand Header */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-[#101F46] text-white flex items-center justify-center font-bold text-sm">
              SQ
            </div>
            <div>
              <span className="text-lg font-bold text-[#0F172A] block leading-none">
                SmartQ Campus
              </span>
              <span className="text-xs text-[#64748B]">
                Digital Queue System
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-7 sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#101F46]">{title}</h2>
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
