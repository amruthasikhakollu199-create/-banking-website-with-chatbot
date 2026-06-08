import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownLeft, 
  CreditCard, 
  Activity, 
  Calendar,
  ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user, token, refreshUser, apiUrl } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ income: 0, expense: 0 });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        await refreshUser(); // Get latest balance

        const res = await fetch(`${apiUrl}/transactions/history`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();

        if (data.success) {
          setTransactions(data.transactions);
          calculateStats(data.transactions, user?.accountNumber);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [token, apiUrl]);

  const calculateStats = (txs, userAcc) => {
    let inc = 0;
    let exp = 0;

    txs.forEach((tx) => {
      if (tx.status !== 'success') return;

      if (tx.type === 'deposit') {
        inc += tx.amount;
      } else if (tx.type === 'withdraw') {
        exp += tx.amount;
      } else if (tx.type === 'transfer') {
        if (tx.senderAccount === userAcc) {
          exp += tx.amount;
        } else if (tx.receiverAccount === userAcc) {
          inc += tx.amount;
        }
      }
    });

    setStats({ income: inc, expense: exp });
  };

  // Helper to generate coordinates for the SVG Balance History Chart
  const generateChartPath = () => {
    if (transactions.length === 0) return { linePath: '', areaPath: '', points: [] };

    // Work forward in time: reverse transaction array to go chronological
    const chronoTxs = [...transactions].filter(t => t.status === 'success').reverse();
    
    // Start with a base balance (e.g. current balance minus sum of net updates)
    let runningBalance = user?.balance || 1000;
    
    // We walk backwards to find starting balance
    chronoTxs.forEach((tx) => {
      const isSender = tx.senderAccount === user?.accountNumber;
      if (tx.type === 'deposit') {
        // went up, so going backward it was lower
        runningBalance -= tx.amount;
      } else if (tx.type === 'withdraw') {
        runningBalance += tx.amount;
      } else if (tx.type === 'transfer') {
        if (isSender) {
          runningBalance += tx.amount;
        } else {
          runningBalance -= tx.amount;
        }
      }
    });

    // Now walk forward to populate data points
    const pointsData = [];
    let currentBal = runningBalance;
    
    // First point
    pointsData.push({ balance: currentBal, date: 'Start' });

    chronoTxs.forEach((tx) => {
      const isSender = tx.senderAccount === user?.accountNumber;
      if (tx.type === 'deposit') {
        currentBal += tx.amount;
      } else if (tx.type === 'withdraw') {
        currentBal -= tx.amount;
      } else if (tx.type === 'transfer') {
        if (isSender) {
          currentBal -= tx.amount;
        } else {
          currentBal += tx.amount;
        }
      }
      pointsData.push({
        balance: currentBal,
        date: new Date(tx.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      });
    });

    // If only 1 point, add a dummy one
    if (pointsData.length === 1) {
      pointsData.push({ balance: user?.balance || 1000, date: 'Today' });
    }

    // Chart dimensions
    const width = 800;
    const height = 180;
    const padding = 20;

    const balances = pointsData.map(p => p.balance);
    const minBal = Math.min(...balances) * 0.95;
    const maxBal = Math.max(...balances) * 1.05;
    const balRange = maxBal - minBal || 1;

    const xStep = (width - padding * 2) / (pointsData.length - 1);
    
    const coords = pointsData.map((p, index) => {
      const x = padding + index * xStep;
      const y = height - padding - ((p.balance - minBal) / balRange) * (height - padding * 2);
      return { x, y, balance: p.balance, date: p.date };
    });

    let linePath = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 1; i < coords.length; i++) {
      linePath += ` L ${coords[i].x} ${coords[i].y}`;
    }

    const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height - padding} L ${coords[0].x} ${height - padding} Z`;

    return { linePath, areaPath, points: coords };
  };

  const { linePath, areaPath, points } = generateChartPath();
  const recentTxs = transactions.slice(0, 5);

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
      {/* Upper Overview Metrics */}
      <div className="dashboard-grid">
        {/* Total Balance Card */}
        <div className="stat-card glass-panel">
          <div className="stat-card-accent-bar blue"></div>
          <div className="stat-card-header">
            <span>Available Balance</span>
            <DollarSign size={20} style={{ color: 'var(--accent-blue)' }} />
          </div>
          <div className="stat-card-value">${user?.balance?.toFixed(2)}</div>
          <div className="stat-card-change up">
            <Activity size={14} />
            <span>Active Account Status</span>
          </div>
        </div>

        {/* Total Income Card */}
        <div className="stat-card glass-panel">
          <div className="stat-card-accent-bar success"></div>
          <div className="stat-card-header">
            <span>Total Inflow (Income)</span>
            <ArrowDownLeft size={20} style={{ color: 'var(--status-success)' }} />
          </div>
          <div className="stat-card-value">${stats.income.toFixed(2)}</div>
          <div className="stat-card-change up">
            <span>Deposits & incoming transfers</span>
          </div>
        </div>

        {/* Total Expenses Card */}
        <div className="stat-card glass-panel">
          <div className="stat-card-accent-bar failed"></div>
          <div className="stat-card-header">
            <span>Total Outflow (Expenses)</span>
            <ArrowUpRight size={20} style={{ color: 'var(--status-failed)' }} />
          </div>
          <div className="stat-card-value">${stats.expense.toFixed(2)}</div>
          <div className="stat-card-change down">
            <span>Withdrawals & outgoing transfers</span>
          </div>
        </div>

        {/* Account Details Card */}
        <div className="stat-card glass-panel">
          <div className="stat-card-accent-bar gold"></div>
          <div className="stat-card-header">
            <span>Corporate Account Info</span>
            <CreditCard size={20} style={{ color: 'var(--accent-gold)' }} />
          </div>
          <div className="stat-card-value" style={{ fontSize: '1.4rem', margin: '0.4rem 0 0.8rem 0' }}>
            {user?.accountNumber}
          </div>
          <div className="stat-card-change" style={{ color: 'var(--text-secondary)' }}>
            <Calendar size={14} />
            <span>Registered: {new Date(user?.createdAt || Date.now()).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* SVG Sparkline Chart */}
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div className="chart-container">
          <div className="chart-header">
            <div>
              <h3 style={{ fontSize: '1.25rem' }}>Balance Analytics Timeline</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Real-time balance fluctuations based on client transactions</p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.8rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--accent-blue)' }}></span>
                Asset Balance ($)
              </span>
            </div>
          </div>
          
          <div className="chart-svg-wrapper">
            {points.length > 0 ? (
              <svg viewBox="0 0 800 180" width="100%" height="100%" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent-blue)" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="var(--accent-blue)" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Horizontal gridlines */}
                <line x1="20" y1="20" x2="780" y2="20" className="chart-grid-line" />
                <line x1="20" y1="90" x2="780" y2="90" className="chart-grid-line" />
                <line x1="20" y1="160" x2="780" y2="160" className="chart-grid-line" />
                
                {/* Paths */}
                <path d={areaPath} className="chart-area" />
                <path d={linePath} className="chart-line" />
                
                {/* Data point dots */}
                {points.map((pt, idx) => (
                  <circle
                    key={idx}
                    cx={pt.x}
                    cy={pt.y}
                    r="5"
                    className="chart-dot"
                  >
                    <title>{`${pt.date}: $${pt.balance.toFixed(2)}`}</title>
                  </circle>
                ))}
              </svg>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-secondary)' }}>
                No transaction data available yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem' }}>Recent Client Activity</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Your latest deposits, withdrawals, and peer-to-peer transfers</p>
          </div>
          <Link to="/history" style={{ display: 'flex', alignItems: 'center', fontSize: '0.9rem', fontWeight: '600' }}>
            <span>View All Statement Logs</span>
            <ChevronRight size={16} />
          </Link>
        </div>

        {recentTxs.length > 0 ? (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Recipient / Sender</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentTxs.map((tx) => {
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
                      <td style={{ fontWeight: '700', color: isSender || tx.type === 'withdraw' ? 'var(--status-failed)' : 'var(--status-success)' }}>
                        {isSender || tx.type === 'withdraw' ? '-' : '+'}${tx.amount.toFixed(2)}
                      </td>
                      <td>{new Date(tx.createdAt).toLocaleDateString()}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>
                        {tx.type === 'transfer' 
                          ? (isSender ? `To: ${tx.receiverAccount}` : `From: ${tx.senderAccount}`) 
                          : 'Self Agent'}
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
          <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)' }}>
            No recent transaction history logs found.
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
