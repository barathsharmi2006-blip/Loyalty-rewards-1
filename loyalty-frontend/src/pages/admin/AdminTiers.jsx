import { useEffect, useState, useMemo } from 'react';
import { MemberService } from '../../services/MemberService';
import { ProgrammeService } from '../../services/ProgrammeService';
import { TierService } from '../../services/index';
import Loader from '../../components/Loader';
import TierBadge from '../../components/TierBadge';
import {
  FiAward, FiStar, FiShield, FiZap, FiUsers,
  FiX, FiSearch, FiPhone, FiArrowRight
} from 'react-icons/fi';

const ICON_BY_TIER = { Bronze: FiAward, Silver: FiStar, Gold: FiShield, Platinum: FiZap };
const DEFAULT_TIERS = {
  Bronze:   { tierId: 'default-bronze',   level: 1, entryPoints: 0,     name: 'Bronze',   gradient: 'linear-gradient(135deg,#CD7F32,#A0522D)', lightBg: '#FEF3C7', textColor: '#92400E' },
  Silver:   { tierId: 'default-silver',   level: 2, entryPoints: 1000,  name: 'Silver',   gradient: 'linear-gradient(135deg,#9CA3AF,#6B7280)', lightBg: '#F1F5F9', textColor: '#475569' },
  Gold:     { tierId: 'default-gold',     level: 3, entryPoints: 5000,  name: 'Gold',     gradient: 'linear-gradient(135deg,#F59E0B,#D97706)', lightBg: '#FEF9C3', textColor: '#854D0E' },
  Platinum: { tierId: 'default-platinum', level: 4, entryPoints: 15000, name: 'Platinum', gradient: 'linear-gradient(135deg,#6366F1,#4F46E5)', lightBg: '#EDE9FE', textColor: '#5B21B6' },
};
const DEFAULT_DESCRIPTIONS = {
  Bronze:   'Entry level tier for all new members',
  Silver:   'For members with consistent engagement',
  Gold:     'Premium tier for loyal members',
  Platinum: 'Elite tier for top-performing members',
};

function buildFallbackTiers() {
  return Object.values(DEFAULT_TIERS);
}

function mergeTiersWithStatic(apiTiers) {
  if (!apiTiers || apiTiers.length === 0) {
    return buildFallbackTiers();
  }
  const byName = {};
  for (const t of apiTiers) byName[t.name] = t;
  return Object.values(DEFAULT_TIERS).map((d) => {
    const live = byName[d.name];
    return live
      ? { ...d, tierId: live.tierId, level: live.level, entryPoints: live.entryPoints, programmeId: live.programmeId, benefits: live.benefits }
      : d;
  });
}

function computeMembersByTier(members, tierList) {
  const sorted = [...tierList].sort((a, b) => (a.level || 0) - (b.level || 0));
  const map = {};
  for (const t of sorted) map[t.tierId] = [];
  for (const m of members) {
    const pts = Number(m.currentBalance) || 0;
    const matched = [...sorted].reverse().find((t) => pts >= (t.entryPoints || 0)) || sorted[0];
    if (matched) map[matched.tierId].push(m);
  }
  return map;
}

