import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  Users,
  GraduationCap,
  ListOrdered,
  QrCode,
  BarChart3,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import {
  subscribeToAllCounters,
  subscribeToAllDepartments,
  subscribeToAllQueues,
  subscribeToAllUsers,
  subscribeToRecentTokens,
} from '../../services/adminService'
import AdminOverview from './AdminOverview'
import AdminDepartments from './AdminDepartments'
import AdminStaff from './AdminStaff'
import AdminStudents from './AdminStudents'
import AdminQueues from './AdminQueues'
import AdminQRCodes from './AdminQRCodes'
import AdminReports from './AdminReports'

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/departments', label: 'Departments & Counters', icon: Building2 },
  { to: '/admin/staff', label: 'Staff Management', icon: Users },
  { to: '/admin/students', label: 'Students', icon: GraduationCap },
  { to: '/admin/queues', label: 'Queue Management', icon: ListOrdered },
  { to: '/admin/qr-codes', label: 'QR Codes', icon: QrCode },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
]

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [departments, setDepartments] = useState([])
  const [counters, setCounters] = useState([])
  const [queues, setQueues] = useState([])
  const [tokens, setTokens] = useState([])

  useEffect(() => {
    const unsubUsers = subscribeToAllUsers(setUsers)
    const unsubDepts = subscribeToAllDepartments(setDepartments)
    const unsubCounters = subscribeToAllCounters(setCounters)
    const unsubQueues = subscribeToAllQueues(setQueues)
    const unsubTokens = subscribeToRecentTokens(setTokens)

    return () => {
      unsubUsers()
      unsubDepts()
      unsubCounters()
      unsubQueues()
      unsubTokens()
    }
  }, [])

  return (
    <DashboardLayout title="Admin Panel" navItems={NAV_ITEMS}>
      <Routes>
        <Route
          index
          element={
            <AdminOverview
              users={users}
              departments={departments}
              tokens={tokens}
              queues={queues}
            />
          }
        />
        <Route
          path="departments"
          element={
            <AdminDepartments
              departments={departments}
              counters={counters}
            />
          }
        />
        <Route
          path="staff"
          element={
            <AdminStaff
              users={users}
              departments={departments}
              counters={counters}
            />
          }
        />
        <Route
          path="students"
          element={<AdminStudents users={users} tokens={tokens} />}
        />
        <Route
          path="queues"
          element={
            <AdminQueues
              departments={departments}
              counters={counters}
              queues={queues}
            />
          }
        />
        <Route
          path="qr-codes"
          element={
            <AdminQRCodes departments={departments} counters={counters} />
          }
        />
        <Route path="reports" element={<AdminReports tokens={tokens} />} />
      </Routes>
    </DashboardLayout>
  )
}
