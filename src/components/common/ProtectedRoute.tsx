import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from 'app/hooks';

type ProtectedRouteProps = {
  requiredRole?: 'user' | 'admin';
};

const ProtectedRoute = ({ requiredRole }: ProtectedRouteProps) => {
  const { user, token } = useAppSelector((state) => state.auth);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // في token بس اليوزر لسه بيتحمّل
  if (!user) {
    return <div style={{ textAlign: 'center', padding: '4rem' }}>Loading...</div>;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;