import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { authService } from '../services/api';
import './Navbar.css';

export default function Navbar({ darkMode, setDarkMode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = authService.getCurrentUser();
  const isAuthenticated = authService.isAuthenticated();

  const handleLogout = () => {
    authService.logout();
    navigate('/auth');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <nav className="navbar glass-panel">
      <div className="navbar-container container">
        <Link to="/" className="nav-brand">
          <span className="brand-glow"></span>
          <span className="brand-text">o2h <span className="brand-sub font-normal">Tasks</span></span>
        </Link>

        <div className="nav-actions">
          {isAuthenticated && (
            <div className="nav-links">
              <Link 
                to="/" 
                className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}
              >
                Dashboard
              </Link>
              <Link 
                to="/add-task" 
                className={`nav-item btn-nav ${location.pathname === '/add-task' ? 'active' : ''}`}
              >
                + New Task
              </Link>
            </div>
          )}

          <div className="nav-controls">
            <button 
              className="theme-toggle" 
              onClick={() => setDarkMode(!darkMode)}
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>

            {isAuthenticated && user && (
              <div className="user-profile">
                <div className="user-avatar" title={user.email}>
                  {getInitials(user.username)}
                </div>
                <div className="user-details">
                  <span className="user-name">{user.username}</span>
                  <button className="logout-btn" onClick={handleLogout}>Logout</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
