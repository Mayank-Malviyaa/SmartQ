import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  maxWidth = 'max-w-lg',
  footer,
  children,
}) {
  useEffect(() => {
    if (!isOpen) return undefined
    const handleKey = (e) => {
      if (e.key === 'Escape' && onClose) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101F46]/45 backdrop-blur-xs p-4"
    >
      <div
        className={`w-full ${maxWidth} rounded-2xl bg-white dark:bg-[#0A193F] shadow-2xl border border-slate-200 dark:border-[#1E3A8A]/70 overflow-hidden`}
      >
        {(title || onClose) && (
          <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-[#1E3A8A]/60 bg-[#F8FAFC] dark:bg-[#051238]">
            <div className="flex items-center gap-3">
              {Icon && (
                <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] dark:bg-[#1346D9]/30 text-[#2563EB] dark:text-[#6BB3FA] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
              )}
              <div>
                {title && (
                  <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{title}</h3>
                )}
                {subtitle && (
                  <p className="text-xs text-[#64748B] dark:text-blue-200/75 mt-0.5">{subtitle}</p>
                )}
              </div>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#64748B] dark:text-blue-200/80 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

        <div className="p-6 max-h-[75vh] overflow-y-auto text-[#0F172A] dark:text-slate-100">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 dark:border-[#1E3A8A]/60 bg-[#F8FAFC] dark:bg-[#051238]">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
