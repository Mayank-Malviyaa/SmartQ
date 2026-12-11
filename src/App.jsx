import { BrowserRouter, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import { ToastContainer } from './components/ui/NotificationDrawer'
import SmartQAssistant from './components/chatbot/SmartQAssistant'
import AppRoutes from './routes/AppRoutes'

function AssistantVisibilityGate() {
  const { pathname } = useLocation()
  const showAssistant =
    pathname === '/' ||
    pathname.startsWith('/student') ||
    pathname.startsWith('/queue')

  return showAssistant ? <SmartQAssistant /> : null
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppRoutes />
          <ToastContainer />
          <AssistantVisibilityGate />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
