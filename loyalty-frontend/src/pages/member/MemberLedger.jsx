import { useEffect, useState } from 'react';
import { useAuth } from '../../context/useAuth';
import { MemberService } from '../../services/MemberService';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';
import { FiSearch, FiDownload, FiArrowUpRight, FiArrowDownRight, FiList } from 'react-icons/fi';

const EVENT_CONFIG = {
  EARN:   { bg: '#F0FDF4', color: '#16A34A', label: 'Earn',   icon: FiArrowUpRight },
  REDEEM: { bg: '#FEF2F2', color: '#DC2626', label: 'Redeem', icon: FiArrowDownRight },
  ADJUST: { bg: '#FDF2F8', color: '#EC4899', label: 'Adjust', icon: FiArrowUpRight },
  MANUAL: { bg: '#F5F3FF', color: '#7C3AED', label: 'Manual', icon: FiArrowUpRight },
  EXPIRE: { bg: '#FFF7ED', color: '#C2410C', label: 'Expire', icon: FiArrowDownRight },
};

const PAGE_SIZE = 15;

export default function MemberLedger() {
  const { user } = useAuth();
  const memberId = user?.memberId;
  const [ledger, setLedger] = useState([]);
  const [loading, setLoading] = useState(Boolean(memberId));
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!memberId) return;
    let mounted = true;
    MemberService.getLedger(memberId)
      .then((r) => { if (mounted) setLedger(r.data); })
      .catch(() => toast.error('Failed to load ledger'))
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [memberId]);

  const filtered = ledger.filter((l) => {
    const matchSearch = [l.eventType, l.referenceId].some((v) => v?.toLowerCase().includes(search.toLowerCase()));
    const matchType = filterType === 'ALL' || l.eventType === filterType;
    return matchSearch && matchType;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const totalEarned = ledger.filter(l => l.points > 0).reduce((s, l) => s + l.points, 0);
  const totalRedeemed = Math.abs(ledger.filter(l => l.points < 0).reduce((s, l) => s + l.points, 0));

  if (loading) return <Loader />;

  return (
    <div className="fade-in-up">
      {/* Header */}
      <div className="page-header d-flex align-items-start justify-content-between flex-wrap gap-2">
        <div>
          <div className="page-title">Points & Transactions</div>
          <div className="page-subtitle">{ledger.length} total transactions</div>
        </div>
        <button className="btn btn-outline-secondary btn-sm"><FiDownload size={13} /> Export</button>
      </div>

      {/* Summary Cards */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Earned', value: totalEarned.toLocaleString(), color: '#16A34A', bg: '#F0FDF4' },
          { label: 'Total Redeemed', value: totalRedeemed.toLocaleString(), color: '#DC2626', bg: '#FEF2F2' },
          { label: 'Net Balance', value: (totalEarned - totalRedeemed).toLocaleString(), color: '#EC4899', bg: '#FDF2F8' },
          { label: 'Transactions', value: ledger.length, color: '#7C3AED', bg: '#F5F3FF' },
        ].map((s) => (
          <div className="col-6 col-md-3" key={s.label}>
            <div style={{ background: s.bg, borderRadius: 12, padding: '16px 18px', border: `1px solid ${s.bg}` }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: s.color, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Table Card */}
      <div className="card">
        <div className="card-body" style={{ padding: '20px 24px' }}>
          {/* Toolbar */}
          <div className="d-flex gap-2 mb-4 flex-wrap align-items-center">
            <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
              <FiSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={14} />
              <input className="form-control" placeholder="Search by type or reference..."
                value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                style={{ paddingLeft: 36, height: 38 }} />
            </div>
            <div className="d-flex gap-1 flex-wrap">
              {['ALL', ...Object.keys(EVENT_CONFIG)].map((type) => (
                <button key={type} onClick={() => { setFilterType(type); setPage(1); }}
                  style={{
                    padding: '5px 10px', borderRadius: 7, fontSize: 11, fontWeight: 600, cursor: 'pointer',
                    background: filterType === type ? 'var(--primary)' : 'var(--bg-card)',
                    color: filterType === type ? '#fff' : 'var(--text-secondary)',
                    border: filterType === type ? 'none' : '1.5px solid var(--border)',
                    transition: 'all 0.15s',
                  }}>
                  {type === 'ALL' ? 'All' : EVENT_CONFIG[type]?.label || type}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="table-responsive">
            <table className="table mb-0">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Points</th>
                  <th>Reference</th>
                  <th>Expiry</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((l) => {
                  const cfg = EVENT_CONFIG[l.eventType] || EVENT_CONFIG.EARN;
                  const Icon = cfg.icon;
                  return (
                    <tr key={l.ledgerId}>
                      <td style={{ fontSize: 13 }}>
                        <div style={{ fontWeight: 500 }}>{l.earnDate || '—'}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {l.createdAt ? new Date(l.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{ width: 28, height: 28, borderRadius: 7, background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Icon size={13} color={cfg.color} />
                          </div>
                          <span style={{ background: cfg.bg, color: cfg.color, padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                            {cfg.label}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: 14, fontWeight: 700, color: l.points > 0 ? '#16A34A' : '#DC2626' }}>
                          {l.points > 0 ? '+' : ''}{l.points?.toLocaleString()}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                        {l.referenceId || '—'}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{l.expiryDate || '—'}</td>
                    </tr>
                  );
                })}
                {paginated.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
                      <FiList size={32} style={{ opacity: 0.2, marginBottom: 8 }} /><br />No transactions found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="d-flex align-items-center justify-content-between mt-3 pt-3" style={{ borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
              </div>
              <div className="d-flex gap-1">
                <button className="btn btn-outline-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹ Prev</button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)}
                    className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-outline-secondary'}`}
                    style={{ minWidth: 32 }}>{p}</button>
                ))}
                <button className="btn btn-outline-secondary btn-sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next ›</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
