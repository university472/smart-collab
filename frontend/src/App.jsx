import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import OTPVerifyPage from './pages/OTPVerifyPage' // ✅ NEW
import DashboardPage from './pages/DashboardPage'
import TeamsPage from './pages/TeamsPage'
import ProjectsPage from './pages/ProjectsPage'
import TasksPage from './pages/TasksPage'
import ProfilePage from './pages/ProfilePage'
import CalendarPage from './pages/CalendarPage' // ✅ NEW
import AppLayout from './components/layout/AppLayout'
import useAuthStore from './store/authStore'

const ProtectedRoute = ({ children }) => {
  const { user } = useAuthStore()
  const token = localStorage.getItem('token')
  const isAuth =
    user !== null &&
    token !== null &&
    token !== 'null' &&
    token !== 'undefined' &&
    token?.length > 20
  return isAuth ? children : <Navigate to="/login" replace />
}

const PublicRoute = ({ children }) => {
  const { user } = useAuthStore()
  const token = localStorage.getItem('token')
  const isAuth =
    user !== null &&
    token !== null &&
    token !== 'null' &&
    token !== 'undefined' &&
    token?.length > 20
  return !isAuth ? children : <Navigate to="/dashboard" replace />
}

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" reverseOrder={false} />
      <Routes>
        {/* ── Public Routes ── */}
        <Route
          path="/"
          element={
            <PublicRoute>
              <LandingPage />
            </PublicRoute>
          }
        />
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <RegisterPage />
            </PublicRoute>
          }
        />

        {/* ✅ OTP page — public but only reachable after register */}
        <Route path="/verify-otp" element={<OTPVerifyPage />} />

        {/* ── Protected Routes ── */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/teams" element={<TeamsPage />} />
          <Route path="/projects/:teamId" element={<ProjectsPage />} />
          <Route path="/tasks/:projectId" element={<TasksPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/calendar" element={<CalendarPage />} /> {/* ✅ NEW */}
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
