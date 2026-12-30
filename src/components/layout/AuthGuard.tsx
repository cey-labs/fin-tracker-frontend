import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { refreshSession } from '../../api/session';
import { useAuthStore } from '../../stores/authStore';

export function AuthGuard() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasRefreshToken = useAuthStore((s) => s.refreshToken !== null);
  const [restoreFailed, setRestoreFailed] = useState(false);

  // After a page load only the refresh token survives, so use it to restore the session.
  const isRestoring = !isAuthenticated && hasRefreshToken && !restoreFailed;

  useEffect(() => {
    if (isRestoring) refreshSession().catch(() => setRestoreFailed(true));
  }, [isRestoring]);

  if (isAuthenticated) return <Outlet />;
  if (isRestoring) {
    return (
      <div role="status" className="min-h-screen flex items-center justify-center text-[13px] text-muted">
        Loading…
      </div>
    );
  }
  return <Navigate to="/login" replace />;
}
