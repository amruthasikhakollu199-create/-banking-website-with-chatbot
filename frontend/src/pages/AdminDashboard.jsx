import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  DollarSign, 
  BarChart3, 
  Activity, 
  Search, 
  Filter, 
  ShieldAlert,
  ArrowUpDown
} from 'lucide-react';

const AdminDashboard = () => {
  const { token, apiUrl } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Tab control inside admin dashboard: 'analytics', 'users', 'transactions'
  const [activeSubTab, setActiveSubTab] = useState('analytics');
  
  // Transaction type filter
  const [txTypeFilter, setTxTypeFilter] = useState('all');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch global analytics
      const analyticsRes = await fetch(`${apiUrl}/admin/analytics`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const analyticsData = await analyticsRes.json();

      // Fetch users
      const usersRes = await fetch(`${apiUrl}/admin/users?query=${searchQuery}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const usersData = await usersRes.json();

      // Fetch transactions
      const txRes = await fetch(`${apiUrl}/admin/transactions${txTypeFilter !== 'all' ? `?type=${txTypeFilter}` : ''}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const txData = await txRes.json();

      if (analyticsData.success && usersData.success && txData.success) {
        setAnalytics(analyticsData.analytics);
        setUsers(usersData.users);
        setTransactions(txData.transactions);
      } else {
        setError('Failed to fetch complete administrative audit records.');
      }
    } catch (err) {
      setError('Connection failure. Verify administrative privileges.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [token, apiUrl, txTypeFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAdminData();
  };

  if (loading && !analytics) {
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
      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '2rem' }}>
          <ShieldAlert size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Admin Sub Tabs */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '0.75rem', 
          marginBottom: '2rem', 
          display: 'flex', 
          gap: '0.75rem',
          flexWrap: 'wrap'
        }}
      >
        <button
          className={`btn ${activeSubTab === 'analytics' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveSubTab('analytics')}
          style={{ width: 'auto', flex: 1 }}
        >
          <BarChart3 size={16} />
          <span>System Analytics</span>
        </button>
        <button
          className={`btn ${activeSubTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveSubTab('users')}
          style={{ width: 'auto', flex: 1 }}
        >
          <Users size={16} />
          <span>Client Registry ({users.length})</span>
        </button>
        <button
          className={`btn ${activeSubTab === 'transactions' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveSubTab('transactions')}
          style={{ width: 'auto', flex: 1 }}
        >
          <Activity size={16} />
          <span>System Audits ({transactions.length})</span>
        </button>
      </div>

      {/* RENDER ANALYTICS TAB */}
      {activeSubTab === 'analytics' && analytics && (
        <div>
          {/* Top Metrics Cards */}
          <div className="dashboard-grid">
            <div className="stat-card glass-panel">
              <div className="stat-card-accent-bar blue"></div>
              <div className="stat-card-header">
                <span>Active Client Profiles</span>
                <Users size={20} style={{ color: 'var(--accent-blue)' }} />
              </div>
              <div className="stat-card-value">{analytics.totalUsers}</div>
              <div className="stat-card-change" style={{ color: 'var(--text-secondary)' }}>
                <span>Registered system users</span>
              </div>
            </div>

            <div className="stat-card glass-panel">
              <div className="stat-card-accent-bar gold"></div>
              <div className="stat-card-header">
                <span>Total Asset Holdings</span>
                <DollarSign size={20} style={{ color: 'var(--accent-gold)' }} />
              </div>
              <div className="stat-card-value">${analytics.totalSystemBalance.toFixed(2)}</div>
              <div className="stat-card-change up">
                <span>Sum of all user balances</span>
              </div>
            </div>

            <div className="stat-card glass-panel">
              <div className="stat-card-accent-bar success"></div>
              <div className="stat-card-header">
                <span>Total Audit Count</span>
                <Activity size={20} style={{ color: 'var(--status-success)' }} />
              </div>
              <div className="stat-card-value">{analytics.totalTransactions}</div>
              <div className="stat-card-change" style={{ color: 'var(--text-secondary)' }}>
                <span>Transactions executed</span>
              </div>
            </div>
          </div>

          {/* Volume Breakdown Panels */}
          <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
            {/* Volume Chart */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem' }}>Transaction Volumetric Summary</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Deposit Inflows */}
                <div>
                  <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                    <span>Inflow Cash Deposits</span>
                    <span style={{ fontWeight: '600' }}>
                      ${analytics.volume.deposit.total.toFixed(2)} ({analytics.volume.deposit.count} txs)
                    </span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        height: '100%', 
                        background: 'var(--status-success)', 
                        width: `${Math.min(100, (analytics.volume.deposit.total / (analytics.totalSystemBalance || 1)) * 100)}%` 
                      }}
                    ></div>
                  </div>
                </div>

                {/* Withdraw Outflows */}
                <div>
                  <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                    <span>ATM Cash Withdrawals</span>
                    <span style={{ fontWeight: '600' }}>
                      ${analytics.volume.withdraw.total.toFixed(2)} ({analytics.volume.withdraw.count} txs)
                    </span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        height: '100%', 
                        background: 'var(--accent-gold)', 
                        width: `${Math.min(100, (analytics.volume.withdraw.total / (analytics.totalSystemBalance || 1)) * 100)}%` 
                      }}
                    ></div>
                  </div>
                </div>

                {/* Internal Wire Transfers */}
                <div>
                  <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                    <span>P2P Internal Transfers</span>
                    <span style={{ fontWeight: '600' }}>
                      ${analytics.volume.transfer.total.toFixed(2)} ({analytics.volume.transfer.count} txs)
                    </span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        height: '100%', 
                        background: 'var(--accent-blue)', 
                        width: `${Math.min(100, (analytics.volume.transfer.total / (analytics.totalSystemBalance || 1)) * 100)}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Global Logs */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem' }}>Recent System Events</h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {analytics.recentTransactions.slice(0, 5).map((tx) => (
                  <li 
                    key={tx._id} 
                    style={{ 
                      paddingBottom: '0.85rem', 
                      borderBottom: '1px solid var(--border-color)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.85rem'
                    }}
                  >
                    <div>
                      <span style={{ fontFamily: 'monospace', fontWeight: '700', color: 'var(--accent-blue)' }}>
                        {tx.transactionId}
                      </span>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '0.15rem' }}>
                        {tx.type.toUpperCase()} | {tx.senderAccount} → {tx.receiverAccount}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontWeight: '700', color: tx.status === 'success' ? 'var(--text-primary)' : 'var(--status-failed)' }}>
                        ${tx.amount.toFixed(2)}
                      </span>
                      <span 
                        className={`badge ${tx.status === 'success' ? 'badge-success' : 'badge-failed'}`}
                        style={{ fontSize: '0.65rem', padding: '0.15rem 0.4rem', marginLeft: '0.5rem' }}
                      >
                        {tx.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* RENDER CLIENTS REGISTRY TAB */}
      {activeSubTab === 'users' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          {/* User Search Bar */}
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <input
                type="text"
                className="form-control"
                placeholder="Search clients by name, email, or account number..."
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
            <button type="submit" className="btn btn-primary" style={{ width: 'auto', padding: '0.85rem 2rem' }}>
              Query
            </button>
          </form>

          {users.length > 0 ? (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Email Address</th>
                    <th>Account Number</th>
                    <th>Account Balance</th>
                    <th>Role Privilege</th>
                    <th>Registration Date</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((client) => (
                    <tr key={client._id}>
                      <td style={{ fontWeight: '600' }}>{client.name}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{client.email}</td>
                      <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{client.accountNumber || 'PENDING'}</td>
                      <td style={{ fontWeight: '700', color: 'var(--accent-blue)' }}>${client.balance.toFixed(2)}</td>
                      <td>
                        <span 
                          className="badge" 
                          style={{ 
                            backgroundColor: client.role === 'admin' ? 'hsla(42, 100%, 53%, 0.15)' : 'var(--bg-tertiary)',
                            color: client.role === 'admin' ? 'var(--accent-gold)' : 'var(--text-secondary)' 
                          }}
                        >
                          {client.role.toUpperCase()}
                        </span>
                      </td>
                      <td>{new Date(client.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-secondary)' }}>
              No clients found matching the query criteria.
            </div>
          )}
        </div>
      )}

      {/* RENDER SYSTEM AUDITS TAB */}
      {activeSubTab === 'transactions' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          {/* Transaction Filters */}
          <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem' }}>System Ledger Audits</h3>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <Filter size={16} style={{ color: 'var(--text-secondary)' }} />
              <select
                className="form-control"
                value={txTypeFilter}
                onChange={(e) => setTxTypeFilter(e.target.value)}
                style={{ width: '180px' }}
              >
                <option value="all">All Audit Logs</option>
                <option value="deposit">Deposits Only</option>
                <option value="withdraw">Withdrawals Only</option>
                <option value="transfer">Transfers Only</option>
              </select>
            </div>
          </div>

          {transactions.length > 0 ? (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Audit ID</th>
                    <th>Type</th>
                    <th>Sender Acc</th>
                    <th>Receiver Acc</th>
                    <th>Amount</th>
                    <th>Reference Note</th>
                    <th>Timestamp</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx._id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{tx.transactionId}</td>
                      <td>
                        <span 
                          className={`badge ${
                            tx.type === 'deposit' ? 'badge-deposit' : tx.type === 'withdraw' ? 'badge-withdraw' : 'badge-transfer'
                          }`}
                        >
                          {tx.type.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'monospace' }}>{tx.senderAccount}</td>
                      <td style={{ fontFamily: 'monospace' }}>{tx.receiverAccount}</td>
                      <td style={{ fontWeight: '700' }}>${tx.amount.toFixed(2)}</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{tx.description || 'N/A'}</td>
                      <td>{new Date(tx.createdAt).toLocaleString()}</td>
                      <td>
                        <span className={`badge ${tx.status === 'success' ? 'badge-success' : 'badge-failed'}`}>
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-secondary)' }}>
              No audit logs matched the specified filters.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
