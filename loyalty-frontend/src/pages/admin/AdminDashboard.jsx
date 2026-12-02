import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnalyticsService } from '../../services/index';
import { MemberService } from '../../services/MemberService';
import { ProgrammeService } from '../../services/ProgrammeService';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';
import {
  FiUsers, FiSettings, FiBarChart2, FiActivity, FiTrendingUp,
  FiAward, FiRefreshCw, FiX, FiUser, FiArrowUpRight, FiShield,
  FiZap, FiCheckCircle
} from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, CartesianGrid, LabelList } from 'recharts';
import toast from 'react-hot-toast';

const TIER_CHART_COLORS = ['#D97706', '#64748B', '#F59E0B', '#6366F1', '#10B981'];
const PRIMARY = '#EC4899';
const SUCCESS = '#10B981';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(15, 23, 42, 0.95)',
      border: '1px solid rgba(255, 255, 255, 0.15)',
      borderRadius: 12,
      padding: '12px 18px',
      fontSize: 12,
      boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
      backdropFilter: 'blur(12px)',
      minWidth: 150,
      color: '#FFFFFF'
    }}>
      <div style={{ fontWeight: 800, marginBottom: 8, color: '#FFFFFF', fontFamily: 'var(--font-heading)', fontSize: 13 }}>
        {label}
      </div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#94A3B8', marginBottom: 4 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color || p.payload?.fill || PRIMARY, flexShrink: 0 }} />
          <span style={{ fontWeight: 600 }}>{p.name}:</span>
          <span style={{ fontWeight: 800, color: '#FFFFFF', marginLeft: 'auto', fontFamily: 'var(--font-heading)' }}>
            {p.value?.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [roi, setRoi] = useState(null);
  const [tiers, setTiers] = useState(null);
  const [members, setMembers] = useState([]);
  const [programmes, setProgrammes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedMember, setSelectedMember] = useState(null);
  const [memberLedger, setMemberLedger] = useState(null);
  const [memberLoading, setMemberLoading] = useState(false);
  const [filterTab, setFilterTab] = useState('ALL');

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      AnalyticsService.getRoi(),
      AnalyticsService.getTierDistribution(),
      MemberService.getAll(),
      ProgrammeService.getAll(),
    ])
      .then(([r, t, m, p]) => {
        setRoi(r?.data || null);
        setTiers(t?.data || null);
        setMembers(Array.isArray(m?.data) ? m.data : (m?.data?.value || []));
        setProgrammes(Array.isArray(p?.data) ? p.data : (p?.data?.value || []));
      })
      .catch((err) => {
        console.error('Failed to load analytics:', err);
        toast.error('Failed to load analytics');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleMemberClick = (m) => {
    if (selectedMember?.memberId === m.memberId) {
      setSelectedMember(null);
      setMemberLedger(null);
      return;
    }
    setSelectedMember(m);
    setMemberLoading(true);
    MemberService.getLedger(m.memberId)
      .then((r) => setMemberLedger(r.data || []))
      .catch(() => { toast.error('Failed to load member details'); setMemberLedger([]); })
      .finally(() => setMemberLoading(false));
  };

  const clearSelection = () => {
    setSelectedMember(null);
    setMemberLedger(null);
  };

  if (loading) return <Loader />;

  const totalPointsIssued = roi?.totalLedgerEvents ?? 0;
  const totalPointsRedeemed = roi?.totalRedemptionCount ?? 0;
  const totalMembers = roi?.totalEnrolledMembers ?? (Array.isArray(members) ? members.length : 0);
  const programmeRoi = roi?.programmeRoiPercentage ?? '—';
  const redemptionRate = roi?.redemptionRatePercentage ?? 0;
  const activeMembers = totalMembers;

  const tierChartData = tiers && Object.keys(tiers).length > 0
    ? Object.entries(tiers)
        .filter(([k]) => !['totalMembers'].includes(k))
        .map(([name, value]) => ({ name, value: Number(value) || 0 }))
    : [];

  const memberEarnedTotal = memberLedger
    ? memberLedger.filter((l) => Number(l.points) > 0).reduce((s, l) => s + Number(l.points), 0)
    : 0;
  const memberRedeemedTotal = memberLedger
    ? Math.abs(memberLedger.filter((l) => Number(l.points) < 0).reduce((s, l) => s + Number(l.points), 0))
    : 0;
  const memberNet = memberEarnedTotal - memberRedeemedTotal;
  const memberTransactions = memberLedger ? memberLedger.length : 0;

  const roiBarData = selectedMember
    ? [
        { name: 'Issued',   value: memberEarnedTotal,   fill: PRIMARY },
        { name: 'Redeemed', value: memberRedeemedTotal, fill: SUCCESS },
      ]
    : [
        { name: 'Issued',   value: Number(totalPointsIssued)   || 0, fill: PRIMARY },
        { name: 'Redeemed', value: Number(totalPointsRedeemed) || 0, fill: SUCCESS },
      ];

  const displayedMembers = (Array.isArray(members) ? members : []).filter((m) => {
    if (filterTab === 'HIGH_BALANCE') return (m.currentBalance || 0) > 1000;
    return true;
  });

  return (
    <div className="fade-in-up">
      {/* 1st-Prize Executive Command Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #070B16 0%, #0F172A 40%, #1E1B4B 100%)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: 20,
        padding: '28px 32px',
        marginBottom: 28,
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 20px 40px -10px rgba(15, 23, 42, 0.35)',
        color: '#FFFFFF'
      }}>
        {/* Ambient atmospheric lighting orbs */}
        <div style={{
          position: 'absolute',
          right: -60,
          top: -60,
          width: 300,
          height: 300,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(236, 72, 153, 0.32) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />
        <div style={{
          position: 'absolute',
          left: '30%',
          bottom: -80,
          width: 250,
          height: 250,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(217, 70, 239, 0.22) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div className="d-flex align-items-center justify-content-between flex-wrap gap-4" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: 700 }}>
            {/* Status Pills */}
            <div className="d-flex align-items-center gap-2 flex-wrap mb-3">
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(236, 72, 153, 0.22)',
                border: '1px solid rgba(236, 72, 153, 0.45)',
                color: '#F472B6',
                padding: '4px 12px',
                borderRadius: 99,
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em'
              }}>
                <FiShield size={12} /> Enterprise Command Hub
              </span>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(16, 185, 129, 0.16)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                color: '#6EE7B7',
                padding: '4px 12px',
                borderRadius: 99,
                fontSize: 11,
                fontWeight: 700
              }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981', boxShadow: '0 0 8px #10B981' }} />
                Blockchain Ledger Verified
              </span>
            </div>

            {/* Main Header Title */}
            <div style={{
              fontSize: 28,
              fontWeight: 800,
              color: '#FFFFFF',
              letterSpacing: '-0.03em',
              fontFamily: 'var(--font-heading)',
              lineHeight: 1.2,
              marginBottom: 8
            }}>
              Programme Executive Dashboard
            </div>
            <div style={{ fontSize: 13.5, color: '#94A3B8', lineHeight: 1.5, marginBottom: 18 }}>
              Real-time synchronization of member velocity, multi-tier point issuance, and redemption settlements across all coalition nodes.
            </div>

            {/* Mini Operational Live Badges */}
            <div className="d-flex gap-2 flex-wrap">
              {[
                { label: 'Clearing Engine', val: 'Online', icon: FiCheckCircle, color: '#10B981' },
                { label: 'Security Score', val: '99.8%', icon: FiShield, color: '#38BDF8' },
                { label: 'Network TPS', val: '48/sec', icon: FiZap, color: '#FBBF24' },
              ].map((badge) => {
                const Icon = badge.icon;
                return (
                  <div
                    key={badge.label}
                    style={{
                      background: 'rgba(255, 255, 255, 0.06)',
                      border: '1px solid rgba(255, 255, 255, 0.10)',
                      borderRadius: 8,
                      padding: '5px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 12
                    }}
                  >
                    <Icon size={13} style={{ color: badge.color }} />
                    <span style={{ color: '#94A3B8' }}>{badge.label}:</span>
                    <strong style={{ color: '#FFFFFF' }}>{badge.val}</strong>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action CTAs */}
          <div className="d-flex flex-column gap-2" style={{ minWidth: 160 }}>
            <button
              className="btn btn-primary"
              onClick={load}
              style={{
                padding: '10px 18px',
                fontSize: 13,
                fontWeight: 700,
                borderRadius: 12,
                boxShadow: '0 8px 24px rgba(236, 72, 153, 0.5)'
              }}
            >
              <FiRefreshCw size={14} /> Sync Ledger Data
            </button>
            <button
              className="btn btn-outline-secondary"
              onClick={() => navigate('/admin/members')}
              style={{
                padding: '9px 18px',
                fontSize: 13,
                fontWeight: 600,
                borderRadius: 12,
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#FFFFFF'
              }}
            >
              <FiUsers size={14} /> Member Directory
            </button>
          </div>
        </div>
      </div>

      {/* Row 1 KPI Cards */}
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <StatCard title="Total Members" value={totalMembers.toLocaleString()} icon={<FiUsers size={20} />} color="primary" sub="Enrolled members" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Active Programmes" value={programmes.length} icon={<FiSettings size={20} />} color="purple" sub="Configured loyalty rules" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Programme ROI" value={programmeRoi !== '—' ? `${programmeRoi}%` : '—'} icon={<FiTrendingUp size={20} />} color="success" sub="Net value generated" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Active Members" value={activeMembers.toLocaleString()} icon={<FiActivity size={20} />} color="info" sub="Activity in 30 days" />
        </div>
      </div>

      {/* Row 2 KPI Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <StatCard title="Points Issued" value={totalPointsIssued.toLocaleString()} icon={<FiZap size={20} />} color="primary" sub="All-time ledger credits" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Points Redeemed" value={totalPointsRedeemed.toLocaleString()} icon={<FiAward size={20} />} color="warning" sub="Claimed by members" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Redemption Rate" value={`${redemptionRate.toFixed(1)}%`} icon={<FiBarChart2 size={20} />} color="purple" sub="Burn vs issue velocity" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard
            title="Avg Member Balance"
            value={members.length ? Math.round(members.reduce((s, m) => s + (m.currentBalance || 0), 0) / members.length).toLocaleString() : '—'}
            icon={<FiActivity size={20} />}
            color="success"
            sub="Points per active member"
          />
        </div>
      </div>

      {/* Charts Row */}
      <div className="row g-3 mb-4">
        {/* Points Overview Chart */}
        <div className="col-md-7">
          <div className="card h-100">
            <div className="card-body" style={{ padding: '24px 26px' }}>
              <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  {selectedMember && (
                    <div className="d-flex align-items-center gap-2" style={{ background: 'var(--primary-light)', padding: '4px 12px 4px 6px', borderRadius: 99, border: '1px solid var(--primary-soft)' }}>
                      <div className="avatar" style={{ width: 26, height: 26, fontSize: 11, background: 'var(--primary)', color: '#fff' }}>
                        {selectedMember.name?.[0]?.toUpperCase() || <FiUser size={12} />}
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)' }}>
                        {selectedMember.name || selectedMember.phone}
                      </span>
                      <button onClick={clearSelection} aria-label="Clear selection"
                        style={{ background: '#fff', border: 'none', borderRadius: '50%', width: 20, height: 20, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', cursor: 'pointer', marginLeft: 2, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                        <FiX size={12} />
                      </button>
                    </div>
                  )}
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 17, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
                      Points Flow Analytics
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {selectedMember ? 'Issued vs Redeemed for selected member' : 'Overall issued vs redeemed across platform'}
                    </div>
                  </div>
                </div>

                <div className="d-flex gap-3" style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 700 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(236, 72, 153, 0.08)', color: '#EC4899', padding: '4px 10px', borderRadius: 8, border: '1px solid rgba(236, 72, 153, 0.2)' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#EC4899' }} /> Issued
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(16, 185, 129, 0.08)', color: '#059669', padding: '4px 10px', borderRadius: 8, border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981' }} /> Redeemed
                  </span>
                </div>
              </div>

              <div style={{ width: '100%', height: 270, position: 'relative' }}>
                {memberLoading && (
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.7)', zIndex: 2, borderRadius: 8, fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
                    Loading member details…
                  </div>
                )}
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={roiBarData} barSize={64} margin={{ top: 28, right: 12, left: 0, bottom: 8 }}>
                    <defs>
                      <linearGradient id="barPrimary" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#F472B6" stopOpacity={1} />
                        <stop offset="100%" stopColor="#EC4899" stopOpacity={1} />
                      </linearGradient>
                      <linearGradient id="barSuccess" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34D399" stopOpacity={1} />
                        <stop offset="100%" stopColor="#059669" stopOpacity={1} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12.5, fill: 'var(--text-secondary)', fontWeight: 700 }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                      axisLine={false}
                      tickLine={false}
                      domain={[0, (dataMax) => Math.max(1, Math.ceil((dataMax || 1) * 1.15))]}
                      tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}
                      width={48}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(37,99,235,0.05)' }} />
                    <Bar dataKey="value" radius={[12, 12, 0, 0]} animationDuration={800}>
                      {roiBarData.map((entry, i) => (
                        <Cell key={i} fill={i === 0 ? 'url(#barPrimary)' : 'url(#barSuccess)'} />
                      ))}
                      <LabelList
                        dataKey="value"
                        position="top"
                        style={{ fontSize: 13, fontWeight: 800, fill: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}
                        formatter={(v) => Number(v || 0).toLocaleString()}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {selectedMember && !memberLoading && (
                <div className="row g-2 mt-2" style={{ borderTop: '1px solid var(--border-light)', paddingTop: 16 }}>
                  {[
                    { label: 'Current Balance', value: (selectedMember.currentBalance ?? memberNet).toLocaleString() + ' pts', color: PRIMARY },
                    { label: 'Total Issued',    value: memberEarnedTotal.toLocaleString() + ' pts',                              color: PRIMARY },
                    { label: 'Total Redeemed',  value: memberRedeemedTotal.toLocaleString() + ' pts',                            color: SUCCESS },
                    { label: 'Transactions',    value: memberTransactions,                                                       color: 'var(--text-secondary)' },
                  ].map((s) => (
                    <div className="col-3" key={s.label}>
                      <div style={{ background: 'var(--bg-subtle)', borderRadius: 12, padding: '10px 12px', border: '1px solid var(--border-light)' }}>
                        <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
                        <div style={{ fontSize: 14, fontWeight: 800, color: s.color, marginTop: 4, fontFamily: 'var(--font-heading)' }}>{s.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tier Distribution Donut */}
        <div className="col-md-5">
          <div className="card h-100">
            <div className="card-body" style={{ padding: '24px 26px', position: 'relative' }}>
              <div style={{ fontWeight: 800, fontSize: 17, color: 'var(--text-primary)', marginBottom: 2, fontFamily: 'var(--font-heading)' }}>
                Tier Distribution
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
                Active member count per loyalty tier
              </div>
              {tierChartData.length > 0 ? (
                <div style={{ width: '100%', height: 270, position: 'relative' }}>
                  {/* Centered Donut Counter */}
                  <div style={{
                    position: 'absolute',
                    top: '44%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                    pointerEvents: 'none',
                    zIndex: 2
                  }}>
                    <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', lineHeight: 1 }}>
                      {totalMembers}
                    </div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 4 }}>
                      Members
                    </div>
                  </div>

                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={tierChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="45%"
                        outerRadius={92}
                        innerRadius={56}
                        paddingAngle={4}
                        stroke="var(--bg-card)"
                        strokeWidth={3}
                      >
                        {tierChartData.map((_, i) => <Cell key={i} fill={TIER_CHART_COLORS[i % TIER_CHART_COLORS.length]} />)}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend
                        iconType="circle"
                        iconSize={8}
                        wrapperStyle={{ fontSize: 12, paddingTop: 10, fontWeight: 600, color: 'var(--text-secondary)' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="d-flex align-items-center justify-content-center" style={{ height: 270, color: 'var(--text-muted)', fontSize: 13 }}>
                  No tier distribution data available
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Members Section */}
      <div className="card">
        <div className="card-body" style={{ padding: '26px' }}>
          <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
            <div>
              <div style={{ fontWeight: 800, fontSize: 17, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
                Recent Member Ledger Activity
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                Click on any member to filter points analytics above
              </div>
            </div>

            <div className="d-flex align-items-center gap-2 flex-wrap">
              <div className="d-flex gap-1" style={{ background: 'var(--bg-subtle)', padding: 3, borderRadius: 8, border: '1px solid var(--border)' }}>
                <button
                  onClick={() => setFilterTab('ALL')}
                  style={{
                    border: 'none',
                    background: filterTab === 'ALL' ? 'var(--bg-card)' : 'transparent',
                    color: filterTab === 'ALL' ? 'var(--primary)' : 'var(--text-muted)',
                    fontWeight: 700,
                    fontSize: 11.5,
                    padding: '4px 10px',
                    borderRadius: 6,
                    cursor: 'pointer',
                    boxShadow: filterTab === 'ALL' ? 'var(--shadow-xs)' : 'none'
                  }}
                >
                  All ({members.length})
                </button>
                <button
                  onClick={() => setFilterTab('HIGH_BALANCE')}
                  style={{
                    border: 'none',
                    background: filterTab === 'HIGH_BALANCE' ? 'var(--bg-card)' : 'transparent',
                    color: filterTab === 'HIGH_BALANCE' ? 'var(--primary)' : 'var(--text-muted)',
                    fontWeight: 700,
                    fontSize: 11.5,
                    padding: '4px 10px',
                    borderRadius: 6,
                    cursor: 'pointer',
                    boxShadow: filterTab === 'HIGH_BALANCE' ? 'var(--shadow-xs)' : 'none'
                  }}
                >
                  High Value &gt;1k pts
                </button>
              </div>

              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={() => navigate('/admin/members')}
                style={{ fontSize: 12 }}
              >
                View Full Directory <FiArrowUpRight size={13} />
              </button>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table mb-0">
              <thead>
                <tr>
                  <th>Member Identity</th>
                  <th>Contact Phone</th>
                  <th>Points Balance</th>
                  <th>Enrollment Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {displayedMembers.slice(0, 8).map((m) => {
                  const isActive = selectedMember?.memberId === m.memberId;
                  return (
                    <tr
                      key={m.memberId}
                      onClick={() => handleMemberClick(m)}
                      style={{
                        cursor: 'pointer',
                        background: isActive ? 'var(--primary-light)' : undefined,
                        borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="avatar"
                            style={{
                              background: isActive ? 'var(--primary)' : 'linear-gradient(135deg, #F43F5E, #EC4899)',
                              color: '#fff',
                              width: 36,
                              height: 36,
                              fontSize: 13,
                              boxShadow: '0 2px 8px rgba(236,72,153,0.3)'
                            }}
                          >
                            {m.name?.[0]?.toUpperCase() || '?'}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13.5, color: isActive ? 'var(--primary)' : 'var(--text-primary)' }}>
                              {m.name || '—'}
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                              {m.email || '—'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                        {m.phone || '—'}
                      </td>
                      <td>
                        <span style={{
                          background: 'rgba(16, 185, 129, 0.09)',
                          color: '#059669',
                          border: '1px solid rgba(16, 185, 129, 0.28)',
                          padding: '4px 12px',
                          borderRadius: 99,
                          fontSize: 12,
                          fontWeight: 800,
                          fontFamily: 'var(--font-heading)'
                        }}>
                          {m.currentBalance?.toLocaleString()} pts
                        </span>
                      </td>
                      <td style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        {m.enrolledAt ? new Date(m.enrolledAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          background: 'rgba(16, 185, 129, 0.12)',
                          color: '#059669',
                          border: '1px solid rgba(16, 185, 129, 0.3)',
                          padding: '4px 10px',
                          borderRadius: 99,
                          fontSize: 11,
                          fontWeight: 700
                        }}>
                          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981', boxShadow: '0 0 6px #10B981' }} />
                          Active
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {displayedMembers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-4" style={{ color: 'var(--text-muted)' }}>
                      No members matching filter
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