// Carte du tableau de bord : un titre et un chiffre
function StatCard({ title, value }) {
  return (
    <div className="card stat-card">
      <p className="stat-title">{title}</p>
      <p className="stat-value">{value}</p>
    </div>
  );
}

export default StatCard;
