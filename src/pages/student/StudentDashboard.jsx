import { useEffect, useState } from 'react'
import { Route, Routes, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Ticket,
  QrCode,
  History,
  PlusCircle,
  GraduationCap,
  Building2,
  Hash,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import { Alert, Badge, Button, Card, ConfirmModal, EmptyState } from '../../components/ui'
import ActiveTokenCard from '../../components/student/ActiveTokenCard'
import JoinQueueModal from '../../components/student/JoinQueueModal'
import LiveQueueBoard from '../../components/student/LiveQueueBoard'
import QrScannerPage from './QrScannerPage'
import { useAuth } from '../../context/AuthContext'
import {
  joinQueueTransaction,
  subscribeToDepartments,
  subscribeToStudentTokens,
  subscribeToTodayQueues,
} from '../../services/queueService'
import { formatDateTime } from '../../utils/dateUtils'

const NAV_ITEMS = [
  { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/student/join', label: 'Join Queue', icon: Ticket },
  { to: '/student/scan', label: 'Scan QR', icon: QrCode },
  { to: '/student/history', label: 'Queue History', icon: History },
]

function StudentHistoryTable({ tokens }) {
  if (tokens.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="No queue history yet"
        description="Your generated tokens and verification records will appear here."
      />
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <th className="py-3 px-4 font-semibold">Token</th>
            <th className="py-3 px-4 font-semibold">Service</th>
            <th className="py-3 px-4 font-semibold">Department</th>
            <th className="py-3 px-4 font-semibold">Counter</th>
            <th className="py-3 px-4 font-semibold">Issued</th>
            <th className="py-3 px-4 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {tokens.map((t) => (
            <tr key={t.id} className="hover:bg-slate-50/80">
              <td className="py-3 px-4 font-bold text-blue-950">
                {t.tokenNumber}
              </td>
              <td className="py-3 px-4 text-slate-800 font-medium">
                {t.serviceName}
              </td>
              <td className="py-3 px-4 text-slate-600">{t.departmentName}</td>
              <td className="py-3 px-4 text-slate-600">{t.counterName}</td>
              <td className="py-3 px-4 text-slate-500 text-xs">
                {formatDateTime(t.createdAt)}
              </td>
              <td className="py-3 px-4">
                <Badge status={t.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function StudentDashboard() {
  const { userProfile, currentUser } = useAuth()
  const navigate = useNavigate()

  const [departments, setDepartments] = useState([])
  const [queues, setQueues] = useState([])
  const [tokens, setTokens] = useState([])
  const [joinOpen, setJoinOpen] = useState(false)
  const [quickJoinQueue, setQuickJoinQueue] = useState(null)
  const [quickJoining, setQuickJoining] = useState(false)
  const [bannerMsg, setBannerMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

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
  const recentTokens = tokens.slice(0, 8)

  const handleJoined = (newToken) => {
    setErrorMsg('')
    setBannerMsg(
      `Token ${newToken.tokenNumber} generated for ${newToken.serviceName}!`
    )
    navigate('/student')
  }

  const handleConfirmQuickJoin = async () => {
    if (!quickJoinQueue) return
    setErrorMsg('')
    setQuickJoining(true)
    try {
      const newToken = await joinQueueTransaction({
        queueId: quickJoinQueue.id,
        studentId: userProfile.uid,
        studentName: userProfile.fullName,
        studentRollNumber: userProfile.rollNumber,
        existingActiveTokens: activeTokens,
      })
      setQuickJoinQueue(null)
      handleJoined(newToken)
    } catch (err) {
      setErrorMsg(err.message || 'Could not join queue.')
      setQuickJoinQueue(null)
    } finally {
      setQuickJoining(false)
    }
  }

  return (
    <DashboardLayout title="Student Dashboard" navItems={NAV_ITEMS}>
      <Routes>
        <Route
          index
          element={
            <div className="space-y-6">
              {bannerMsg && (
                <Alert type="success" title="Queue Update">
                  {bannerMsg}
                </Alert>
              )}
              {errorMsg && <Alert type="error">{errorMsg}</Alert>}

              {/* Welcome & Student Info Banner */}
              <Card className="bg-gradient-to-r from-blue-950 to-blue-900 text-white border-0">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                      Welcome Back
                    </p>
                    <h2 className="text-2xl font-extrabold mt-1">
                      {userProfile?.fullName || 'Student'}
                    </h2>
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-sky-100/90">
                      <span className="inline-flex items-center gap-1.5">
                        <Hash className="w-3.5 h-3.5 text-sky-300" />
                        Roll No: <strong>{userProfile?.rollNumber || '—'}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-sky-300" />
                        {userProfile?.department || '—'}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-sky-300" />
                        Student Portal
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={() => setJoinOpen(true)}
                      className="bg-white text-blue-950 hover:bg-sky-50 border-0"
                    >
                      <PlusCircle className="w-5 h-5" />
                      JOIN QUEUE
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Active Tokens Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">
                    Your Active Token{activeTokens.length > 1 ? 's' : ''}
                  </h3>
                  <span className="text-xs text-slate-500">
                    {activeTokens.length} active
                  </span>
                </div>

                {activeTokens.length === 0 ? (
                  <EmptyState
                    icon={Ticket}
                    title="No active queue token"
                    description="Click JOIN QUEUE to select a department and generate your digital verification token."
                    action={
                      <Button onClick={() => setJoinOpen(true)}>
                        <PlusCircle className="w-4 h-4" />
                        Join Queue Now
                      </Button>
                    }
                  />
                ) : (
                  <div className="space-y-4">
                    {activeTokens.map((token) => (
                      <ActiveTokenCard
                        key={token.id}
                        token={token}
                        onCancelled={(t) =>
                          setBannerMsg(`Token ${t.tokenNumber} was cancelled.`)
                        }
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Live Campus Queues */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">
                    Live Campus Queues Today
                  </h3>
                  <span className="text-xs text-slate-500">
                    Real-time updates
                  </span>
                </div>
                <LiveQueueBoard
                  queues={queues}
                  activeTokens={activeTokens}
                  onQuickJoin={setQuickJoinQueue}
                />
              </div>

              {/* Recent Queue History */}
              <Card padding={false}>
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                  <h3 className="text-base font-bold text-slate-900">
                    Recent Queue History
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/student/history')}
                  >
                    View All
                  </Button>
                </div>
                <StudentHistoryTable tokens={recentTokens} />
              </Card>
            </div>
          }
        />

        <Route
          path="join"
          element={
            <div className="space-y-6">
              <Card>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Join a Verification Queue
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      Pick a live queue below or use the guided selector to
                      generate your digital token.
                    </p>
                  </div>
                  <Button onClick={() => setJoinOpen(true)}>
                    <PlusCircle className="w-4 h-4" />
                    Guided Queue Selector
                  </Button>
                </div>
              </Card>
              <LiveQueueBoard
                queues={queues}
                activeTokens={activeTokens}
                onQuickJoin={setQuickJoinQueue}
              />
            </div>
          }
        />

        <Route path="scan" element={<QrScannerPage />} />

        <Route
          path="history"
          element={
            <Card padding={false}>
              <div className="px-6 py-4 border-b border-slate-200">
                <h2 className="text-lg font-bold text-slate-900">
                  Full Queue History
                </h2>
              </div>
              <StudentHistoryTable tokens={tokens} />
            </Card>
          }
        />
      </Routes>

      <JoinQueueModal
        isOpen={joinOpen}
        onClose={() => setJoinOpen(false)}
        departments={departments}
        queues={queues}
        existingActiveTokens={activeTokens}
        userProfile={userProfile}
        onJoined={handleJoined}
      />

      <ConfirmModal
        isOpen={Boolean(quickJoinQueue)}
        onClose={() => setQuickJoinQueue(null)}
        onConfirm={handleConfirmQuickJoin}
        loading={quickJoining}
        variant="primary"
        title="Confirm Queue Join"
        message={
          quickJoinQueue
            ? `Generate a token for ${quickJoinQueue.serviceName} at ${quickJoinQueue.counterName} (${quickJoinQueue.departmentName})?`
            : ''
        }
        confirmText="Generate Token"
      />
    </DashboardLayout>
  )
}
