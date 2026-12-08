import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { ToastContainer } from './components/common/ToastContainer';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { UserAuthPage } from './pages/UserAuthPage';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Enterprise Landing & Role Gateway */}
              <Route path="/" element={<LandingPage />} />

              {/* User Portal Auth & Protected Workspace */}
              <Route path="/user/login" element={<UserAuthPage initialMode="login" />} />
              <Route path="/user/register" element={<UserAuthPage initialMode="register" />} />
              <Route
                path="/user/dashboard"
                element={
                  <ProtectedRoute allowedRole="user">
                    <UserDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/user/*"
                element={
                  <ProtectedRoute allowedRole="user">
                    <Navigate to="/user/dashboard" replace />
                  </ProtectedRoute>
                }
              />

              {/* Admin Portal Auth & Protected Command Center */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/*"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <Navigate to="/admin/dashboard" replace />
                  </ProtectedRoute>
                }
              />

              {/* Legacy Static Entry Redirects */}
              <Route path="/main.html" element={<Navigate to="/" replace />} />
              <Route path="/USER/index.html" element={<Navigate to="/user/dashboard" replace />} />
              <Route path="/ADMIN/admin-login.html" element={<Navigate to="/admin/login" replace />} />
              <Route
                path="/ADMIN/admin-dashboard.html"
                element={<Navigate to="/admin/dashboard" replace />}
              />

              {/* Fallback */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
          <ToastContainer />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
};

export default App;
