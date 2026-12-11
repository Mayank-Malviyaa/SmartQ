import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary:
    'bg-[#2563EB] text-white hover:bg-[#1D4ED8] focus-visible:ring-[#2563EB] shadow-xs',
  navy:
    'bg-[#101F46] text-white hover:bg-[#1A2F63] focus-visible:ring-[#101F46] shadow-xs',
  secondary:
    'bg-[#EFF6FF] text-[#101F46] border border-blue-200 hover:bg-blue-100 focus-visible:ring-[#2563EB]',
  outline:
    'bg-white text-[#0F172A] border border-slate-300 hover:bg-slate-50 focus-visible:ring-[#2563EB]',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500 shadow-xs',
  success:
    'bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-500 shadow-xs',
  ghost:
    'text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] focus-visible:ring-slate-400',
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
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  )
}
