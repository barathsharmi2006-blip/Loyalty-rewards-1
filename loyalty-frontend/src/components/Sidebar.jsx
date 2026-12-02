import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import LoyaltyHubMark from './icons/LoyaltyHubMark';
import {
  FiHome, FiUsers, FiGift, FiTrendingUp, FiShield,
  FiZap, FiList, FiSettings, FiBarChart2, FiUserCheck,
  FiCreditCard, FiActivity, FiTarget, FiBell, FiLogOut
} from 'react-icons/fi';

const menuByRole = {
  ADMIN: [
    { group: 'Overview', items: [
      { to: '/admin', icon: FiHome, label: 'Dashboard' },
      { to: '/admin/analytics', icon: FiBarChart2, label: 'Analytics' },
    ]},
    { group: 'Management', items: [
      { to: '/admin/members', icon: FiUsers, label: 'Members' },
      { to: '/admin/programmes', icon: FiSettings, label: 'Programmes' },
      { to: '/admin/tiers', icon: FiTrendingUp, label: 'Tiers' },
    ]},
    { group: 'Engagement', items: [
      { to: '/admin/catalogue', icon: FiGift, label: 'Catalogue' },
      { to: '/admin/challenges', icon: FiTarget, label: 'Challenges' },
      { to: '/admin/coalition', icon: FiZap, label: 'Coalition' },
    ]},
    { group: 'Security', items: [
      { to: '/admin/fraud', icon: FiShield, label: 'Fraud Monitor' },
    ]},
  ],
  MEMBER: [
    { group: 'My Account', items: [
      { to: '/member', icon: FiHome, label: 'Dashboard' },
      { to: '/member/balance', icon: FiActivity, label: 'My Points' },
      { to: '/member/ledger', icon: FiList, label: 'Transactions' },
    ]},
    { group: 'Rewards', items: [
      { to: '/member/catalogue', icon: FiGift, label: 'Rewards' },
      { to: '/member/redemptions', icon: FiCreditCard, label: 'Redemptions' },
      { to: '/member/challenges', icon: FiTarget, label: 'Challenges' },
    ]},
    { group: 'Finance', items: [
      { to: '/member/tds', icon: FiBell, label: 'TDS Records' },
    ]},
  ],
};

export default function Sidebar({ open }) {
  const { user, logout } = useAuth();
  const groups = menuByRole[user?.role] || [];
  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U';

  return (
    <aside className={`sidebar-wrap${open ? '' : ' collapsed'}`}>
      {/* Sidebar Brand Header */}
      <div className="sidebar-brand-header">
        <div className="d-flex align-items-center gap-2">
          <div className="sidebar-brand-icon">
            <LoyaltyHubMark size={24} />
          </div>
          {open && (
            <div>
              <div className="sidebar-brand-title">LoyaltyHub</div>
              <div className="sidebar-brand-tag">Enterprise v2.4</div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Links Scroll Container */}
      <div className="sidebar-scroll">
        {groups.map((group) => (
          <div key={group.group} className="sidebar-nav-group">
            <div className="sidebar-group-label">{group.group}</div>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to.split('/').length === 2}
                  className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
                  title={!open ? item.label : undefined}
                >
                  <Icon className="sidebar-icon" />
                  <span className="sidebar-link-text">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </div>

      {/* Sidebar Footer User Card */}
      <div className="sidebar-footer">
        {open ? (
          <div className="sidebar-user-card">
            <div className="avatar avatar-sm sidebar-user-avatar">
              {initials}
            </div>
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">{user?.name || 'User'}</div>
              <div className="sidebar-user-role-badge">
                <span className="sidebar-role-dot" />
                <span>{user?.role}</span>
              </div>
            </div>
            <button
              onClick={logout}
              className="sidebar-logout-btn"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <FiLogOut size={14} />
            </button>
          </div>
        ) : (
          <div className="d-flex justify-content-center">
            <button
              onClick={logout}
              className="sidebar-logout-btn"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <FiLogOut size={14} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}