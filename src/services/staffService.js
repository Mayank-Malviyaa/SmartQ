import {
  collection,
  doc,
  getDocs,
  increment,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/config'
import { COLLECTIONS } from '../firebase/collections'
import { getTodayDateKey } from '../utils/dateUtils'
import { sortQueueTokens } from './queueService'

function ensureDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured yet.')
  }
}

export function subscribeToCounterQueuesToday(counterId, onUpdate, onError) {
  if (!db || !counterId) {
    onUpdate([])
    return () => {}
  }
  const today = getTodayDateKey()
  const q = query(
    collection(db, COLLECTIONS.QUEUES),
    where('counterId', '==', counterId),
    where('dateKey', '==', today)
  )
  return onSnapshot(
    q,
    (snap) => {
      onUpdate(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    },
    onError
  )
}

export function subscribeToCounterTokensToday(counterId, onUpdate, onError) {
  if (!db || !counterId) {
    onUpdate([])
    return () => {}
  }
  const today = getTodayDateKey()
  const q = query(
    collection(db, COLLECTIONS.TOKENS),
    where('counterId', '==', counterId),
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
 * Atomically calls the next waiting token (first-come-first-served).
 */
export async function callNextTokenTransaction({
  queueId,
  nextTokenId,
  upcomingToken = null,
}) {
  ensureDb()
  if (!nextTokenId) {
    throw new Error('There are no waiting tokens in the queue.')
  }

  return runTransaction(db, async (tx) => {
    const queueRef = doc(db, COLLECTIONS.QUEUES, queueId)
    const tokenRef = doc(db, COLLECTIONS.TOKENS, nextTokenId)

    const [queueSnap, tokenSnap] = await Promise.all([
      tx.get(queueRef),
      tx.get(tokenRef),
    ])

    if (!queueSnap.exists()) throw new Error('Queue not found.')
    if (!tokenSnap.exists()) throw new Error('Token not found.')

    const queue = queueSnap.data()
    const token = tokenSnap.data()

    if (queue.currentTokenId) {
      throw new Error(
        'Please mark the current token as Completed or Skipped before calling the next student.'
      )
    }

    if (token.status !== 'waiting') {
      throw new Error(
        `Token ${token.tokenNumber} is no longer waiting (status: ${token.status}).`
      )
    }

    tx.update(tokenRef, {
      status: 'serving',
      calledAt: serverTimestamp(),
    })

    tx.update(queueRef, {
      currentTokenId: nextTokenId,
      currentTokenNumber: token.tokenNumber,
      updatedAt: serverTimestamp(),
    })

    // Notify called student
    const notifRef = doc(collection(db, COLLECTIONS.NOTIFICATIONS))
    tx.set(notifRef, {
      userId: token.studentId,
      tokenId: nextTokenId,
      title: `Token ${token.tokenNumber} Called!`,
      message: `Please proceed to ${token.counterName} (${token.departmentName}) for ${token.serviceName}.`,
      type: 'called',
      isRead: false,
      createdAt: serverTimestamp(),
    })

    // Notify next-in-line student that their turn is approaching
    if (upcomingToken && upcomingToken.studentId) {
      const soonNotifRef = doc(collection(db, COLLECTIONS.NOTIFICATIONS))
      tx.set(soonNotifRef, {
        userId: upcomingToken.studentId,
        tokenId: upcomingToken.id,
        title: `Get Ready — Token ${upcomingToken.tokenNumber}`,
        message: `You are next in line at ${upcomingToken.counterName}. Please be ready near the counter.`,
        type: 'approaching',
        isRead: false,
        createdAt: serverTimestamp(),
      })
    }

    return token
  })
}

/**
 * Atomically marks the currently serving token as completed.
 */
export async function completeTokenTransaction({ queueId, tokenId }) {
  ensureDb()
  const today = getTodayDateKey()

  return runTransaction(db, async (tx) => {
    const queueRef = doc(db, COLLECTIONS.QUEUES, queueId)
    const tokenRef = doc(db, COLLECTIONS.TOKENS, tokenId)
    const statsRef = doc(db, COLLECTIONS.DAILY_STATISTICS, today)

    const [queueSnap, tokenSnap] = await Promise.all([
      tx.get(queueRef),
      tx.get(tokenRef),
    ])

    if (!tokenSnap.exists()) throw new Error('Token not found.')
    const token = tokenSnap.data()
    if (token.status !== 'serving') {
      throw new Error('Only a currently serving token can be marked completed.')
    }

    tx.update(tokenRef, {
      status: 'completed',
      completedAt: serverTimestamp(),
    })

    if (queueSnap.exists() && queueSnap.data().currentTokenId === tokenId) {
      tx.update(queueRef, {
        currentTokenId: null,
        currentTokenNumber: null,
        updatedAt: serverTimestamp(),
      })
    }

    tx.set(
      statsRef,
      {
        dateKey: today,
        completedTokens: increment(1),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    )

    const notifRef = doc(collection(db, COLLECTIONS.NOTIFICATIONS))
    tx.set(notifRef, {
      userId: token.studentId,
      tokenId,
      title: `Verification Completed (${token.tokenNumber})`,
      message: `Your ${token.serviceName} at ${token.counterName} has been completed.`,
      type: 'completed',
      isRead: false,
      createdAt: serverTimestamp(),
    })
  })
}

/**
 * Atomically marks the currently serving token as skipped.
 */
export async function skipTokenTransaction({ queueId, tokenId }) {
  ensureDb()
  const today = getTodayDateKey()

  return runTransaction(db, async (tx) => {
    const queueRef = doc(db, COLLECTIONS.QUEUES, queueId)
    const tokenRef = doc(db, COLLECTIONS.TOKENS, tokenId)
    const statsRef = doc(db, COLLECTIONS.DAILY_STATISTICS, today)

    const [queueSnap, tokenSnap] = await Promise.all([
      tx.get(queueRef),
      tx.get(tokenRef),
    ])

    if (!tokenSnap.exists()) throw new Error('Token not found.')
    const token = tokenSnap.data()
    if (token.status !== 'serving') {
      throw new Error('Only a currently serving token can be skipped.')
    }

    tx.update(tokenRef, {
      status: 'skipped',
      skippedAt: serverTimestamp(),
    })

    if (queueSnap.exists() && queueSnap.data().currentTokenId === tokenId) {
      tx.update(queueRef, {
        currentTokenId: null,
        currentTokenNumber: null,
        updatedAt: serverTimestamp(),
      })
    }

    tx.set(
      statsRef,
      {
        dateKey: today,
        skippedTokens: increment(1),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    )

    const notifRef = doc(collection(db, COLLECTIONS.NOTIFICATIONS))
    tx.set(notifRef, {
      userId: token.studentId,
      tokenId,
      title: `Token ${token.tokenNumber} Skipped`,
      message: `You were not present when called at ${token.counterName}. Please contact staff to be recalled.`,
      type: 'skipped',
      isRead: false,
      createdAt: serverTimestamp(),
    })
  })
}

/**
 * Recalls a skipped student (or re-alerts the currently serving student).
 */
export async function recallStudentTransaction({ queueId, tokenId }) {
  ensureDb()

  return runTransaction(db, async (tx) => {
    const queueRef = doc(db, COLLECTIONS.QUEUES, queueId)
    const tokenRef = doc(db, COLLECTIONS.TOKENS, tokenId)

    const [queueSnap, tokenSnap] = await Promise.all([
      tx.get(queueRef),
      tx.get(tokenRef),
    ])

    if (!queueSnap.exists()) throw new Error('Queue not found.')
    if (!tokenSnap.exists()) throw new Error('Token not found.')

    const queue = queueSnap.data()
    const token = tokenSnap.data()

    if (token.status === 'skipped') {
      if (queue.currentTokenId) {
        throw new Error(
          'Finish or skip the currently serving token before recalling a skipped student.'
        )
      }
      tx.update(tokenRef, {
        status: 'serving',
        calledAt: serverTimestamp(),
      })
      tx.update(queueRef, {
        currentTokenId: tokenId,
        currentTokenNumber: token.tokenNumber,
        updatedAt: serverTimestamp(),
      })
    } else if (token.status !== 'serving') {
      throw new Error('Only serving or skipped tokens can be recalled.')
    }

    const notifRef = doc(collection(db, COLLECTIONS.NOTIFICATIONS))
    tx.set(notifRef, {
      userId: token.studentId,
      tokenId,
      title: `Recall: Token ${token.tokenNumber}`,
      message: `You are being recalled to ${token.counterName} immediately.`,
      type: 'called',
      isRead: false,
      createdAt: serverTimestamp(),
    })

    return token
  })
}

/**
 * Atomically assigns priority to an eligible waiting token and records an immutable audit log.
 */
export async function grantTokenPriorityTransaction({
  tokenId,
  reason,
  staffProfile,
}) {
  ensureDb()
  const cleanReason = (reason || '').trim()
  if (!cleanReason) {
    throw new Error('A mandatory priority reason is required.')
  }

  return runTransaction(db, async (tx) => {
    const settingsRef = doc(db, COLLECTIONS.SETTINGS, 'campusConfig')
    const tokenRef = doc(db, COLLECTIONS.TOKENS, tokenId)

    const [settingsSnap, tokenSnap] = await Promise.all([
      tx.get(settingsRef),
      tx.get(tokenRef),
    ])

    if (settingsSnap.exists() && settingsSnap.data().priorityEnabled === false) {
      throw new Error(
        'Priority queue handling is currently disabled by the administrator.'
      )
    }

    if (!tokenSnap.exists()) {
      throw new Error('Token not found.')
    }

    const token = tokenSnap.data()

    if (
      staffProfile?.role === 'staff' &&
      staffProfile?.assignedCounterId !== token.counterId
    ) {
      throw new Error('You can only manage priority for your assigned counter.')
    }

    if (token.status !== 'waiting') {
      throw new Error(
        `Only waiting tokens can receive priority (current status: ${token.status}).`
      )
    }

    if (token.isPriority === true || (token.priorityLevel || 0) > 0) {
      throw new Error(`Token ${token.tokenNumber} already has priority status.`)
    }

    tx.update(tokenRef, {
      priorityLevel: 1,
      isPriority: true,
      priorityAssignedAt: serverTimestamp(),
      priorityAssignedBy: staffProfile?.uid || '',
      priorityAssignedByName: staffProfile?.fullName || 'Staff',
    })

    const auditRef = doc(collection(db, COLLECTIONS.PRIORITY_AUDIT_LOGS))
    tx.set(auditRef, {
      action: 'grant',
      tokenId,
      tokenNumber: token.tokenNumber,
      studentId: token.studentId,
      studentName: token.studentName,
      studentRollNumber: token.studentRollNumber,
      departmentId: token.departmentId,
      departmentName: token.departmentName,
      counterId: token.counterId,
      counterName: token.counterName,
      staffId: staffProfile?.uid || '',
      staffName: staffProfile?.fullName || 'Staff',
      reason: cleanReason,
      createdAt: serverTimestamp(),
    })

    const notifRef = doc(collection(db, COLLECTIONS.NOTIFICATIONS))
    tx.set(notifRef, {
      userId: token.studentId,
      tokenId,
      title: `Priority Assigned — Token ${token.tokenNumber}`,
      message: `Your token at ${token.counterName} has been upgraded to Priority status.`,
      type: 'priority',
      isRead: false,
      createdAt: serverTimestamp(),
    })

    return token
  })
}

/**
 * Allows an authorized, active staff member to create a queue
 * strictly within their assigned department, counter, and organization.
 */
export async function createStaffQueue({
  serviceName,
  prefix,
  avgServiceTimeMinutes,
  description,
  schedule,
  staffProfile,
}) {
  ensureDb()

  if (!staffProfile || staffProfile.role !== 'staff' || staffProfile.isActive === false) {
    throw new Error('Only active staff members can create counter queues.')
  }

  if (!staffProfile.assignedDepartmentId || !staffProfile.assignedCounterId) {
    throw new Error(
      'You must be assigned to a department and counter before creating a queue.'
    )
  }

  const cleanName = (serviceName || '').trim()
  if (cleanName.length < 2) {
    throw new Error('Queue / service name must be at least 2 characters.')
  }

  const today = getTodayDateKey()
  const existingSnap = await getDocs(
    query(
      collection(db, COLLECTIONS.QUEUES),
      where('counterId', '==', staffProfile.assignedCounterId),
      where('dateKey', '==', today)
    )
  )

  const duplicate = existingSnap.docs.some((d) => {
    const data = d.data()
    return (
      data.status !== 'closed' &&
      (data.serviceName || '').trim().toLowerCase() === cleanName.toLowerCase()
    )
  })
  if (duplicate) {
    throw new Error(
      `An active queue named "${cleanName}" already exists for your counter today.`
    )
  }

  const orgId = staffProfile.organizationId || 'campus-default'
  const queueRef = doc(collection(db, COLLECTIONS.QUEUES))
  const auditRef = doc(collection(db, COLLECTIONS.QUEUE_AUDIT_LOGS))

  const queuePayload = {
    departmentId: staffProfile.assignedDepartmentId,
    departmentName: staffProfile.assignedDepartmentName || 'Department',
    counterId: staffProfile.assignedCounterId,
    counterName: staffProfile.assignedCounterName || 'Assigned Counter',
    serviceName: cleanName,
    prefix: (prefix || 'A').trim().toUpperCase().slice(0, 2) || 'A',
    avgServiceTimeMinutes: Number(avgServiceTimeMinutes) > 0 ? Number(avgServiceTimeMinutes) : 2.5,
    description: (description || '').trim(),
    schedule: (schedule || '').trim(),
    organizationId: orgId,
    createdBy: staffProfile.uid,
    createdByName: staffProfile.fullName || 'Staff',
    createdByRole: 'staff',
    dateKey: today,
    status: 'open',
    lastTokenNumber: 0,
    currentTokenNumber: null,
    currentTokenId: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  const batch = writeBatch(db)
  batch.set(queueRef, queuePayload)
  batch.set(auditRef, {
    action: 'create_queue',
    queueId: queueRef.id,
    serviceName: cleanName,
    departmentId: queuePayload.departmentId,
    departmentName: queuePayload.departmentName,
    counterId: queuePayload.counterId,
    counterName: queuePayload.counterName,
    organizationId: orgId,
    createdBy: staffProfile.uid,
    createdByName: staffProfile.fullName || 'Staff',
    createdByRole: 'staff',
    createdAt: serverTimestamp(),
  })

  await batch.commit()
  return { id: queueRef.id, ...queuePayload }
}
