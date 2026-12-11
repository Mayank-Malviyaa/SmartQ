import { Bell, BellRing, CheckCheck, X } from 'lucide-react'
import { useNotifications } from '../../context/NotificationContext'
import { formatTime } from '../../utils/dateUtils'
import Button from './Button'

export function ToastContainer() {
  const { toasts, dismissToast } = useNotifications()
  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="rounded-2xl bg-blue-950 text-white p-4 shadow-xl border border-sky-400/30 flex items-start gap-3 animate-fade-in"
        >
          <div className="w-8 h-8 rounded-xl bg-sky-500/20 flex items-center justify-center shrink-0">
            <BellRing className="w-4 h-4 text-sky-300" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold">{toast.title}</p>
            <p className="text-xs text-sky-100/90 mt-0.5 leading-relaxed">
              {toast.message}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-sky-200 hover:text-white p-0.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  )
}

export default function NotificationDrawer({ isOpen, onClose }) {
  const {
    notifications,
    unreadCount,
    permission,
    requestPermission,
    markAsRead,
    markAllAsRead,
  } = useNotifications()

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md bg-white dark:bg-[#0A193F] h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-[#1E3A8A]/70">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#1E3A8A]/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-900 dark:text-[#6BB3FA]" />
            <h3 className="font-bold text-slate-900 dark:text-white">
              Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button size="sm" variant="ghost" onClick={markAllAsRead}>
                <CheckCheck className="w-4 h-4" />
                Mark all read
              </Button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Browser Notification Permission Banner */}
        {permission === 'default' && (
          <div className="p-4 bg-sky-50 border-b border-sky-100 flex items-center justify-between gap-3">
            <div className="text-xs text-blue-950">
              <p className="font-semibold">Enable Browser Alerts</p>
              <p className="text-blue-800/80 mt-0.5">
                Get notified even when this tab is minimized.
              </p>
            </div>
            <Button size="sm" onClick={requestPermission}>
              Enable
            </Button>
          </div>
        )}

        {permission === 'denied' && (
          <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-100 text-[11px] text-amber-800">
            Browser notifications are blocked in your browser settings. In-app
            alerts will continue to appear here.
          </div>
        )}

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {notifications.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No notifications yet. Queue updates will appear here.
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                onClick={() => !item.isRead && markAsRead(item.id)}
                className={`p-4 transition-colors cursor-pointer ${
                  item.isRead ? 'bg-white' : 'bg-sky-50/60 hover:bg-sky-50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </p>
                  {!item.isRead && (
                    <span className="w-2 h-2 rounded-full bg-blue-700 mt-1.5 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {item.message}
                </p>
                <p className="text-[10px] text-slate-400 mt-1.5">
                  {formatTime(item.createdAt)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
