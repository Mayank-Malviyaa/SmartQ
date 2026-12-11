import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-[#1346D9] to-[#1A82F5] text-white hover:from-[#0A2875] hover:to-[#1346D9] hover:-translate-y-0.5 focus-visible:ring-[#1A82F5] shadow-sm shadow-[#1346D9]/20',
  navy:
    'bg-gradient-to-r from-[#051238] to-[#0A2875] text-white hover:from-[#0A2875] hover:to-[#1346D9] hover:-translate-y-0.5 focus-visible:ring-[#0A2875] shadow-sm',
  secondary:
    'bg-[#EFF6FF] text-[#0A2875] border border-[#6BB3FA]/45 hover:bg-blue-100/80 focus-visible:ring-[#1A82F5]',
  outline:
    'bg-white dark:bg-[#0A193F] text-[#0F172A] dark:text-slate-100 border border-[#E2E8F0] dark:border-[#1E3A8A]/70 hover:border-[#6BB3FA] hover:bg-[#EFF6FF]/40 dark:hover:bg-[#1346D9]/25 focus-visible:ring-[#1A82F5]',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500 shadow-xs',
  success:
    'bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-500 shadow-xs',
  ghost:
    'text-[#64748B] dark:text-blue-200/80 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-[#0F172A] dark:hover:text-white focus-visible:ring-slate-400',
}

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-xl',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-5 py-3 text-base rounded-xl',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-55 disabled:cursor-not-allowed disabled:hover:translate-y-0 cursor-pointer ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  )
}
