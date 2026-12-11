const BADGE_STYLES = {
  waiting: 'bg-amber-50 text-amber-700 border-amber-200',
  serving: 'bg-[#EFF6FF] text-[#2563EB] border-blue-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  skipped: 'bg-orange-50 text-orange-700 border-orange-200',
  cancelled: 'bg-slate-100 text-[#64748B] border-slate-200',
  open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  paused: 'bg-amber-50 text-amber-700 border-amber-200',
  closed: 'bg-rose-50 text-rose-700 border-rose-200',
  student: 'bg-[#EFF6FF] text-[#101F46] border-blue-200',
  staff: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  admin: 'bg-[#101F46] text-white border-[#101F46]',
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  inactive: 'bg-slate-100 text-slate-600 border-slate-200',
  priority: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  grant: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  revoke: 'bg-rose-50 text-rose-700 border-rose-200',
}

export default function Badge({ status = 'waiting', children, className = '' }) {
  const key = String(status).toLowerCase()
  const style = BADGE_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200'

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${style} ${className}`}
    >
      {children || status}
    </span>
  )
}
