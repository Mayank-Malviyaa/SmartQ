import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  deleteUser,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import {
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore'
import { auth, db, isFirebaseConfigured } from '../firebase/config'
import { COLLECTIONS } from '../firebase/collections'
import { getFriendlyAuthError } from '../utils/authErrors'

function ensureConfigured() {
  if (!isFirebaseConfigured || !auth || !db) {
    throw new Error(
      'Firebase is not configured yet. Please add your Firebase keys to .env.'
    )
  }
}

export async function getUserProfile(uid) {
  if (!db || !uid) return null
  const snap = await getDoc(doc(db, COLLECTIONS.USERS, uid))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export function subscribeToUserProfile(uid, onUpdate, onError) {
  if (!db || !uid) return () => {}
  return onSnapshot(
    doc(db, COLLECTIONS.USERS, uid),
    (snap) => {
      onUpdate(snap.exists() ? { id: snap.id, ...snap.data() } : null)
    },
    (err) => {
      if (onError) onError(err)
    }
  )
}

/**
 * Registers a student account and atomically reserves their roll number
 * in `rollNumbers/{ROLL}` so duplicate roll numbers are impossible.
 */
export async function registerStudentAccount({
  fullName,
  rollNumber,
  email,
  department,
  phone,
  password,
}) {
  ensureConfigured()
  const normalizedRoll = rollNumber.trim().toUpperCase()
  const normalizedEmail = email.trim().toLowerCase()

  try {
    await setPersistence(auth, browserLocalPersistence)
    const credential = await createUserWithEmailAndPassword(
      auth,
      normalizedEmail,
      password
    )

    try {
      await updateProfile(credential.user, { displayName: fullName.trim() })

      const profileData = {
        uid: credential.user.uid,
        fullName: fullName.trim(),
        rollNumber: normalizedRoll,
        email: normalizedEmail,
        department,
        phone: phone.trim(),
        role: 'student',
        isActive: true,
        createdAt: serverTimestamp(),
      }

      await runTransaction(db, async (tx) => {
        const rollRef = doc(db, COLLECTIONS.ROLL_NUMBERS, normalizedRoll)
        const rollSnap = await tx.get(rollRef)
        if (rollSnap.exists()) {
          throw new Error('ROLL_NUMBER_TAKEN')
        }

        const userRef = doc(db, COLLECTIONS.USERS, credential.user.uid)
        tx.set(rollRef, {
          uid: credential.user.uid,
          createdAt: serverTimestamp(),
        })
        tx.set(userRef, profileData)
      })

      return profileData
    } catch (innerError) {
      // Clean up the Auth user if roll number reservation failed
      await deleteUser(credential.user).catch(() => {})
      if (innerError?.message === 'ROLL_NUMBER_TAKEN') {
        throw new Error(
          `Roll number "${normalizedRoll}" is already registered. Please check your roll number or sign in.`
        )
      }
      throw innerError
    }
  } catch (error) {
    if (error?.code) {
      throw new Error(getFriendlyAuthError(error))
    }
    throw error
  }
}

export async function loginAccount(email, password) {
  ensureConfigured()
  try {
    await setPersistence(auth, browserLocalPersistence)
    const credential = await signInWithEmailAndPassword(
      auth,
      email.trim().toLowerCase(),
      password
    )
    const profile = await getUserProfile(credential.user.uid)
    if (!profile) {
      await signOut(auth)
      throw new Error(
        'User profile not found in database. Please contact the campus administrator.'
      )
    }
    if (profile.isActive === false) {
      await signOut(auth)
      throw new Error(
        'Your account has been deactivated. Please contact the campus administrator.'
      )
    }
    return { user: credential.user, profile }
  } catch (error) {
    if (error?.code) {
      throw new Error(getFriendlyAuthError(error))
    }
    throw error
  }
}

export async function sendResetPasswordEmail(email) {
  ensureConfigured()
  try {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase())
  } catch (error) {
    throw new Error(getFriendlyAuthError(error))
  }
}

export async function logoutAccount() {
  if (!auth) return
  await signOut(auth)
}
