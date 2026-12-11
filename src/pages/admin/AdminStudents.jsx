import { useMemo, useState } from 'react'
import { Search, Eye } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  DataTable,
  Input,
  Modal,
  PageHeader,
  Pagination,
} from '../../components/ui'
import { formatDateTime } from '../../utils/dateUtils'

const PAGE_SIZE = 10

export default function AdminStudents({ users = [], tokens = [] }) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selectedStudent, setSelectedStudent] = useState(null)

  const students = useMemo(() => {
    const list = users.filter((u) => u.role === 'student')
    const term = search.trim().toLowerCase()
    if (!term) return list
    return list.filter(
      (s) =>
        (s.fullName || '').toLowerCase().includes(term) ||
        (s.rollNumber || '').toLowerCase().includes(term) ||
        (s.email || '').toLowerCase().includes(term)
    )
  }, [users, search])

  const totalPages = Math.max(1, Math.ceil(students.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedStudents = students.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  const selectedTokens = useMemo(() => {
    if (!selectedStudent) return []
    const uid = selectedStudent.uid || selectedStudent.id
    return tokens.filter((t) => t.studentId === uid).slice(0, 10)
  }, [selectedStudent, tokens])

  const columns = [
    { key: 'roll', label: 'Roll Number' },
    { key: 'name', label: 'Full Name' },
    { key: 'dept', label: 'Department' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'action', label: 'Action', className: 'text-right' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Registered Students"
        subtitle="Search and inspect student profiles and recent verification tokens"
        badge={<Badge status="student">{students.length} students</Badge>}
        actions={
          <div className="w-full sm:w-72">
            <Input
              id="student-search"
              placeholder="Search roll number or name..."
              icon={Search}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
          </div>
        }
      />

      <Card padding={false}>
        <DataTable
          columns={columns}
          data={pagedStudents}
          emptyMessage="No matching students found."
          renderRow={(s) => (
            <tr key={s.id} className="hover:bg-[#F8FAFC]">
              <td className="py-3 px-4 font-bold text-[#101F46]">
                {s.rollNumber || '—'}
              </td>
              <td className="py-3 px-4 font-medium text-[#0F172A]">
                {s.fullName}
              </td>
              <td className="py-3 px-4 text-[#64748B]">{s.department}</td>
              <td className="py-3 px-4 text-[#64748B]">{s.email}</td>
              <td className="py-3 px-4 text-[#64748B]">{s.phone || '—'}</td>
              <td className="py-3 px-4 text-right">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedStudent(s)}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Details
                </Button>
              </td>
            </tr>
          )}
        />
        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={students.length}
          onPageChange={setPage}
        />
      </Card>

      <Modal
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.fullName}
        subtitle={
          selectedStudent
            ? `Roll No: ${selectedStudent.rollNumber} • ${selectedStudent.department}`
            : ''
        }
      >
        {selectedStudent && (
          <div className="space-y-4">
            <div className="space-y-2 text-sm">
              <p>
                <span className="text-[#64748B]">Email:</span>{' '}
                <strong className="text-[#0F172A]">
                  {selectedStudent.email}
                </strong>
              </p>
              <p>
                <span className="text-[#64748B]">Phone:</span>{' '}
                <strong className="text-[#0F172A]">
                  {selectedStudent.phone || '—'}
                </strong>
              </p>
              <p>
                <span className="text-[#64748B]">Registered:</span>{' '}
                <strong className="text-[#0F172A]">
                  {formatDateTime(selectedStudent.createdAt)}
                </strong>
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <h4 className="text-sm font-bold text-[#0F172A] mb-3">
                Recent Tokens ({selectedTokens.length})
              </h4>
              {selectedTokens.length === 0 ? (
                <p className="text-xs text-[#64748B]">
                  No tokens generated yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedTokens.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#101F46]">
                          {t.tokenNumber}
                        </span>{' '}
                        — {t.serviceName}
                      </div>
                      <Badge status={t.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
