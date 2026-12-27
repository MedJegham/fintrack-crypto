import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api, { getErrorMessage } from '../services/api';
import { loginSuccess } from '../redux/authSlice';
import Message from '../components/Message';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const token = useSelector((state) => state.auth.token);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Déjà connecté : inutile d'afficher le formulaire
  if (token) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault(); // empêche le rechargement de la page
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      dispatch(loginSuccess(res.data));
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>FinTrack Crypto</h1>
        <p className="subtitle">Connectez-vous à votre compte</p>
        <Message type="error" text={error} />
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label htmlFor="password">Mot de passe</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button className="btn" disabled={loading}>{loading ? 'Connexion...' : 'Se connecter'}</button>
        <p>Pas de compte ? <Link to="/register">S'inscrire</Link></p>
      </form>
    </div>
  );
}

export default Login;
