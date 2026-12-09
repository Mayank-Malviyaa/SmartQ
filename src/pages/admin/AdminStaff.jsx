import { useState } from 'react'
import { UserPlus, ShieldCheck, Power } from 'lucide-react'
import { Alert, Badge, Button, Card, Input, Select } from '../../components/ui'
import { createStaffAccount, updateStaffMember } from '../../services/adminService'

export default function AdminStaff({
  users = [],
  departments = [],
  counters = [],
}) {
  const staffList = users.filter((u) => u.role === 'staff')

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    departmentId: '',
    counterId: '',
  })
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const filteredCounters = counters.filter(
    (c) => !form.departmentId || c.departmentId === form.departmentId
  )

  const handleCreateStaff = async (e) => {
    e.preventDefault()
    setFeedback({ type: '', text: '' })

    if (!form.fullName.trim() || !form.email.trim() || form.password.length < 6) {
      setFeedback({
        type: 'error',
        text: 'Full name, valid email, and password (min 6 chars) are required.',
      })
      return
    }

    const dept = departments.find((d) => d.id === form.departmentId)
    const counter = counters.find((c) => c.id === form.counterId)

    setLoading(true)
    try {
      await createStaffAccount({
        ...form,
        departmentName: dept?.name || '',
        counterName: counter ? `${counter.name} (${counter.counterNumber})` : '',
      })
      setFeedback({
        type: 'success',
        text: `Staff account created for ${form.fullName}.`,
      })
      setForm({
        fullName: '',
        email: '',
        password: '',
        phone: '',
        departmentId: '',
        counterId: '',
      })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  const handleToggleActive = async (staff) => {
    try {
      const nextActive = staff.isActive === false
      await updateStaffMember(staff.uid || staff.id, { isActive: nextActive })
      setFeedback({
        type: 'success',
        text: `${staff.fullName} has been ${nextActive ? 'activated' : 'deactivated'}.`,
      })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    }
  }

  const handleAssignCounter = async (staff, newCounterId) => {
    const counter = counters.find((c) => c.id === newCounterId)
    const dept = departments.find((d) => d.id === counter?.departmentId)
    try {
      await updateStaffMember(staff.uid || staff.id, {
        assignedCounterId: newCounterId,
        assignedCounterName: counter
          ? `${counter.name} (${counter.counterNumber})`
          : '',
        assignedDepartmentId: dept?.id || staff.assignedDepartmentId || '',
        assignedDepartmentName: dept?.name || staff.assignedDepartmentName || '',
      })
      setFeedback({
        type: 'success',
        text: `Updated counter assignment for ${staff.fullName}.`,
      })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    }
  }

  return (
    <div className="space-y-6">
      {feedback.text && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <Card>
        <div className="flex items-center gap-2 mb-4">
          <UserPlus className="w-5 h-5 text-blue-900" />
          <h3 className="text-base font-bold text-slate-900">
            Create Staff Account
          </h3>
        </div>
        <form
          onSubmit={handleCreateStaff}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <Input
            id="staff-name"
            label="Full Name"
            placeholder="e.g. Priya Verma"
            value={form.fullName}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
          />
          <Input
            id="staff-email"
            label="Email"
            type="email"
            placeholder="priya.staff@college.edu"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          />
          <Input
            id="staff-password"
            label="Initial Password"
            type="password"
            placeholder="Min 6 characters"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          />
          <Input
            id="staff-phone"
            label="Phone Number"
            placeholder="9876543210"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
          />
          <Select
            id="staff-dept"
            label="Assign Department"
            placeholder="Select department"
            options={departments.map((d) => ({ value: d.id, label: d.name }))}
            value={form.departmentId}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                departmentId: e.target.value,
                counterId: '',
              }))
            }
          />
          <Select
            id="staff-counter"
            label="Assign Counter"
            placeholder="Select counter"
            options={filteredCounters.map((c) => ({
              value: c.id,
              label: `${c.name} (${c.counterNumber})`,
            }))}
            value={form.counterId}
            onChange={(e) => setForm((p) => ({ ...p, counterId: e.target.value }))}
          />

          <div className="md:col-span-3">
            <Button type="submit" loading={loading}>
              <ShieldCheck className="w-4 h-4" />
              Create Staff Account
            </Button>
          </div>
        </form>
      </Card>

      <Card padding={false}>
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-bold text-slate-900">
            Staff Directory ({staffList.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {staffList.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              No staff accounts created yet.
            </p>
          ) : (
            staffList.map((s) => {
              const active = s.isActive !== false
              return (
                <div
                  key={s.id}
                  className="px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">
                        {s.fullName}
                      </span>
                      <Badge status={active ? 'active' : 'inactive'}>
                        {active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {s.email} • {s.assignedDepartmentName || 'No Dept'} •{' '}
                      {s.assignedCounterName || 'No Counter'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      aria-label="Reassign Counter"
                      className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800"
                      value={s.assignedCounterId || ''}
                      onChange={(e) => handleAssignCounter(s, e.target.value)}
                    >
                      <option value="">Unassigned</option>
                      {counters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.departmentName} — {c.name} ({c.counterNumber})
                        </option>
                      ))}
                    </select>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleActive(s)}
                      className={
                        active
                          ? 'text-rose-600 border-rose-200 hover:bg-rose-50'
                          : 'text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                      }
                    >
                      <Power className="w-3.5 h-3.5" />
                      {active ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </Card>
    </div>
  )
}
