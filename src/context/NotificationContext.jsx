import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useAuth } from './AuthContext'
import {
  dispatchBrowserNotification,
  getBrowserNotificationPermission,
  markAllNotificationsRead,
  markNotificationRead,
  requestBrowserNotificationPermission,
  subscribeToUserNotifications,
} from '../services/notificationService'

const NotificationContext = createContext(null)

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) {
    throw new Error('useNotifications must be used within NotificationProvider')
  }
  return ctx
}

export function NotificationProvider({ children }) {
  const { currentUser } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [toasts, setToasts] = useState([])
  const [permission, setPermission] = useState(getBrowserNotificationPermission)
  const seenIdsRef = useRef(new Set())
  const initializedRef = useRef(false)

  useEffect(() => {
    seenIdsRef.current = new Set()
    initializedRef.current = false

    if (!currentUser?.uid) {
      return undefined
    }

    const unsubscribe = subscribeToUserNotifications(
      currentUser.uid,
      (list) => {
        setNotifications(list)

        // On initial load, record existing IDs without firing popups
        if (!initializedRef.current) {
          list.forEach((item) => seenIdsRef.current.add(item.id))
          initializedRef.current = true
          return
        }

        // Fire in-app toast + browser notification for genuinely new unread items
        list.forEach((item) => {
          if (!seenIdsRef.current.has(item.id)) {
            seenIdsRef.current.add(item.id)
            if (!item.isRead) {
              setToasts((prev) => [item, ...prev].slice(0, 3))
              dispatchBrowserNotification(item.title, item.message)
              setTimeout(() => {
                setToasts((prev) => prev.filter((t) => t.id !== item.id))
              }, 7000)
            }
          }
        })
      }
    )

    return () => unsubscribe()
  }, [currentUser?.uid])

  const requestPermission = async () => {
    const result = await requestBrowserNotificationPermission()
    setPermission(result)
    return result
  }

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  const unreadCount = currentUser
    ? notifications.filter((n) => !n.isRead).length
    : 0

  return (
    <NotificationContext.Provider
      value={{
        notifications: currentUser ? notifications : [],
        unreadCount,
        toasts,
        permission,
        requestPermission,
        dismissToast,
        markAsRead: markNotificationRead,
        markAllAsRead: () => markAllNotificationsRead(notifications),
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}
