import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api';
import Message from '../components/Message';

function Cryptos() {
  const [assets, setAssets] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAssets = async () => {
      try {
        const res = await api.get('/assets');
        setAssets(res.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadAssets();
  }, []);

  if (loading) return <p>Chargement...</p>;

  // Liste filtrée à chaque affichage, selon le texte recherché
  const filtered = assets.filter((a) =>
    `${a.name} ${a.symbol}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <h1>Cryptomonnaies</h1>
      <Message type="error" text={error} />
      <section className="card">
        <label htmlFor="search">Rechercher</label>
        <input id="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nom ou symbole" />
        {filtered.length === 0 ? (
          <p className="empty">Aucune cryptomonnaie trouvée.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Nom</th><th>Symbole</th><th>Prix actuel</th><th>Description</th></tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a._id}>
                    <td>{a.name}</td>
                    <td><strong>{a.symbol}</strong></td>
                    <td>{a.currentPrice.toFixed(2)} $</td>
                    <td>{a.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="hint">Les prix sont mis à jour manuellement par l'administrateur.</p>
      </section>
    </>
  );
}

export default Cryptos;
