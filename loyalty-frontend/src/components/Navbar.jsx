import { useAuth } from '../context/useAuth';
import { FiBell, FiLogOut, FiMenu, FiSun, FiMoon, FiSearch, FiChevronDown, FiSettings, FiUser, FiCode } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import LoyaltyHubMark from './icons/LoyaltyHubMark';

const ROLE_COLORS = {
  ADMIN:  { bg: '#FEE2E2', text: '#DC2626' },
  MEMBER: { bg: '#DCFCE7', text: '#16A34A' },
};

export default function Navbar({ onToggleSidebar, darkMode, onToggleDark }) {
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const rc = ROLE_COLORS[user?.role] || { bg: '#F1F5F9', text: '#64748B' };
  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U';

  useEffect(() => {
    const close = () => setShowDropdown(false);
    if (showDropdown) document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [showDropdown]);

  return (
    <nav className="top-navbar" style={{ position: 'relative' }}>
      <div className="navbar-rainbow-accent" />
      <button
        onClick={onToggleSidebar}
        className="nav-icon-btn"
        aria-label="Toggle sidebar"
      >
        <FiMenu size={18} />
      </button>

      <div className="nav-brand d-none d-sm-flex">
        <div className="nav-brand-mark">
          <LoyaltyHubMark size={22} />
        </div>
        <div className="nav-brand-text d-none d-md-block rainbow-text" style={{ fontSize: 16 }}>LoyaltyHub</div>
      </div>

      <div className="search-input-wrap d-none d-md-block" style={{ flex: 1, maxWidth: 380, marginLeft: 12 }}>
        <FiSearch className="search-icon" size={14} />
        <input
          className="form-control"
          placeholder="Search members, rewards, transactions…"
        />
        <div style={{
          position: 'absolute',
          right: 12,
          top: '50%',
          transform: 'translateY(-50%)',
          fontSize: 10.5,
          fontWeight: 700,
          color: 'var(--text-muted)',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 6,
          padding: '2px 6px',
          pointerEvents: 'none',
          fontFamily: 'monospace'
        }}>
          Ctrl K
        </div>
      </div>

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Live System Node Beacon */}
        <div className="d-none d-lg-flex align-items-center gap-2 rainbow-badge" style={{ marginRight: 4 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981', boxShadow: '0 0 6px #10B981' }} />
          <span>Production Node Active</span>
        </div>

        <button
          onClick={onToggleDark}
          className="nav-icon-btn nav-icon-btn--dark"
          aria-label="Toggle dark mode"
          title={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? <FiSun size={16} /> : <FiMoon size={16} />}
        </button>

        <button
          onClick={() => window.open('http://localhost:8081/swagger-ui.html', '_blank')}
          className="nav-icon-btn nav-icon-btn--swagger"
          aria-label="Swagger API"
          title="Swagger API Docs"
        >
          <FiCode size={16} />
        </button>

        <button className="nav-icon-btn nav-icon-btn--bell" aria-label="Notifications" title="Notifications">
          <FiBell size={16} />
          <span className="dot" />
        </button>

        <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="nav-profile-btn"
          >
            <div className="avatar avatar-sm" style={{ background: 'linear-gradient(135deg, #F43F5E, #EC4899)', color: '#fff', boxShadow: '0 2px 8px rgba(236,72,153,0.35)' }}>
              {initials}
            </div>
            <div className="d-none d-md-block" style={{ textAlign: 'left', maxWidth: 140 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.name || 'User'}
              </div>
              <div style={{ fontSize: 10, fontWeight: 700, color: rc.text, background: rc.bg, padding: '2px 7px', borderRadius: 6, display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: rc.text }} />
                <span>{user?.role}</span>
              </div>
            </div>
            <FiChevronDown size={13} style={{ color: 'var(--text-muted)' }} />
          </button>

          {showDropdown && (
            <div className="profile-dropdown">
              <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 10, alignItems: 'center' }}>
                <div className="avatar" style={{ background: 'var(--primary)', color: '#fff' }}>
                  {initials}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user?.name}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user?.email || user?.role}
                  </div>
                </div>
              </div>
              <button
                onClick={() => { setShowDropdown(false); toast('Profile management coming soon!', { icon: <FiUser size={16} color="var(--primary)" /> }); }}
                style={{ width: '100%', background: 'none', border: 'none', padding: '11px 16px', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, color: 'var(--text-secondary)' }}
              >
                <FiUser size={14} /> Profile
              </button>
              <button
                onClick={() => { setShowDropdown(false); toast('Settings coming soon!', { icon: <FiSettings size={16} color="var(--primary)" /> }); }}
                style={{ width: '100%', background: 'none', border: 'none', padding: '11px 16px', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, color: 'var(--text-secondary)', borderTop: '1px solid var(--border-light)' }}
              >
                <FiSettings size={14} /> Settings
              </button>
              <button
                onClick={() => { setShowDropdown(false); logout(); }}
                style={{ width: '100%', background: 'none', border: 'none', padding: '11px 16px', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, color: 'var(--danger)', fontWeight: 600, borderTop: '1px solid var(--border-light)' }}
              >
                <FiLogOut size={14} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}