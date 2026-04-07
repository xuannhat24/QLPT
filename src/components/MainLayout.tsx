import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Header, Page } from './Header';
import { Footer } from './Footer';
import ProBot from './ProBot';
import { useAuth } from '../context/AuthContext';

export const MainLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Chuyển đổi pathname sang Page format cho Header
  const getActivePath = (): Page => {
    const path = location.pathname.substring(1) || 'home';
    return path as Page;
  };

  const handleNavigate = (page: Page, params?: any) => {
    let url = page === 'home' ? '/' : `/${page}`;
    if (params) {
      const searchParams = new URLSearchParams(params).toString();
      url += `?${searchParams}`;
    }
    navigate(url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isStoreRelated = ['store', 'store-detail', 'my-store', 'checkout'].includes(getActivePath());

  return (
    <div className="min-h-screen flex flex-col">
      <Header 
        user={user} 
        onLogout={logout} 
        onNavigate={handleNavigate} 
        activePath={getActivePath()} 
      />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
      {!isStoreRelated && <ProBot onNavigate={handleNavigate} />}
    </div>
  );
};
