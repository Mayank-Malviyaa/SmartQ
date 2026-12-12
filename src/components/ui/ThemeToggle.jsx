import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`relative inline-flex items-center justify-center w-10 h-9 rounded-xl border overflow-hidden transition-colors duration-300 cursor-pointer ${
        isDark
          ? 'bg-[#051238] border-[#6BB3FA]/40 hover:bg-[#0A2875]'
          : 'bg-[#EFF6FF] border-[#6BB3FA]/50 hover:bg-blue-100/80'
      } ${className}`}
    >
      {/* Subtle Horizon Glow */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-3 transition-colors duration-500 ${
          isDark
            ? 'bg-gradient-to-t from-[#6BB3FA]/30 to-transparent'
            : 'bg-gradient-to-t from-amber-400/30 to-transparent'
        }`}
      />

      {/* Sun: Rises in Light Mode, Sets in Dark Mode */}
      <Sun
        className={`absolute w-4 h-4 text-amber-500 transition-all duration-300 ease-out ${
          isDark
            ? 'translate-y-6 rotate-90 opacity-0 scale-75'
            : 'translate-y-0 rotate-0 opacity-100 scale-100'
        }`}
      />

      {/* Moon: Sets in Light Mode, Rises in Dark Mode */}
      <Moon
        className={`absolute w-4 h-4 text-[#6BB3FA] transition-all duration-300 ease-out ${
          isDark
            ? 'translate-y-0 rotate-0 opacity-100 scale-100'
            : 'translate-y-6 -rotate-45 opacity-0 scale-75'
        }`}
      />
    </button>
  )
}
