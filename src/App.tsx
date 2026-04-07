import React, { useEffect } from 'react';
import { Routes, Route, useNavigate, useSearchParams, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ManagePage } from './pages/ManagePage';
import { StorePage } from './pages/StorePage';
import { SearchPage } from './pages/SearchPage';
import { ContactPage } from './pages/ContactPage';
import { TenantPage } from './pages/TenantPage';
import { AdminPage } from './pages/AdminPage';
import { ListingDetailPage } from './pages/ListingDetailPage';
import { PaymentResultPage } from './pages/PaymentResultPage';
import { StoreDetailPage } from './pages/StoreDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { MyStorePage } from './pages/MyStorePage';

import { MainLayout } from './components/MainLayout';
import { AuthLayout } from './components/AuthLayout';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';

// Helper component to pass legacy props to pages
const LegacyPageWrapper = ({ Component, requireAuth, allowedRoles }: { Component: any, requireAuth?: boolean, allowedRoles?: string[] }) => {
  const { user, role, logout, loading } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const location = useLocation();

  const handleNavigate = (page: string, navParams?: any) => {
    let url = page === 'home' ? '/' : `/${page}`;
    if (navParams) {
      const sp = new URLSearchParams(navParams).toString();
      if (sp) url += `?${sp}`;
    }
    navigate(url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const params = Object.fromEntries(searchParams.entries());

  useEffect(() => {
    if (!loading) {
      if (requireAuth && !user) {
        navigate('/login');
        showToast('Vui lòng đăng nhập để tiếp tục', 'warning');
      } else if (allowedRoles && role && !allowedRoles.includes(role)) {
        navigate('/');
        showToast('Bạn không có quyền truy cập trang này', 'error');
      }
    }
  }, [loading, user, role, requireAuth, allowedRoles, navigate, showToast]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (requireAuth && !user) return null;
  if (allowedRoles && role && !allowedRoles.includes(role)) return null;

  return (
    <motion.div
       key={location.pathname}
       initial={{ opacity: 0, x: 10 }}
       animate={{ opacity: 1, x: 0 }}
       exit={{ opacity: 0, x: -10 }}
       transition={{ duration: 0.3 }}
       className="min-h-screen"
    >
      <Component 
        onNavigate={handleNavigate} 
        user={user} 
        onLogout={logout} 
        params={params} 
        initialParams={params}
      />
    </motion.div>
  );
};

export default function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Routes with AuthLayout (No Header/Footer) */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LegacyPageWrapper Component={LoginPage} />} />
          <Route path="/register" element={<LegacyPageWrapper Component={RegisterPage} />} />
          <Route path="/forgot-password" element={<LegacyPageWrapper Component={ForgotPasswordPage} />} />
        </Route>

        {/* Routes with MainLayout (Has Header/Footer) */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<LegacyPageWrapper Component={HomePage} />} />
          <Route path="/store" element={<LegacyPageWrapper Component={StorePage} />} />
          <Route path="/search" element={<LegacyPageWrapper Component={SearchPage} />} />
          <Route path="/contact" element={<LegacyPageWrapper Component={ContactPage} />} />
          <Route path="/listing-detail" element={<LegacyPageWrapper Component={ListingDetailPage} />} />
          <Route path="/store-detail" element={<LegacyPageWrapper Component={StoreDetailPage} />} />
          <Route path="/checkout" element={<LegacyPageWrapper Component={CheckoutPage} />} />
          <Route path="/payment-result" element={<LegacyPageWrapper Component={PaymentResultPage} />} />
          
          {/* Protected Routes */}
          <Route 
            path="/manage" 
            element={<LegacyPageWrapper Component={ManagePage} requireAuth allowedRoles={['landlord', 'admin']} />} 
          />
          <Route 
            path="/tenant" 
            element={<LegacyPageWrapper Component={TenantPage} requireAuth allowedRoles={['tenant', 'admin']} />} 
          />
          <Route 
            path="/admin" 
            element={<LegacyPageWrapper Component={AdminPage} requireAuth allowedRoles={['admin']} />} 
          />
          <Route 
            path="/my-store" 
            element={<LegacyPageWrapper Component={MyStorePage} requireAuth allowedRoles={['landlord', 'admin']} />} 
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}
