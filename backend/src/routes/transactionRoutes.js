const express = require('express');
const {
  getTransactions,
  getTransactionById,
  createTransaction,
  deleteTransaction
} = require('../controllers/transactionController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', protect, getTransactions);
router.get('/:id', protect, getTransactionById);
router.post('/', protect, createTransaction);
router.delete('/:id', protect, deleteTransaction);

module.exports = router;
