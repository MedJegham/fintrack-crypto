const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Le nom est obligatoire'],
      trim: true
    },
    symbol: {
      type: String,
      required: [true, 'Le symbole est obligatoire'],
      unique: true,
      uppercase: true,
      trim: true
    },
    // Prix actuel, modifié à la main par l'administrateur
    currentPrice: {
      type: Number,
      required: [true, 'Le prix est obligatoire'],
      min: [0.00000001, 'Le prix doit être positif'],
      max: [1000000000, 'Le prix est trop grand']
    },
    description: {
      type: String,
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Asset', assetSchema);
