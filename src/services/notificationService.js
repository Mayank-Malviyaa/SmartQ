import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import { COLLECTIONS } from '../firebase/collections'

export function subscribeToUserNotifications(userId, onUpdate, onError) {
  if (!db || !userId) {
    onUpdate([])
    return () => {}
  }

  const q = query(
    collection(db, COLLECTIONS.NOTIFICATIONS),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(30)
  )

  return onSnapshot(
    q,
    (snap) => {
      onUpdate(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    },
    onError
  )
}

export async function markNotificationRead(notificationId) {
  if (!db || !notificationId) return
  await updateDoc(doc(db, COLLECTIONS.NOTIFICATIONS, notificationId), {
    isRead: true,
  })
}

export async function markAllNotificationsRead(notifications = []) {
  if (!db) return
  const unread = notifications.filter((n) => !n.isRead)
  if (unread.length === 0) return

  const batch = writeBatch(db)
  unread.forEach((n) => {
    batch.update(doc(db, COLLECTIONS.NOTIFICATIONS, n.id), { isRead: true })
  })
  await batch.commit()
}

export function isBrowserNotificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window
}

export function getBrowserNotificationPermission() {
  if (!isBrowserNotificationSupported()) return 'unsupported'
  return Notification.permission
}

export async function requestBrowserNotificationPermission() {
  if (!isBrowserNotificationSupported()) return 'unsupported'
  return Notification.requestPermission()
}

/**
 * Sends a native browser notification only if supported and explicitly granted.
 * Returns true if actually dispatched, false otherwise.
 */
export function dispatchBrowserNotification(title, body) {
  if (!isBrowserNotificationSupported()) return false
  if (Notification.permission !== 'granted') return false

  try {
    new Notification(title, {
      body,
      icon: '/favicon.svg',
    })
    return true
  } catch {
    return false
  }
}
