import { useMemo, useState } from 'react'
import { Search, Eye, X } from 'lucide-react'
import { Badge, Button, Card, Input } from '../../components/ui'
import { formatDateTime } from '../../utils/dateUtils'

export default function AdminStudents({ users = [], tokens = [] }) {
  const [search, setSearch] = useState('')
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

  const selectedTokens = useMemo(() => {
    if (!selectedStudent) return []
    const uid = selectedStudent.uid || selectedStudent.id
    return tokens.filter((t) => t.studentId === uid).slice(0, 10)
  }, [selectedStudent, tokens])

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Registered Students ({students.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Search students by Roll Number, Name, or Email
            </p>
          </div>
          <div className="w-full sm:w-80">
            <Input
              id="student-search"
              placeholder="Search roll number or name..."
              icon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </Card>

      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 px-4 font-semibold">Roll Number</th>
                <th className="py-3 px-4 font-semibold">Full Name</th>
                <th className="py-3 px-4 font-semibold">Department</th>
                <th className="py-3 px-4 font-semibold">Email</th>
                <th className="py-3 px-4 font-semibold">Phone</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-sm text-slate-500"
                  >
                    No matching students found.
                  </td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-bold text-blue-950">
                      {s.rollNumber || '—'}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {s.fullName}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{s.department}</td>
                    <td className="py-3 px-4 text-slate-600">{s.email}</td>
                    <td className="py-3 px-4 text-slate-600">{s.phone || '—'}</td>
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedStudent.fullName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Roll No: {selectedStudent.rollNumber} •{' '}
                  {selectedStudent.department}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-2 text-sm">
              <p>
                <span className="text-slate-500">Email:</span>{' '}
                <strong className="text-slate-800">{selectedStudent.email}</strong>
              </p>
              <p>
                <span className="text-slate-500">Phone:</span>{' '}
                <strong className="text-slate-800">
                  {selectedStudent.phone || '—'}
                </strong>
              </p>
              <p>
                <span className="text-slate-500">Registered:</span>{' '}
                <strong className="text-slate-800">
                  {formatDateTime(selectedStudent.createdAt)}
                </strong>
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <h4 className="text-sm font-bold text-slate-900 mb-3">
                Recent Tokens ({selectedTokens.length})
              </h4>
              {selectedTokens.length === 0 ? (
                <p className="text-xs text-slate-500">No tokens generated yet.</p>
              ) : (
                <div className="space-y-2">
                  {selectedTokens.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    >
                      <div>
                        <span className="font-bold text-blue-950">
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
        </div>
      )}
    </div>
  )
}
