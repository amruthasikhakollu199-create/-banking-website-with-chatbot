import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  transactionId: {
    type: String,
    required: true,
    unique: true,
  },
  senderAccount: {
    type: String,
    required: function() {
      // Required for transfers and withdrawals
      return this.type === 'transfer' || this.type === 'withdraw';
    },
  },
  receiverAccount: {
    type: String,
    required: function() {
      // Required for transfers and deposits
      return this.type === 'transfer' || this.type === 'deposit';
    },
  },
  amount: {
    type: Number,
    required: [true, 'Please provide an amount'],
    min: [0.01, 'Amount must be greater than zero'],
  },
  type: {
    type: String,
    enum: ['deposit', 'withdraw', 'transfer'],
    required: true,
  },
  status: {
    type: String,
    enum: ['success', 'failed'],
    default: 'success',
  },
  description: {
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction;
