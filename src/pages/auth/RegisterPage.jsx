import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Hash, Mail, Phone, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react'
import AuthLayout from '../../layouts/AuthLayout'
import { Alert, Button, Input, Select } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import {
  DEFAULT_DEPARTMENTS,
  validateStudentRegistration,
} from '../../utils/validators'

export default function RegisterPage() {
  const { registerStudent, isFirebaseConfigured } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    rollNumber: '',
    email: '',
    department: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const validationErrors = validateStudentRegistration(form)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setLoading(true)
    try {
      await registerStudent(form)
      navigate('/student', { replace: true })
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Student Registration"
      subtitle="Create your account to join digital verification queues"
    >
      {!isFirebaseConfigured && (
        <Alert type="warning" title="Firebase Setup Pending" className="mb-5">
          Registration will save to Firestore once Firebase keys are added in Phase 3.
        </Alert>
      )}

      {serverError && (
        <Alert type="error" className="mb-5">
          {serverError}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          id="reg-name"
          label="Full Name"
          placeholder="e.g. Aarav Sharma"
          icon={User}
          value={form.fullName}
          onChange={handleChange('fullName')}
          error={errors.fullName}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="reg-roll"
            label="Roll Number"
            placeholder="e.g. 21CSE045"
            icon={Hash}
            value={form.rollNumber}
            onChange={handleChange('rollNumber')}
            error={errors.rollNumber}
          />
          <Input
            id="reg-phone"
            label="Phone Number"
            type="tel"
            placeholder="9876543210"
            icon={Phone}
            value={form.phone}
            onChange={handleChange('phone')}
            error={errors.phone}
          />
        </div>

        <Input
          id="reg-email"
          label="College Email"
          type="email"
          placeholder="aarav.21cse045@college.edu"
          icon={Mail}
          value={form.email}
          onChange={handleChange('email')}
          error={errors.email}
        />

        <Select
          id="reg-department"
          label="Department"
          placeholder="Select your department"
          options={DEFAULT_DEPARTMENTS}
          value={form.department}
          onChange={handleChange('department')}
          error={errors.department}
        />

        <Input
          id="reg-password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Minimum 6 characters"
          icon={Lock}
          value={form.password}
          onChange={handleChange('password')}
          error={errors.password}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          }
        />

        <Input
          id="reg-confirm-password"
          label="Confirm Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Re-enter your password"
          icon={Lock}
          value={form.confirmPassword}
          onChange={handleChange('confirmPassword')}
          error={errors.confirmPassword}
        />

        <Button type="submit" fullWidth loading={loading}>
          Create Student Account
          <ArrowRight className="w-4 h-4" />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#64748B]">
        Already registered?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#1346D9] hover:text-[#0A2875]"
        >
          Sign In
        </Link>
      </p>
    </AuthLayout>
  )
}
