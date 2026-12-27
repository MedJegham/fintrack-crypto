// Garde 8 décimales : en JavaScript 0.7 + 0.1 donne 0.7999999999999999
const roundQuantity = (value) => Number(value.toFixed(8));

// Quantité détenue d'une crypto = total des achats - total des ventes
const calculateQuantity = (transactions, assetId) => {
  const total = transactions
    .filter((t) => t.asset.toString() === assetId.toString())
    .reduce((sum, t) => (t.type === 'BUY' ? sum + t.quantity : sum - t.quantity), 0);
  return roundQuantity(total);
};

// Pour chaque crypto : la quantité détenue et sa valeur au prix actuel
const calculateHoldings = (transactions, assets) => {
  return assets.map((asset) => {
    const quantity = calculateQuantity(transactions, asset._id);
    return { asset, quantity, value: quantity * asset.currentPrice };
  });
};

// Additionne la valeur de toutes les cryptos détenues
const calculateTotal = (holdings) => holdings.reduce((sum, h) => sum + h.value, 0);

module.exports = { roundQuantity, calculateQuantity, calculateHoldings, calculateTotal };
