import { useLocation } from 'react-router-dom';
import { FiHome, FiChevronRight } from 'react-icons/fi';

const ROUTE_TITLES = {
  '/admin':           { title: 'Programme Dashboard',       crumb: ['Admin', 'Dashboard'] },
  '/admin/members':   { title: 'Members Management',        crumb: ['Admin', 'Members'] },
  '/admin/programmes':{ title: 'Programmes Overview',       crumb: ['Admin', 'Programmes'] },
  '/admin/catalogue': { title: 'Rewards Catalogue',         crumb: ['Admin', 'Catalogue'] },
  '/admin/challenges':{ title: 'Challenges & Gamification', crumb: ['Admin', 'Challenges'] },
  '/admin/tiers':     { title: 'Tier Architecture',         crumb: ['Admin', 'Tiers'] },
  '/admin/fraud':     { title: 'Fraud & Anomaly Monitor',   crumb: ['Admin', 'Fraud'] },
  '/admin/analytics': { title: 'Analytics & ROI Insights',  crumb: ['Admin', 'Analytics'] },
  '/admin/coalition': { title: 'Coalition Partners Network',crumb: ['Admin', 'Coalition'] },
  '/member':          { title: 'My Dashboard',              crumb: ['Member', 'Dashboard'] },
  '/member/balance':  { title: 'My Points & Tier Status',   crumb: ['Member', 'Balance'] },
  '/member/ledger':   { title: 'Transactions Ledger',       crumb: ['Member', 'Transactions'] },
  '/member/catalogue':{ title: 'Rewards Marketplace',       crumb: ['Member', 'Catalogue'] },
  '/member/redemptions': { title: 'Redemption History',     crumb: ['Member', 'Redemptions'] },
  '/member/challenges':  { title: 'Active Challenges',      crumb: ['Member', 'Challenges'] },
  '/member/tds':      { title: 'TDS Tax Certificates',      crumb: ['Member', 'TDS'] },
};

function getRouteMeta(pathname) {
  if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
  const prefix = Object.keys(ROUTE_TITLES).filter((k) => pathname.startsWith(k + '/') || pathname.startsWith(k));
  prefix.sort((a, b) => b.length - a.length);
  return ROUTE_TITLES[prefix[0]] || { title: 'Dashboard', crumb: ['Home'] };
}

export default function PageHeader({ title, subtitle, actions, breadcrumb }) {
  const location = useLocation();
  const meta = getRouteMeta(location.pathname);
  const t = title || meta.title;
  const crumbs = breadcrumb || meta.crumb;

  return (
    <div className="page-header fade-in-up">
      <div>
        <div className="breadcrumb-bar" style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 99,
          padding: '4px 12px',
          display: 'inline-flex',
          boxShadow: 'var(--shadow-xs)',
          marginBottom: 10
        }}>
          <FiHome size={12} style={{ color: 'var(--primary)', opacity: 0.9 }} />
          {crumbs.map((c, i) => (
            <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <FiChevronRight size={11} className="crumb-sep" style={{ opacity: 0.4 }} />
              <span style={{
                color: i === crumbs.length - 1 ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: i === crumbs.length - 1 ? 700 : 500,
                fontSize: 11.5
              }}>
                {c}
              </span>
            </span>
          ))}
        </div>
        <div className="page-title">{t}</div>
        {subtitle && <div className="page-subtitle">{subtitle}</div>}
      </div>
      {actions && <div className="d-flex gap-2 flex-wrap align-items-center">{actions}</div>}
    </div>
  );
}