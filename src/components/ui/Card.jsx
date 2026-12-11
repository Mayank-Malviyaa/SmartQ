export default function Card({ children, className = '', padding = true }) {
  return (
    <div
      className={`bg-white dark:bg-[#0A193F] rounded-2xl border border-slate-200/80 dark:border-[#1E3A8A]/50 shadow-xs ${
        padding ? 'p-6' : ''
      } ${className}`}
    >
      {children}
    </div>
  )
}
