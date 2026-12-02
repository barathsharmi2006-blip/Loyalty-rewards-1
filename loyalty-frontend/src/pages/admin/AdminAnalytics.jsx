import { useEffect, useState } from 'react';
import { AnalyticsService } from '../../services/index';
import Loader from '../../components/Loader';
import StatCard from '../../components/StatCard';
import { FiTrendingUp, FiDollarSign, FiUsers, FiPercent } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, CartesianGrid, LabelList } from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#EC4899', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
const GRID = '#E2E8F0';
const MUTED = '#94A3B8';
const TEXT = '#0F172A';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 10, padding: '10px 14px', fontSize: 12, boxShadow: '0 8px 24px rgba(15,23,42,0.10)' }}>
      <div style={{ fontWeight: 700, marginBottom: 6, color: TEXT }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color || COLORS[0] }} />
          <span style={{ fontWeight: 500 }}>{p.name}: {p.value?.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
};

export default function AdminAnalytics() {
  const [roi, setRoi] = useState(null);
  const [tiers, setTiers] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([AnalyticsService.getRoi(), AnalyticsService.getTierDistribution()])
      .then(([r, t]) => { setRoi(r.data); setTiers(t.data); })
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const totalPointsIssued = roi?.totalLedgerEvents ?? 0;
  const totalPointsRedeemed = roi?.totalRedemptionCount ?? 0;
  const totalMembers = roi?.totalEnrolledMembers ?? 0;
  const redemptionRate = roi?.redemptionRatePercentage ?? 0;

  const barData = [
    { name: 'Issued',   value: Number(totalPointsIssued)   || 0, fill: COLORS[0] },
    { name: 'Redeemed', value: Number(totalPointsRedeemed) || 0, fill: COLORS[1] },
  ];

  const tierData = tiers && Object.keys(tiers).length > 0
    ? Object.entries(tiers)
        .filter(([k]) => !['totalMembers'].includes(k))
        .map(([name, value]) => ({ name, value: Number(value) || 0 }))
    : [];

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div>
          <div className="page-title">Analytics</div>
          <div className="page-subtitle">Programme performance at a glance</div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <StatCard title="Points Issued" value={totalPointsIssued.toLocaleString()} icon={<FiTrendingUp />} color="primary" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Points Redeemed" value={totalPointsRedeemed.toLocaleString()} icon={<FiDollarSign />} color="success" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Active Members" value={totalMembers.toLocaleString()} icon={<FiUsers />} color="warning" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Redemption Rate" value={`${redemptionRate.toFixed(1)}%`} icon={<FiPercent />} color="info" />
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="card h-100">
            <div className="card-body" style={{ padding: '20px 22px' }}>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div style={{ fontWeight: 700, fontSize: 15, color: TEXT }}>Points Overview</div>
              </div>
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} barSize={60} margin={{ top: 24, right: 12, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569', fontWeight: 600 }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fontSize: 11, fill: MUTED }}
                      axisLine={false}
                      tickLine={false}
                      domain={[0, (dataMax) => Math.max(1, Math.ceil((dataMax || 1) * 1.15))]}
                      tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}
                      width={48}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(37,99,235,0.06)' }} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} animationDuration={800}>
                      {barData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                      <LabelList
                        dataKey="value"
                        position="top"
                        style={{ fontSize: 12, fontWeight: 700, fill: TEXT }}
                        formatter={(v) => Number(v || 0).toLocaleString()}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card h-100">
            <div className="card-body" style={{ padding: '20px 22px' }}>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div style={{ fontWeight: 700, fontSize: 15, color: TEXT }}>Tier Distribution</div>
              </div>
              {tierData.length > 0 ? (
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={tierData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="48%"
                        outerRadius={95}
                        innerRadius={55}
                        paddingAngle={3}
                        stroke="#FFFFFF"
                        strokeWidth={2}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {tierData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="d-flex align-items-center justify-content-center" style={{ height: 280, color: MUTED, fontSize: 13 }}>
                  No tier data available
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}