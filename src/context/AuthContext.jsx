import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../firebase/config'
import {
  getUserProfile,
  loginAccount,
  logoutAccount,
  registerStudentAccount,
  sendResetPasswordEmail,
  subscribeToUserProfile,
} from '../services/authService'

const AuthContext = createContext(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [loading, setLoading] = useState(isFirebaseConfigured && Boolean(auth))

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      return undefined
    }

    let unsubscribeProfile = () => {}

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeProfile()
      setCurrentUser(user)

      if (user) {
        unsubscribeProfile = subscribeToUserProfile(
          user.uid,
          (profile) => {
            setUserProfile(profile)
            setLoading(false)
          },
          () => {
            setLoading(false)
          }
        )
      } else {
        setUserProfile(null)
        setLoading(false)
      }
    })

    return () => {
      unsubscribeProfile()
      unsubscribeAuth()
    }
  }, [])

  const registerStudent = async (formData) => {
    const profile = await registerStudentAccount(formData)
    setUserProfile(profile)
    return profile
  }

  const login = async (email, password) => {
    const result = await loginAccount(email, password)
    setUserProfile(result.profile)
    return result
  }

  const resetPassword = async (email) => {
    await sendResetPasswordEmail(email)
  }

  const logout = async () => {
    await logoutAccount()
    setUserProfile(null)
  }

  const refreshProfile = async () => {
    if (!currentUser?.uid) return null
    const profile = await getUserProfile(currentUser.uid)
    setUserProfile(profile)
    return profile
  }

  const value = {
    currentUser,
    userProfile,
    role: userProfile?.role || null,
    loading,
    isFirebaseConfigured,
    registerStudent,
    login,
    resetPassword,
    logout,
    refreshProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
