import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import AddTask from './pages/AddTask';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastContainer } from './components/Toast';

export default function App() {
  // Theme state (default to dark mode)
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Toasts state
  const [toasts, setToasts] = useState([]);

  // Sync theme with body class list and localstorage
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [darkMode]);

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <Router>
      {/* Visual background blobs for premium glow styling */}
      <div className="blob-bg blob-1"></div>
      <div className="blob-bg blob-2"></div>

      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />

      <Routes>
        <Route path="/auth" element={<Auth addToast={addToast} />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard addToast={addToast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-task"
          element={
            <ProtectedRoute>
              <AddTask addToast={addToast} />
            </ProtectedRoute>
          }
        />
        {/* Wildcard redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Toast Notifications Container */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </Router>
  );
}
