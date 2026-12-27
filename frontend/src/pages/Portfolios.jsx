import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api';
import Message from '../components/Message';

function Portfolios() {
  const [portfolios, setPortfolios] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadPortfolios = async () => {
    try {
      const res = await api.get('/portfolios');
      setPortfolios(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortfolios();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/portfolios', { name });
      setName('');
      loadPortfolios(); // relit la liste à jour
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce portefeuille ?')) return;
    setError('');
    try {
      await api.delete(`/portfolios/${id}`);
      loadPortfolios();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <p>Chargement...</p>;

  return (
    <>
      <h1>Mes portefeuilles</h1>
      <Message type="error" text={error} />
      <form className="card inline-form" onSubmit={handleCreate}>
        <div>
          <label htmlFor="name">Nouveau portefeuille</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex : Long terme" required />
        </div>
        <button className="btn">Créer</button>
      </form>

      {portfolios.length === 0 && <p className="empty">Vous n'avez pas encore de portefeuille.</p>}
      <div className="grid">
        {portfolios.map((p) => (
          <div className="card" key={p._id}>
            <h2>{p.name}</h2>
            <p>{p.assets.length > 0 ? p.assets.map((a) => a.symbol).join(', ') : 'Aucune crypto'}</p>
            <div className="actions">
              <Link className="btn" to={`/portfolios/${p._id}`}>Voir le détail</Link>
              <button className="btn-danger" onClick={() => handleDelete(p._id)}>Supprimer</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default Portfolios;
