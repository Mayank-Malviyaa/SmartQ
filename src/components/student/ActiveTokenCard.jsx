import { useEffect, useState } from 'react'
import { Clock, Users, MonitorCheck, XCircle, Ticket } from 'lucide-react'
import { Badge, Button, Card, ConfirmModal } from '../ui'
import {
  cancelStudentToken,
  subscribeToQueueTokensToday,
} from '../../services/queueService'
import {
  calculateEstimatedWaitMinutes,
  formatEstimatedWait,
  getEffectiveAvgServiceTime,
} from '../../utils/waitingTime'
import { formatTime } from '../../utils/dateUtils'

export default function ActiveTokenCard({ token, onCancelled }) {
  const [queueTokens, setQueueTokens] = useState([])
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    if (!token?.queueId) return undefined
    return subscribeToQueueTokensToday(token.queueId, setQueueTokens)
  }, [token?.queueId])

  const servingToken = queueTokens.find((t) => t.status === 'serving')
  const waitingQueue = queueTokens.filter((t) => t.status === 'waiting')
  const myWaitingIndex = waitingQueue.findIndex((t) => t.id === token.id)

  const isPriorityToken = Boolean(token.isPriority || (token.priorityLevel || 0) > 0)
  const studentsAhead =
    token.status === 'serving'
      ? 0
      : myWaitingIndex >= 0
        ? myWaitingIndex
        : waitingQueue.filter(
            (t) => (t.sequenceNumber || 0) < (token.sequenceNumber || 0)
          ).length
  const hasPriorityAhead =
    !isPriorityToken &&
    token.status === 'waiting' &&
    waitingQueue
      .slice(0, studentsAhead)
      .some((t) => t.isPriority || (t.priorityLevel || 0) > 0)

  const queuePosition = token.status === 'serving' ? 0 : studentsAhead + 1
  const effectiveAvg = getEffectiveAvgServiceTime(
    queueTokens,
    token.avgServiceTimeMinutes || 2.5
  )
  const estMinutes = calculateEstimatedWaitMinutes(studentsAhead, effectiveAvg)

  const handleConfirmCancel = async () => {
    setCancelling(true)
    try {
      await cancelStudentToken(token.id)
      setCancelOpen(false)
      if (onCancelled) onCancelled(token)
    } finally {
      setCancelling(false)
    }
  }

  return (
    <>
      <Card className="border-sky-200 dark:border-[#1E3A8A]/70 bg-gradient-to-br from-white via-white to-sky-50/40 dark:from-[#0A193F] dark:via-[#0A193F] dark:to-[#0D204D]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-900 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Ticket className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Active Token
                </span>
                <Badge status={token.status} />
                {isPriorityToken && <Badge status="priority">Priority</Badge>}
              </div>
              <h3 className="text-3xl font-extrabold text-blue-950 tracking-tight mt-0.5">
                {token.tokenNumber}
              </h3>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-sm font-semibold text-slate-900">
              {token.serviceName}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {token.departmentName} • {token.counterName}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Issued at {formatTime(token.createdAt)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 py-5">
          <div className="rounded-xl bg-white border border-slate-200/80 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <MonitorCheck className="w-3.5 h-3.5 text-blue-700" />
              Current Serving
            </div>
            <p className="mt-1.5 text-xl font-bold text-blue-900">
              {servingToken?.tokenNumber || '—'}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200/80 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Ticket className="w-3.5 h-3.5 text-sky-600" />
              Queue Position
            </div>
            <p className="mt-1.5 text-xl font-bold text-slate-900">
              {token.status === 'serving' ? 'Serving Now' : `#${queuePosition}`}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200/80 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Users className="w-3.5 h-3.5 text-amber-600" />
              Students Ahead
            </div>
            <p className="mt-1.5 text-xl font-bold text-slate-900">
              {studentsAhead}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200/80 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Clock className="w-3.5 h-3.5 text-emerald-600" />
              Est. Wait Time
            </div>
            <p className="mt-1.5 text-xl font-bold text-slate-900">
              {token.status === 'serving'
                ? 'Proceed to counter'
                : formatEstimatedWait(estMinutes)}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Estimate only, not guaranteed
            </p>
          </div>
        </div>

        {hasPriorityAhead && (
          <div className="mb-4 rounded-xl bg-indigo-50/80 border border-indigo-200/80 px-3.5 py-2.5 text-xs text-indigo-900">
            Queue order has adjusted to accommodate authorized priority
            verification ahead. Your estimated waiting time updates
            automatically.
          </div>
        )}

        {token.status === 'waiting' && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-200/80">
            <p className="text-xs text-slate-500">
              Keep this tab open — your position updates automatically in real time.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="text-rose-600 border-rose-200 hover:bg-rose-50"
              onClick={() => setCancelOpen(true)}
            >
              <XCircle className="w-4 h-4" />
              Cancel Token
            </Button>
          </div>
        )}
      </Card>

      <ConfirmModal
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleConfirmCancel}
        loading={cancelling}
        title={`Cancel Token ${token.tokenNumber}?`}
        message="If you cancel this token, you will lose your current position in the queue and will need to generate a new token to rejoin."
        confirmText="Yes, Cancel Token"
        cancelText="Keep Token"
      />
    </>
  )
}
