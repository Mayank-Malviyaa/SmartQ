import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react'

const ALERT_STYLES = {
  error: {
    container: 'bg-rose-50 border-rose-200 text-rose-800',
    Icon: AlertCircle,
  },
  success: {
    container: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    Icon: CheckCircle2,
  },
  warning: {
    container: 'bg-amber-50 border-amber-200 text-amber-800',
    Icon: AlertTriangle,
  },
  info: {
    container: 'bg-sky-50 border-sky-200 text-blue-900',
    Icon: Info,
  },
}

export default function Alert({ type = 'info', title, children, className = '' }) {
  const { container, Icon } = ALERT_STYLES[type] || ALERT_STYLES.info

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-xl border p-3.5 text-sm ${container} ${className}`}
    >
      <Icon className="w-5 h-5 shrink-0 mt-0.5" />
      <div className="flex-1">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  )
}
