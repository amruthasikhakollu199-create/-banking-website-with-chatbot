import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Search, Filter, History, Info } from 'lucide-react';

const TransactionHistory = () => {
  const { user, token, apiUrl } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(`${apiUrl}/transactions/history`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          setTransactions(data.transactions);
          setFilteredTransactions(data.transactions);
        }
      } catch (err) {
        console.error('Error fetching transaction history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [token, apiUrl]);

  // Apply filters on query or type selection changes
  useEffect(() => {
    let result = [...transactions];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(tx => 
        tx.transactionId.toLowerCase().includes(q) || 
        (tx.description && tx.description.toLowerCase().includes(q))
      );
    }

    if (typeFilter !== 'all') {
      result = result.filter(tx => tx.type === typeFilter);
    }

    setFilteredTransactions(result);
  }, [searchQuery, typeFilter, transactions]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="typing-indicator" style={{ background: 'transparent', border: 'none' }}>
          <div className="typing-dot" style={{ width: '12px', height: '12px' }}></div>
          <div className="typing-dot" style={{ width: '12px', height: '12px' }}></div>
          <div className="typing-dot" style={{ width: '12px', height: '12px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Search and Filters Header */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '1.5rem', 
          marginBottom: '2rem', 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: '1rem', 
          alignItems: 'center', 
          justifyContent: 'space-between' 
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <History style={{ color: 'var(--accent-blue)' }} />
          <h3 style={{ fontSize: '1.15rem' }}>Search Ledger Records</h3>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', flex: 1, justifyContent: 'flex-end', maxWidth: '800px' }}>
          {/* Search Bar */}
          <div style={{ position: 'relative', flex: 1, minWidth: '220px', maxWidth: '350px' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search Transaction ID or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '2.5rem' }}
            />
            <Search 
              size={18} 
              style={{ 
                position: 'absolute', 
                left: '0.85rem', 
                top: '50%', 
                transform: 'translateY(-50%)', 
                color: 'var(--text-secondary)' 
              }} 
            />
          </div>

          {/* Type Dropdown Filter */}
          <div style={{ position: 'relative', minWidth: '180px' }}>
            <select
              className="form-control"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              style={{ paddingLeft: '2.5rem', appearance: 'none' }}
            >
              <option value="all">All Statements</option>
              <option value="deposit">Deposits</option>
              <option value="withdraw">Withdrawals</option>
              <option value="transfer">Transfers</option>
            </select>
            <Filter 
              size={18} 
              style={{ 
                position: 'absolute', 
                left: '0.85rem', 
                top: '50%', 
                transform: 'translateY(-50%)', 
                color: 'var(--text-secondary)',
                pointerEvents: 'none'
              }} 
            />
          </div>
        </div>
      </div>

      {/* Main Ledger Table */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        {filteredTransactions.length > 0 ? (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Type</th>
                  <th>Reference Info</th>
                  <th>Date & Time</th>
                  <th>Associated Account</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => {
                  const isSender = tx.senderAccount === user?.accountNumber;
                  let txTypeLabel = tx.type;
                  let styleClass = 'badge-deposit';
                  
                  if (tx.type === 'withdraw') {
                    txTypeLabel = 'Withdrawal';
                    styleClass = 'badge-withdraw';
                  } else if (tx.type === 'transfer') {
                    txTypeLabel = isSender ? 'Transfer Out' : 'Transfer In';
                    styleClass = isSender ? 'badge-withdraw' : 'badge-deposit';
                  } else {
                    txTypeLabel = 'Deposit';
                  }

                  return (
                    <tr key={tx._id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{tx.transactionId}</td>
                      <td>
                        <span className={`badge ${styleClass}`}>{txTypeLabel}</span>
                      </td>
                      <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {tx.description || 'N/A'}
                      </td>
                      <td>
                        {new Date(tx.createdAt).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                        {tx.type === 'transfer' 
                          ? (isSender ? `To: ${tx.receiverAccount}` : `From: ${tx.senderAccount}`) 
                          : 'Self-ATM'}
                      </td>
                      <td 
                        style={{ 
                          fontWeight: '700', 
                          color: isSender || tx.type === 'withdraw' ? 'var(--status-failed)' : 'var(--status-success)' 
                        }}
                      >
                        {isSender || tx.type === 'withdraw' ? '-' : '+'}${tx.amount.toFixed(2)}
                      </td>
                      <td>
                        <span className={`badge ${tx.status === 'success' ? 'badge-success' : 'badge-failed'}`}>
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-secondary)' }}>
            <Info size={32} style={{ marginBottom: '1rem', color: 'var(--text-muted)' }} />
            <p>No transaction logs matched your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;
