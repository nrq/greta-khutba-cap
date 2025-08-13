import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileLayout from './MobileLayout';

function Layout({ children }) {
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(false);
  const isDeliveryMode = location.pathname.includes('/delivery/');

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (isDeliveryMode) {
    return <div className="min-h-screen bg-black">{children}</div>;
  }

  // Use mobile layout for screens smaller than 768px
  if (isMobile) {
    return <MobileLayout>{children}</MobileLayout>;
  }

  // Desktop layout
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}

export default Layout;