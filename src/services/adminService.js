import { deleteApp, initializeApp } from 'firebase/app'
import {
  createUserWithEmailAndPassword,
  getAuth,
  signOut,
  updateProfile,
} from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  limit,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/config'
import { COLLECTIONS } from '../firebase/collections'
import { getTodayDateKey } from '../utils/dateUtils'
import { getFriendlyAuthError } from '../utils/authErrors'

function ensureDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured yet.')
  }
}

// --- Real-time Subscriptions ---

export function subscribeToAllUsers(onUpdate, onError) {
  if (!db) {
    onUpdate([])
    return () => {}
  }
  const q = query(collection(db, COLLECTIONS.USERS))
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''))
      onUpdate(list)
    },
    onError
  )
}

export function subscribeToAllDepartments(onUpdate, onError) {
  if (!db) {
    onUpdate([])
    return () => {}
  }
  return onSnapshot(
    collection(db, COLLECTIONS.DEPARTMENTS),
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.name || '').localeCompare(b.name || ''))
      onUpdate(list)
    },
    onError
  )
}

export function subscribeToAllCounters(onUpdate, onError) {
  if (!db) {
    onUpdate([])
    return () => {}
  }
  return onSnapshot(
    collection(db, COLLECTIONS.COUNTERS),
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) =>
          (a.counterNumber || '').localeCompare(b.counterNumber || '')
        )
      onUpdate(list)
    },
    onError
  )
}

export function subscribeToAllQueues(onUpdate, onError) {
  if (!db) {
    onUpdate([])
    return () => {}
  }
  return onSnapshot(
    collection(db, COLLECTIONS.QUEUES),
    (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      onUpdate(list)
    },
    onError
  )
}

