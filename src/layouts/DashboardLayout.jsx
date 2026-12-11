import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, LogOut, Bell } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import { Badge, ThemeToggle } from '../components/ui'
import NotificationDrawer from '../components/ui/NotificationDrawer'

function SidebarContent({
  role,
  navItems,
  displayName,
  subtitle,
  onClose,
  onLogout,
}) {
  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#051238] via-[#0A2875] to-[#051238] text-white">
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1A82F5] to-[#6BB3FA] text-white flex items-center justify-center font-bold text-sm shadow-xs">
            SQ
          </div>
          <div>
            <span className="font-bold text-base tracking-tight block leading-none">
              SmartQ Campus
            </span>
            <span className="text-[11px] text-[#6BB3FA] capitalize">
              {role} Portal
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden text-sky-200 hover:text-white p-1 rounded-lg cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#1346D9] to-[#1A82F5] text-white shadow-sm'
                    : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {Icon && <Icon className="w-4 h-4 shrink-0" />}
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-full bg-sky-500/25 border border-sky-300/30 flex items-center justify-center font-semibold text-sm text-sky-100 shrink-0">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">
              {displayName}
            </p>
            <p className="text-xs text-sky-300/80 truncate">{subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-sky-100 bg-white/10 hover:bg-rose-600/80 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  )
}

export default function DashboardLayout({
  title,
  navItems = [],
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const { userProfile, currentUser, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const displayName =
    userProfile?.fullName || currentUser?.displayName || currentUser?.email || 'User'
  const subtitle = userProfile?.rollNumber || currentUser?.email || ''
  const role = userProfile?.role || 'student'

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#051238] transition-colors">
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            role={role}
            navItems={navItems}
            displayName={displayName}
            subtitle={subtitle}
            onClose={() => setSidebarOpen(false)}
            onLogout={handleLogout}
          />
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-64 max-w-xs h-full z-10">
            <SidebarContent
              role={role}
              navItems={navItems}
              displayName={displayName}
              subtitle={subtitle}
              onClose={() => setSidebarOpen(false)}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 relative overflow-hidden">
        {/* Minimal non-distracting dashboard background */}
        <div className="pointer-events-none absolute inset-0 sq-grid-pattern opacity-35 dark:opacity-25" />
        <div className="pointer-events-none absolute -top-28 -right-28 w-96 h-96 rounded-full bg-[#6BB3FA]/15 dark:bg-[#1A82F5]/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 w-80 h-80 rounded-full bg-[#EFF6FF] dark:bg-[#1346D9]/10 blur-3xl" />

        <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-[#0A193F]/90 backdrop-blur-md border-b border-slate-200 dark:border-[#1E3A8A]/50 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-blue-100 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-[#051238] dark:text-white truncate">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              className="relative p-2 rounded-xl text-slate-600 dark:text-blue-100 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </button>
            <Badge status={role} className="hidden sm:inline-flex" />
          </div>
        </header>

        <main className="relative z-10 flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      <NotificationDrawer
        isOpen={notifOpen}
        onClose={() => setNotifOpen(false)}
      />
    </div>
  )
}
