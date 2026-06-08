import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Chatbot from './Chatbot';
import { 
  Landmark, 
  LayoutDashboard, 
  ArrowUpRight, 
  ArrowDownLeft, 
  History, 
  UserCog, 
  LogOut, 
  Menu, 
  X 
} from 'lucide-react';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Account Console';
    if (path === '/transfer') return 'Transfer Funds';
    if (path === '/deposit-withdraw') return 'ATM Operations';
    if (path === '/history') return 'Transaction History';
    if (path === '/admin') return 'System Administration';
    return 'Client Dashboard';
  };

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Deposit / Withdraw', path: '/deposit-withdraw', icon: <ArrowDownLeft size={20} /> },
    { name: 'Transfer', path: '/transfer', icon: <ArrowUpRight size={20} /> },
    { name: 'Transaction History', path: '/history', icon: <History size={20} /> },
  ];

  // Insert Admin console link if role matches
  if (user.role === 'admin') {
    menuItems.push({ name: 'Admin Control', path: '/admin', icon: <UserCog size={20} /> });
  }

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="app-container">
      {/* Mobile Menu Toggle Button */}
      <button 
        className="chatbot-trigger" 
        style={{ right: 'auto', left: '1.5rem', bottom: '1.5rem', display: 'none' }} // Handled via responsive CSS or direct styles
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle Navigation Menu"
      >
        {mobileMenuOpen ? <X /> : <Menu />}
      </button>

      {/* Sidebar Navigation */}
      <aside 
        className="sidebar"
        style={{
          transform: mobileMenuOpen ? 'translateX(0)' : undefined,
          display: 'flex'
        }}
      >
        <div className="sidebar-logo">
          <Landmark className="logo-icon" style={{ color: 'var(--accent-blue)', width: '28px', height: '28px' }} />
          <span>Antigravity<span>Bank</span></span>
        </div>

        <nav style={{ flex: 1 }}>
          <ul className="sidebar-menu">
            {menuItems.map((item, idx) => (
              <li key={idx}>
                <NavLink 
                  to={item.path} 
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button className="btn btn-secondary" onClick={handleLogout} style={{ justifyContent: 'center' }}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Page Area */}
      <div className="main-content">
        <header className="header">
          <h2 style={{ fontSize: '1.5rem' }}>{getPageTitle()}</h2>
          
          <div className="header-user">
            <div className="user-details" style={{ textAlign: 'right' }}>
              <span className="user-name">{user.name}</span>
              <span className="user-acc">Acc: {user.accountNumber}</span>
            </div>
            <div className="user-avatar">
              {initials}
            </div>
          </div>
        </header>

        <main className="page-container">
          <Outlet />
        </main>
      </div>

      {/* Floating Chatbot Assistant */}
      <Chatbot />
    </div>
  );
};

export default Layout;
