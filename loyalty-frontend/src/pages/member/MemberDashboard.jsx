import { useEffect, useState } from 'react';
import { useAuth } from '../../context/useAuth';
import { MemberService } from '../../services/MemberService';
import { ChallengeService, RedemptionService, TierService } from '../../services/index';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';
import { FiStar, FiAward, FiGift, FiList, FiZap, FiArrowUpRight, FiArrowDownRight, FiUser, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const EVENT_STYLE = {
  EARN:   { bg: '#F0FDF4', color: '#16A34A', label: 'Earn' },
  REDEEM: { bg: '#FEF2F2', color: '#DC2626', label: 'Redeem' },
  ADJUST: { bg: '#FDF2F8', color: '#EC4899', label: 'Adjust' },
  MANUAL: { bg: '#F5F3FF', color: '#7C3AED', label: 'Manual' },
  EXPIRE: { bg: '#FFF7ED', color: '#C2410C', label: 'Expire' },
};

const TIER_GRADIENT = {
  Bronze:   'linear-gradient(135deg,#CD7F32,#A0522D)',
  Silver:   'linear-gradient(135deg,#9CA3AF,#6B7280)',
  Gold:     'linear-gradient(135deg,#F59E0B,#D97706)',
  Platinum: 'linear-gradient(135deg,#6366F1,#4F46E5)',
};

export default function MemberDashboard() {
  const { user } = useAuth();
  const memberId = user?.memberId;
  const [balance, setBalance] = useState(null);
  const [tier, setTier] = useState(null);
  const [nextTier, setNextTier] = useState(null);
  const [ledger, setLedger] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(Boolean(memberId));

  useEffect(() => {
    if (!memberId) return;
    let mounted = true;
    Promise.all([
      MemberService.getBalance(memberId),
      MemberService.getTier(memberId),
      MemberService.getLedger(memberId),
      MemberService.getById(memberId),
      RedemptionService.getMemberRedemptions(memberId),
      ChallengeService.getActive(),
    ])
      .then(([b, t, l, profile, r, c]) => {
        if (!mounted) return;
        setBalance(b.data.currentBalance);
        setTier(t.data);
        setLedger(l.data);
        const pid = profile?.data?.programmeId;
        setRedemptions(r.data);
        setChallenges(c.data);
        if (pid) {
          TierService.getTiersByProgramme(pid)
            .then((resp) => {
              if (!mounted) return;
              const list = (resp.data || []).slice().sort((a, b) => (a.level || 0) - (b.level || 0));
              const currentLevel = t.data?.level || 0;
              const next = list.filter((x) => (x.level || 0) > currentLevel).sort((a, b) => (a.level || 0) - (b.level || 0))[0];
              setNextTier(next || null);
            })
            .catch(() => {});
        }
      })
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, [memberId]);

  if (loading) return <Loader />;

  if (!memberId) return (
    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
      <div style={{ width: 68, height: 68, borderRadius: 20, background: 'var(--primary-light)', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
        <FiUser size={34} />
      </div>
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8, color: 'var(--text-primary)' }}>No Member Account Linked</div>
      <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Please contact support to link your member account.</div>
    </div>
  );

  const tierGrad = TIER_GRADIENT[tier?.name] || 'linear-gradient(135deg,#F43F5E,#EC4899)';
  const earnedTotal = ledger.filter(l => l.points > 0).reduce((s, l) => s + l.points, 0);
  const redeemedTotal = Math.abs(ledger.filter(l => l.points < 0).reduce((s, l) => s + l.points, 0));

  return (
    <div className="fade-in-up">
      {/* Welcome Banner */}
      <div style={{ background: 'linear-gradient(135deg,#F43F5E,#EC4899)', borderRadius: 16, padding: '24px 28px', marginBottom: 24, color: '#fff', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: -20, top: -20, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'absolute', right: 40, bottom: -40, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
        <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 4 }}>Welcome back,</div>
        <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span>{user?.name}</span>
          <span style={{ fontSize: 11, fontWeight: 700, background: 'rgba(255,255,255,0.20)', padding: '3px 9px', borderRadius: 99, letterSpacing: '0.04em', textTransform: 'uppercase' }}>Active Member</span>
        </div>
        <div style={{ fontSize: 13, opacity: 0.75 }}>Here's your loyalty programme overview</div>
      </div>

      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <StatCard title="Points Balance" value={balance?.toLocaleString()} icon={<FiStar size={20} />} color="warning" sub="Available to redeem" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Current Tier" value={tier?.name || 'None'} icon={<FiAward size={20} />} color="primary" sub={`Level ${tier?.level || 0}`} />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Redemptions" value={redemptions.length} icon={<FiGift size={20} />} color="success" sub="Total redeemed" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Transactions" value={ledger.length} icon={<FiList size={20} />} color="info" sub="All time" />
        </div>
      </div>

      <div className="row g-3 mb-4">
        {/* Tier Card */}
        {tier && (
          <div className="col-md-4">
            <div style={{ background: tierGrad, borderRadius: 16, padding: 24, color: '#fff', height: '100%' }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.8, marginBottom: 8 }}>Current Tier</div>
              <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 4 }}>{tier.name}</div>
              <div style={{ fontSize: 12, opacity: 0.85, marginBottom: 16 }}>Level {tier.level}</div>
              <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 8, padding: '10px 14px', marginBottom: 12 }}>
                <div style={{ fontSize: 11, opacity: 0.8, marginBottom: 4 }}>Entry Points</div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{tier.entryPoints?.toLocaleString()} pts</div>
              </div>

              {(() => {
                const currentEntry = Number(tier.entryPoints) || 0;
                const nextEntry = nextTier ? Number(nextTier.entryPoints) : null;
                if (nextEntry == null) {
                  return (
                    <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 8, padding: '10px 14px', marginBottom: 12 }}>
                      <div style={{ fontSize: 11, opacity: 0.9, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <FiCheckCircle size={13} /> Highest tier reached
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>You have unlocked all benefits</div>
                    </div>
                  );
                }
                const total = Math.max(1, nextEntry - currentEntry);
                const earned = Math.max(0, Math.min(total, (Number(balance) || 0) - currentEntry));
                const pct = Math.round((earned / total) * 100);
                return (
                  <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 8, padding: '10px 14px', marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, opacity: 0.9, marginBottom: 6 }}>
                      <span>Progress to <strong style={{ opacity: 1 }}>{nextTier.name}</strong></span>
                      <span style={{ fontWeight: 700 }}>{pct}%</span>
                    </div>
                    <div style={{ height: 6, background: 'rgba(255,255,255,0.25)', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: '#fff', borderRadius: 99, transition: 'width 0.6s' }} />
                    </div>
                    <div style={{ fontSize: 11, opacity: 0.9, marginTop: 6 }}>
                      {(nextEntry - (Number(balance) || 0)).toLocaleString()} pts to go
                    </div>
                  </div>
                );
              })()}

              <div style={{ fontSize: 12, opacity: 0.85, lineHeight: 1.5 }}>{tier.benefits || 'No benefits listed'}</div>
            </div>
          </div>
        )}

        {/* Points Summary */}
        <div className={tier ? 'col-md-8' : 'col-12'}>
          <div className="card h-100">
            <div className="card-body">
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Points Summary</div>
              <div className="row g-3 mb-4">
                <div className="col-6">
                  <div style={{ background: '#F0FDF4', borderRadius: 10, padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                      <FiArrowUpRight size={14} color="#16A34A" />
                      <span style={{ fontSize: 11, fontWeight: 600, color: '#16A34A', textTransform: 'uppercase' }}>Total Earned</span>
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: '#16A34A' }}>{earnedTotal.toLocaleString()}</div>
                    <div style={{ fontSize: 11, color: '#86EFAC' }}>points</div>
                  </div>
                </div>
                <div className="col-6">
                  <div style={{ background: '#FEF2F2', borderRadius: 10, padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                      <FiArrowDownRight size={14} color="#DC2626" />
                      <span style={{ fontSize: 11, fontWeight: 600, color: '#DC2626', textTransform: 'uppercase' }}>Total Redeemed</span>
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: '#DC2626' }}>{redeemedTotal.toLocaleString()}</div>
                    <div style={{ fontSize: 11, color: '#FCA5A5' }}>points</div>
                  </div>
                </div>
              </div>
              {/* Mini progress */}
              {earnedTotal > 0 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                    <span>Redemption rate</span>
                    <span>{Math.round((redeemedTotal / earnedTotal) * 100)}%</span>
                  </div>
                  <div className="progress" style={{ height: 6 }}>
                    <div className="progress-bar" style={{ width: `${Math.min(100, Math.round((redeemedTotal / earnedTotal) * 100))}%`, background: '#EC4899' }} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        {/* Recent Transactions */}
        <div className="col-md-6">
          <div className="card h-100">
            <div className="card-body">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Recent Transactions</div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ledger.length} total</span>
              </div>
              {ledger.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)', fontSize: 13 }}>
                  <FiList size={28} style={{ opacity: 0.3, marginBottom: 8 }} /><br />No transactions yet
                </div>
              ) : (
                ledger.slice(0, 6).map((l) => {
                  const s = EVENT_STYLE[l.eventType] || EVENT_STYLE.EARN;
                  return (
                    <div key={l.ledgerId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {l.points > 0 ? <FiArrowUpRight size={14} color={s.color} /> : <FiArrowDownRight size={14} color={s.color} />}
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{s.label}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{l.referenceId || '—'}</div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: s.color }}>
                          {l.points > 0 ? '+' : ''}{l.points} pts
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{l.earnDate || '—'}</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Active Challenges */}
        <div className="col-md-6">
          <div className="card h-100">
            <div className="card-body">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Active Challenges</div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{challenges.length} active</span>
              </div>
              {challenges.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)', fontSize: 13 }}>
                  <FiZap size={28} style={{ opacity: 0.3, marginBottom: 8 }} /><br />No active challenges
                </div>
              ) : (
                challenges.slice(0, 4).map((c) => (
                  <div key={c.challengeId} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{c.type}</div>
                      </div>
                      <span style={{ background: '#FFFBEB', color: '#D97706', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>
                        +{c.bonusPoints} pts
                      </span>
                    </div>
                    <div className="progress" style={{ height: 4 }}>
                      <div className="progress-bar" style={{ width: '40%', background: '#F59E0B' }} />
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                      Ends {c.endAt ? new Date(c.endAt).toLocaleDateString() : '—'}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
