// Tableau de transactions, utilisé par le tableau de bord et l'historique
function TransactionTable({ transactions, onDelete }) {
  if (transactions.length === 0) {
    return <p className="empty">Aucune transaction pour le moment.</p>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Crypto</th>
            <th>Portefeuille</th>
            <th>Quantité</th>
            <th>Prix unitaire</th>
            <th>Total</th>
            {onDelete && <th>Action</th>}
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <tr key={t._id}>
              <td>{new Date(t.date).toLocaleDateString('fr-FR')}</td>
              <td>
                <span className={t.type === 'BUY' ? 'badge buy' : 'badge sell'}>
                  {t.type === 'BUY' ? 'Achat' : 'Vente'}
                </span>
              </td>
              <td>{t.asset.symbol}</td>
              <td>{t.portfolio.name}</td>
              <td>{t.quantity}</td>
              <td>{t.price.toFixed(2)} $</td>
              <td>{(t.quantity * t.price).toFixed(2)} $</td>
              {onDelete && (
                <td>
                  <button className="btn-danger" onClick={() => onDelete(t._id)}>Supprimer</button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionTable;
