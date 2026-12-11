import { BrowserRouter, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import { ThemeProvider } from './context/ThemeContext'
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
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <AppRoutes />
            <ToastContainer />
            <AssistantVisibilityGate />
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}

export default App
