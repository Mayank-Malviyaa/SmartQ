import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  PhoneCall,
  CheckCircle2,
  SkipForward,
  RotateCcw,
  Building2,
  Monitor,
  Clock,
  ShieldAlert,
  ListPlus,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import { Alert, Badge, Button, Card, EmptyState } from '../../components/ui'
import GivePriorityModal from '../../components/staff/GivePriorityModal'
import CreateStaffQueueModal from '../../components/staff/CreateStaffQueueModal'
import { useAuth } from '../../context/AuthContext'
import { subscribeToCampusSettings } from '../../services/queueService'
import {
  callNextTokenTransaction,
  completeTokenTransaction,
  grantTokenPriorityTransaction,
  recallStudentTransaction,
  skipTokenTransaction,
  subscribeToCounterQueuesToday,
  subscribeToCounterTokensToday,
} from '../../services/staffService'
import { formatTime } from '../../utils/dateUtils'

const NAV_ITEMS = [
  { to: '/staff', label: 'Counter Console', icon: LayoutDashboard, end: true },
  { to: '/staff/queue', label: 'Waiting & Skipped', icon: Users },
]

export default function StaffDashboard() {
  const { userProfile } = useAuth()
  const counterId = userProfile?.assignedCounterId

  const [queues, setQueues] = useState([])
  const [tokens, setTokens] = useState([])
  const [campusSettings, setCampusSettings] = useState({ priorityEnabled: true })
  const [priorityModalOpen, setPriorityModalOpen] = useState(false)
  const [createQueueOpen, setCreateQueueOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState('')
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  useEffect(() => {
    const unsubSettings = subscribeToCampusSettings(setCampusSettings)
    if (!counterId) return () => unsubSettings()
    const unsubQueues = subscribeToCounterQueuesToday(counterId, setQueues)
    const unsubTokens = subscribeToCounterTokensToday(counterId, setTokens)
    return () => {
      unsubSettings()
      unsubQueues()
      unsubTokens()
    }
  }, [counterId])

  const activeQueue = queues.find((q) => q.status === 'open') || queues[0]
  const servingToken = tokens.find((t) => t.status === 'serving')
  const waitingTokens = tokens.filter((t) => t.status === 'waiting')
  const completedTokens = tokens.filter((t) => t.status === 'completed')
  const skippedTokens = tokens.filter((t) => t.status === 'skipped')
  const nextToken = waitingTokens[0] || null

  const runAction = async (key, fn, successText) => {
    setFeedback({ type: '', text: '' })
    setActionLoading(key)
    try {
      await fn()
      setFeedback({ type: 'success', text: successText })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Operation failed.' })
    } finally {
      setActionLoading('')
    }
  }

  const handleCallNext = () => {
    if (!activeQueue || !nextToken) return
    runAction(
      'call',
      () =>
        callNextTokenTransaction({
          queueId: activeQueue.id,
          nextTokenId: nextToken.id,
          upcomingToken: waitingTokens[1] || null,
        }),
      `Called token ${nextToken.tokenNumber} (${nextToken.studentName}).`
    )
  }

  const handleComplete = () => {
    if (!servingToken) return
    runAction(
      'complete',
      () =>
        completeTokenTransaction({
          queueId: servingToken.queueId,
          tokenId: servingToken.id,
        }),
      `Token ${servingToken.tokenNumber} marked as completed.`
    )
  }

  const handleSkip = () => {
    if (!servingToken) return
    runAction(
      'skip',
      () =>
        skipTokenTransaction({
          queueId: servingToken.queueId,
          tokenId: servingToken.id,
        }),
      `Token ${servingToken.tokenNumber} marked as skipped.`
    )
  }

  const handleRecall = (tokenToRecall = servingToken) => {
    if (!tokenToRecall) return
    runAction(
      `recall-${tokenToRecall.id}`,
      () =>
        recallStudentTransaction({
          queueId: tokenToRecall.queueId,
          tokenId: tokenToRecall.id,
        }),
      `Recalled student ${tokenToRecall.studentName} (${tokenToRecall.tokenNumber}).`
    )
  }

  const handleConfirmPriority = async ({ tokenId, reason, token }) => {
    await grantTokenPriorityTransaction({
      tokenId,
      reason,
      staffProfile: userProfile,
    })
    setFeedback({
      type: 'success',
      text: `Priority assigned to ${token?.tokenNumber} (${token?.studentName}).`,
    })
  }

  if (!counterId) {
    return (
      <DashboardLayout title="Staff Console" navItems={NAV_ITEMS}>
        <EmptyState
          icon={Monitor}
          title="No Counter Assigned"
          description="Your staff account has not been assigned to a verification counter yet. Please ask your campus administrator to assign your department and counter."
        />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Staff Console" navItems={NAV_ITEMS}>
      <Routes>
        <Route
          index
          element={
            <div className="space-y-6">
              {/* Staff Assignment Banner */}
              <Card className="bg-gradient-to-r from-[#051238] via-[#0A2875] to-[#1346D9] text-white border-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#6BB3FA]">
                      Verification Staff Console
                    </p>
                    <h2 className="text-2xl font-extrabold mt-1">
                      {userProfile?.fullName || 'Staff Member'}
                    </h2>
                    <div className="flex flex-wrap items-center gap-4 mt-2.5 text-xs text-blue-100/90">
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#6BB3FA]" />
                        {userProfile?.assignedDepartmentName || 'Department'}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Monitor className="w-3.5 h-3.5 text-[#6BB3FA]" />
                        {userProfile?.assignedCounterName || 'Assigned Counter'}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setCreateQueueOpen(true)}
                      className="bg-white text-[#051238] hover:bg-[#EFF6FF] border-0"
                    >
                      <ListPlus className="w-4 h-4" />
                      Create Queue
                    </Button>
                    {activeQueue && (
                      <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-2 text-right">
                        <span className="text-[11px] text-[#6BB3FA] block">
                          Active Queue Status
                        </span>
                        <div className="mt-0.5">
                          <Badge status={activeQueue.status} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Card>

              {feedback.text && (
                <Alert type={feedback.type}>{feedback.text}</Alert>
              )}

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <Card>
                  <p className="text-xs font-medium text-slate-500">
                    Current Token
                  </p>
                  <p className="text-2xl font-extrabold text-blue-950 mt-1">
                    {servingToken?.tokenNumber || '—'}
                  </p>
                </Card>
                <Card>
                  <p className="text-xs font-medium text-slate-500">
                    Next Token
                  </p>
                  <p className="text-2xl font-extrabold text-sky-700 mt-1">
                    {nextToken?.tokenNumber || '—'}
                  </p>
                </Card>
                <Card>
                  <p className="text-xs font-medium text-slate-500">
                    Waiting Students
                  </p>
                  <p className="text-2xl font-extrabold text-amber-600 mt-1">
                    {waitingTokens.length}
                  </p>
                </Card>
                <Card>
                  <p className="text-xs font-medium text-slate-500">
                    Completed Today
                  </p>
                  <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                    {completedTokens.length}
                  </p>
                </Card>
                <Card className="col-span-2 lg:col-span-1">
                  <p className="text-xs font-medium text-slate-500">
                    Skipped Today
                  </p>
                  <p className="text-2xl font-extrabold text-orange-600 mt-1">
                    {skippedTokens.length}
                  </p>
                </Card>
              </div>

              {/* Active Student & Controls */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 flex flex-col justify-between gap-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-slate-900">
                        Currently Serving Student
                      </h3>
                      {servingToken && <Badge status="serving" />}
                    </div>

                    {servingToken ? (
                      <div className="mt-4 rounded-2xl bg-sky-50/70 border border-sky-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <span className="text-xs font-semibold text-blue-800 uppercase">
                            Token {servingToken.tokenNumber}
                          </span>
                          <h4 className="text-xl font-extrabold text-slate-900 mt-0.5">
                            {servingToken.studentName}
                          </h4>
                          <p className="text-sm text-slate-600 mt-0.5">
                            Roll No: <strong>{servingToken.studentRollNumber}</strong> •{' '}
                            {servingToken.serviceName}
                          </p>
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-1.5">
                          <Clock className="w-4 h-4" />
                          Called at {formatTime(servingToken.calledAt)}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                        <p className="text-sm font-medium text-slate-700">
                          No student is currently at the counter.
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {nextToken
                            ? `Click "CALL NEXT" to call ${nextToken.tokenNumber} (${nextToken.studentName}).`
                            : 'Waiting for students to join the queue.'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* 4 Staff Action Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-200">
                    <Button
                      size="lg"
                      disabled={!activeQueue || !nextToken || Boolean(servingToken)}
                      loading={actionLoading === 'call'}
                      onClick={handleCallNext}
                    >
                      <PhoneCall className="w-4 h-4" />
                      CALL NEXT
                    </Button>

                    <Button
                      variant="success"
                      size="lg"
                      disabled={!servingToken}
                      loading={actionLoading === 'complete'}
                      onClick={handleComplete}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      MARK AS COMPLETED
                    </Button>

                    <Button
                      variant="outline"
                      size="lg"
                      disabled={!servingToken}
                      loading={actionLoading === 'skip'}
                      onClick={handleSkip}
                      className="text-orange-700 border-orange-200 hover:bg-orange-50"
                    >
                      <SkipForward className="w-4 h-4" />
                      SKIP TOKEN
                    </Button>

                    <Button
                      variant="secondary"
                      size="lg"
                      disabled={!servingToken}
                      loading={actionLoading === `recall-${servingToken?.id}`}
                      onClick={() => handleRecall(servingToken)}
                    >
                      <RotateCcw className="w-4 h-4" />
                      RECALL STUDENT
                    </Button>

                    {campusSettings?.priorityEnabled !== false && (
                      <Button
                        variant="outline"
                        size="lg"
                        disabled={
                          waitingTokens.filter(
                            (t) => !t.isPriority && (t.priorityLevel || 0) === 0
                          ).length === 0
                        }
                        onClick={() => setPriorityModalOpen(true)}
                        className="sm:col-span-2 text-indigo-800 border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        GIVE PRIORITY
                      </Button>
                    )}
                  </div>
                </Card>

                {/* Up Next Preview */}
                <Card>
                  <h3 className="text-base font-bold text-slate-900 mb-4">
                    Up Next in Queue ({waitingTokens.length})
                  </h3>
                  {waitingTokens.length === 0 ? (
                    <p className="text-sm text-slate-500 py-8 text-center">
                      No students waiting right now.
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                      {waitingTokens.slice(0, 8).map((t, idx) => (
                        <div
                          key={t.id}
                          className={`flex items-center justify-between p-3 rounded-xl border ${
                            idx === 0
                              ? 'bg-sky-50/70 border-sky-200'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-blue-950">
                                {t.tokenNumber}
                              </span>
                              {(t.isPriority || (t.priorityLevel || 0) > 0) && (
                                <Badge status="priority">Priority</Badge>
                              )}
                            </div>
                            <p className="text-xs text-slate-600">
                              {t.studentName} ({t.studentRollNumber})
                            </p>
                          </div>
                          {idx === 0 && <Badge status="waiting">Next</Badge>}
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            </div>
          }
        />

        <Route
          path="queue"
          element={
            <div className="space-y-6">
              <Card padding={false}>
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">
                    Waiting Students ({waitingTokens.length})
                  </h3>
                </div>
                {waitingTokens.length === 0 ? (
                  <div className="p-6 text-sm text-slate-500">
                    No waiting students.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {waitingTokens.map((t) => (
                      <div
                        key={t.id}
                        className="px-6 py-3.5 flex items-center justify-between gap-4"
                      >
                        <div>
                          <span className="font-bold text-blue-950">
                            {t.tokenNumber}
                          </span>
                          <span className="mx-2 text-slate-300">•</span>
                          <span className="text-sm font-medium text-slate-800">
                            {t.studentName}
                          </span>
                          <span className="ml-2 text-xs text-slate-500">
                            ({t.studentRollNumber})
                          </span>
                        </div>
                        <Badge status="waiting" />
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card padding={false}>
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">
                    Skipped Students ({skippedTokens.length})
                  </h3>
                </div>
                {skippedTokens.length === 0 ? (
                  <div className="p-6 text-sm text-slate-500">
                    No skipped students today.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {skippedTokens.map((t) => (
                      <div
                        key={t.id}
                        className="px-6 py-3.5 flex items-center justify-between gap-4"
                      >
                        <div>
                          <span className="font-bold text-orange-700">
                            {t.tokenNumber}
                          </span>
                          <span className="mx-2 text-slate-300">•</span>
                          <span className="text-sm font-medium text-slate-800">
                            {t.studentName}
                          </span>
                          <span className="ml-2 text-xs text-slate-500">
                            ({t.studentRollNumber})
                          </span>
                        </div>
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={Boolean(servingToken)}
                          loading={actionLoading === `recall-${t.id}`}
                          onClick={() => handleRecall(t)}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Recall
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          }
        />
      </Routes>

      <GivePriorityModal
        isOpen={priorityModalOpen}
        onClose={() => setPriorityModalOpen(false)}
        waitingTokens={waitingTokens}
        onConfirmPriority={handleConfirmPriority}
      />

      <CreateStaffQueueModal
        isOpen={createQueueOpen}
        onClose={() => setCreateQueueOpen(false)}
        staffProfile={userProfile}
        onCreated={(created) =>
          setFeedback({
            type: 'success',
            text: `Queue "${created.serviceName}" created and opened for your counter.`,
          })
        }
      />
    </DashboardLayout>
  )
}
