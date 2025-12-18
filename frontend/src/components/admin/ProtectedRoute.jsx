import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function ProtectedRoute() {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Cargando...</p>
        </div>
      </div>
    );
  }
  
  if (!user) {
    // Redirigir a login, guardando la ubicación actual
    return <Navigate to="/gestion/login" state={{ from: location }} replace />;
  }
  
  if (!isAdmin) {
    // Usuario autenticado pero no es admin
    return <Navigate to="/" replace />;
  }
  
  return <Outlet />;
}
