import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Sans session, l'utilisateur est renvoyé vers la page de connexion
function ProtectedRoute({ children }) {
  const { token, user } = useSelector((state) => state.auth);
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default ProtectedRoute;
