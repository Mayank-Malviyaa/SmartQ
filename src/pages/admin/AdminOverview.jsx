import {
  GraduationCap,
  Users,
  Building2,
  Ticket,
  CheckCircle2,
  Clock,
  Hourglass,
} from 'lucide-react'
import { Card } from '../../components/ui'

function computeAverageWaitMinutes(tokens) {
  const completedWithTimes = tokens.filter(
    (t) => t.status === 'completed' && t.createdAt && t.calledAt
  )
  if (completedWithTimes.length === 0) return '—'

  let totalMs = 0
  let count = 0
  completedWithTimes.forEach((t) => {
    const start =
      typeof t.createdAt.toDate === 'function'
        ? t.createdAt.toDate()
        : new Date(t.createdAt)
    const called =
      typeof t.calledAt.toDate === 'function'
        ? t.calledAt.toDate()
        : new Date(t.calledAt)
    const diff = called.getTime() - start.getTime()
    if (diff >= 0) {
      totalMs += diff
      count += 1
    }
  })

  if (count === 0) return '—'
  const avgMins = Math.round(totalMs / count / 60000)
  return `${avgMins} min${avgMins === 1 ? '' : 's'}`
}

export default function AdminOverview({
  users = [],
  departments = [],
  tokens = [],
  queues = [],
}) {
  const students = users.filter((u) => u.role === 'student')
  const staff = users.filter((u) => u.role === 'staff')
  const completed = tokens.filter((t) => t.status === 'completed')
  const waiting = tokens.filter((t) => t.status === 'waiting')
  const avgWait = computeAverageWaitMinutes(tokens)

  const stats = [
    {
      label: 'Total Students',
      value: students.length,
      icon: GraduationCap,
      color: 'bg-sky-50 text-blue-800',
    },
    {
      label: 'Total Staff',
      value: staff.length,
      icon: Users,
      color: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Departments',
      value: departments.length,
      icon: Building2,
      color: 'bg-blue-50 text-blue-900',
    },
    {
      label: 'Tokens Generated',
      value: tokens.length,
      icon: Ticket,
      color: 'bg-slate-100 text-slate-800',
    },
    {
      label: 'Completed Tokens',
      value: completed.length,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Waiting Tokens',
      value: waiting.length,
      icon: Hourglass,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Avg. Waiting Time',
      value: avgWait,
      icon: Clock,
      color: 'bg-sky-50 text-sky-700',
    },
  ]

  // Department-wise token distribution
  const deptCounts = departments.map((dept) => {
    const count = tokens.filter((t) => t.departmentId === dept.id).length
    return { name: dept.name, code: dept.code, count }
  })
  const maxDeptCount = Math.max(1, ...deptCounts.map((d) => d.count))

  return (
    <div className="space-y-6">
      {/* Analytics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="flex items-center gap-3.5">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {value}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Department Volume & Active Queues Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-base font-bold text-slate-900 mb-4">
            Department Token Volume
          </h3>
          {deptCounts.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Add departments to view token volume breakdown.
            </p>
          ) : (
            <div className="space-y-3.5">
              {deptCounts.map((d) => (
                <div key={d.code}>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span className="text-slate-700">{d.name}</span>
                    <span className="text-slate-900 font-bold">
                      {d.count} tokens
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-[#051238] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#1346D9] to-[#1A82F5] transition-all duration-300"
                      style={{
                        width: `${Math.round((d.count / maxDeptCount) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h3 className="text-base font-bold text-slate-900 mb-4">
            Queue Status Summary ({queues.length} Queues)
          </h3>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/35 p-4">
              <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">
                {queues.filter((q) => q.status === 'open').length}
              </p>
              <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-200 mt-1">Open</p>
            </div>
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-500/35 p-4">
              <p className="text-2xl font-extrabold text-amber-700 dark:text-amber-300">
                {queues.filter((q) => q.status === 'paused').length}
              </p>
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-200 mt-1">Paused</p>
            </div>
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/35 p-4">
              <p className="text-2xl font-extrabold text-rose-700 dark:text-rose-300">
                {queues.filter((q) => q.status === 'closed').length}
              </p>
              <p className="text-xs font-semibold text-rose-800 dark:text-rose-200 mt-1">Closed</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
