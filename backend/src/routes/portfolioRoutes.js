const express = require('express');
const {
  getPortfolios,
  getPortfolioById,
  createPortfolio,
  updatePortfolio,
  deletePortfolio,
  addAsset,
  removeAsset
} = require('../controllers/portfolioController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', protect, getPortfolios);
router.get('/:id', protect, getPortfolioById);
router.post('/', protect, createPortfolio);
router.put('/:id', protect, updatePortfolio);
router.delete('/:id', protect, deletePortfolio);

// Relation N:N : ajouter ou retirer une crypto
router.post('/:id/assets', protect, addAsset);
router.delete('/:id/assets/:assetId', protect, removeAsset);

module.exports = router;
