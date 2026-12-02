import { useEffect, useState, useCallback } from 'react';
import { AnalyticsService } from '../../services/index';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';
import { FiTrendingUp, FiDollarSign, FiPercent, FiUsers, FiRefreshCw } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import toast from 'react-hot-toast';

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => <div key={i} style={{ color: p.fill }}>{p.name}: {p.value?.toLocaleString()}</div>)}
    </div>
  );
};

export default function FinanceDashboard() {
  const [roi, setRoi] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    AnalyticsService.getRoi()
      .then((r) => setRoi(r.data))
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let mounted = true;
    AnalyticsService.getRoi()
      .then((r) => { if (mounted) setRoi(r.data); })
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) return <Loader />;

  const issued = roi?.totalPointsIssued ?? roi?.totalLedgerEvents ?? 0;
  const redeemed = roi?.totalPointsRedeemed ?? roi?.totalRedemptionCount ?? 0;
  const roiVal = roi?.roi ?? roi?.programmeRoiPercentage;
  const avgPts = roi?.avgPointsPerMember ?? (roi?.totalEnrolledMembers ? (issued / roi.totalEnrolledMembers) : null);

  const barData = roi ? [
    { name: 'Issued', value: issued, fill: '#2563EB' },
    { name: 'Redeemed', value: redeemed, fill: '#22C55E' },
    { name: 'Breakage', value: Math.max(0, issued - redeemed), fill: '#F59E0B' },
  ] : [];

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div>
          <div className="page-title">Finance Dashboard</div>
          <div className="page-subtitle">Points liability and financial overview</div>
        </div>
        <button className="btn btn-outline-secondary btn-sm" onClick={load}>
          <FiRefreshCw size={13} /> Refresh
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <StatCard title="Points Issued" value={issued ? issued.toLocaleString() : '0'} icon={<FiTrendingUp size={20} />} color="primary" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Points Redeemed" value={redeemed ? redeemed.toLocaleString() : '0'} icon={<FiDollarSign size={20} />} color="success" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="ROI" value={roiVal !== undefined && roiVal !== null ? `${roiVal}%` : '—'} icon={<FiPercent size={20} />} color="warning" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Avg Pts / Member" value={avgPts !== null && avgPts !== undefined ? Number(avgPts).toFixed(0) : '—'} icon={<FiUsers size={20} />} color="info" />
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: '20px 24px' }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Points Liability Overview</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Issued · Redeemed · Breakage</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} barSize={56}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="value" name="Points" radius={[8, 8, 0, 0]}>
                {barData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
