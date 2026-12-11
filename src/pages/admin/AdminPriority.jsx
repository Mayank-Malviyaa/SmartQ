import { useMemo, useState } from 'react'
import { ShieldAlert, Power, RotateCcw, AlertTriangle, Settings2 } from 'lucide-react'
import { Alert, Badge, Button, Card, ConfirmModal, Input } from '../../components/ui'
import {
  revokeTokenPriorityTransaction,
  updateCampusSettings,
} from '../../services/adminService'
import { formatDateTime, getTodayDateKey } from '../../utils/dateUtils'

export default function AdminPriority({
  settings = { priorityEnabled: true },
  auditLogs = [],
  tokens = [],
  adminProfile,
}) {
  const [revokeTarget, setRevokeTarget] = useState(null)
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const [configForm, setConfigForm] = useState({
    officeTimings: settings.officeTimings || '',
    requiredDocuments: settings.requiredDocuments || '',
    contactEmail: settings.contactEmail || '',
    contactPhone: settings.contactPhone || '',
  })

  const priorityEnabled = settings.priorityEnabled !== false

  const activePriorityTokens = useMemo(
    () =>
      tokens.filter(
        (t) =>
          t.status === 'waiting' && (t.isPriority || (t.priorityLevel || 0) > 0)
      ),
    [tokens]
  )

  // Detect unusual priority usage (>= 5 grants today by a single staff member)
  const unusualUsageStaff = useMemo(() => {
    const today = getTodayDateKey()
    const counts = {}
    auditLogs.forEach((log) => {
      if (log.action !== 'grant' || !log.createdAt) return
      const dt =
        typeof log.createdAt.toDate === 'function'
          ? log.createdAt.toDate()
          : new Date(log.createdAt)
      if (getTodayDateKey(dt) !== today) return
      const key = log.staffName || log.staffId || 'Staff'
      counts[key] = (counts[key] || 0) + 1
    })
    return Object.entries(counts)
      .filter(([, count]) => count >= 5)
      .map(([name, count]) => ({ name, count }))
  }, [auditLogs])

  const handleTogglePriority = async () => {
    setFeedback({ type: '', text: '' })
    setLoading(true)
    try {
      await updateCampusSettings(
        { priorityEnabled: !priorityEnabled },
        adminProfile
      )
      setFeedback({
        type: 'success',
        text: `Priority Queue feature has been ${!priorityEnabled ? 'enabled' : 'disabled'}.`,
      })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  const handleSaveCampusConfig = async (e) => {
    e.preventDefault()
    setFeedback({ type: '', text: '' })
    setLoading(true)
    try {
      await updateCampusSettings(
        {
          officeTimings: configForm.officeTimings.trim(),
          requiredDocuments: configForm.requiredDocuments.trim(),
          contactEmail: configForm.contactEmail.trim(),
          contactPhone: configForm.contactPhone.trim(),
        },
        adminProfile
      )
      setFeedback({
        type: 'success',
        text: 'Campus policy & contact configuration saved for SmartQ Assistant.',
      })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmRevoke = async () => {
    if (!revokeTarget) return
    setLoading(true)
    setFeedback({ type: '', text: '' })
    try {
      await revokeTokenPriorityTransaction({
        tokenId: revokeTarget.id,
        adminProfile,
      })
      setFeedback({
        type: 'success',
        text: `Priority revoked for token ${revokeTarget.tokenNumber}.`,
      })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setRevokeTarget(null)
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {feedback.text && <Alert type={feedback.type}>{feedback.text}</Alert>}

      {unusualUsageStaff.length > 0 && (
        <Alert type="warning" title="Unusual Priority Usage Detected">
          {unusualUsageStaff
            .map((s) => `${s.name} (${s.count} grants today)`)
            .join(', ')}
          . Please review the audit log below.
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Global Priority Control */}
        <Card className="flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-800 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Priority Queue Management
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Control whether counter staff can assign audited priority
                  status to eligible waiting students.
                </p>
              </div>
            </div>
            <Badge status={priorityEnabled ? 'active' : 'inactive'}>
              {priorityEnabled ? 'Enabled' : 'Disabled'}
            </Badge>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              {activePriorityTokens.length} active priority token(s) waiting
            </span>
            <Button
              size="sm"
              variant={priorityEnabled ? 'outline' : 'primary'}
              loading={loading}
              onClick={handleTogglePriority}
              className={
                priorityEnabled
                  ? 'text-rose-600 border-rose-200 hover:bg-rose-50'
                  : ''
              }
            >
              <Power className="w-3.5 h-3.5" />
              {priorityEnabled ? 'Disable Priority' : 'Enable Priority'}
            </Button>
          </div>
        </Card>

        {/* Campus Policy Info for SmartQ Assistant */}
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Settings2 className="w-5 h-5 text-blue-900" />
            <h3 className="text-base font-bold text-slate-900">
              Configured Campus Info (For Chatbot & Contact)
            </h3>
          </div>
          <form onSubmit={handleSaveCampusConfig} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                id="cfg-timings"
                label="Office Timings (Optional)"
                placeholder="e.g. Mon–Fri, 9:30 AM – 4:30 PM"
                value={configForm.officeTimings}
                onChange={(e) =>
                  setConfigForm((p) => ({ ...p, officeTimings: e.target.value }))
                }
              />
              <Input
                id="cfg-email"
                label="Admin Contact Email (Optional)"
                placeholder="e.g. admin@college.edu"
                value={configForm.contactEmail}
                onChange={(e) =>
                  setConfigForm((p) => ({ ...p, contactEmail: e.target.value }))
                }
              />
            </div>
            <Input
              id="cfg-docs"
              label="Required Documents Note (Optional)"
              placeholder="e.g. Carry College ID, Fee Receipt, and Original Marksheets"
              value={configForm.requiredDocuments}
              onChange={(e) =>
                setConfigForm((p) => ({
                  ...p,
                  requiredDocuments: e.target.value,
                }))
              }
            />
            <Button type="submit" size="sm" loading={loading}>
              Save Campus Configuration
            </Button>
          </form>
        </Card>
      </div>

      {/* Active Waiting Priority Tokens */}
      <Card padding={false}>
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-bold text-slate-900">
            Active Waiting Priority Tokens ({activePriorityTokens.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {activePriorityTokens.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              No waiting priority tokens right now.
            </p>
          ) : (
            activePriorityTokens.map((t) => (
              <div
                key={t.id}
                className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-blue-950">
                      {t.tokenNumber}
                    </span>
                    <Badge status="priority">Priority</Badge>
                    <span className="text-sm font-medium text-slate-800">
                      {t.studentName} ({t.studentRollNumber})
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t.departmentName} • {t.counterName} • Assigned by{' '}
                    {t.priorityAssignedByName || 'Staff'}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-rose-600 border-rose-200 hover:bg-rose-50"
                  onClick={() => setRevokeTarget(t)}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Revoke Priority
                </Button>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Priority Audit History */}
      <Card padding={false}>
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-indigo-700" />
            <h3 className="text-base font-bold text-slate-900">
              Priority Audit History ({auditLogs.length})
            </h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 px-4 font-semibold">Date & Time</th>
                <th className="py-3 px-4 font-semibold">Action</th>
                <th className="py-3 px-4 font-semibold">Token</th>
                <th className="py-3 px-4 font-semibold">Student</th>
                <th className="py-3 px-4 font-semibold">Assigned By</th>
                <th className="py-3 px-4 font-semibold">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-sm text-slate-500"
                  >
                    No priority operations recorded yet.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 text-xs text-slate-500">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="py-3 px-4">
                      <Badge status={log.action}>{log.action}</Badge>
                    </td>
                    <td className="py-3 px-4 font-bold text-blue-950">
                      {log.tokenNumber}
                    </td>
                    <td className="py-3 px-4 text-slate-800">
                      {log.studentName}
                      <span className="block text-xs text-slate-500">
                        {log.studentRollNumber}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {log.staffName}
                      <span className="block text-xs text-slate-500">
                        {log.counterName}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-xs max-w-xs">
                      {log.reason}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmModal
        isOpen={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        onConfirm={handleConfirmRevoke}
        loading={loading}
        title={`Revoke Priority for ${revokeTarget?.tokenNumber}?`}
        message="This will return the token to normal first-come-first-served queue order and record the revocation in the audit log."
        confirmText="Revoke Priority"
      />
    </div>
  )
}
