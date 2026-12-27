const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    portfolio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Portfolio',
      required: [true, 'Le portefeuille est obligatoire']
    },
    asset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
      required: [true, 'La cryptomonnaie est obligatoire']
    },
    type: {
      type: String,
      required: [true, 'Le type est obligatoire'],
      enum: {
        values: ['BUY', 'SELL'],
        message: 'Le type doit être BUY ou SELL'
      }
    },
    quantity: {
      type: Number,
      required: [true, 'La quantité est obligatoire'],
      min: [0.00000001, 'La quantité doit être positive'],
      max: [1000000000, 'La quantité est trop grande']
    },
    // Prix unitaire au moment de l'opération (ne change plus ensuite)
    price: {
      type: Number,
      required: [true, 'Le prix est obligatoire'],
      min: [0.00000001, 'Le prix doit être positif'],
      max: [1000000000, 'Le prix est trop grand']
    },
    date: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
