import React from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuthContext } from "@/app/contexts/auth/context";
import { UserRole } from "@/constants/roles.const";
import { SplashScreen } from "@/components/template/SplashScreen";

interface RoleGuardProps {
  allowedRoles: (UserRole | string)[];
}

const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles }) => {
  const { isAuthenticated, isInitialized, user } = useAuthContext();
  const location = useLocation();

  if (!isInitialized) {
    return <SplashScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (!user?.role || !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboards/overview" replace />;
  }

  return <Outlet />;
};

export default RoleGuard;
