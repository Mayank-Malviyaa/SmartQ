export const DEFAULT_DEPARTMENTS = [
  { value: 'Computer Science & Engineering', label: 'Computer Science & Engineering (CSE)' },
  { value: 'Information Technology', label: 'Information Technology (IT)' },
  { value: 'Electronics & Communication', label: 'Electronics & Communication (ECE)' },
  { value: 'Electrical Engineering', label: 'Electrical Engineering (EE)' },
  { value: 'Mechanical Engineering', label: 'Mechanical Engineering (ME)' },
  { value: 'Civil Engineering', label: 'Civil Engineering (CE)' },
  { value: 'Applied Sciences', label: 'Applied Sciences' },
  { value: 'Management Studies', label: 'Management Studies' },
]

export function validateEmail(email) {
  if (!email || !email.trim()) return 'Email address is required.'
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!pattern.test(email.trim())) return 'Please enter a valid email address.'
  return ''
}

export function validatePassword(password) {
  if (!password) return 'Password is required.'
  if (password.length < 6) return 'Password must be at least 6 characters long.'
  return ''
}

export function validateStudentRegistration(form) {
  const errors = {}

  if (!form.fullName.trim() || form.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).'
  }

  if (!form.rollNumber.trim() || form.rollNumber.trim().length < 3) {
    errors.rollNumber = 'Please enter a valid roll number.'
  }

  const emailErr = validateEmail(form.email)
  if (emailErr) errors.email = emailErr

  if (!form.department) {
    errors.department = 'Please select your department.'
  }

  const digits = form.phone.replace(/\D/g, '')
  if (!digits || digits.length < 10 || digits.length > 13) {
    errors.phone = 'Please enter a valid 10-digit phone number.'
  }

  const passErr = validatePassword(form.password)
  if (passErr) errors.password = passErr

  if (form.confirmPassword !== form.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}
