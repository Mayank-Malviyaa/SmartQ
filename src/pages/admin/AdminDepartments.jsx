import { useState } from 'react'
import { Building2, Monitor, Plus, Pencil, Trash2 } from 'lucide-react'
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
  createCounter,
  createDepartment,
  deleteCounter,
  safeDeleteDepartment,
  updateCounter,
  updateDepartment,
} from '../../services/adminService'

export default function AdminDepartments({
  departments = [],
  counters = [],
}) {
  const [deptForm, setDeptForm] = useState({
    name: '',
    code: '',
    prefix: '',
    description: '',
  })
  const [editingDeptId, setEditingDeptId] = useState(null)

  const [counterForm, setCounterForm] = useState({
    name: '',
    counterNumber: '',
    departmentId: '',
    serviceType: '',
    avgServiceTimeMinutes: '2.5',
  })
  const [editingCounterId, setEditingCounterId] = useState(null)

  const [deleteTarget, setDeleteTarget] = useState(null) // { type: 'dept'|'counter', item }
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const handleSaveDept = async (e) => {
    e.preventDefault()
    if (!deptForm.name.trim() || !deptForm.code.trim()) {
      setFeedback({ type: 'error', text: 'Department name and code are required.' })
      return
    }
    setLoading(true)
    setFeedback({ type: '', text: '' })
    try {
      if (editingDeptId) {
        await updateDepartment(editingDeptId, {
          name: deptForm.name.trim(),
          code: deptForm.code.trim().toUpperCase(),
          prefix: (deptForm.prefix || deptForm.code.charAt(0)).trim().toUpperCase(),
          description: deptForm.description.trim(),
        })
        setFeedback({ type: 'success', text: 'Department updated.' })
        setEditingDeptId(null)
      } else {
        await createDepartment(deptForm)
        setFeedback({ type: 'success', text: 'Department created.' })
      }
      setDeptForm({ name: '', code: '', prefix: '', description: '' })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  const handleSaveCounter = async (e) => {
    e.preventDefault()
    if (
      !counterForm.name.trim() ||
      !counterForm.counterNumber.trim() ||
      !counterForm.departmentId ||
      !counterForm.serviceType.trim()
    ) {
      setFeedback({ type: 'error', text: 'Please fill all counter fields.' })
      return
    }
    const dept = departments.find((d) => d.id === counterForm.departmentId)
    setLoading(true)
    setFeedback({ type: '', text: '' })
    try {
      if (editingCounterId) {
        await updateCounter(editingCounterId, {
          name: counterForm.name.trim(),
          counterNumber: counterForm.counterNumber.trim(),
          departmentId: counterForm.departmentId,
          departmentName: dept?.name || '',
          serviceType: counterForm.serviceType.trim(),
          avgServiceTimeMinutes: Number(counterForm.avgServiceTimeMinutes) || 2.5,
        })
        setFeedback({ type: 'success', text: 'Counter updated.' })
        setEditingCounterId(null)
      } else {
        await createCounter({
          ...counterForm,
          departmentName: dept?.name || '',
        })
        setFeedback({ type: 'success', text: 'Counter created.' })
      }
      setCounterForm({
        name: '',
        counterNumber: '',
        departmentId: '',
        serviceType: '',
        avgServiceTimeMinutes: '2.5',
      })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setLoading(true)
    setFeedback({ type: '', text: '' })
    try {
      if (deleteTarget.type === 'dept') {
        await safeDeleteDepartment(deleteTarget.item.id)
        setFeedback({ type: 'success', text: 'Department deleted.' })
      } else {
        await deleteCounter(deleteTarget.item.id)
        setFeedback({ type: 'success', text: 'Counter deleted.' })
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setDeleteTarget(null)
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {feedback.text && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Form */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="w-5 h-5 text-blue-900" />
            <h3 className="text-base font-bold text-slate-900">
              {editingDeptId ? 'Edit Department' : 'Add Department'}
            </h3>
          </div>
          <form onSubmit={handleSaveDept} className="space-y-3.5">
            <Input
              id="dept-name"
              label="Department Name"
              placeholder="e.g. Examination Cell"
              value={deptForm.name}
              onChange={(e) =>
                setDeptForm((p) => ({ ...p, name: e.target.value }))
              }
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="dept-code"
                label="Code"
                placeholder="e.g. EXAM"
                value={deptForm.code}
                onChange={(e) =>
                  setDeptForm((p) => ({ ...p, code: e.target.value }))
                }
              />
              <Input
                id="dept-prefix"
                label="Token Prefix"
                placeholder="e.g. A"
                maxLength={2}
                value={deptForm.prefix}
                onChange={(e) =>
                  setDeptForm((p) => ({ ...p, prefix: e.target.value }))
                }
              />
            </div>
            <Input
              id="dept-desc"
              label="Description (optional)"
              placeholder="Exam form & hall ticket verification"
              value={deptForm.description}
              onChange={(e) =>
                setDeptForm((p) => ({ ...p, description: e.target.value }))
              }
            />
            <div className="flex gap-2 pt-1">
              <Button type="submit" loading={loading}>
                <Plus className="w-4 h-4" />
                {editingDeptId ? 'Update Department' : 'Add Department'}
              </Button>
              {editingDeptId && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditingDeptId(null)
                    setDeptForm({ name: '', code: '', prefix: '', description: '' })
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Card>

        {/* Counter Form */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Monitor className="w-5 h-5 text-blue-900" />
            <h3 className="text-base font-bold text-slate-900">
              {editingCounterId ? 'Edit Counter' : 'Add Verification Counter'}
            </h3>
          </div>
          <form onSubmit={handleSaveCounter} className="space-y-3.5">
            <Select
              id="counter-dept"
              label="Department"
              placeholder="Select department"
              options={departments.map((d) => ({ value: d.id, label: d.name }))}
              value={counterForm.departmentId}
              onChange={(e) =>
                setCounterForm((p) => ({ ...p, departmentId: e.target.value }))
              }
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="counter-name"
                label="Counter Name"
                placeholder="e.g. Counter 1"
                value={counterForm.name}
                onChange={(e) =>
                  setCounterForm((p) => ({ ...p, name: e.target.value }))
                }
              />
              <Input
                id="counter-num"
                label="Counter Number"
                placeholder="e.g. C1"
                value={counterForm.counterNumber}
                onChange={(e) =>
                  setCounterForm((p) => ({ ...p, counterNumber: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="counter-service"
                label="Default Service"
                placeholder="e.g. Exam Form Verification"
                value={counterForm.serviceType}
                onChange={(e) =>
                  setCounterForm((p) => ({ ...p, serviceType: e.target.value }))
                }
              />
              <Input
                id="counter-avg"
                label="Avg Service Time (mins)"
                type="number"
                step="0.5"
                min="0.5"
                value={counterForm.avgServiceTimeMinutes}
                onChange={(e) =>
                  setCounterForm((p) => ({
                    ...p,
                    avgServiceTimeMinutes: e.target.value,
                  }))
                }
              />
            </div>
            <div className="flex gap-2 pt-1">
              <Button type="submit" loading={loading}>
                <Plus className="w-4 h-4" />
                {editingCounterId ? 'Update Counter' : 'Add Counter'}
              </Button>
              {editingCounterId && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditingCounterId(null)
                    setCounterForm({
                      name: '',
                      counterNumber: '',
                      departmentId: '',
                      serviceType: '',
                      avgServiceTimeMinutes: '2.5',
                    })
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>

      {/* Departments Table */}
      <Card padding={false}>
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-bold text-slate-900">
            Departments ({departments.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {departments.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No departments added yet.</p>
          ) : (
            departments.map((d) => (
              <div
                key={d.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{d.name}</span>
                    <Badge status="student">{d.code}</Badge>
                    <Badge status="active">Prefix: {d.prefix}</Badge>
                  </div>
                  {d.description && (
                    <p className="text-xs text-slate-500 mt-1">{d.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingDeptId(d.id)
                      setDeptForm({
                        name: d.name,
                        code: d.code,
                        prefix: d.prefix || '',
                        description: d.description || '',
                      })
                    }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-rose-600 border-rose-200 hover:bg-rose-50"
                    onClick={() => setDeleteTarget({ type: 'dept', item: d })}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Counters Table */}
      <Card padding={false}>
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-bold text-slate-900">
            Verification Counters ({counters.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {counters.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No counters configured yet.</p>
          ) : (
            counters.map((c) => (
              <div
                key={c.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">
                      {c.name} ({c.counterNumber})
                    </span>
                    <Badge status="waiting">
                      ~{c.avgServiceTimeMinutes || 2.5}m / student
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {c.departmentName} • {c.serviceType}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingCounterId(c.id)
                      setCounterForm({
                        name: c.name,
                        counterNumber: c.counterNumber,
                        departmentId: c.departmentId,
                        serviceType: c.serviceType,
                        avgServiceTimeMinutes: String(
                          c.avgServiceTimeMinutes || 2.5
                        ),
                      })
                    }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-rose-600 border-rose-200 hover:bg-rose-50"
                    onClick={() => setDeleteTarget({ type: 'counter', item: c })}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={loading}
        title="Confirm Deletion"
        message={
          deleteTarget?.type === 'dept'
            ? `Delete department "${deleteTarget?.item?.name}"? This is only allowed when no counters or queues depend on it.`
            : `Delete counter "${deleteTarget?.item?.name}"?`
        }
        confirmText="Delete"
      />
    </div>
  )
}
