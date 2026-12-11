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
  ShieldAlert,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { subscribeToCampusSettings } from '../../services/queueService'
import {
  subscribeToAllCounters,
  subscribeToAllDepartments,
  subscribeToAllQueues,
  subscribeToAllUsers,
  subscribeToPriorityAuditLogs,
  subscribeToRecentTokens,
} from '../../services/adminService'
import AdminOverview from './AdminOverview'
import AdminDepartments from './AdminDepartments'
import AdminStaff from './AdminStaff'
import AdminStudents from './AdminStudents'
import AdminQueues from './AdminQueues'
import AdminQRCodes from './AdminQRCodes'
import AdminPriority from './AdminPriority'
import AdminReports from './AdminReports'

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/departments', label: 'Departments & Counters', icon: Building2 },
  { to: '/admin/staff', label: 'Staff Management', icon: Users },
  { to: '/admin/students', label: 'Students', icon: GraduationCap },
  { to: '/admin/queues', label: 'Queue Management', icon: ListOrdered },
  { to: '/admin/priority', label: 'Priority & Settings', icon: ShieldAlert },
  { to: '/admin/qr-codes', label: 'QR Codes', icon: QrCode },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
]

export default function AdminDashboard() {
  const { userProfile } = useAuth()
  const [users, setUsers] = useState([])
  const [departments, setDepartments] = useState([])
  const [counters, setCounters] = useState([])
  const [queues, setQueues] = useState([])
  const [tokens, setTokens] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [campusSettings, setCampusSettings] = useState({ priorityEnabled: true })

  useEffect(() => {
    const unsubUsers = subscribeToAllUsers(setUsers)
    const unsubDepts = subscribeToAllDepartments(setDepartments)
    const unsubCounters = subscribeToAllCounters(setCounters)
    const unsubQueues = subscribeToAllQueues(setQueues)
    const unsubTokens = subscribeToRecentTokens(setTokens)
    const unsubAudit = subscribeToPriorityAuditLogs(setAuditLogs)
    const unsubSettings = subscribeToCampusSettings(setCampusSettings)

    return () => {
      unsubUsers()
      unsubDepts()
      unsubCounters()
      unsubQueues()
      unsubTokens()
      unsubAudit()
      unsubSettings()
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
          path="priority"
          element={
            <AdminPriority
              settings={campusSettings}
              auditLogs={auditLogs}
              tokens={tokens}
              adminProfile={userProfile}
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