export default function AdminTiers() {
  const [loading, setLoading] = useState(true);
  const [tiers, setTiers] = useState([]);
  const [members, setMembers] = useState([]);
  const [activeTier, setActiveTier] = useState(null);
  const [search, setSearch] = useState('');

  const byTier = useMemo(() => computeMembersByTier(members, tiers), [members, tiers]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const pRes = await ProgrammeService.getAll();
        if (!mounted) return;
        const progs = pRes.data || [];
        const pid = progs[0]?.programmeId;
        if (pid) {
          try {
            const tRes = await TierService.getTiersByProgramme(pid);
            if (mounted) setTiers(mergeTiersWithStatic(tRes.data || []));
          } catch {
            if (mounted) setTiers(mergeTiersWithStatic([]));
          }
        } else {
          if (mounted) setTiers(mergeTiersWithStatic([]));
        }
      } catch {
        if (mounted) { setTiers(mergeTiersWithStatic([])); }
      }
      try {
        const mRes = await MemberService.getAll();
        if (mounted) setMembers(mRes.data || []);
      } catch {
        if (mounted) setMembers([]);
      }
      if (mounted) setLoading(false);
    };
    load();
    return () => { mounted = false; };
  }, []);

  if (loading) return <Loader />;

  const openTier = (tier) => {
    setActiveTier(tier);
    setSearch('');
  };
  const closeTier = () => setActiveTier(null);

  const activeMembers = activeTier ? (byTier[activeTier.tierId] || []) : [];
  const filteredActive = activeMembers.filter((m) => {
    const q = search.toLowerCase();
    return [m.name, m.phone, m.email, m.customerId].some((v) => v && String(v).toLowerCase().includes(q));
  });

  return (
    <div className="fade-in-up">
      <div className="page-header d-flex align-items-start justify-content-between flex-wrap gap-2">
        <div>
          <div className="page-title">Tier Management</div>
          <div className="page-subtitle">{tiers.length} tiers configured · {members.length} members</div>
        </div>
        <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 700 }}>
          {tiers.length} Tiers
        </span>
      </div>

      <div className="d-flex align-items-center gap-2 mb-4 p-3" style={{ background: 'var(--primary-light)', border: '1px solid var(--primary-soft)', borderRadius: 12 }}>
        <FiShield size={16} color="var(--primary)" style={{ flexShrink: 0 }} />
        <div style={{ fontSize: 12.5, color: 'var(--primary)' }}>
          Tap a tier card to see all members in that tier. Tier assignment is based on each member's current points balance.
        </div>
      </div>

      <div className="row g-4 mb-4">
        {tiers.length === 0 ? (
          <div className="col-12 text-center text-muted py-5">No tiers configured</div>
        ) : tiers.map((tier) => {
          const style = DEFAULT_TIERS[tier.name] || { gradient: 'linear-gradient(135deg,#F43F5E,#EC4899)', lightBg: 'var(--primary-light)', textColor: 'var(--primary)' };
          const Icon = ICON_BY_TIER[tier.name] || FiAward;
          const count = (byTier[tier.tierId] || []).length;
          return (
            <div className="col-md-6 col-lg-3" key={tier.tierId}>
              <div
                className="tier-card card-hover"
                onClick={() => openTier(tier)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openTier(tier); } }}
                style={{ cursor: 'pointer' }}
              >
                <div className="tier-card-header" style={{ background: style.gradient }}>
                  <div style={{ position: 'absolute', right: -16, top: -16, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
                  <div style={{ position: 'absolute', right: 16, bottom: -24, width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, position: 'relative', zIndex: 1 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={20} color="#fff" />
                    </div>
                    <span style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
                      Level {tier.level}
                    </span>
                  </div>
                  <div style={{ color: '#fff', fontWeight: 800, fontSize: 22, marginBottom: 2, position: 'relative', zIndex: 1 }}>{tier.name}</div>
                  <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, position: 'relative', zIndex: 1 }}>{DEFAULT_DESCRIPTIONS[tier.name] || 'Loyalty tier'}</div>
                </div>

                <div className="tier-card-body">
                  <div style={{ background: style.lightBg, borderRadius: 10, padding: '12px 14px', marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: style.textColor, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>Entry Points</div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: style.textColor }}>
                        {tier.entryPoints === 0 ? 'Free' : `${(tier.entryPoints || 0).toLocaleString()} pts`}
                      </div>
                    </div>
                    <FiStar size={18} color={style.textColor} style={{ opacity: 0.5 }} />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--bg-page)', borderRadius: 10, border: '1px dashed var(--border)' }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: style.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FiUsers size={16} color="#fff" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Members in Tier</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)' }}>{count.toLocaleString()}</div>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 700 }}>View ›</div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: '20px 24px' }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Tier Progression Path</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 0, overflowX: 'auto', paddingBottom: 8 }}>
            {tiers.map((tier, idx) => {
              const style = DEFAULT_TIERS[tier.name] || { gradient: 'linear-gradient(135deg,#F43F5E,#EC4899)' };
              const Icon = ICON_BY_TIER[tier.name] || FiAward;
              return (
                <div key={tier.tierId} style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 130 }}>
                  <div style={{ textAlign: 'center', flex: 1 }}>
                    <div style={{ width: 50, height: 50, borderRadius: '50%', background: style.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
                      <Icon size={20} color="#fff" />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{tier.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {(tier.entryPoints || 0) === 0 ? 'Start' : `${(tier.entryPoints || 0).toLocaleString()} pts`}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                      {(byTier[tier.tierId] || []).length} member{(byTier[tier.tierId] || []).length === 1 ? '' : 's'}
                    </div>
                  </div>
                  {idx < tiers.length - 1 && (
                    <div style={{ flex: 1, height: 2, background: 'var(--border)', position: 'relative', minWidth: 40 }}>
                      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-card)', padding: '0 4px', color: 'var(--text-muted)' }}>
                        <FiArrowRight size={13} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tier Members Modal */}
      {activeTier && (
        <div className="fade-in" style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={closeTier}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: 'var(--bg-card)', borderRadius: 16, width: '100%', maxWidth: 760, maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 60px rgba(15,23,42,0.20)' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="d-flex align-items-center gap-3">
                <div style={{ width: 44, height: 44, borderRadius: 12, background: (DEFAULT_TIERS[activeTier.name] || { gradient: 'linear-gradient(135deg,#F43F5E,#EC4899)' }).gradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {(() => { const Icon = ICON_BY_TIER[activeTier.name] || FiAward; return <Icon size={20} color="#fff" />; })()}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 17, color: 'var(--text-primary)' }}>{activeTier.name} Members</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Level {activeTier.level} · Entry at {(activeTier.entryPoints || 0).toLocaleString()} pts · {activeMembers.length} member{activeMembers.length === 1 ? '' : 's'}
                  </div>
                </div>
              </div>
              <button onClick={closeTier} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, color: 'var(--text-muted)', lineHeight: 1 }}>×</button>
            </div>

            <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)' }}>
              <div className="search-input-wrap" style={{ maxWidth: 360 }}>
                <FiSearch className="search-icon" size={14} />
                <input className="form-control" placeholder="Search by name, phone, email, customer ID…"
                  value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>

            <div style={{ padding: '0 8px', overflowY: 'auto', flex: 1 }}>
              {activeMembers.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
                  <FiUsers size={40} style={{ opacity: 0.2, marginBottom: 12 }} />
                  <div style={{ fontSize: 14, fontWeight: 600 }}>No members in this tier</div>
                  <div style={{ fontSize: 12, marginTop: 4 }}>Members appear here once they reach {(activeTier.entryPoints || 0).toLocaleString()} points.</div>
                </div>
              ) : (
                <table className="table mb-0" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Customer ID</th>
                      <th>Contact</th>
                      <th>Balance</th>
                      <th>Tier</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredActive.map((m) => (
                      <tr key={m.memberId}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <div className="avatar avatar-sm" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                              {m.name?.[0]?.toUpperCase() || '?'}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 13 }}>{m.name || '—'}</div>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.email || '—'}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--primary)', fontWeight: 700 }}>
                          {m.customerId || '—'}
                        </td>
                        <td style={{ fontSize: 13 }}>
                          <div className="d-flex align-items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                            <FiPhone size={11} /> {m.phone}
                          </div>
                        </td>
                        <td>
                          <span style={{ background: '#F0FDF4', color: '#16A34A', padding: '3px 8px', borderRadius: 6, fontSize: 12, fontWeight: 700 }}>
                            {(m.currentBalance || 0).toLocaleString()} pts
                          </span>
                        </td>
                        <td>
                          <TierBadge member={m} programmeId={m.programmeId} />
                        </td>
                      </tr>
                    ))}
                    {filteredActive.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                          No members match "{search}"
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>

            <div style={{ padding: '14px 24px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Showing {filteredActive.length} of {activeMembers.length} members
              </span>
              <button className="btn btn-outline-secondary btn-sm" onClick={closeTier}>
                <FiX size={12} /> Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}