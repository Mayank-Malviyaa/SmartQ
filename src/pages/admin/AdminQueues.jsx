import { useState } from 'react'
import { ListOrdered, Play, Pause, Square, RotateCcw, Plus } from 'lucide-react'
import {
  Alert,
  Badge,
  Button,
  Card,
  ConfirmModal,
  Input,
  Select,
} from '../../components/ui'
import {
  createQueue,
  resetDailyQueue,
  updateQueueStatus,
} from '../../services/adminService'

export default function AdminQueues({
  departments = [],
  counters = [],
  queues = [],
}) {
  const [form, setForm] = useState({
    departmentId: '',
    counterId: '',
    serviceName: '',
    prefix: 'A',
    avgServiceTimeMinutes: '2.5',
  })
  const [resetTarget, setResetTarget] = useState(null)
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const filteredCounters = counters.filter(
    (c) => !form.departmentId || c.departmentId === form.departmentId
  )

  const handleDeptChange = (e) => {
    const deptId = e.target.value
    const dept = departments.find((d) => d.id === deptId)
    setForm((p) => ({
      ...p,
      departmentId: deptId,
      counterId: '',
      prefix: dept?.prefix || 'A',
    }))
  }

  const handleCounterChange = (e) => {
    const counterId = e.target.value
    const counter = counters.find((c) => c.id === counterId)
    setForm((p) => ({
      ...p,
      counterId,
      serviceName: counter?.serviceType || p.serviceName,
      avgServiceTimeMinutes: String(counter?.avgServiceTimeMinutes || 2.5),
    }))
  }

  const handleCreateQueue = async (e) => {
    e.preventDefault()
    setFeedback({ type: '', text: '' })
    if (!form.departmentId || !form.counterId || !form.serviceName.trim()) {
      setFeedback({
        type: 'error',
        text: 'Department, counter, and service name are required.',
      })
      return
    }
    const dept = departments.find((d) => d.id === form.departmentId)
    const counter = counters.find((c) => c.id === form.counterId)

    setLoading(true)
    try {
      await createQueue({
        departmentId: dept.id,
        departmentName: dept.name,
        counterId: counter.id,
        counterName: `${counter.name} (${counter.counterNumber})`,
        serviceName: form.serviceName,
        prefix: form.prefix,
        avgServiceTimeMinutes: form.avgServiceTimeMinutes,
      })
      setFeedback({ type: 'success', text: 'Queue created and opened for today.' })
      setForm({
        departmentId: '',
        counterId: '',
        serviceName: '',
        prefix: 'A',
        avgServiceTimeMinutes: '2.5',
      })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (queueId, status) => {
    try {
      await updateQueueStatus(queueId, status)
      setFeedback({ type: 'success', text: `Queue marked as ${status}.` })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    }
  }

  const handleConfirmReset = async () => {
    if (!resetTarget) return
    setLoading(true)
    try {
      await resetDailyQueue(resetTarget.id)
      setFeedback({
        type: 'success',
        text: `Queue "${resetTarget.serviceName}" reset safely for today.`,
      })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setResetTarget(null)
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {feedback.text && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <Card>
        <div className="flex items-center gap-2 mb-4">
          <ListOrdered className="w-5 h-5 text-blue-900" />
          <h3 className="text-base font-bold text-slate-900">
            Create & Open New Queue
          </h3>
        </div>
        <form
          onSubmit={handleCreateQueue}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <Select
            id="q-dept"
            label="Department"
            placeholder="Select department"
            options={departments.map((d) => ({ value: d.id, label: d.name }))}
            value={form.departmentId}
            onChange={handleDeptChange}
          />
          <Select
            id="q-counter"
            label="Counter"
            placeholder="Select counter"
            options={filteredCounters.map((c) => ({
              value: c.id,
              label: `${c.name} (${c.counterNumber})`,
            }))}
            value={form.counterId}
            onChange={handleCounterChange}
          />
          <Input
            id="q-service"
            label="Verification Service"
            placeholder="e.g. Scholarship Verification"
            value={form.serviceName}
            onChange={(e) =>
              setForm((p) => ({ ...p, serviceName: e.target.value }))
            }
          />
          <Input
            id="q-prefix"
            label="Token Prefix"
            maxLength={2}
            value={form.prefix}
            onChange={(e) => setForm((p) => ({ ...p, prefix: e.target.value }))}
          />
          <Input
            id="q-avg"
            label="Avg Service Time (mins)"
            type="number"
            step="0.5"
            min="0.5"
            value={form.avgServiceTimeMinutes}
            onChange={(e) =>
              setForm((p) => ({ ...p, avgServiceTimeMinutes: e.target.value }))
            }
          />
          <div className="flex items-end">
            <Button type="submit" fullWidth loading={loading}>
              <Plus className="w-4 h-4" />
              Create Queue
            </Button>
          </div>
        </form>
      </Card>

      <Card padding={false}>
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-bold text-slate-900">
            All Queues ({queues.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {queues.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No queues created yet.</p>
          ) : (
            queues.map((q) => (
              <div
                key={q.id}
                className="px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-bold text-[#0F172A]">
                      {q.serviceName}
                    </span>
                    <Badge status={q.status} />
                    {q.createdByRole === 'staff' && (
                      <Badge status="staff">
                        Staff: {q.createdByName || 'Staff'}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-[#64748B] mt-1">
                    {q.departmentName} • {q.counterName} • Date: {q.dateKey} •
                    Last Token: {q.lastTokenNumber || 0} (Prefix {q.prefix})
                    {q.schedule ? ` • Schedule: ${q.schedule}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={q.status === 'open'}
                    onClick={() => handleStatusChange(q.id, 'open')}
                    className="text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Open
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={q.status === 'paused'}
                    onClick={() => handleStatusChange(q.id, 'paused')}
                    className="text-amber-700 border-amber-200 hover:bg-amber-50"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    Pause
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={q.status === 'closed'}
                    onClick={() => handleStatusChange(q.id, 'closed')}
                    className="text-rose-600 border-rose-200 hover:bg-rose-50"
                  >
                    <Square className="w-3.5 h-3.5" />
                    Close
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setResetTarget(q)}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Daily
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      <ConfirmModal
        isOpen={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        onConfirm={handleConfirmReset}
        loading={loading}
        variant="primary"
        title="Reset Daily Queue Number?"
        message={
          resetTarget
            ? `Reset "${resetTarget.serviceName}" token numbering back to 001 for today? Historical token records will NOT be deleted.`
            : ''
        }
        confirmText="Reset Queue"
      />
    </div>
  )
}
