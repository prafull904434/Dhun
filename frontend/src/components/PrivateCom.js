import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Protects a route: no token -> go to /login (and come back here after login).
 * This is only for user experience - the real security check is on the backend.
 */
export default function PrivateCom({ children }) {
  const { token } = useAuth();
  const location = useLocation();
  if (!token) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

/** Admin-only pages. Normal users are sent to Home (and the API would answer 403 anyway). */
export function AdminRoute({ children }) {
  const { isAdmin } = useAuth();
  if (!isAdmin) return <Navigate to="/home" replace />;
  return children;
}

/** For /login and /signup: an already logged-in user goes straight to the dashboard. */
export function PublicOnly({ children }) {
  const { token } = useAuth();
  if (token) return <Navigate to="/home" replace />;
  return children;
}
