import { useEffect, useState } from 'react';
import { AnalyticsService } from '../../services/index';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';
import { FiBarChart2, FiTrendingUp } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import toast from 'react-hot-toast';

export default function FinanceAnalytics() {
  const [roi, setRoi] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AnalyticsService.getRoi()
      .then((r) => setRoi(r.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const issued = roi?.totalPointsIssued ?? roi?.totalLedgerEvents ?? 0;
  const redeemed = roi?.totalPointsRedeemed ?? roi?.totalRedemptionCount ?? 0;
  const redemptionRate = roi?.redemptionRatePercentage ?? (roi?.redemptionRate ? roi.redemptionRate * 100 : null);
  const roiVal = roi?.programmeRoiPercentage ?? roi?.roi;

  const barData = [
    { name: 'Issued',   value: issued,   fill: '#2563EB' },
    { name: 'Redeemed', value: redeemed, fill: '#22C55E' },
  ];

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div>
          <div className="page-title">Finance Analytics</div>
          <div className="page-subtitle">Points flow and programme ROI</div>
        </div>
      </div>
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <StatCard title="Redemption Rate" value={redemptionRate !== null && redemptionRate !== undefined ? `${Number(redemptionRate).toFixed(1)}%` : '—'} icon={<FiBarChart2 size={20} />} color="primary" />
        </div>
        <div className="col-md-4">
          <StatCard title="ROI" value={roiVal !== null && roiVal !== undefined ? `${roiVal}%` : '—'} icon={<FiTrendingUp size={20} />} color="success" />
        </div>
      </div>
      <div className="card">
        <div className="card-body" style={{ padding: '20px 24px' }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Points Flow</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Issued vs Redeemed</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} barSize={56}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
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
