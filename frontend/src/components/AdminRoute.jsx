import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Confort d'affichage : la vraie sécurité est adminOnly, côté serveur
function AdminRoute({ children }) {
  const user = useSelector((state) => state.auth.user);
  if (user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default AdminRoute;
