import { Routes as RouterRoutes, Route, Navigate } from 'react-router-dom'
import Index from './pages/Index'
import Auth from './pages/Auth'
import Results from './pages/Results'
import AdminDashboard from './pages/AdminDashboard'
import DatabaseManagement from './components/admin/DatabaseManagement'
import NotFound from './pages/NotFound'
import Settings from './pages/Settings'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'

export default function Routes() {
  const { user, userRole } = useAuth();
  console.log('Routes component rendering...', { user, userRole });

  return (
    <RouterRoutes>
      {/* الصفحة الرئيسية */}
      <Route
        index
        element={<Index />}
      />

      {/* صفحة تسجيل الدخول */}
      <Route 
        path="/auth" 
        element={
          user ? (
            // إذا كان المستخدم مسجل الدخول، نوجهه للمكان المناسب
            userRole === 'admin' ? (
              <Navigate to="/admin" replace />
            ) : (
              <Navigate to="/" replace />
            )
          ) : (
            <Auth />
          )
        } 
      />

      {/* صفحة النتائج */}
      <Route 
        path="/results" 
        element={<Results />}
      />

      {/* لوحة التحكم */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute requireAdmin={true}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* صفحة الإعدادات */}
      <Route
        path="/settings"
        element={
          <ProtectedRoute requireAdmin={true}>
            <Settings />
          </ProtectedRoute>
        }
      />

      {/* صفحة 404 */}
      <Route path="*" element={<NotFound />} />
    </RouterRoutes>
  )
}