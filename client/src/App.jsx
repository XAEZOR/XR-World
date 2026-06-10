import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useSocket } from './hooks/useSocket';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ChatPage from './pages/ChatPage';
import AdminPage from './pages/AdminPage';
import FeedPage from './pages/FeedPage';
import MaintenancePage from './pages/MaintenancePage';
import { CircularProgress, Box } from '@mui/material';
import ResetPassword from './pages/resetpassword';

function ProtectedRoute({ children, minRank = 0 }) {
  const { user, accessToken } = useAuthStore();
  if (!accessToken) return <Navigate to="/login" replace />;
  if (minRank > 0 && (!user || user.rank < minRank)) return <Navigate to="/chat" replace />;
  return children;
}

function AuthRoute({ children }) {
  const { accessToken } = useAuthStore();
  if (accessToken) return <Navigate to="/chat" replace />;
  return children;
}

import { useThemeStore } from './store/themeStore';

export default function App() {
  const { hydrate, maintenanceMode, user } = useAuthStore();
  const { disconnect } = useSocket();
  const { theme } = useThemeStore();
  const location = useLocation();

  useEffect(() => {
    hydrate();
    return () => disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  if (maintenanceMode && (!user || user.rank < 8) && !isAuthPage) {
    return <MaintenancePage />;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/chat" replace />} />
      <Route
        path="/login"
        element={<AuthRoute><LoginPage /></AuthRoute>}
      />
      <Route
        path="/register"
        element={<AuthRoute><RegisterPage /></AuthRoute>}
      />
      <Route
        path="/chat"
        element={<ProtectedRoute><ChatPage /></ProtectedRoute>}
      />
      <Route
        path="/feed"
        element={<ProtectedRoute><FeedPage /></ProtectedRoute>}
      />
      <Route
        path="/admin"
        element={<ProtectedRoute minRank={8}><AdminPage /></ProtectedRoute>}
      />
      <Route path="*" element={<Navigate to="/chat" replace />} />

      <Route path="/ResetPassword" element={<ResetPassword />} />

    </Routes>
  );
}
