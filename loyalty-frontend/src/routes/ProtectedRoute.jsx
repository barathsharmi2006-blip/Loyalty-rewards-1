import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) {
    const roleParam = roles && roles.includes('ADMIN') ? '?role=ADMIN' : '';
    return <Navigate to={`/login${roleParam}`} replace />;
  }
  if (roles && !roles.includes(user.role)) return <Navigate to="/403" replace />;
  return children;
}
