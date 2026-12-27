import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1>404</h1>
        <p>Cette page n'existe pas.</p>
        <Link className="btn" to="/">Retour à l'accueil</Link>
      </div>
    </div>
  );
}

export default NotFound;
