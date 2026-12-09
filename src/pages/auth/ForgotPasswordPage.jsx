import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowLeft } from 'lucide-react'
import AuthLayout from '../../layouts/AuthLayout'
import { Alert, Button, Input } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { validateEmail } from '../../utils/validators'

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [serverError, setServerError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    setSent(false)

    const emailErr = validateEmail(email)
    setError(emailErr)
    if (emailErr) return

    setLoading(true)
    try {
      await resetPassword(email)
      setSent(true)
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your registered college email to receive a password reset link"
    >
      {sent && (
        <Alert type="success" title="Reset link sent" className="mb-5">
          Check your inbox at <strong>{email}</strong> for instructions to reset
          your password.
        </Alert>
      )}

      {serverError && (
        <Alert type="error" className="mb-5">
          {serverError}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          id="reset-email"
          label="College Email"
          type="email"
          placeholder="student@college.edu"
          icon={Mail}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            if (error) setError('')
          }}
          error={error}
        />

        <Button type="submit" fullWidth loading={loading}>
          Send Reset Link
        </Button>
      </form>

      <div className="mt-6 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-800 hover:text-blue-950"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Sign In
        </Link>
      </div>
    </AuthLayout>
  )
}
