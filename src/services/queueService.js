import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/config'
import { COLLECTIONS } from '../firebase/collections'
import { getTodayDateKey } from '../utils/dateUtils'
import { sortQueueTokens } from '../utils/waitingTime'

export { sortQueueTokens }

function ensureDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured yet.')
  }
}

export function subscribeToDepartments(onUpdate, onError) {
  if (!db) {
    onUpdate([])
    return () => {}
  }
  const q = query(
    collection(db, COLLECTIONS.DEPARTMENTS),
    where('isActive', '==', true)
  )
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.name || '').localeCompare(b.name || ''))
      onUpdate(items)
    },
    onError
  )
}

export function subscribeToCounters(onUpdate, onError) {
  if (!db) {
    onUpdate([])
    return () => {}
  }
  const q = query(
    collection(db, COLLECTIONS.COUNTERS),
    where('isActive', '==', true)
  )
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) =>
          (a.counterNumber || '').localeCompare(b.counterNumber || '')
        )
      onUpdate(items)
    },
    onError
  )
}

export function subscribeToTodayQueues(onUpdate, onError) {
  if (!db) {
    onUpdate([])
    return () => {}
  }
  const today = getTodayDateKey()
  const q = query(
    collection(db, COLLECTIONS.QUEUES),
    where('dateKey', '==', today)
  )
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      onUpdate(items)
    },
    onError
  )
}

export function subscribeToStudentTokens(studentId, onUpdate, onError) {
  if (!db || !studentId) {
    onUpdate([])
    return () => {}
  }
  const q = query(
    collection(db, COLLECTIONS.TOKENS),
    where('studentId', '==', studentId),
    orderBy('createdAt', 'desc'),
    limit(25)
  )
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      onUpdate(items)
    },
    onError
  )
}

export function subscribeToCampusSettings(onUpdate, onError) {
  if (!db) {
    onUpdate({ priorityEnabled: true })
    return () => {}
  }
  return onSnapshot(
    doc(db, COLLECTIONS.SETTINGS, 'campusConfig'),
    (snap) => {
      onUpdate(
        snap.exists()
          ? { priorityEnabled: true, ...snap.data() }
          : { priorityEnabled: true }
      )
    },
    onError
  )
}

/**
 * Subscribe to all tokens for a specific queue today
 * so students and live boards see exact real-time positions.
 */
export function subscribeToQueueTokensToday(queueId, onUpdate, onError) {
  if (!db || !queueId) {
    onUpdate([])
    return () => {}
  }
  const today = getTodayDateKey()
  const q = query(
    collection(db, COLLECTIONS.TOKENS),
    where('queueId', '==', queueId),
    where('dateKey', '==', today)
  )
  return onSnapshot(
    q,
    (snap) => {
      const items = sortQueueTokens(
        snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      )
      onUpdate(items)
    },
    onError
  )
}

/**
 * Atomically generates a unique sequential token for the selected queue.
 * - Verifies in Firestore that the student doesn't already have an active token in this queue today.
 * - Resets sequence number safely if the date changed.
 * - Increments dailyStatistics/{today}.totalTokens.
 */
export async function joinQueueTransaction({
  queueId,
  studentId,
  studentName,
  studentRollNumber,
  existingActiveTokens = [],
}) {
  ensureDb()

  const alreadyJoinedLocal = existingActiveTokens.some(
    (t) =>
      t.queueId === queueId &&
      (t.status === 'waiting' || t.status === 'serving')
  )
  if (alreadyJoinedLocal) {
    throw new Error('You already have an active token in this queue.')
  }

  const today = getTodayDateKey()

  // Server-side check for active duplicate in Firestore before transaction
  const dupQuery = query(
    collection(db, COLLECTIONS.TOKENS),
    where('queueId', '==', queueId),
    where('dateKey', '==', today),
    where('studentId', '==', studentId)
  )
  const dupSnap = await getDocs(dupQuery)
  const hasActiveInDb = dupSnap.docs.some((d) => {
    const st = d.data().status
    return st === 'waiting' || st === 'serving'
  })
  if (hasActiveInDb) {
    throw new Error('You already have an active token in this queue today.')
  }

  return runTransaction(db, async (tx) => {
    const queueRef = doc(db, COLLECTIONS.QUEUES, queueId)
    const queueSnap = await tx.get(queueRef)
    if (!queueSnap.exists()) {
      throw new Error('Selected queue does not exist.')
    }

    const queue = queueSnap.data()
    if (queue.status !== 'open') {
      throw new Error(
        `This queue is currently ${queue.status}. Please try again when it is open.`
      )
    }

    const isSameDay = queue.dateKey === today
    const nextSeq = (isSameDay ? Number(queue.lastTokenNumber || 0) : 0) + 1
    const prefix = (queue.prefix || 'A').toUpperCase()
    const padded = String(nextSeq).padStart(3, '0')
    const tokenNumber = `${prefix}${padded}`

    // Deterministic unique ID per queue + date + sequence prevents collisions
    const tokenId = `${queueId}_${today}_${tokenNumber}`
    const tokenRef = doc(db, COLLECTIONS.TOKENS, tokenId)
    const existingToken = await tx.get(tokenRef)
    if (existingToken.exists()) {
      throw new Error('Token collision detected. Please try again.')
    }

    const tokenPayload = {
      tokenNumber,
      sequenceNumber: nextSeq,
      dateKey: today,
      queueId,
      departmentId: queue.departmentId,
      departmentName: queue.departmentName,
      counterId: queue.counterId,
      counterName: queue.counterName,
      serviceName: queue.serviceName,
      avgServiceTimeMinutes: Number(queue.avgServiceTimeMinutes || 2.5),
      studentId,
      studentName,
      studentRollNumber,
      priorityLevel: 0,
      isPriority: false,
      status: 'waiting',
      createdAt: serverTimestamp(),
      calledAt: null,
      completedAt: null,
      cancelledAt: null,
    }

    const statsRef = doc(db, COLLECTIONS.DAILY_STATISTICS, today)

    tx.set(tokenRef, tokenPayload)
    tx.update(queueRef, {
      dateKey: today,
      lastTokenNumber: nextSeq,
      updatedAt: serverTimestamp(),
    })
    tx.set(
      statsRef,
      {
        dateKey: today,
        totalTokens: increment(1),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    )

    return { id: tokenRef.id, ...tokenPayload }
  })
}

export async function cancelStudentToken(tokenId) {
  ensureDb()
  const tokenRef = doc(db, COLLECTIONS.TOKENS, tokenId)
  await updateDoc(tokenRef, {
    status: 'cancelled',
    cancelledAt: serverTimestamp(),
  })
}
