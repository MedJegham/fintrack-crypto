import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api, { getErrorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import HoldingsTable from '../components/HoldingsTable';
import TransactionTable from '../components/TransactionTable';
import Message from '../components/Message';

function Dashboard() {
  const user = useSelector((state) => state.auth.user);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  // [] : exécuté une seule fois, à l'ouverture de la page
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await api.get('/dashboard');
        setData(res.data);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };
    loadDashboard();
  }, []);

  if (error) return <Message type="error" text={error} />;
  if (!data) return <p>Chargement...</p>;

  return (
    <>
      <h1>Bonjour {user.name}</h1>
      <div className="stats">
        <StatCard title="Valeur totale" value={`${data.totalValue.toFixed(2)} $`} />
        <StatCard title="Cryptomonnaies détenues" value={data.cryptoCount} />
        <StatCard title="Transactions" value={data.transactionCount} />
      </div>
      <section className="card">
        <h2>Mes cryptomonnaies</h2>
        <HoldingsTable holdings={data.holdings} />
      </section>
      <section className="card">
        <h2>Transactions récentes</h2>
        <TransactionTable transactions={data.recentTransactions} />
      </section>
    </>
  );
}

export default Dashboard;
