import express from 'express';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import { protect } from '../middleware/auth.js';
import { admin } from '../middleware/admin.js';

const router = express.Router();

// Apply admin protection to all routes in this file
router.use(protect, admin);

// @desc    Get all users with search capability
// @route   GET /api/admin/users
// @access  Private/Admin
router.get('/users', async (req, res) => {
  try {
    const { query } = req.query;
    let searchCriteria = {};

    if (query) {
      searchCriteria = {
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { email: { $regex: query, $options: 'i' } },
          { accountNumber: { $regex: query, $options: 'i' } }
        ]
      };
    }

    const users = await User.find(searchCriteria).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error('Admin get users error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get all system-wide transactions with filtering
// @route   GET /api/admin/transactions
// @access  Private/Admin
router.get('/transactions', async (req, res) => {
  try {
    const { type, status } = req.query;
    let filter = {};

    if (type) filter.type = type;
    if (status) filter.status = status;

    const transactions = await Transaction.find(filter).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    console.error('Admin get transactions error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get aggregated banking analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
router.get('/analytics', async (req, res) => {
  try {
    // 1. Total users (excluding admins, or total users)
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });

    // 2. Sum of all user balances
    const balanceStats = await User.aggregate([
      { $match: { role: 'user' } },
      { $group: { _id: null, totalBalance: { $sum: '$balance' } } }
    ]);
    const totalSystemBalance = balanceStats[0]?.totalBalance || 0;

    // 3. Transactions count
    const totalTransactions = await Transaction.countDocuments();

    // 4. Summarized transactional volume by type
    const volumeByType = await Transaction.aggregate([
      { $match: { status: 'success' } },
      { $group: { _id: '$type', totalAmount: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);

    const stats = {
      deposit: { total: 0, count: 0 },
      withdraw: { total: 0, count: 0 },
      transfer: { total: 0, count: 0 }
    };

    volumeByType.forEach(item => {
      if (stats[item._id]) {
        stats[item._id].total = item.totalAmount;
        stats[item._id].count = item.count;
      }
    });

    // 5. Recent 10 transactions across the entire system
    const recentTransactions = await Transaction.find()
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      analytics: {
        totalUsers,
        totalAdmins,
        totalSystemBalance,
        totalTransactions,
        volume: stats,
        recentTransactions,
      }
    });
  } catch (error) {
    console.error('Admin analytics error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
