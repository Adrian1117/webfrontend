import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppLayout from './AppLayout';

export default function ProtectedRoute({ children, rolesPermitidos }) {
  const { usuario } = useAuth();

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (rolesPermitidos && !rolesPermitidos.includes(usuario.role)) {
    return (
      <AppLayout>
        <div className="empty-state">
          <h3>No tienes acceso a esta sección</h3>
          <p>Tu rol actual ({usuario.role}) no tiene permiso para ver esta página.</p>
        </div>
      </AppLayout>
    );
  }

  return <AppLayout>{children}</AppLayout>;
}
