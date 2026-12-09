import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FullPageLoader } from '../components/ui'

export default function ProtectedRoute({ allowedRoles, children }) {
  const { currentUser, userProfile, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <FullPageLoader message="Verifying your session..." />
  }

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Wait until user profile is loaded if Firebase user exists
  if (!userProfile) {
    return <FullPageLoader message="Loading your profile..." />
  }

  if (allowedRoles && !allowedRoles.includes(userProfile.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return children
}
