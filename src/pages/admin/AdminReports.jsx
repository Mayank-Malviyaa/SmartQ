import { useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  DataTable,
  PageHeader,
  Pagination,
} from '../../components/ui'
import { exportToCsv } from '../../utils/csvExport'
import { formatDateTime } from '../../utils/dateUtils'

const PAGE_SIZE = 15

function getTokenDate(token) {
  if (!token?.createdAt) return null
  return typeof token.createdAt.toDate === 'function'
    ? token.createdAt.toDate()
    : new Date(token.createdAt)
}

export default function AdminReports({ tokens = [] }) {
  const [period, setPeriod] = useState('daily') // 'daily' | 'weekly' | 'monthly'
  const [page, setPage] = useState(1)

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

  const totalPages = Math.max(1, Math.ceil(filteredTokens.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedTokens = filteredTokens.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  const columns = [
    { key: 'token', label: 'Token' },
    { key: 'student', label: 'Student' },
    { key: 'dept', label: 'Department' },
    { key: 'service', label: 'Service' },
    { key: 'issued', label: 'Issued' },
    { key: 'status', label: 'Status' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Verification Reports"
        subtitle="Filter by Daily, Weekly, or Monthly activity and export to CSV"
        actions={
          <>
            {['daily', 'weekly', 'monthly'].map((p) => (
              <Button
                key={p}
                size="sm"
                variant={period === p ? 'primary' : 'outline'}
                onClick={() => {
                  setPeriod(p)
                  setPage(1)
                }}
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
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs text-[#64748B] font-medium">Total Tokens</p>
          <p className="text-2xl font-extrabold text-[#0F172A] mt-1">
            {filteredTokens.length}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-[#64748B] font-medium">Completed Tokens</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">
            {completed.length}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-[#64748B] font-medium">
            Skipped / Cancelled
          </p>
          <p className="text-2xl font-extrabold text-orange-600 mt-1">
            {skippedOrCancelled.length}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-[#64748B] font-medium">
            Average Waiting Time
          </p>
          <p className="text-2xl font-extrabold text-[#2563EB] mt-1">
            {avgWaitMinutes}
          </p>
        </Card>
      </div>

      <Card padding={false}>
        <DataTable
          columns={columns}
          data={pagedTokens}
          emptyMessage="No tokens recorded in this period."
          renderRow={(t) => (
            <tr key={t.id} className="hover:bg-[#F8FAFC]">
              <td className="py-3 px-4 font-bold text-[#101F46]">
                {t.tokenNumber}
              </td>
              <td className="py-3 px-4">
                <span className="font-medium text-[#0F172A]">
                  {t.studentName}
                </span>
                <span className="block text-xs text-[#64748B]">
                  {t.studentRollNumber}
                </span>
              </td>
              <td className="py-3 px-4 text-[#64748B]">{t.departmentName}</td>
              <td className="py-3 px-4 text-[#64748B]">{t.serviceName}</td>
              <td className="py-3 px-4 text-xs text-[#64748B]">
                {formatDateTime(t.createdAt)}
              </td>
              <td className="py-3 px-4">
                <Badge status={t.status} />
              </td>
            </tr>
          )}
        />
        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={filteredTokens.length}
          onPageChange={setPage}
        />
      </Card>
    </div>
  )
}
