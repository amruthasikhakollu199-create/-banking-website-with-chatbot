import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ArrowDownLeft, ArrowUpRight, ShieldCheck, ShieldAlert } from 'lucide-react';

const DepositWithdraw = () => {
  const { user, token, refreshUser, apiUrl } = useAuth();
  const [activeTab, setActiveTab] = useState('deposit'); // 'deposit' or 'withdraw'
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setMessage({ type: 'danger', text: 'Please enter a valid amount greater than zero.' });
      return;
    }

    if (activeTab === 'withdraw' && numAmount > user.balance) {
      setMessage({ type: 'danger', text: 'Insufficient funds for this withdrawal.' });
      return;
    }

    setLoading(true);

    try {
      const endpoint = activeTab === 'deposit' ? 'deposit' : 'withdraw';
      const res = await fetch(`${apiUrl}/transactions/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount: numAmount, description }),
      });

      const data = await res.json();

      if (data.success) {
        setMessage({ type: 'success', text: data.message });
        setAmount('');
        setDescription('');
        await refreshUser(); // sync balance immediately
      } else {
        setMessage({ type: 'danger', text: data.message || 'Transaction failed.' });
      }
    } catch (err) {
      setMessage({ type: 'danger', text: 'Connection failed. Please check your network.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '650px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        {/* Tab Selection */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '2rem' }}>
          <button
            onClick={() => {
              setActiveTab('deposit');
              setMessage({ type: '', text: '' });
            }}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              padding: '1rem',
              color: activeTab === 'deposit' ? 'var(--text-primary)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'deposit' ? '2px solid var(--accent-blue)' : 'none',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
            }}
          >
            <ArrowDownLeft size={18} style={{ color: activeTab === 'deposit' ? 'var(--accent-blue)' : 'inherit' }} />
            <span>Deposit Cash</span>
          </button>
          
          <button
            onClick={() => {
              setActiveTab('withdraw');
              setMessage({ type: '', text: '' });
            }}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              padding: '1rem',
              color: activeTab === 'withdraw' ? 'var(--text-primary)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'withdraw' ? '2px solid var(--accent-blue)' : 'none',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
            }}
          >
            <ArrowUpRight size={18} style={{ color: activeTab === 'withdraw' ? 'var(--accent-blue)' : 'inherit' }} />
            <span>Withdraw Cash</span>
          </button>
        </div>

        {/* Info Box */}
        <div
          style={{
            padding: '1rem',
            backgroundColor: 'var(--bg-tertiary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            marginBottom: '1.5rem',
          }}
        >
          <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>Account Balance: </span>
          <span style={{ fontSize: '1.15rem', color: 'var(--accent-blue)', fontWeight: '700' }}>
            ${user?.balance?.toFixed(2)}
          </span>
        </div>

        {/* Alert Notifications */}
        {message.text && (
          <div className={`alert alert-${message.type}`}>
            {message.type === 'success' ? <ShieldCheck size={20} /> : <ShieldAlert size={20} />}
            <span>{message.text}</span>
          </div>
        )}

        {/* Operation Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Transaction Amount ($)</label>
            <input
              type="number"
              step="0.01"
              className="form-control"
              placeholder="e.g. 250.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Reference Note / Description</label>
            <input
              type="text"
              className="form-control"
              placeholder={activeTab === 'deposit' ? 'e.g. Salary Deposit' : 'e.g. ATM Cash Out'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
            {activeTab === 'deposit' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
            {loading ? 'Processing Transaction...' : activeTab === 'deposit' ? 'Confirm Deposit' : 'Confirm Withdrawal'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DepositWithdraw;
