export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl border border-dashed border-slate-300 dark:border-[#1E3A8A]/70 bg-slate-50/50 dark:bg-[#0A193F]/50 ${className}`}
    >
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-[#1346D9]/30 text-blue-800 dark:text-[#6BB3FA] flex items-center justify-center mb-3">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
      {description && (
        <p className="mt-1 text-sm text-slate-500 dark:text-blue-200/75 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
