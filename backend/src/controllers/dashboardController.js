const Asset = require('../models/assetModel');
const Transaction = require('../models/transactionModel');
const { calculateHoldings, calculateTotal } = require('../utils/holdings');
const handleError = require('../utils/errorHandler');

// GET /api/dashboard : résumé de tous les portefeuilles de l'utilisateur
const getDashboard = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id });
    const assets = await Asset.find();

    // On garde seulement les cryptos réellement détenues
    const holdings = calculateHoldings(transactions, assets).filter((h) => h.quantity > 0);

    const history = await Transaction.find({ user: req.user._id })
      .sort({ date: -1 })
      .populate('asset', 'name symbol')
      .populate('portfolio', 'name');

    res.status(200).json({
      totalValue: calculateTotal(holdings),
      cryptoCount: holdings.length,
      transactionCount: transactions.length,
      holdings,
      // Les 5 premières de la liste triée = les 5 plus récentes
      recentTransactions: history.filter((t, index) => index < 5)
    });
  } catch (err) {
    handleError(res, err);
  }
};

module.exports = { getDashboard };
