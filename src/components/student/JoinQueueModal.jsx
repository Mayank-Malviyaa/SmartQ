import { useMemo, useState } from 'react'
import { X, Building2, ClipboardList, Monitor, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react'
import { Alert, Badge, Button } from '../ui'
import { joinQueueTransaction } from '../../services/queueService'

export default function JoinQueueModal({
  isOpen,
  onClose,
  departments = [],
  queues = [],
  existingActiveTokens = [],
  userProfile,
  initialDepartmentId = '',
  initialCounterId = '',
  onJoined,
}) {
  const [selectedDeptId, setSelectedDeptId] = useState(initialDepartmentId)
  const [selectedService, setSelectedService] = useState('')
  const [selectedQueueId, setSelectedQueueId] = useState('')
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Filter open/active queues for the selected department
  const deptQueues = useMemo(() => {
    return queues.filter(
      (q) =>
        (!selectedDeptId || q.departmentId === selectedDeptId) &&
        (initialCounterId ? q.counterId === initialCounterId : true)
    )
  }, [queues, selectedDeptId, initialCounterId])

  const availableServices = useMemo(() => {
    const names = new Set(deptQueues.map((q) => q.serviceName).filter(Boolean))
    return Array.from(names)
  }, [deptQueues])

  const serviceQueues = useMemo(() => {
    return deptQueues.filter(
      (q) => !selectedService || q.serviceName === selectedService
    )
  }, [deptQueues, selectedService])

  const selectedQueue = queues.find((q) => q.id === selectedQueueId)

  if (!isOpen) return null

  const resetAndClose = () => {
    setError('')
    setStep(1)
    setSelectedDeptId(initialDepartmentId)
    setSelectedService('')
    setSelectedQueueId('')
    onClose()
  }

  const handleConfirmJoin = async () => {
    if (!selectedQueue) return
    setError('')
    setLoading(true)
    try {
      const token = await joinQueueTransaction({
        queueId: selectedQueue.id,
        studentId: userProfile.uid,
        studentName: userProfile.fullName,
        studentRollNumber: userProfile.rollNumber,
        existingActiveTokens,
      })
      if (onJoined) onJoined(token)
      resetAndClose()
    } catch (err) {
      setError(err.message || 'Failed to join queue. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Join Verification Queue</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Step {step} of 4 — Select department, service, and counter
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
          {error && <Alert type="error">{error}</Alert>}

          {/* Step 1: Select Department */}
          {step === 1 && (
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Building2 className="w-4 h-4 text-blue-800" />
                1. Choose Department
              </label>
              {departments.length === 0 ? (
                <Alert type="info">
                  No active departments found yet. An administrator needs to add
                  departments and open queues first.
                </Alert>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {departments.map((dept) => {
                    const active = selectedDeptId === dept.id
                    return (
                      <button
                        key={dept.id}
                        type="button"
                        onClick={() => {
                          setSelectedDeptId(dept.id)
                          setSelectedService('')
                          setSelectedQueueId('')
                        }}
                        className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'border-blue-700 bg-sky-50/70 ring-2 ring-blue-100'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <p className="font-semibold text-sm text-slate-900">
                          {dept.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Code: {dept.code}
                        </p>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Select Service */}
          {step === 2 && (
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <ClipboardList className="w-4 h-4 text-blue-800" />
                2. Choose Verification Service
              </label>
              {availableServices.length === 0 ? (
                <Alert type="warning">
                  No queues are scheduled today for this department.
                </Alert>
              ) : (
                <div className="space-y-2.5">
                  {availableServices.map((srv) => {
                    const active = selectedService === srv
                    return (
                      <button
                        key={srv}
                        type="button"
                        onClick={() => {
                          setSelectedService(srv)
                          setSelectedQueueId('')
                        }}
                        className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'border-blue-700 bg-sky-50/70 ring-2 ring-blue-100'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <p className="font-semibold text-sm text-slate-900">{srv}</p>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Select Counter */}
          {step === 3 && (
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Monitor className="w-4 h-4 text-blue-800" />
                3. Select Available Counter
              </label>
              <div className="space-y-2.5">
                {serviceQueues.map((q) => {
                  const active = selectedQueueId === q.id
                  const isJoined = existingActiveTokens.some(
                    (t) =>
                      t.queueId === q.id &&
                      (t.status === 'waiting' || t.status === 'serving')
                  )
                  const disabled = q.status !== 'open' || isJoined

                  return (
                    <button
                      key={q.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedQueueId(q.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-all ${
                        disabled
                          ? 'opacity-60 cursor-not-allowed bg-slate-50 border-slate-200'
                          : active
                            ? 'border-blue-700 bg-sky-50/70 ring-2 ring-blue-100 cursor-pointer'
                            : 'border-slate-200 hover:border-slate-300 bg-white cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-sm text-slate-900">
                          {q.counterName}
                        </p>
                        <Badge status={q.status} />
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Avg. service time: ~{q.avgServiceTimeMinutes || 2.5} mins/student
                        {isJoined ? ' • Already joined' : ''}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Step 4: Confirm */}
          {step === 4 && selectedQueue && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                4. Confirm Queue Details
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Student</span>
                  <span className="font-semibold text-slate-900">
                    {userProfile?.fullName} ({userProfile?.rollNumber})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Department</span>
                  <span className="font-semibold text-slate-900">
                    {selectedQueue.departmentName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Service</span>
                  <span className="font-semibold text-slate-900">
                    {selectedQueue.serviceName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Counter</span>
                  <span className="font-semibold text-slate-900">
                    {selectedQueue.counterName}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50/70">
          {step > 1 ? (
            <Button
              variant="outline"
              onClick={() => setStep((s) => s - 1)}
              disabled={loading}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          ) : (
            <Button variant="ghost" onClick={resetAndClose}>
              Cancel
            </Button>
          )}

          {step < 4 ? (
            <Button
              disabled={
                (step === 1 && !selectedDeptId) ||
                (step === 2 && !selectedService) ||
                (step === 3 && !selectedQueueId)
              }
              onClick={() => setStep((s) => s + 1)}
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleConfirmJoin} loading={loading}>
              Confirm & Generate Token
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
