import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api';
import TransactionTable from '../components/TransactionTable';
import Message from '../components/Message';

const emptyForm = { portfolioId: '', assetId: '', type: 'BUY', quantity: '', price: '' };

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [portfolios, setPortfolios] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const transactionsRes = await api.get('/transactions');
      const portfoliosRes = await api.get('/portfolios');
      setTransactions(transactionsRes.data);
      setPortfolios(portfoliosRes.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Cryptos du portefeuille choisi (liste vide si aucun choix)
  const selectedPortfolio = portfolios.find((p) => p._id === form.portfolioId);
  const assets = selectedPortfolio ? selectedPortfolio.assets : [];

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Changer de portefeuille efface la crypto choisie avant
  const handlePortfolioChange = (e) => {
    setForm({ ...form, portfolioId: e.target.value, assetId: '', price: '' });
  };

  // Choisir une crypto propose son prix actuel (modifiable)
  const handleAssetChange = (e) => {
    const asset = assets.find((a) => a._id === e.target.value);
    setForm({ ...form, assetId: e.target.value, price: asset ? asset.currentPrice : '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      // Les champs d'un formulaire sont du texte : on les convertit en nombres
      await api.post('/transactions', {
        ...form,
        quantity: Number(form.quantity),
        price: Number(form.price)
      });
      setSuccess('Transaction enregistrée');
      setForm(emptyForm);
      loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette transaction ?')) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/transactions/${id}`);
      setSuccess('Transaction supprimée');
      loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <p>Chargement...</p>;

  return (
    <>
      <h1>Transactions</h1>
      <Message type="error" text={error} />
      <Message type="success" text={success} />

      <form className="card" onSubmit={handleSubmit}>
        <h2>Nouvelle transaction</h2>
        <div className="form-grid">
          <div>
            <label htmlFor="type">Type</label>
            <select id="type" name="type" value={form.type} onChange={handleChange}>
              <option value="BUY">Achat</option>
              <option value="SELL">Vente</option>
            </select>
          </div>
          <div>
            <label htmlFor="portfolioId">Portefeuille</label>
            <select id="portfolioId" value={form.portfolioId} onChange={handlePortfolioChange} required>
              <option value="">-- Choisir --</option>
              {portfolios.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="assetId">Cryptomonnaie</label>
            <select id="assetId" value={form.assetId} onChange={handleAssetChange} required>
              <option value="">-- Choisir --</option>
              {assets.map((a) => <option key={a._id} value={a._id}>{a.name} ({a.symbol})</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="quantity">Quantité</label>
            <input id="quantity" name="quantity" type="number" step="any" min="0" value={form.quantity} onChange={handleChange} required />
          </div>
          <div>
            <label htmlFor="price">Prix unitaire ($)</label>
            <input id="price" name="price" type="number" step="any" min="0" value={form.price} onChange={handleChange} required />
          </div>
        </div>
        {selectedPortfolio && assets.length === 0 && (
          <p className="hint">Ce portefeuille est vide : ajoutez-y d'abord une cryptomonnaie.</p>
        )}
        <button className="btn">Enregistrer</button>
      </form>

      <section className="card">
        <h2>Historique</h2>
        <TransactionTable transactions={transactions} onDelete={handleDelete} />
      </section>
    </>
  );
}

export default Transactions;
