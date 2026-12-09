import { useEffect, useState } from 'react'
import { Radio, Users, Clock, PlusCircle } from 'lucide-react'
import { Badge, Button, Card, EmptyState } from '../ui'
import { subscribeToQueueTokensToday } from '../../services/queueService'
import {
  calculateEstimatedWaitMinutes,
  formatEstimatedWait,
} from '../../utils/waitingTime'

function LiveQueueCard({ queue, alreadyJoined, onQuickJoin }) {
  const [tokens, setTokens] = useState([])

  useEffect(() => {
    if (!queue?.id) return undefined
    return subscribeToQueueTokensToday(queue.id, setTokens)
  }, [queue?.id])

  const serving = tokens.find((t) => t.status === 'serving')
  const waiting = tokens.filter((t) => t.status === 'waiting')
  const nextToken = waiting[0]
  const estMins = calculateEstimatedWaitMinutes(
    waiting.length,
    queue.avgServiceTimeMinutes || 2.5
  )

  return (
    <Card className="flex flex-col justify-between gap-4 hover:border-sky-300 transition-colors">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-blue-800 uppercase tracking-wide">
              {queue.departmentName}
            </p>
            <h4 className="text-base font-bold text-slate-900 mt-0.5">
              {queue.serviceName}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">{queue.counterName}</p>
          </div>
          <Badge status={queue.status} />
        </div>

        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-3">
            <span className="text-[11px] font-medium text-slate-500 block">
              Now Serving
            </span>
            <span className="text-lg font-extrabold text-blue-950">
              {serving?.tokenNumber || queue.currentTokenNumber || '—'}
            </span>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
            <span className="text-[11px] font-medium text-slate-500 block">
              Next in Line
            </span>
            <span className="text-lg font-bold text-slate-800">
              {nextToken?.tokenNumber || '—'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            {waiting.length} waiting
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {formatEstimatedWait(estMins)}
          </span>
        </div>
      </div>

      <Button
        size="sm"
        fullWidth
        variant={alreadyJoined ? 'outline' : 'primary'}
        disabled={queue.status !== 'open' || alreadyJoined}
        onClick={() => onQuickJoin(queue)}
      >
        {alreadyJoined ? (
          'Already in Queue'
        ) : queue.status !== 'open' ? (
          `Queue ${queue.status}`
        ) : (
          <>
            <PlusCircle className="w-4 h-4" />
            Join This Queue
          </>
        )}
      </Button>
    </Card>
  )
}

export default function LiveQueueBoard({
  queues = [],
  activeTokens = [],
  onQuickJoin,
}) {
  if (queues.length === 0) {
    return (
      <EmptyState
        icon={Radio}
        title="No live queues open today"
        description="Once the campus administrator opens department queues for today, they will appear here in real time."
      />
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {queues.map((queue) => {
        const alreadyJoined = activeTokens.some(
          (t) =>
            t.queueId === queue.id &&
            (t.status === 'waiting' || t.status === 'serving')
        )
        return (
          <LiveQueueCard
            key={queue.id}
            queue={queue}
            alreadyJoined={alreadyJoined}
            onQuickJoin={onQuickJoin}
          />
        )
      })}
    </div>
  )
}
