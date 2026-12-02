import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../context/useAuth';
import { MemberService } from '../../services/MemberService';
import Loader from '../../components/Loader';
import PageHeader from '../../components/PageHeader';
import toast from 'react-hot-toast';
import { FiStar, FiTrendingUp, FiRefreshCw, FiAward } from 'react-icons/fi';

export default function MemberBalance() {
  const { user } = useAuth();
  const memberId = user?.memberId;
  const [data, setData] = useState(null);
  const [tier, setTier] = useState(null);
  const [loading, setLoading] = useState(Boolean(memberId));

  const load = useCallback(() => {
    if (!memberId) return;
    setLoading(true);
    Promise.all([
      MemberService.getBalance(memberId),
      MemberService.getTier(memberId),
    ])
      .then(([b, t]) => { setData(b.data); setTier(t.data); })
      .catch(() => toast.error('Failed to load balance'))
      .finally(() => setLoading(false));
  }, [memberId]);

  useEffect(() => {
    if (!memberId) return;
    let mounted = true;
    Promise.all([
      MemberService.getBalance(memberId),
      MemberService.getTier(memberId),
    ])
      .then(([b, t]) => {
        if (mounted) {
          setData(b.data);
          setTier(t.data);
        }
      })
      .catch(() => toast.error('Failed to load balance'))
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, [memberId]);

  if (loading) return <Loader />;

  const TIER_GRADIENT = {
    Bronze:   'linear-gradient(135deg,#CD7F32,#A0522D)',
    Silver:   'linear-gradient(135deg,#9CA3AF,#6B7280)',
    Gold:     'linear-gradient(135deg,#F59E0B,#D97706)',
    Platinum: 'linear-gradient(135deg,#6366F1,#4F46E5)',
  };
  const tierGrad = TIER_GRADIENT[tier?.name] || 'linear-gradient(135deg,#F43F5E,#EC4899)';
  const nextTierPoints = tier?.level === 1 ? 1000 : tier?.level === 2 ? 5000 : tier?.level === 3 ? 15000 : null;
  const progress = nextTierPoints ? Math.min(100, Math.round(((data?.currentBalance || 0) / nextTierPoints) * 100)) : 100;

  return (
    <div className="fade-in-up">
      <PageHeader
        subtitle="Your current points balance and tier status"
        actions={
          <button className="btn btn-outline-secondary btn-sm" onClick={load}>
            <FiRefreshCw size={13} /> Refresh
          </button>
        }
      />

      <div className="row g-3 justify-content-center">
        {/* Main Balance Card */}
        <div className="col-md-5">
          <div style={{ background: 'linear-gradient(135deg,#F43F5E,#EC4899)', borderRadius: 20, padding: '36px 28px', color: '#fff', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: -40, right: -40, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
            <div style={{ position: 'absolute', bottom: -30, left: -30, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <FiStar size={28} color="#FCD34D" />
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
                Available Points
              </div>
              <div style={{ fontSize: 52, fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1, marginBottom: 8 }}>
                {data?.currentBalance?.toLocaleString() ?? '—'}
              </div>
              <div style={{ fontSize: 14, opacity: 0.75 }}>points</div>
            </div>
          </div>
        </div>

        {/* Tier & Progress Card */}
        <div className="col-md-5">
          <div className="card h-100">
            <div className="card-body" style={{ padding: '24px' }}>
              {tier ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 12, background: tierGrad, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FiAward size={22} color="#fff" />
                    </div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Current Tier</div>
                      <div style={{ fontSize: 20, fontWeight: 800 }}>{tier.name}</div>
                    </div>
                    <span style={{ marginLeft: 'auto', background: 'var(--primary-light)', color: 'var(--primary)', padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700 }}>
                      Level {tier.level}
                    </span>
                  </div>

                  <div style={{ background: 'var(--bg-page)', borderRadius: 10, padding: '14px 16px', marginBottom: 16 }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{tier.benefits || 'Standard benefits'}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Entry: <strong>{tier.entryPoints?.toLocaleString()} pts</strong></div>
                  </div>

                  {nextTierPoints && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <FiTrendingUp size={12} /> Progress to next tier
                        </span>
                        <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{progress}%</span>
                      </div>
                      <div className="progress" style={{ height: 8 }}>
                        <div className="progress-bar" style={{ width: `${progress}%`, background: 'var(--primary)' }} />
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                        {Math.max(0, nextTierPoints - (data?.currentBalance || 0)).toLocaleString()} pts needed for next tier
                      </div>
                    </div>
                  )}
                  {!nextTierPoints && (
                    <div style={{ textAlign: 'center', padding: '12px 0', color: '#7C3AED', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                      <FiAward size={16} /> You're at the highest tier!
                    </div>
                  )}
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)' }}>
                  <FiAward size={32} style={{ opacity: 0.2, marginBottom: 8 }} />
                  <div style={{ fontSize: 13 }}>No tier assigned yet</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Member ID */}
        <div className="col-md-10">
          <div style={{ background: 'var(--bg-page)', borderRadius: 10, padding: '12px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Member ID</div>
            <div style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--text-secondary)', fontWeight: 600 }}>{data?.memberId || '—'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
