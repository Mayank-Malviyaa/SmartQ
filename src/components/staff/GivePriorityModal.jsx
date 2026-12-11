import { useState } from 'react'
import { ShieldAlert, X, ArrowRight, ArrowLeft } from 'lucide-react'
import { Alert, Button, Select } from '../ui'

const PRIORITY_REASONS = [
  { value: 'Medical urgency', label: 'Medical urgency' },
  { value: 'Accessibility requirement', label: 'Accessibility requirement' },
  {
    value: 'Approved administrative exception',
    label: 'Approved administrative exception',
  },
  { value: 'Other authorized reason', label: 'Other authorized reason' },
]

export default function GivePriorityModal({
  isOpen,
  onClose,
  waitingTokens = [],
  onConfirmPriority,
}) {
  const eligibleTokens = waitingTokens.filter(
    (t) => t.status === 'waiting' && !t.isPriority && (t.priorityLevel || 0) === 0
  )

  const [selectedTokenId, setSelectedTokenId] = useState('')
  const [reasonType, setReasonType] = useState('')
  const [notes, setNotes] = useState('')
  const [confirmStep, setConfirmStep] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const selectedToken = eligibleTokens.find((t) => t.id === selectedTokenId)
  const combinedReason =
    reasonType === 'Other authorized reason'
      ? notes.trim()
      : notes.trim()
        ? `${reasonType}: ${notes.trim()}`
        : reasonType

  const resetAndClose = () => {
    setSelectedTokenId('')
    setReasonType('')
    setNotes('')
    setConfirmStep(false)
    setError('')
    onClose()
  }

  const handleNext = () => {
    setError('')
    if (!selectedTokenId) {
      setError('Please select an eligible waiting student.')
      return
    }
    if (!reasonType) {
      setError('Please select a mandatory priority reason.')
      return
    }
    if (reasonType === 'Other authorized reason' && !notes.trim()) {
      setError('Please specify the authorized reason.')
      return
    }
    setConfirmStep(true)
  }

  const handleConfirm = async () => {
    setError('')
    setLoading(true)
    try {
      await onConfirmPriority({
        tokenId: selectedTokenId,
        reason: combinedReason,
        token: selectedToken,
      })
      resetAndClose()
    } catch (err) {
      setError(err.message || 'Failed to assign priority.')
      setConfirmStep(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-800 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Give Student Priority
              </h3>
              <p className="text-xs text-slate-500">
                Audited action — recorded for administrative review
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {error && <Alert type="error">{error}</Alert>}

          {!confirmStep ? (
            <>
              {eligibleTokens.length === 0 ? (
                <Alert type="info">
                  There are no eligible normal waiting tokens in your queue right
                  now.
                </Alert>
              ) : (
                <>
                  <Select
                    id="priority-student"
                    label="Select Waiting Student"
                    placeholder="Choose a waiting token..."
                    options={eligibleTokens.map((t) => ({
                      value: t.id,
                      label: `${t.tokenNumber} — ${t.studentName} (${t.studentRollNumber})`,
                    }))}
                    value={selectedTokenId}
                    onChange={(e) => setSelectedTokenId(e.target.value)}
                  />

                  <Select
                    id="priority-reason"
                    label="Mandatory Priority Reason"
                    placeholder="Select reason..."
                    options={PRIORITY_REASONS}
                    value={reasonType}
                    onChange={(e) => setReasonType(e.target.value)}
                  />

                  <div>
                    <label
                      htmlFor="priority-notes"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Additional Details{' '}
                      {reasonType === 'Other authorized reason'
                        ? '(Required)'
                        : '(Optional)'}
                    </label>
                    <textarea
                      id="priority-notes"
                      rows={2}
                      placeholder="Brief administrative note..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:border-blue-600 focus:ring-blue-100"
                    />
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="space-y-3">
              <Alert type="warning" title="Confirm Priority Escalation">
                This will move token{' '}
                <strong>{selectedToken?.tokenNumber}</strong> ahead of normal
                waiting tokens in first-come-first-served priority order and
                record your name and reason in the audit log.
              </Alert>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm space-y-1.5">
                <p>
                  <span className="text-slate-500">Student:</span>{' '}
                  <strong>
                    {selectedToken?.studentName} (
                    {selectedToken?.studentRollNumber})
                  </strong>
                </p>
                <p>
                  <span className="text-slate-500">Token:</span>{' '}
                  <strong>{selectedToken?.tokenNumber}</strong>
                </p>
                <p>
                  <span className="text-slate-500">Reason:</span>{' '}
                  <strong>{combinedReason}</strong>
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50/70">
          {confirmStep ? (
            <Button
              variant="outline"
              onClick={() => setConfirmStep(false)}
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

          {!confirmStep ? (
            <Button
              disabled={eligibleTokens.length === 0}
              onClick={handleNext}
            >
              Review & Confirm
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleConfirm} loading={loading}>
              Confirm Priority
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
