import { useAuth } from "@/features/auth/hooks/useAuth";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Spin } from "antd";

function FullPageLoader() {
  return (
    <div className="flex h-dvh items-center justify-center">
      <Spin size="large" />
    </div>
  );
}

/** Faqat tizimga kirgan foydalanuvchilar uchun. */
export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageLoader />;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <Outlet />;
}

/** Login sahifasi — allaqachon kirgan bo'lsa dashboard'ga yuboradi. */
export function PublicOnlyRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <FullPageLoader />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

export default ProtectedRoute;