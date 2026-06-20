import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import './Auth.css';

export default function Auth({ addToast }) {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  // Form states
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [identifier, setIdentifier] = useState(''); // Email or Username

  // Inline errors
  const [errors, setErrors] = useState({});

  useEffect(() => {
    // If already logged in, redirect to dashboard
    if (authService.isAuthenticated()) {
      navigate('/');
    }
  }, [navigate]);

  const validateForm = () => {
    const newErrors = {};
    if (isLogin) {
      if (!identifier.trim()) {
        newErrors.identifier = 'Username or Email is required.';
      }
      if (!password) {
        newErrors.password = 'Password is required.';
      }
    } else {
      if (!username.trim() || username.trim().length < 3) {
        newErrors.username = 'Username must be at least 3 characters.';
      }
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        newErrors.email = 'Please enter a valid email address.';
      }
      if (!password || password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters.';
      }
      if (password !== confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match.';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(false);
    setLoading(true);

    try {
      if (isLogin) {
        const data = await authService.login(identifier, password);
        addToast(data.message || 'Logged in successfully!', 'success');
        navigate('/');
      } else {
        const data = await authService.register(username, email, password);
        addToast(data.message || 'Registration successful! Please log in.', 'success');
        setIsLogin(true);
        // Clear registration states
        setUsername('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.error || 'Authentication failed. Please try again.';
      addToast(errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page fade-in flex justify-center align-center">
      <div className="auth-container glass-panel">
        <div className="auth-header">
          <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
          <p className="auth-subtitle">
            {isLogin 
              ? 'Manage your tasks efficiently and elegantly' 
              : 'Join the o2h Full Stack task management portal'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form flex flex-column gap-2">
          {!isLogin && (
            <div className="form-group flex flex-column gap-1">
              <label className="form-label">Username</label>
              <input
                type="text"
                className={`input-field ${errors.username ? 'input-error' : ''}`}
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              {errors.username && <span className="error-text">{errors.username}</span>}
            </div>
          )}

          {!isLogin && (
            <div className="form-group flex flex-column gap-1">
              <label className="form-label">Email</label>
              <input
                type="email"
                className={`input-field ${errors.email ? 'input-error' : ''}`}
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>
          )}

          {isLogin && (
            <div className="form-group flex flex-column gap-1">
              <label className="form-label">Username or Email</label>
              <input
                type="text"
                className={`input-field ${errors.identifier ? 'input-error' : ''}`}
                placeholder="Enter username or email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
              {errors.identifier && <span className="error-text">{errors.identifier}</span>}
            </div>
          )}

          <div className="form-group flex flex-column gap-1">
            <label className="form-label">Password</label>
            <input
              type="password"
              className={`input-field ${errors.password ? 'input-error' : ''}`}
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          {!isLogin && (
            <div className="form-group flex flex-column gap-1">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                className={`input-field ${errors.confirmPassword ? 'input-error' : ''}`}
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
            </div>
          )}

          <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-footer text-center">
          <p>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button 
              className="toggle-auth-mode" 
              onClick={() => {
                setIsLogin(!isLogin);
                setErrors({});
              }}
            >
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
