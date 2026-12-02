import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { Outlet } from 'react-router-dom';

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
  }, [darkMode]);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      <Navbar
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode(!darkMode)}
      />
      <div style={{ display: 'flex', alignItems: 'flex-start', minHeight: 'calc(100vh - 64px)' }}>
        <Sidebar open={sidebarOpen} />
        <main className="main-pad" style={{ flex: 1, padding: '28px 32px', minWidth: 0, maxWidth: '100%' }}>
          <Outlet />
        </main>
      </div>
      <footer className="app-footer">
        © 2026 LoyaltyHub · Loyalty & Rewards Platform · v1.0
      </footer>
    </div>
  );
}