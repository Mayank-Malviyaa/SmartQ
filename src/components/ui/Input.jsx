export default function Input({
  label,
  id,
  error,
  helperText,
  icon: Icon,
  rightElement,
  className = '',
  ...props
}) {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-700 dark:text-blue-100 mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-blue-300/70">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          id={id}
          className={`w-full rounded-xl border bg-white dark:bg-[#051238]/80 py-2.5 text-sm text-[#0F172A] dark:text-white placeholder:text-[#64748B]/70 dark:placeholder:text-blue-200/45 transition-colors focus:outline-none focus-visible:ring-2 ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${rightElement ? 'pr-10' : 'pr-3.5'} ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus-visible:ring-rose-200'
              : 'border-slate-300 dark:border-[#1E3A8A]/70 focus:border-[#2563EB] focus-visible:ring-[#2563EB]/20'
          } ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {rightElement}
          </div>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
      {!error && helperText && (
        <p className="mt-1.5 text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  )
}
