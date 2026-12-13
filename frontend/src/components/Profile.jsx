import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiGet } from '../api';
import './Profile.css';
import ThemeToggle from './ThemeToggle';

import NotificationToggle from './NotificationToggle';
import { disablePush, pushSupported } from '../utils/push';


export default function Profile() {
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate();
  const [showBalance, setShowBalance] = useState(
    localStorage.getItem('balance_hidden') !== 'true'
  );

  const toggleBalance = () => {
  const next = !showBalance;
  setShowBalance(next);
    localStorage.setItem('balance_hidden', next ? 'false' : 'true');
  };

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      navigate('/login');
      return;
    }
    apiGet('/accounts/profile/')
      .then(setProfile)
      .catch(() => {
        localStorage.clear();
        navigate('/login');
      });
  }, [navigate]);

    const handleLogout = async () => {
    // Stop pushes to this phone before the login is cleared. Never block logout on it.
    try {
      if (pushSupported()) {
        await Promise.race([disablePush(), new Promise((resolve) => setTimeout(resolve, 2000))]);
      }
    } catch {
      /* ignore */
    }
    localStorage.clear();
    navigate('/login');
  };

  if (!profile) return <p className="profile-loading">Loading...</p>;

  return (
    <div className="profile-page">
      <div className="profile-avatar-large">
        {profile.full_name?.charAt(0).toUpperCase()}
      </div>
      <p className="profile-name">{profile.full_name}</p>
      <p className="profile-email">{profile.email}</p>

      <div className="profile-balance-card">
        <p className="profile-balance-label">Wallet balance</p>
      <div className="profile-balance-row">
      <p className="profile-balance-amount">
        {showBalance ? `₦${profile.wallet_balance}` : '₦ xxx'}
      </p>
      <button
        type="button"
        className="wallet-toggle"
        onClick={toggleBalance}
        aria-label={showBalance ? 'Hide balance' : 'Show balance'}
      >
      {showBalance ? '👁️' : '🙈'}
      </button>
      </div>
      </div>

      <div className="profile-actions">
        <Link to="/change-password" className="profile-action-item">
          🔒 Change password
        </Link>
        <Link to="/change-pin" className="profile-action-item">
          🔢 Change transaction PIN
        </Link>
        <a
          href="https://wa.me/2349115174563"
          target="_blank"
          rel="noopener noreferrer"
          className="profile-action-item"
        >
          💬 Customer care
        </a>

        <NotificationToggle />

      <div className="menu-item theme-row">
        <span>🎨 Appearance</span>
        <ThemeToggle />
      </div>
    </div>

      <button className="profile-logout-btn" onClick={handleLogout}>
        Logout
      </button>

      <nav className="dashboard-nav">
        <Link to="/dashboard" className="nav-item">🏠 Home</Link>
        <span className="nav-item">💳 Fund</span>
        <Link to="/history" className="nav-item">📜 History</Link>
        <Link to="/profile" className="nav-item active">👤 Profile</Link>
      </nav>
    </div>
  );
}