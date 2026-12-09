// Converts technical Firebase error codes into clear messages for users
export function getFriendlyAuthError(error) {
  const code = error?.code || ''

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.'
    case 'auth/email-already-in-use':
      return 'An account with this college email already exists. Please sign in instead.'
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a few minutes before trying again.'
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.'
    case 'auth/user-disabled':
      return 'Your account has been deactivated. Please contact the campus administrator.'
    default:
      return error?.message || 'Something went wrong. Please try again.'
  }
}
