// Tableau des cryptos avec quantité et valeur.
// onRemove est facultatif : le bouton apparaît seulement s'il est fourni.
function HoldingsTable({ holdings, onRemove }) {
  if (holdings.length === 0) {
    return <p className="empty">Aucune cryptomonnaie pour le moment.</p>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Crypto</th>
            <th>Quantité</th>
            <th>Prix actuel</th>
            <th>Valeur</th>
            {onRemove && <th>Action</th>}
          </tr>
        </thead>
        <tbody>
          {holdings.map((h) => (
            <tr key={h.asset._id}>
              <td>{h.asset.name} <strong>({h.asset.symbol})</strong></td>
              <td>{h.quantity}</td>
              <td>{h.asset.currentPrice.toFixed(2)} $</td>
              <td>{h.value.toFixed(2)} $</td>
              {onRemove && (
                <td>
                  <button className="btn-danger" onClick={() => onRemove(h.asset._id)}>Retirer</button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default HoldingsTable;
