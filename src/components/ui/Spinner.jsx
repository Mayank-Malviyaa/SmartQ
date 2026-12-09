import { Loader2 } from 'lucide-react'

export function Spinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-10 h-10',
  }
  return (
    <Loader2
      className={`animate-spin text-blue-800 ${sizes[size] || sizes.md} ${className}`}
    />
  )
}

export function FullPageLoader({ message = 'Loading SmartQ Campus...' }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6">
      <div className="w-12 h-12 rounded-2xl bg-blue-900 text-white flex items-center justify-center font-bold text-lg shadow-sm mb-4">
        SQ
      </div>
      <Spinner size="lg" />
      <p className="mt-3 text-sm font-medium text-slate-600">{message}</p>
    </div>
  )
}
