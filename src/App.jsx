import React, { useCallback, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import Toast from './components/Toast';
import { AuthProvider } from './context/AuthContext';

export default function App() {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    ({ type = 'success', title, message }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      setTimeout(() => dismissToast(id), 4200);
    },
    [dismissToast]
  );

  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<HomePage onToast={pushToast} />} />
        <Route path="/admin/login" element={<AdminLoginPage onToast={pushToast} />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <ErrorBoundary>
                <AdminDashboardPage onToast={pushToast} />
              </ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route path="/admin/flotte" element={<Navigate to="/admin#flotte" replace />} />
        <Route path="/admin/reservations" element={<Navigate to="/admin#reservations" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </AuthProvider>
  );
}
