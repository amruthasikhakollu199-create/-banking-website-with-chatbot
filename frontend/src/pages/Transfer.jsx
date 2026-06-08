import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ArrowUpRight, ShieldCheck, ShieldAlert, UserCheck } from 'lucide-react';

const Transfer = () => {
  const { user, token, refreshUser, apiUrl } = useAuth();
  const [receiverAccount, setReceiverAccount] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverError, setReceiverError] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  // Search recipient when account number length matches 8 digits
  useEffect(() => {
    const searchRecipient = async () => {
      if (receiverAccount.length === 8) {
        setReceiverError('');
        setReceiverName('');

        if (receiverAccount === user.accountNumber) {
          setReceiverError('Cannot transfer to your own account.');
          return;
        }

        try {
          const res = await fetch(`${apiUrl}/users/search?accountNumber=${receiverAccount}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const data = await res.json();

          if (data.success) {
            setReceiverName(data.user.name);
          } else {
            setReceiverError(data.message || 'Recipient account not found.');
          }
        } catch (err) {
          setReceiverError('Error connecting to recipient registry.');
        }
      } else {
        setReceiverName('');
        setReceiverError('');
      }
    };

    searchRecipient();
  }, [receiverAccount, token, apiUrl, user.accountNumber]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (receiverAccount.length !== 8) {
      setMessage({ type: 'danger', text: 'Recipient account number must be exactly 8 digits.' });
      return;
    }

    if (receiverError) {
      setMessage({ type: 'danger', text: 'Please resolve the recipient validation issue first.' });
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setMessage({ type: 'danger', text: 'Please enter a valid amount greater than zero.' });
      return;
    }

    if (numAmount > user.balance) {
      setMessage({ type: 'danger', text: 'Insufficient funds for this transfer.' });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${apiUrl}/transactions/transfer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          receiverAccount,
          amount: numAmount,
          description: description || `Transfer to ${receiverName || 'Client'}`
        }),
      });

      const data = await res.json();

      if (data.success) {
        setMessage({ type: 'success', text: data.message });
        setReceiverAccount('');
        setReceiverName('');
        setAmount('');
        setDescription('');
        await refreshUser();
      } else {
        setMessage({ type: 'danger', text: data.message || 'Transfer failed.' });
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
        <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ArrowUpRight style={{ color: 'var(--accent-blue)' }} />
          <span>Send Money Transfer</span>
        </h3>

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
          <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>Available Balance: </span>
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

        <form onSubmit={handleSubmit}>
          {/* Recipient Account Number */}
          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label">Recipient Account Number (8 Digits)</label>
            <input
              type="text"
              maxLength={8}
              className="form-control"
              placeholder="e.g. 22222222"
              value={receiverAccount}
              onChange={(e) => setReceiverAccount(e.target.value.replace(/\D/g, ''))} // numbers only
              required
            />
            
            {/* Recipient Check Indicator */}
            {receiverName && (
              <div 
                style={{ 
                  marginTop: '0.5rem', 
                  fontSize: '0.85rem', 
                  color: 'var(--status-success)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.35rem',
                  fontWeight: '600' 
                }}
              >
                <UserCheck size={16} />
                <span>Verified Recipient: {receiverName}</span>
              </div>
            )}
            
            {receiverError && (
              <div 
                style={{ 
                  marginTop: '0.5rem', 
                  fontSize: '0.85rem', 
                  color: 'var(--status-failed)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.35rem',
                  fontWeight: '600'
                }}
              >
                <ShieldAlert size={16} />
                <span>{receiverError}</span>
              </div>
            )}
          </div>

          {/* Amount */}
          <div className="form-group">
            <label className="form-label">Transfer Amount ($)</label>
            <input
              type="number"
              step="0.01"
              className="form-control"
              placeholder="e.g. 500.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Reference Note / Description</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Monthly Rent Payment"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loading || receiverAccount.length !== 8 || !!receiverError} 
            style={{ marginTop: '1rem' }}
          >
            <ArrowUpRight size={18} />
            {loading ? 'Executing Wire Transfer...' : 'Execute Wire Transfer'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Transfer;
