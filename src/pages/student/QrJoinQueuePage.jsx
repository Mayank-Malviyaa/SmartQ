import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { QrCode, ArrowLeft, PlusCircle } from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import { Alert, Badge, Button, Card, EmptyState } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import {
  joinQueueTransaction,
  subscribeToDepartments,
  subscribeToStudentTokens,
  subscribeToTodayQueues,
} from '../../services/queueService'

export default function QrJoinQueuePage() {
  const [searchParams] = useSearchParams()
  const deptId = searchParams.get('dept') || ''
  const counterId = searchParams.get('counter') || ''

  const { userProfile, currentUser } = useAuth()
  const navigate = useNavigate()

  const [departments, setDepartments] = useState([])
  const [queues, setQueues] = useState([])
  const [tokens, setTokens] = useState([])
  const [joiningId, setJoiningId] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const unsubDepts = subscribeToDepartments(setDepartments)
    const unsubQueues = subscribeToTodayQueues(setQueues)
    const unsubTokens = subscribeToStudentTokens(currentUser?.uid, setTokens)
    return () => {
      unsubDepts()
      unsubQueues()
      unsubTokens()
    }
  }, [currentUser?.uid])

  const activeTokens = tokens.filter(
    (t) => t.status === 'waiting' || t.status === 'serving'
  )

  const department = departments.find((d) => d.id === deptId)

  const matchingQueues = useMemo(() => {
    return queues.filter((q) => {
      if (counterId) return q.counterId === counterId
      if (deptId) return q.departmentId === deptId
      return true
    })
  }, [queues, deptId, counterId])

  const handleJoin = async (queue) => {
    setError('')
    setJoiningId(queue.id)
    try {
      await joinQueueTransaction({
        queueId: queue.id,
        studentId: userProfile.uid,
        studentName: userProfile.fullName,
        studentRollNumber: userProfile.rollNumber,
        existingActiveTokens: activeTokens,
      })
      navigate('/student', { replace: true })
    } catch (err) {
      setError(err.message || 'Failed to join queue.')
    } finally {
      setJoiningId('')
    }
  }

  return (
    <DashboardLayout
      title="QR Queue Check-In"
      navItems={[
        { to: '/student', label: 'Back to Dashboard', icon: ArrowLeft, end: true },
      ]}
    >
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="bg-gradient-to-r from-[#051238] via-[#0A2875] to-[#1346D9] text-white border-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
              <QrCode className="w-6 h-6 text-[#6BB3FA]" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6BB3FA]">
                QR Code Verified
              </p>
              <h2 className="text-xl font-extrabold">
                {department?.name || 'Campus Verification Queue'}
              </h2>
            </div>
          </div>
        </Card>

        {error && <Alert type="error">{error}</Alert>}

        {matchingQueues.length === 0 ? (
          <EmptyState
            icon={QrCode}
            title="No Open Queue Found for This QR Code"
            description="This department or counter does not have an active queue open today."
            action={
              <Link to="/student">
                <Button variant="outline">Return to Dashboard</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {matchingQueues.map((q) => {
              const alreadyJoined = activeTokens.some(
                (t) => t.queueId === q.id
              )
              return (
                <Card
                  key={q.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900">
                        {q.serviceName}
                      </h3>
                      <Badge status={q.status} />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {q.departmentName} • {q.counterName} • Est. ~
                      {q.avgServiceTimeMinutes || 2.5} mins/student
                    </p>
                  </div>

                  <Button
                    disabled={q.status !== 'open' || alreadyJoined}
                    loading={joiningId === q.id}
                    onClick={() => handleJoin(q)}
                  >
                    <PlusCircle className="w-4 h-4" />
                    {alreadyJoined
                      ? 'Already Joined'
                      : q.status !== 'open'
                        ? `Queue ${q.status}`
                        : 'Confirm & Join Queue'}
                  </Button>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
