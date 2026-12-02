import { useEffect, useState } from 'react';
import { ChallengeService } from '../../services/index';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';
import { FiZap, FiClock, FiAward, FiTrendingUp, FiShoppingCart, FiRepeat, FiArrowRight } from 'react-icons/fi';

const TYPE_CONFIG = {
  PURCHASE_COUNT: { icon: FiShoppingCart, color: '#2563EB', bg: '#EFF6FF' },
  STREAK:         { icon: FiRepeat,       color: '#7C3AED', bg: '#F5F3FF' },
  SPEND:          { icon: FiTrendingUp,   color: '#D97706', bg: '#FFFBEB' },
  REFERRAL:       { icon: FiZap,          color: '#16A34A', bg: '#F0FDF4' },
};

function getCountdown(endAt) {
  if (!endAt) return null;
  const diff = new Date(endAt) - new Date();
  if (diff <= 0) return 'Ended';
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  if (days > 0) return `${days}d ${hours}h left`;
  return `${hours}h left`;
}

export default function AdminChallenges() {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ChallengeService.getActive()
      .then((r) => setChallenges(r.data))
      .catch(() => toast.error('Failed to load challenges'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const active = challenges.filter(c => c.status === 'ACTIVE');
  const others = challenges.filter(c => c.status !== 'ACTIVE');

  return (
    <div className="fade-in-up">
      {/* Header */}
      <div className="page-header d-flex align-items-start justify-content-between">
        <div>
          <div className="page-title">Challenges & Gamification</div>
          <div className="page-subtitle">{active.length} active · {others.length} inactive</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span style={{ background: '#F0FDF4', color: '#16A34A', padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600 }}>
            {active.length} Active
          </span>
        </div>
      </div>

      {challenges.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}>
          <FiZap size={48} style={{ opacity: 0.15, marginBottom: 16 }} />
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>No Challenges Yet</div>
          <div style={{ fontSize: 13 }}>Challenges will appear here once created.</div>
        </div>
      ) : (
        <div className="row g-3">
          {challenges.map((c) => {
            const typeCfg = TYPE_CONFIG[c.type] || TYPE_CONFIG.PURCHASE_COUNT;
            const Icon = typeCfg.icon;
            const countdown = getCountdown(c.endAt);
            const isActive = c.status === 'ACTIVE';
            const daysTotal = c.startAt && c.endAt
              ? Math.max(1, Math.ceil((new Date(c.endAt) - new Date(c.startAt)) / 86400000))
              : 30;
            const daysLeft = c.endAt ? Math.max(0, Math.ceil((new Date(c.endAt) - new Date()) / 86400000)) : 0;
            const progress = Math.round(((daysTotal - daysLeft) / daysTotal) * 100);

            return (
              <div className="col-md-6 col-lg-4" key={c.challengeId}>
                <div className="card card-hover h-100">
                  <div className="card-body" style={{ padding: '20px' }}>
                    {/* Top row */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: typeCfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon size={20} color={typeCfg.color} />
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <span style={{
                          background: isActive ? '#F0FDF4' : '#F1F5F9',
                          color: isActive ? '#16A34A' : '#64748B',
                          padding: '3px 8px', borderRadius: 6, fontSize: 10, fontWeight: 700, textTransform: 'uppercase'
                        }}>
                          {c.status}
                        </span>
                        <span style={{ background: typeCfg.bg, color: typeCfg.color, padding: '3px 8px', borderRadius: 6, fontSize: 10, fontWeight: 700 }}>
                          {c.type?.replace('_', ' ')}
                        </span>
                      </div>
                    </div>

                    {/* Title */}
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6, lineHeight: 1.4 }}>{c.name}</div>

                    {/* Bonus */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
                      <FiAward size={14} color="#D97706" />
                      <span style={{ fontSize: 16, fontWeight: 800, color: '#D97706' }}>+{c.bonusPoints?.toLocaleString()}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>bonus pts</span>
                    </div>

                    {/* Progress */}
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                        <span>Time progress</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="progress" style={{ height: 6 }}>
                        <div className="progress-bar" style={{ width: `${progress}%`, background: isActive ? typeCfg.color : '#94A3B8' }} />
                      </div>
                    </div>

                    {/* Dates */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        {c.startAt ? new Date(c.startAt).toLocaleDateString() : '—'}
                        <FiArrowRight size={11} style={{ opacity: 0.6 }} />
                        {c.endAt ? new Date(c.endAt).toLocaleDateString() : '—'}
                      </span>
                      {countdown && isActive && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: daysLeft <= 3 ? '#DC2626' : 'var(--text-muted)', fontWeight: 500 }}>
                          <FiClock size={11} /> {countdown}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
