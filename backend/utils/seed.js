import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';

// Setup dotenv path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const seedDatabase = async () => {
  try {
    // Connect to database
    console.log('Connecting to database for seeding...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/banking_db');
    console.log('Connected to MongoDB.');

    // 1. Clean existing collections
    console.log('Cleaning existing database collections...');
    await User.deleteMany({});
    await Transaction.deleteMany({});
    console.log('Collections cleared.');

    // 2. Create users
    console.log('Creating seed users...');
    
    // Admin User
    const adminUser = new User({
      name: 'System Administrator',
      email: 'admin@bank.com',
      password: 'admin123', // Will be hashed by pre-save hook
      accountNumber: '99999999',
      balance: 100000,
      role: 'admin'
    });
    await adminUser.save();

    // User 1
    const johnUser = new User({
      name: 'John Doe',
      email: 'john@bank.com',
      password: 'password123', // Will be hashed by pre-save hook
      accountNumber: '11111111',
      balance: 5000,
      role: 'user'
    });
    await johnUser.save();

    // User 2
    const janeUser = new User({
      name: 'Jane Smith',
      email: 'jane@bank.com',
      password: 'password123',
      accountNumber: '22222222',
      balance: 8500,
      role: 'user'
    });
    await janeUser.save();

    // User 3
    const bobUser = new User({
      name: 'Bob Johnson',
      email: 'bob@bank.com',
      password: 'password123',
      accountNumber: '33333333',
      balance: 1200,
      role: 'user'
    });
    await bobUser.save();

    console.log('Users created successfully.');

    // 3. Create Transactions
    console.log('Creating transaction logs...');

    const transactions = [
      // John Deposit
      {
        transactionId: 'TXN100000000001',
        senderAccount: 'SYSTEM_CASH',
        receiverAccount: '11111111',
        amount: 2000,
        type: 'deposit',
        status: 'success',
        description: 'Opening Cash Deposit',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) // 5 days ago
      },
      // Jane Deposit
      {
        transactionId: 'TXN100000000002',
        senderAccount: 'SYSTEM_CASH',
        receiverAccount: '22222222',
        amount: 5000,
        type: 'deposit',
        status: 'success',
        description: 'Atm Deposit',
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) // 4 days ago
      },
      // John to Jane Transfer
      {
        transactionId: 'TXN100000000003',
        senderAccount: '11111111',
        receiverAccount: '22222222',
        amount: 1500,
        type: 'transfer',
        status: 'success',
        description: 'Rent Payment',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3 days ago
      },
      // Jane to Bob Transfer
      {
        transactionId: 'TXN100000000004',
        senderAccount: '22222222',
        receiverAccount: '33333333',
        amount: 300,
        type: 'transfer',
        status: 'success',
        description: 'Dinner Split',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
      },
      // Bob Withdrawal
      {
        transactionId: 'TXN100000000005',
        senderAccount: '33333333',
        receiverAccount: 'SYSTEM_CASH',
        amount: 200,
        type: 'withdraw',
        status: 'success',
        description: 'Cash Out ATM',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
      },
      // John Failed Transfer (Insufficient balance trial)
      {
        transactionId: 'TXN100000000006',
        senderAccount: '11111111',
        receiverAccount: '22222222',
        amount: 100000,
        type: 'transfer',
        status: 'failed',
        description: 'Car Purchase - Insufficient Funds',
        createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000) // 12 hours ago
      }
    ];

    await Transaction.insertMany(transactions);
    console.log('Transactions created successfully.');

    console.log('Database seeded successfully!');
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding database error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
