import { useEffect, useState } from 'react';
import { useAuth } from '../../context/useAuth';
import { RedemptionService } from '../../services/index';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';
import { FiGift, FiClock, FiCheckCircle, FiXCircle, FiRotateCcw } from 'react-icons/fi';

const STATUS_CONFIG = {
  PENDING:   { bg: '#FFFBEB', color: '#D97706', icon: FiClock },
  FULFILLED: { bg: '#F0FDF4', color: '#16A34A', icon: FiCheckCircle },
  CANCELLED: { bg: '#FEF2F2', color: '#DC2626', icon: FiXCircle },
  REVERSED:  { bg: '#F8FAFC', color: '#64748B', icon: FiRotateCcw },
};

export default function MemberRedemptions() {
  const { user } = useAuth();
  const memberId = user?.memberId;
  const [redemptions, setRedemptions] = useState([]);
  const [loading, setLoading] = useState(Boolean(memberId));

  useEffect(() => {
    if (!memberId) return;
    let mounted = true;
    RedemptionService.getMemberRedemptions(memberId)
      .then((r) => { if (mounted) setRedemptions(r.data); })
      .catch(() => toast.error('Failed to load redemptions'))
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [memberId]);

  if (loading) return <Loader />;

  const totalPoints = redemptions.reduce((s, r) => s + (r.pointsRedeemed || 0), 0);
  const totalValue = redemptions.reduce((s, r) => s + (r.redemptionValue || 0), 0);
  const fulfilled = redemptions.filter(r => r.status === 'FULFILLED').length;

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div>
          <div className="page-title">My Redemptions</div>
          <div className="page-subtitle">{redemptions.length} total redemptions</div>
        </div>
      </div>

      {/* Summary */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Redeemed', value: `${totalPoints.toLocaleString()} pts`, bg: '#FEF2F2', color: '#DC2626' },
          { label: 'Total Value', value: `₹${totalValue.toLocaleString()}`, bg: '#F0FDF4', color: '#16A34A' },
          { label: 'Fulfilled', value: fulfilled, bg: '#EFF6FF', color: '#2563EB' },
          { label: 'Pending', value: redemptions.filter(r => r.status === 'PENDING').length, bg: '#FFFBEB', color: '#D97706' },
        ].map((s) => (
          <div className="col-6 col-md-3" key={s.label}>
            <div style={{ background: s.bg, borderRadius: 12, padding: '16px 18px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: s.color, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: '20px 24px' }}>
          <div className="table-responsive">
            <table className="table mb-0">
              <thead>
                <tr>
                  <th>Date</th><th>Points</th><th>Value</th><th>TDS</th><th>Status</th><th>Reference</th>
                </tr>
              </thead>
              <tbody>
                {redemptions.map((r) => {
                  const cfg = STATUS_CONFIG[r.status] || STATUS_CONFIG.PENDING;
                  const Icon = cfg.icon;
                  return (
                    <tr key={r.redemptionId}>
                      <td style={{ fontSize: 13 }}>{r.redeemedAt ? new Date(r.redeemedAt).toLocaleDateString() : '—'}</td>
                      <td>
                        <span style={{ fontWeight: 700, color: '#DC2626', fontSize: 13 }}>−{r.pointsRedeemed?.toLocaleString()}</span>
                      </td>
                      <td style={{ fontSize: 13, fontWeight: 600 }}>₹{r.redemptionValue?.toLocaleString()}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>₹{r.tdsDeducted?.toLocaleString()}</td>
                      <td>
                        <span style={{ background: cfg.bg, color: cfg.color, padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Icon size={11} /> {r.status}
                        </span>
                      </td>
                      <td style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{r.fulfilmentRef || '—'}</td>
                    </tr>
                  );
                })}
                {redemptions.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
                      <FiGift size={32} style={{ opacity: 0.2, marginBottom: 8 }} /><br />No redemptions yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
