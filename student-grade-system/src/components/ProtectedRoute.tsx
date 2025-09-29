import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { GraduationCap } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
  redirectAdmin?: boolean;
}

const LoadingScreen = () => (
  <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
    <div className="text-center">
      <GraduationCap className="h-12 w-12 text-primary mx-auto mb-4 animate-pulse" />
      <p className="text-muted-foreground">جاري التحقق من صلاحياتك...</p>
    </div>
  </div>
);

const UnauthorizedMessage = () => (
  <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
    <div className="text-center max-w-md mx-auto p-8">
      <div className="bg-destructive/10 text-destructive p-4 rounded-lg mb-6">
        <h2 className="text-xl font-bold mb-2">غير مصرح لك بالدخول</h2>
        <p>هذه الصفحة مخصصة للمديرين فقط. سيتم توجيهك للصفحة الرئيسية.</p>
      </div>
      <GraduationCap className="h-12 w-12 text-primary mx-auto animate-pulse" />
    </div>
  </div>
);

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requireAdmin = false,
  redirectAdmin = false
}) => {
  const { user, userRole, isLoading } = useAuth();
  const [showUnauthorized, setShowUnauthorized] = useState(false);
  const location = useLocation();
  
  // تسجيل حالة المكون للتتبع
  useEffect(() => {
    console.log('ProtectedRoute state:', { 
      path: location.pathname,
      isLoading,
      user: user?.email,
      userRole,
      requireAdmin,
      redirectAdmin
    });
  }, [location.pathname, isLoading, user, userRole, requireAdmin, redirectAdmin]);

  // عرض شاشة التحميل
  if (isLoading) {
    return <LoadingScreen />;
  }

  // التحقق من تسجيل الدخول
  if (!user) {
    console.log('No user session, redirecting to auth...');
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }

  // التحقق من صلاحيات المدير
  const isAdmin = userRole === 'admin' || user.email === 'admin@gmail.com';

  // توجيه المدير إلى لوحة التحكم إذا كان مطلوباً
  if (isAdmin && redirectAdmin && location.pathname !== '/admin') {
    console.log('Admin detected, redirecting to dashboard...');
    return <Navigate to="/admin" replace />;
  }

  // التحقق من صلاحيات الوصول للصفحة
  if (requireAdmin && !isAdmin) {
    console.log('Admin access required but user is not admin');
    if (!showUnauthorized) {
      setShowUnauthorized(true);
      setTimeout(() => setShowUnauthorized(false), 2000);
    }
    return showUnauthorized ? <UnauthorizedMessage /> : <Navigate to="/" replace />;
  }

  // السماح بالوصول
  console.log('Access granted:', { isAdmin, path: location.pathname });
  return <>{children}</>;
};

export default ProtectedRoute;