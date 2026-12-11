export default function Select({
  label,
  id,
  error,
  options = [],
  placeholder = 'Select an option',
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
      <select
        id={id}
        className={`w-full rounded-xl border bg-white dark:bg-[#051238]/80 px-3.5 py-2.5 text-sm text-[#0F172A] dark:text-white transition-colors focus:outline-none focus-visible:ring-2 ${
          error
            ? 'border-rose-400 focus:border-rose-500 focus-visible:ring-rose-200'
            : 'border-slate-300 dark:border-[#1E3A8A]/70 focus:border-[#2563EB] focus-visible:ring-[#2563EB]/20'
        } ${className}`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  )
}
