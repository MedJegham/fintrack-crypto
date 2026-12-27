import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api';
import HoldingsTable from '../components/HoldingsTable';
import StatCard from '../components/StatCard';
import Message from '../components/Message';

function PortfolioDetail() {
  const { id } = useParams(); // id lu dans l'URL /portfolios/:id
  const [portfolio, setPortfolio] = useState(null);
  const [assets, setAssets] = useState([]);
  const [assetId, setAssetId] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const portfolioRes = await api.get(`/portfolios/${id}`);
      const assetsRes = await api.get('/assets');
      setPortfolio(portfolioRes.data);
      setName(portfolioRes.data.name);
      setAssets(assetsRes.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // Relancé si l'id de l'URL change
  useEffect(() => {
    loadData();
  }, [id]);

  const handleRename = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.put(`/portfolios/${id}`, { name });
      loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/portfolios/${id}/assets`, { assetId });
      setAssetId('');
      loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleRemove = async (idToRemove) => {
    setError('');
    try {
      await api.delete(`/portfolios/${id}/assets/${idToRemove}`);
      loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (!portfolio) {
    return error ? <Message type="error" text={error} /> : <p>Chargement...</p>;
  }

  // On propose seulement les cryptos qui ne sont pas encore dans le portefeuille
  const available = assets.filter((a) => !portfolio.holdings.some((h) => h.asset._id === a._id));

  return (
    <>
      <Link to="/portfolios">← Retour aux portefeuilles</Link>
      <h1>{portfolio.name}</h1>
      <Message type="error" text={error} />
      <div className="stats">
        <StatCard title="Valeur du portefeuille" value={`${portfolio.totalValue.toFixed(2)} $`} />
        <StatCard title="Cryptomonnaies suivies" value={portfolio.holdings.length} />
      </div>

      <section className="card">
        <h2>Contenu</h2>
        <HoldingsTable holdings={portfolio.holdings} onRemove={handleRemove} />
        <p className="hint">Pour changer une quantité, enregistrez un achat ou une vente dans <Link to="/transactions">Transactions</Link>.</p>
      </section>

      <div className="grid">
        <form className="card inline-form" onSubmit={handleAdd}>
          <div>
            <label htmlFor="asset">Ajouter une cryptomonnaie</label>
            <select id="asset" value={assetId} onChange={(e) => setAssetId(e.target.value)} required>
              <option value="">-- Choisir --</option>
              {available.map((a) => (
                <option key={a._id} value={a._id}>{a.name} ({a.symbol})</option>
              ))}
            </select>
          </div>
          <button className="btn">Ajouter</button>
        </form>
        <form className="card inline-form" onSubmit={handleRename}>
          <div>
            <label htmlFor="name">Renommer le portefeuille</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <button className="btn">Renommer</button>
        </form>
      </div>
    </>
  );
}

export default PortfolioDetail;
