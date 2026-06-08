import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import DepositWithdraw from './pages/DepositWithdraw';
import Transfer from './pages/Transfer';
import TransactionHistory from './pages/TransactionHistory';
import AdminDashboard from './pages/AdminDashboard';

// Client-side protected route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div className="typing-indicator" style={{ background: 'transparent', border: 'none' }}>
          <div className="typing-dot" style={{ width: '12px', height: '12px' }}></div>
          <div className="typing-dot" style={{ width: '12px', height: '12px' }}></div>
          <div className="typing-dot" style={{ width: '12px', height: '12px' }}></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Admin-only protected route wrapper
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div className="typing-indicator" style={{ background: 'transparent', border: 'none' }}>
          <div className="typing-dot" style={{ width: '12px', height: '12px' }}></div>
          <div className="typing-dot" style={{ width: '12px', height: '12px' }}></div>
          <div className="typing-dot" style={{ width: '12px', height: '12px' }}></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Secure Client Routes (Wrapped in Global Layout) */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="deposit-withdraw" element={<DepositWithdraw />} />
            <Route path="transfer" element={<Transfer />} />
            <Route path="history" element={<TransactionHistory />} />
            
            {/* Admin Console Route */}
            <Route
              path="admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
          </Route>

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
