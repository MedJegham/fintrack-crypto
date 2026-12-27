const Transaction = require('../models/transactionModel');
const Portfolio = require('../models/portfolioModel');
const { roundQuantity, calculateQuantity } = require('../utils/holdings');
const handleError = require('../utils/errorHandler');

// GET /api/transactions : l'historique, de la plus récente à la plus ancienne
const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id })
      .sort({ date: -1 })
      .populate('asset', 'name symbol')
      .populate('portfolio', 'name');
    res.status(200).json(transactions);
  } catch (err) {
    handleError(res, err);
  }
};

// GET /api/transactions/:id
const getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user._id })
      .populate('asset', 'name symbol')
      .populate('portfolio', 'name');
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction introuvable' });
    }
    res.status(200).json(transaction);
  } catch (err) {
    handleError(res, err);
  }
};

// POST /api/transactions : enregistre un achat (BUY) ou une vente (SELL)
const createTransaction = async (req, res) => {
  try {
    const { portfolioId, assetId, type } = req.body || {};
    if (!portfolioId || !assetId || !type) {
      return res.status(400).json({ message: 'Portefeuille, cryptomonnaie et type requis' });
    }

    // 1. Quantité et prix doivent être des nombres positifs
    const quantity = roundQuantity(Number(req.body.quantity));
    const price = Number(req.body.price);
    // !(x > 0) refuse aussi NaN, obtenu quand le texte n'est pas un nombre
    if (!(quantity > 0) || !(price > 0)) {
      return res.status(400).json({ message: 'La quantité et le prix doivent être positifs' });
    }

    // 2. Le portefeuille doit appartenir à l'utilisateur connecté
    const portfolio = await Portfolio.findOne({ _id: portfolioId, user: req.user._id });
    if (!portfolio) {
      return res.status(404).json({ message: 'Portefeuille introuvable' });
    }

    // 3. La crypto doit déjà être dans ce portefeuille
    const isInPortfolio = portfolio.assets.some((id) => id.toString() === assetId);
    if (!isInPortfolio) {
      return res.status(400).json({ message: "Ajoutez d'abord cette cryptomonnaie au portefeuille" });
    }

    // 4. On ne peut pas vendre plus que ce que l'on détient
    if (type === 'SELL') {
      const previous = await Transaction.find({ portfolio: portfolio._id });
      const owned = calculateQuantity(previous, assetId);
      if (quantity > owned) {
        return res.status(400).json({ message: `Vente impossible : vous détenez seulement ${owned}` });
      }
    }

    const transaction = await Transaction.create({
      user: req.user._id,
      portfolio: portfolio._id,
      asset: assetId,
      type,
      quantity,
      price
    });
    res.status(201).json(transaction);
  } catch (err) {
    handleError(res, err);
  }
};

// DELETE /api/transactions/:id
const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction introuvable' });
    }

    // On calcule la quantité qui resterait sans cette transaction
    const all = await Transaction.find({ portfolio: transaction.portfolio });
    const others = all.filter((t) => t._id.toString() !== transaction._id.toString());
    const remaining = calculateQuantity(others, transaction.asset);
    if (remaining < 0) {
      return res.status(400).json({ message: 'Suppression impossible : la quantité détenue deviendrait négative' });
    }

    // Si la crypto a été retirée du portefeuille, elle ne doit pas redevenir détenue
    const portfolio = await Portfolio.findById(transaction.portfolio);
    const isInPortfolio = portfolio.assets.some((id) => id.toString() === transaction.asset.toString());
    if (remaining > 0 && !isInPortfolio) {
      return res.status(400).json({ message: "Remettez d'abord cette cryptomonnaie dans le portefeuille" });
    }

    await Transaction.findByIdAndDelete(transaction._id);
    res.status(200).json({ message: 'Transaction supprimée' });
  } catch (err) {
    handleError(res, err);
  }
};

module.exports = { getTransactions, getTransactionById, createTransaction, deleteTransaction };
