const Portfolio = require('../models/portfolioModel');
const Asset = require('../models/assetModel');
const Transaction = require('../models/transactionModel');
const { calculateQuantity, calculateHoldings, calculateTotal } = require('../utils/holdings');
const handleError = require('../utils/errorHandler');

// Cherche un portefeuille par id ET par propriétaire :
// celui d'un autre utilisateur est donc "introuvable" (404)
const findMyPortfolio = (req) => Portfolio.findOne({ _id: req.params.id, user: req.user._id });

// GET /api/portfolios
const getPortfolios = async (req, res) => {
  try {
    const portfolios = await Portfolio.find({ user: req.user._id }).populate('assets');
    res.status(200).json(portfolios);
  } catch (err) {
    handleError(res, err);
  }
};

// GET /api/portfolios/:id : le portefeuille avec quantités et valeurs
const getPortfolioById = async (req, res) => {
  try {
    const portfolio = await findMyPortfolio(req).populate('assets');
    if (!portfolio) {
      return res.status(404).json({ message: 'Portefeuille introuvable' });
    }

    const transactions = await Transaction.find({ portfolio: portfolio._id });
    const holdings = calculateHoldings(transactions, portfolio.assets);
    const totalValue = calculateTotal(holdings);

    res.status(200).json({ _id: portfolio._id, name: portfolio.name, holdings, totalValue });
  } catch (err) {
    handleError(res, err);
  }
};

// POST /api/portfolios
const createPortfolio = async (req, res) => {
  try {
    const { name } = req.body || {};
    // Le propriétaire vient du jeton, jamais du corps de la requête
    const portfolio = await Portfolio.create({ name, user: req.user._id, assets: [] });
    res.status(201).json(portfolio);
  } catch (err) {
    handleError(res, err);
  }
};

// PUT /api/portfolios/:id : renommer
const updatePortfolio = async (req, res) => {
  try {
    const { name } = req.body || {};
    const portfolio = await findMyPortfolio(req);
    if (!portfolio) {
      return res.status(404).json({ message: 'Portefeuille introuvable' });
    }
    portfolio.name = name;
    await portfolio.save();
    res.status(200).json(portfolio);
  } catch (err) {
    handleError(res, err);
  }
};

// DELETE /api/portfolios/:id
const deletePortfolio = async (req, res) => {
  try {
    const portfolio = await findMyPortfolio(req);
    if (!portfolio) {
      return res.status(404).json({ message: 'Portefeuille introuvable' });
    }
    const hasTransaction = await Transaction.findOne({ portfolio: portfolio._id });
    if (hasTransaction) {
      return res.status(400).json({ message: 'Suppression impossible : ce portefeuille contient des transactions' });
    }
    await Portfolio.findByIdAndDelete(portfolio._id);
    res.status(200).json({ message: 'Portefeuille supprimé' });
  } catch (err) {
    handleError(res, err);
  }
};

// POST /api/portfolios/:id/assets : ajoute une crypto (relation N:N)
const addAsset = async (req, res) => {
  try {
    const { assetId } = req.body || {};
    const portfolio = await findMyPortfolio(req);
    if (!portfolio) {
      return res.status(404).json({ message: 'Portefeuille introuvable' });
    }
    const asset = await Asset.findById(assetId);
    if (!asset) {
      return res.status(404).json({ message: 'Cryptomonnaie introuvable' });
    }

    const alreadyAdded = portfolio.assets.some((id) => id.toString() === asset._id.toString());
    if (alreadyAdded) {
      return res.status(409).json({ message: 'Cette cryptomonnaie est déjà dans le portefeuille' });
    }

    portfolio.assets.push(asset._id);
    await portfolio.save();
    const populated = await portfolio.populate('assets');
    res.status(200).json(populated);
  } catch (err) {
    handleError(res, err);
  }
};

// DELETE /api/portfolios/:id/assets/:assetId : retire une crypto
const removeAsset = async (req, res) => {
  try {
    const { assetId } = req.params;
    const portfolio = await findMyPortfolio(req);
    if (!portfolio) {
      return res.status(404).json({ message: 'Portefeuille introuvable' });
    }

    const transactions = await Transaction.find({ portfolio: portfolio._id });
    if (calculateQuantity(transactions, assetId) > 0) {
      return res.status(400).json({ message: 'Retrait impossible : vous détenez encore cette cryptomonnaie' });
    }

    portfolio.assets = portfolio.assets.filter((id) => id.toString() !== assetId);
    await portfolio.save();
    const populated = await portfolio.populate('assets');
    res.status(200).json(populated);
  } catch (err) {
    handleError(res, err);
  }
};

module.exports = {
  getPortfolios,
  getPortfolioById,
  createPortfolio,
  updatePortfolio,
  deletePortfolio,
  addAsset,
  removeAsset
};
