const Asset = require('../models/assetModel');
const Portfolio = require('../models/portfolioModel');
const Transaction = require('../models/transactionModel');
const handleError = require('../utils/errorHandler');

// GET /api/assets
const getAssets = async (req, res) => {
  try {
    const assets = await Asset.find();
    res.status(200).json(assets);
  } catch (err) {
    handleError(res, err);
  }
};

// GET /api/assets/:id
const getAssetById = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ message: 'Cryptomonnaie introuvable' });
    }
    res.status(200).json(asset);
  } catch (err) {
    handleError(res, err);
  }
};

// POST /api/assets (admin)
const createAsset = async (req, res) => {
  try {
    const { name, symbol, currentPrice, description } = req.body || {};
    const asset = await Asset.create({ name, symbol, currentPrice, description });
    res.status(201).json(asset);
  } catch (err) {
    handleError(res, err);
  }
};

// PUT /api/assets/:id (admin)
const updateAsset = async (req, res) => {
  try {
    const { name, symbol, currentPrice, description } = req.body || {};
    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ message: 'Cryptomonnaie introuvable' });
    }

    if (name !== undefined) asset.name = name;
    if (symbol !== undefined) asset.symbol = symbol;
    if (currentPrice !== undefined) asset.currentPrice = currentPrice;
    if (description !== undefined) asset.description = description;
    // save() vérifie à nouveau toutes les règles du schéma
    await asset.save();

    res.status(200).json(asset);
  } catch (err) {
    handleError(res, err);
  }
};

// DELETE /api/assets/:id (admin)
const deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ message: 'Cryptomonnaie introuvable' });
    }

    // Intégrité : on ne supprime pas une crypto encore utilisée ailleurs
    const usedInPortfolio = await Portfolio.findOne({ assets: asset._id });
    const usedInTransaction = await Transaction.findOne({ asset: asset._id });
    if (usedInPortfolio || usedInTransaction) {
      return res.status(400).json({ message: 'Suppression impossible : cette cryptomonnaie est utilisée' });
    }

    await Asset.findByIdAndDelete(asset._id);
    res.status(200).json({ message: 'Cryptomonnaie supprimée' });
  } catch (err) {
    handleError(res, err);
  }
};

module.exports = { getAssets, getAssetById, createAsset, updateAsset, deleteAsset };