export function subscribeToRecentTokens(onUpdate, onError, maxCount = 500) {
  if (!db) {
    onUpdate([])
    return () => {}
  }
  const q = query(
    collection(db, COLLECTIONS.TOKENS),
    orderBy('createdAt', 'desc'),
    limit(maxCount)
  )
  return onSnapshot(
    q,
    (snap) => {
      onUpdate(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    },
    onError
  )
}

// --- Department Management ---

export async function createDepartment({ name, code, prefix, description }) {
  ensureDb()
  const payload = {
    name: name.trim(),
    code: code.trim().toUpperCase(),
    prefix: (prefix || code.charAt(0) || 'A').trim().toUpperCase(),
    description: (description || '').trim(),
    isActive: true,
    createdAt: serverTimestamp(),
  }
  const ref = await addDoc(collection(db, COLLECTIONS.DEPARTMENTS), payload)
  return { id: ref.id, ...payload }
}

export async function updateDepartment(id, updates) {
  ensureDb()
  await updateDoc(doc(db, COLLECTIONS.DEPARTMENTS, id), {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

export async function safeDeleteDepartment(id) {
  ensureDb()
  const countersSnap = await getDocs(
    query(collection(db, COLLECTIONS.COUNTERS), where('departmentId', '==', id))
  )
  if (!countersSnap.empty) {
    throw new Error(
      'Cannot delete this department because it still has counters assigned. Delete or reassign its counters first.'
    )
  }

  const queuesSnap = await getDocs(
    query(collection(db, COLLECTIONS.QUEUES), where('departmentId', '==', id))
  )
  if (!queuesSnap.empty) {
    throw new Error(
      'Cannot delete this department because it has associated queues.'
    )
  }

  await deleteDoc(doc(db, COLLECTIONS.DEPARTMENTS, id))
}

// --- Counter Management ---

export async function createCounter({
  name,
  counterNumber,
  departmentId,
  departmentName,
  serviceType,
  avgServiceTimeMinutes,
}) {
  ensureDb()
  const payload = {
    name: name.trim(),
    counterNumber: counterNumber.trim(),
    departmentId,
    departmentName,
    serviceType: serviceType.trim(),
    avgServiceTimeMinutes: Number(avgServiceTimeMinutes) || 2.5,
    isActive: true,
    createdAt: serverTimestamp(),
  }
  const ref = await addDoc(collection(db, COLLECTIONS.COUNTERS), payload)
  return { id: ref.id, ...payload }
}

export async function updateCounter(id, updates) {
  ensureDb()
  await updateDoc(doc(db, COLLECTIONS.COUNTERS, id), {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteCounter(id) {
  ensureDb()
  await deleteDoc(doc(db, COLLECTIONS.COUNTERS, id))
}

// --- Staff Management ---

/**
 * Creates a Staff Firebase Auth user using a secondary Firebase app instance
 * so the currently logged-in Admin is NOT signed out.
 */
export async function createStaffAccount({
  fullName,
  email,
  password,
  phone,
  departmentId,
  departmentName,
  counterId,
  counterName,
}) {
  ensureDb()
  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  }

  const secondaryApp = initializeApp(
    firebaseConfig,
    `staff-creator-${Date.now()}`
  )
  const secondaryAuth = getAuth(secondaryApp)

  try {
    const credential = await createUserWithEmailAndPassword(
      secondaryAuth,
      email.trim().toLowerCase(),
      password
    )
    await updateProfile(credential.user, { displayName: fullName.trim() })

    const staffDoc = {
      uid: credential.user.uid,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: (phone || '').trim(),
      role: 'staff',
      assignedDepartmentId: departmentId || '',
      assignedDepartmentName: departmentName || '',
      assignedCounterId: counterId || '',
      assignedCounterName: counterName || '',
      isActive: true,
      createdAt: serverTimestamp(),
    }

    await setDoc(doc(db, COLLECTIONS.USERS, credential.user.uid), staffDoc)
    await signOut(secondaryAuth)
    return staffDoc
  } catch (error) {
    if (error?.code) {
      throw new Error(getFriendlyAuthError(error))
    }
    throw error
  } finally {
    await deleteApp(secondaryApp).catch(() => {})
  }
}

export async function updateStaffMember(uid, updates) {
  ensureDb()
  await updateDoc(doc(db, COLLECTIONS.USERS, uid), {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

// --- Queue Management ---

export async function createQueue({
  departmentId,
  departmentName,
  counterId,
  counterName,
  serviceName,
  prefix,
  avgServiceTimeMinutes,
  description = '',
  schedule = '',
  createdBy = '',
  createdByName = 'Admin',
}) {
  ensureDb()
  const today = getTodayDateKey()
  const payload = {
    departmentId,
    departmentName,
    counterId,
    counterName,
    serviceName: serviceName.trim(),
    prefix: (prefix || 'A').trim().toUpperCase(),
    avgServiceTimeMinutes: Number(avgServiceTimeMinutes) || 2.5,
    description: (description || '').trim(),
    schedule: (schedule || '').trim(),
    organizationId: 'campus-default',
    createdBy,
    createdByName,
    createdByRole: 'admin',
    dateKey: today,
    status: 'open',
    lastTokenNumber: 0,
    currentTokenNumber: null,
    currentTokenId: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }
  const ref = await addDoc(collection(db, COLLECTIONS.QUEUES), payload)
  return { id: ref.id, ...payload }
}

export async function updateQueueStatus(queueId, status) {
  ensureDb()
  await updateDoc(doc(db, COLLECTIONS.QUEUES, queueId), {
    status,
    updatedAt: serverTimestamp(),
  })
}

/**
 * Safely resets a queue for today without deleting historical tokens.
 */
export async function resetDailyQueue(queueId) {
  ensureDb()
  const today = getTodayDateKey()
  await updateDoc(doc(db, COLLECTIONS.QUEUES, queueId), {
    dateKey: today,
    lastTokenNumber: 0,
    currentTokenId: null,
    currentTokenNumber: null,
    status: 'open',
    updatedAt: serverTimestamp(),
  })
}

// --- Priority Management & Campus Settings ---

export function subscribeToPriorityAuditLogs(onUpdate, onError, maxCount = 200) {
  if (!db) {
    onUpdate([])
    return () => {}
  }
  const q = query(
    collection(db, COLLECTIONS.PRIORITY_AUDIT_LOGS),
    orderBy('createdAt', 'desc'),
    limit(maxCount)
  )
  return onSnapshot(
    q,
    (snap) => {
      onUpdate(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    },
    onError
  )
}

export async function updateCampusSettings(updates, adminProfile) {
  ensureDb()
  await setDoc(
    doc(db, COLLECTIONS.SETTINGS, 'campusConfig'),
    {
      ...updates,
      updatedBy: adminProfile?.uid || '',
      updatedByName: adminProfile?.fullName || 'Admin',
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

export async function revokeTokenPriorityTransaction({
  tokenId,
  reason = 'Revoked by administrator',
  adminProfile,
}) {
  ensureDb()
  return runTransaction(db, async (tx) => {
    const tokenRef = doc(db, COLLECTIONS.TOKENS, tokenId)
    const tokenSnap = await tx.get(tokenRef)
    if (!tokenSnap.exists()) {
      throw new Error('Token not found.')
    }

    const token = tokenSnap.data()
    if (token.status !== 'waiting') {
      throw new Error(
        `Cannot revoke priority on a token with status "${token.status}".`
      )
    }
    if (!token.isPriority && (token.priorityLevel || 0) === 0) {
      throw new Error('This token does not currently have priority status.')
    }

    tx.update(tokenRef, {
      priorityLevel: 0,
      isPriority: false,
      priorityRevokedAt: serverTimestamp(),
      priorityRevokedBy: adminProfile?.uid || '',
    })

    const auditRef = doc(collection(db, COLLECTIONS.PRIORITY_AUDIT_LOGS))
    tx.set(auditRef, {
      action: 'revoke',
      tokenId,
      tokenNumber: token.tokenNumber,
      studentId: token.studentId,
      studentName: token.studentName,
      studentRollNumber: token.studentRollNumber,
      departmentId: token.departmentId,
      departmentName: token.departmentName,
      counterId: token.counterId,
      counterName: token.counterName,
      staffId: adminProfile?.uid || '',
      staffName: adminProfile?.fullName || 'Admin',
      reason: reason.trim() || 'Revoked by administrator',
      createdAt: serverTimestamp(),
    })

    return token
  })
}
