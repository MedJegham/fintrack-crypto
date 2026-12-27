import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api';
import Message from '../components/Message';

function Profile() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ phone: '', country: '', bio: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await api.get('/profile');
        setUser(res.data.user);
        // || '' : un champ contrôlé ne doit jamais valoir undefined
        setForm({
          phone: res.data.phone || '',
          country: res.data.country || '',
          bio: res.data.bio || ''
        });
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };
    loadProfile();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.put('/profile', form);
      setSuccess('Profil enregistré');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (!user) {
    return error ? <Message type="error" text={error} /> : <p>Chargement...</p>;
  }

  return (
    <>
      <h1>Mon profil</h1>
      <Message type="error" text={error} />
      <Message type="success" text={success} />
      <section className="card">
        <h2>Compte</h2>
        <p>Nom : <strong>{user.name}</strong></p>
        <p>Email : <strong>{user.email}</strong></p>
        <p>Rôle : <strong>{user.role === 'admin' ? 'Administrateur' : 'Utilisateur'}</strong></p>
      </section>
      <form className="card" onSubmit={handleSubmit}>
        <h2>Informations personnelles</h2>
        <label htmlFor="phone">Téléphone (8 chiffres)</label>
        <input id="phone" name="phone" value={form.phone} onChange={handleChange} />
        <label htmlFor="country">Pays</label>
        <input id="country" name="country" value={form.country} onChange={handleChange} />
        <label htmlFor="bio">Bio (200 caractères maximum)</label>
        <textarea id="bio" name="bio" rows="3" maxLength="200" value={form.bio} onChange={handleChange} />
        <button className="btn">Enregistrer</button>
      </form>
    </>
  );
}

export default Profile;
