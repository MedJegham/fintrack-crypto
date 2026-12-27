const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Le nom du portefeuille est obligatoire'],
      trim: true
    },
    // Relation 1:N : un utilisateur possède plusieurs portefeuilles
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    // Relation N:N : tableau de références vers les cryptomonnaies
    assets: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Asset' }]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Portfolio', portfolioSchema);
