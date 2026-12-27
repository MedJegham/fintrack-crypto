import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api, { getErrorMessage } from '../services/api';
import { loginSuccess } from '../redux/authSlice';
import Message from '../components/Message';

function Register() {
  // Un seul objet pour les trois champs du formulaire
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const token = useSelector((state) => state.auth.token);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  if (token) return <Navigate to="/" replace />;

  // [e.target.name] : modifie le champ qui porte ce nom, garde les autres
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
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
        <p className="subtitle">Créez votre compte</p>
        <Message type="error" text={error} />
        <label htmlFor="name">Nom</label>
        <input id="name" name="name" value={form.name} onChange={handleChange} required />
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
        <label htmlFor="password">Mot de passe (6 caractères minimum)</label>
        <input id="password" name="password" type="password" value={form.password} onChange={handleChange} required />
        <button className="btn" disabled={loading}>{loading ? 'Création...' : "S'inscrire"}</button>
        <p>Déjà un compte ? <Link to="/login">Se connecter</Link></p>
      </form>
    </div>
  );
}

export default Register;
