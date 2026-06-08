import express from 'express';
import crypto from 'crypto';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Helper to generate a unique transaction ID
const generateTransactionId = () => {
  return 'TXN' + crypto.randomBytes(6).toString('hex').toUpperCase();
};

// @desc    Deposit money
// @route   POST /api/transactions/deposit
// @access  Private
router.post('/deposit', protect, async (req, res) => {
  try {
    const { amount, description } = req.body;

    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Please provide a valid deposit amount greater than zero' });
    }

    const depositAmount = parseFloat(amount);
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Update user balance
    user.balance += depositAmount;
    await user.save();

    // Create transaction record
    const transaction = await Transaction.create({
      transactionId: generateTransactionId(),
      senderAccount: 'SYSTEM_CASH',
      receiverAccount: user.accountNumber,
      amount: depositAmount,
      type: 'deposit',
      status: 'success',
      description: description || 'Cash Deposit',
    });

    res.status(201).json({
      success: true,
      message: `Successfully deposited $${depositAmount.toFixed(2)}`,
      balance: user.balance,
      transaction,
    });
  } catch (error) {
    console.error('Deposit error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Withdraw money
// @route   POST /api/transactions/withdraw
// @access  Private
router.post('/withdraw', protect, async (req, res) => {
  try {
    const { amount, description } = req.body;

    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Please provide a valid withdrawal amount greater than zero' });
    }

    const withdrawAmount = parseFloat(amount);
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check balance
    if (user.balance < withdrawAmount) {
      // Create a failed transaction record for logging
      await Transaction.create({
        transactionId: generateTransactionId(),
        senderAccount: user.accountNumber,
        receiverAccount: 'SYSTEM_CASH',
        amount: withdrawAmount,
        type: 'withdraw',
        status: 'failed',
        description: (description || 'Cash Withdrawal') + ' - Failed: Insufficient funds',
      });

      return res.status(400).json({ success: false, message: 'Insufficient funds for this withdrawal' });
    }

    // Update user balance
    user.balance -= withdrawAmount;
    await user.save();

    // Create transaction record
    const transaction = await Transaction.create({
      transactionId: generateTransactionId(),
      senderAccount: user.accountNumber,
      receiverAccount: 'SYSTEM_CASH',
      amount: withdrawAmount,
      type: 'withdraw',
      status: 'success',
      description: description || 'Cash Withdrawal',
    });

    res.status(201).json({
      success: true,
      message: `Successfully withdrew $${withdrawAmount.toFixed(2)}`,
      balance: user.balance,
      transaction,
    });
  } catch (error) {
    console.error('Withdrawal error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Transfer money to another account
// @route   POST /api/transactions/transfer
// @access  Private
router.post('/transfer', protect, async (req, res) => {
  try {
    const { receiverAccount, amount, description } = req.body;

    if (!receiverAccount || !amount || isNaN(amount) || parseFloat(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Please provide a valid receiver account and transfer amount' });
    }

    const transferAmount = parseFloat(amount);
    const sender = await User.findById(req.user._id);

    if (!sender) {
      return res.status(404).json({ success: false, message: 'Sender not found' });
    }

    // Prevent transferring to self
    if (sender.accountNumber === receiverAccount) {
      return res.status(400).json({ success: false, message: 'Cannot transfer money to your own account' });
    }

    // Check if sender has enough balance
    if (sender.balance < transferAmount) {
      // Log failed transaction
      await Transaction.create({
        transactionId: generateTransactionId(),
        senderAccount: sender.accountNumber,
        receiverAccount: receiverAccount,
        amount: transferAmount,
        type: 'transfer',
        status: 'failed',
        description: (description || 'Account Transfer') + ' - Failed: Insufficient funds',
      });

      return res.status(400).json({ success: false, message: 'Insufficient funds for this transfer' });
    }

    // Find receiver
    const receiver = await User.findOne({ accountNumber: receiverAccount });
    if (!receiver) {
      return res.status(404).json({ success: false, message: 'Recipient account number does not exist' });
    }

    // Perform transfer (Atomic update simulation)
    sender.balance -= transferAmount;
    await sender.save();

    receiver.balance += transferAmount;
    await receiver.save();

    // Create success transaction record
    const transaction = await Transaction.create({
      transactionId: generateTransactionId(),
      senderAccount: sender.accountNumber,
      receiverAccount: receiver.accountNumber,
      amount: transferAmount,
      type: 'transfer',
      status: 'success',
      description: description || `Transfer to ${receiver.name}`,
    });

    res.status(201).json({
      success: true,
      message: `Successfully transferred $${transferAmount.toFixed(2)} to ${receiver.name}`,
      balance: sender.balance,
      transaction,
    });
  } catch (error) {
    console.error('Transfer error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get transaction history of current user
// @route   GET /api/transactions/history
// @access  Private
router.get('/history', protect, async (req, res) => {
  try {
    const userAccount = req.user.accountNumber;

    // Retrieve all transactions where current user is sender or receiver
    const transactions = await Transaction.find({
      $or: [
        { senderAccount: userAccount },
        { receiverAccount: userAccount }
      ]
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    console.error('Fetch transaction history error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
