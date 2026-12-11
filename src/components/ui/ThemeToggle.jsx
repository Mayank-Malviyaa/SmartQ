import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={`p-2 rounded-xl border transition-colors cursor-pointer ${
        isDark
          ? 'bg-[#0A2875]/70 border-[#6BB3FA]/30 text-[#6BB3FA] hover:bg-[#1346D9]/60'
          : 'bg-white/80 border-[#E2E8F0] text-[#0A2875] hover:bg-[#EFF6FF]'
      } ${className}`}
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  )
}
