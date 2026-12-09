import { useMemo, useState } from 'react'
import { Download, Calendar } from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'
import { exportToCsv } from '../../utils/csvExport'
import { formatDateTime } from '../../utils/dateUtils'

function getTokenDate(token) {
  if (!token?.createdAt) return null
  return typeof token.createdAt.toDate === 'function'
    ? token.createdAt.toDate()
    : new Date(token.createdAt)
}

export default function AdminReports({ tokens = [] }) {
  const [period, setPeriod] = useState('daily') // 'daily' | 'weekly' | 'monthly'

  const filteredTokens = useMemo(() => {
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const cutoff = new Date(startOfToday)

    if (period === 'weekly') {
      cutoff.setDate(cutoff.getDate() - 7)
    } else if (period === 'monthly') {
      cutoff.setMonth(cutoff.getMonth() - 1)
    }

    return tokens.filter((t) => {
      const d = getTokenDate(t)
      if (!d) return false
      return d >= cutoff
    })
  }, [tokens, period])

  const completed = filteredTokens.filter((t) => t.status === 'completed')
  const skippedOrCancelled = filteredTokens.filter(
    (t) => t.status === 'skipped' || t.status === 'cancelled'
  )

  const avgWaitMinutes = useMemo(() => {
    let totalMs = 0
    let count = 0
    completed.forEach((t) => {
      if (!t.createdAt || !t.calledAt) return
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
    return count > 0 ? `${Math.round(totalMs / count / 60000)} mins` : '—'
  }, [completed])

  const handleExport = () => {
    const headers = [
      'Token Number',
      'Date',
      'Student Name',
      'Roll Number',
      'Department',
      'Counter',
      'Service',
      'Status',
      'Issued At',
    ]
    const rows = filteredTokens.map((t) => [
      t.tokenNumber,
      t.dateKey,
      t.studentName,
      t.studentRollNumber,
      t.departmentName,
      t.counterName,
      t.serviceName,
      t.status,
      formatDateTime(t.createdAt),
    ])
    exportToCsv(`smartq-report-${period}.csv`, headers, rows)
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-900" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Verification Reports
              </h3>
              <p className="text-xs text-slate-500">
                Filter by Daily, Weekly, or Monthly activity and export to CSV
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['daily', 'weekly', 'monthly'].map((p) => (
              <Button
                key={p}
                size="sm"
                variant={period === p ? 'primary' : 'outline'}
                onClick={() => setPeriod(p)}
                className="capitalize"
              >
                {p}
              </Button>
            ))}
            <Button
              size="sm"
              variant="secondary"
              onClick={handleExport}
              disabled={filteredTokens.length === 0}
            >
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs text-slate-500 font-medium">Total Tokens</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {filteredTokens.length}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 font-medium">Completed Tokens</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">
            {completed.length}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 font-medium">
            Skipped / Cancelled
          </p>
          <p className="text-2xl font-extrabold text-orange-600 mt-1">
            {skippedOrCancelled.length}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 font-medium">
            Average Waiting Time
          </p>
          <p className="text-2xl font-extrabold text-blue-900 mt-1">
            {avgWaitMinutes}
          </p>
        </Card>
      </div>

      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 px-4 font-semibold">Token</th>
                <th className="py-3 px-4 font-semibold">Student</th>
                <th className="py-3 px-4 font-semibold">Department</th>
                <th className="py-3 px-4 font-semibold">Service</th>
                <th className="py-3 px-4 font-semibold">Issued</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTokens.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-sm text-slate-500"
                  >
                    No tokens recorded in this period.
                  </td>
                </tr>
              ) : (
                filteredTokens.slice(0, 50).map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-bold text-blue-950">
                      {t.tokenNumber}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-900">
                        {t.studentName}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {t.studentRollNumber}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {t.departmentName}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{t.serviceName}</td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      {formatDateTime(t.createdAt)}
                    </td>
                    <td className="py-3 px-4">
                      <Badge status={t.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
