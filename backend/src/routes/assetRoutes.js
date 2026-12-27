const express = require('express');
const {
  getAssets,
  getAssetById,
  createAsset,
  updateAsset,
  deleteAsset
} = require('../controllers/assetController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

const router = express.Router();

// Lecture : tout utilisateur connecté
router.get('/', protect, getAssets);
router.get('/:id', protect, getAssetById);

// Écriture : administrateur uniquement
router.post('/', protect, adminOnly, createAsset);
router.put('/:id', protect, adminOnly, updateAsset);
router.delete('/:id', protect, adminOnly, deleteAsset);

module.exports = router;
