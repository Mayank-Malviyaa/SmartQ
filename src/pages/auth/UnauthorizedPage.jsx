import { Link } from 'react-router-dom'
import { ShieldAlert, ArrowLeft } from 'lucide-react'
import { Button } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'

export default function UnauthorizedPage() {
  const { role } = useAuth()
  const homePath =
    role === 'admin' ? '/admin' : role === 'staff' ? '/staff' : '/student'

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-xs p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Access Restricted</h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          You do not have permission to view this portal. Please return to your
          assigned dashboard.
        </p>
        <div className="mt-6">
          <Link to={homePath}>
            <Button fullWidth>
              <ArrowLeft className="w-4 h-4" />
              Go to My Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
