import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api';
import Message from '../components/Message';

const emptyForm = { name: '', symbol: '', currentPrice: '', description: '' };

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [assets, setAssets] = useState([]);
  const [form, setForm] = useState(emptyForm);
  // null = mode ajout, sinon id de la crypto en cours de modification
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const usersRes = await api.get('/users');
      const assetsRes = await api.get('/assets');
      setUsers(usersRes.data);
      setAssets(assetsRes.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleEdit = (asset) => {
    setEditingId(asset._id);
    setForm({
      name: asset.name,
      symbol: asset.symbol,
      currentPrice: asset.currentPrice,
      description: asset.description || ''
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  // Le même formulaire sert à ajouter (POST) et à modifier (PUT)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const body = { ...form, currentPrice: Number(form.currentPrice) };
      if (editingId) {
        await api.put(`/assets/${editingId}`, body);
        setSuccess('Cryptomonnaie modifiée');
      } else {
        await api.post('/assets', body);
        setSuccess('Cryptomonnaie ajoutée');
      }
      handleCancel();
      loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette cryptomonnaie ?')) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/assets/${id}`);
      setSuccess('Cryptomonnaie supprimée');
      if (id === editingId) handleCancel();
      loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <p>Chargement...</p>;

  return (
    <>
      <h1>Administration</h1>
      <Message type="error" text={error} />
      <Message type="success" text={success} />

      <form className="card" onSubmit={handleSubmit}>
        <h2>{editingId ? 'Modifier la cryptomonnaie' : 'Ajouter une cryptomonnaie'}</h2>
        <div className="form-grid">
          <div>
            <label htmlFor="name">Nom</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div>
            <label htmlFor="symbol">Symbole</label>
            <input id="symbol" name="symbol" value={form.symbol} onChange={handleChange} required />
          </div>
          <div>
            <label htmlFor="currentPrice">Prix actuel ($)</label>
            <input id="currentPrice" name="currentPrice" type="number" step="any" min="0" value={form.currentPrice} onChange={handleChange} required />
          </div>
          <div>
            <label htmlFor="description">Description</label>
            <input id="description" name="description" value={form.description} onChange={handleChange} />
          </div>
        </div>
        <div className="actions">
          <button className="btn">{editingId ? 'Enregistrer' : 'Ajouter'}</button>
          {editingId && <button type="button" className="btn-light" onClick={handleCancel}>Annuler</button>}
        </div>
      </form>

      <section className="card">
        <h2>Cryptomonnaies ({assets.length})</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Nom</th><th>Symbole</th><th>Prix actuel</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a._id}>
                  <td>{a.name}</td>
                  <td><strong>{a.symbol}</strong></td>
                  <td>{a.currentPrice.toFixed(2)} $</td>
                  <td>
                    <div className="actions">
                      <button className="btn-light" onClick={() => handleEdit(a)}>Modifier</button>
                      <button className="btn-danger" onClick={() => handleDelete(a._id)}>Supprimer</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Utilisateurs ({users.length})</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Nom</th><th>Email</th><th>Rôle</th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export default AdminDashboard;
