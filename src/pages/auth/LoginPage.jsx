import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react'
import AuthLayout from '../../layouts/AuthLayout'
import { Alert, Button, Input } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { validateEmail } from '../../utils/validators'

function getHomePathForRole(role) {
  if (role === 'admin') return '/admin'
  if (role === 'staff') return '/staff'
  return '/student'
}

export default function LoginPage() {
  const { login, isFirebaseConfigured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const nextErrors = {}
    const emailErr = validateEmail(email)
    if (emailErr) nextErrors.email = emailErr
    if (!password) nextErrors.password = 'Password is required.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setLoading(true)
    try {
      const { profile } = await login(email, password)
      const fromLocation = location.state?.from
      const redirectTo = fromLocation
        ? `${fromLocation.pathname}${fromLocation.search || ''}`
        : getHomePathForRole(profile?.role)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your SmartQ Campus portal"
    >
      {!isFirebaseConfigured && (
        <Alert type="warning" title="Firebase Setup Pending" className="mb-5">
          Authentication will activate once Firebase keys are added in Phase 3.
        </Alert>
      )}

      {serverError && (
        <Alert type="error" className="mb-5">
          {serverError}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          id="login-email"
          label="College Email"
          type="email"
          placeholder="student@college.edu"
          icon={Mail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          autoComplete="email"
        />

        <Input
          id="login-password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Enter your password"
          icon={Lock}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          autoComplete="current-password"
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

        <div className="flex items-center justify-end">
          <Link
            to="/forgot-password"
            className="text-xs font-semibold text-[#1346D9] hover:text-[#0A2875]"
          >
            Forgot your password?
          </Link>
        </div>

        <Button type="submit" fullWidth loading={loading}>
          Sign In
          <ArrowRight className="w-4 h-4" />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#64748B]">
        New student on campus?{' '}
        <Link
          to="/register"
          className="font-semibold text-[#1346D9] hover:text-[#0A2875]"
        >
          Create Student Account
        </Link>
      </p>
    </AuthLayout>
  )
}
