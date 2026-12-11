import { useState } from 'react'
import { ListPlus } from 'lucide-react'
import { Alert, Button, Input, Modal } from '../ui'
import { createStaffQueue } from '../../services/staffService'

export default function CreateStaffQueueModal({
  isOpen,
  onClose,
  staffProfile,
  onCreated,
}) {
  const [form, setForm] = useState({
    serviceName: '',
    prefix: 'A',
    avgServiceTimeMinutes: '2.5',
    description: '',
    schedule: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.serviceName.trim() || form.serviceName.trim().length < 2) {
      setError('Please enter a valid queue / service name.')
      return
    }

    setLoading(true)
    try {
      const created = await createStaffQueue({
        ...form,
        staffProfile,
      })
      setForm({
        serviceName: '',
        prefix: 'A',
        avgServiceTimeMinutes: '2.5',
        description: '',
        schedule: '',
      })
      if (onCreated) onCreated(created)
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to create queue.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Counter Queue"
      subtitle={`Scoped to ${staffProfile?.assignedDepartmentName || 'Department'} • ${staffProfile?.assignedCounterName || 'Assigned Counter'}`}
      icon={ListPlus}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" form="create-staff-queue-form" loading={loading}>
            Create & Open Queue
          </Button>
        </>
      }
    >
      <form
        id="create-staff-queue-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {error && <Alert type="error">{error}</Alert>}

        <Input
          id="sq-staff-q-name"
          label="Queue / Service Name"
          placeholder="e.g. Provisional Certificate Verification"
          value={form.serviceName}
          onChange={(e) =>
            setForm((p) => ({ ...p, serviceName: e.target.value }))
          }
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            id="sq-staff-q-prefix"
            label="Token Prefix"
            maxLength={2}
            placeholder="e.g. A"
            value={form.prefix}
            onChange={(e) =>
              setForm((p) => ({ ...p, prefix: e.target.value }))
            }
          />
          <Input
            id="sq-staff-q-avg"
            label="Avg Service Time (mins)"
            type="number"
            step="0.5"
            min="0.5"
            value={form.avgServiceTimeMinutes}
            onChange={(e) =>
              setForm((p) => ({ ...p, avgServiceTimeMinutes: e.target.value }))
            }
          />
        </div>

        <Input
          id="sq-staff-q-schedule"
          label="Operating Schedule (Optional)"
          placeholder="e.g. 10:00 AM – 1:00 PM"
          value={form.schedule}
          onChange={(e) =>
            setForm((p) => ({ ...p, schedule: e.target.value }))
          }
        />

        <div>
          <label
            htmlFor="sq-staff-q-desc"
            className="block text-sm font-medium text-[#0F172A] mb-1.5"
          >
            Queue Description (Optional)
          </label>
          <textarea
            id="sq-staff-q-desc"
            rows={2}
            placeholder="Brief instructions or scope for students..."
            value={form.description}
            onChange={(e) =>
              setForm((p) => ({ ...p, description: e.target.value }))
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:outline-none focus-visible:ring-2 focus-visible:border-[#2563EB] focus-visible:ring-[#2563EB]/20"
          />
        </div>
      </form>
    </Modal>
  )
}
