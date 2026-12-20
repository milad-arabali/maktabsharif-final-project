import { Navigate, useOutlet } from "react-router";

import { useAuthContext } from "@/app/contexts/auth/context";
import { HOME_PATH, REDIRECT_URL_KEY } from "@/constants/app";

export default function GhostGuard() {
  const outlet = useOutlet();
  const { isAuthenticated } = useAuthContext();

  const rawUrl = new URLSearchParams(window.location.search).get(
    REDIRECT_URL_KEY,
  );
  const safeRedirectUrl =
    rawUrl &&
    rawUrl.startsWith("/") &&
    !rawUrl.startsWith("//") &&
    rawUrl !== "/null" &&
    rawUrl !== "/undefined"
      ? rawUrl
      : null;

  if (isAuthenticated) {
    if (safeRedirectUrl) {
      return <Navigate to={safeRedirectUrl} replace />;
    }
    return <Navigate to={HOME_PATH} replace />;
  }

  return <>{outlet}</>;
}
