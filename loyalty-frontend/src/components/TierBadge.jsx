import { useProgrammeTiers, getCachedTiers } from '../utils/tierUtils';

const TIER_STYLES = {
  Bronze:   { bg: 'linear-gradient(135deg, rgba(180, 83, 9, 0.12), rgba(217, 119, 6, 0.18))', color: '#B45309', border: '1px solid rgba(180, 83, 9, 0.35)', dot: '#D97706' },
  Silver:   { bg: 'linear-gradient(135deg, rgba(100, 116, 139, 0.12), rgba(148, 163, 184, 0.18))', color: '#475569', border: '1px solid rgba(100, 116, 139, 0.35)', dot: '#94A3B8' },
  Gold:     { bg: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(251, 191, 36, 0.22))', color: '#B45309', border: '1px solid rgba(245, 158, 11, 0.40)', dot: '#F59E0B' },
  Platinum: { bg: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.22))', color: '#4F46E5', border: '1px solid rgba(99, 102, 241, 0.40)', dot: '#8B5CF6' },
};

export default function TierBadge({ member, programmeId }) {
  const tiers = useProgrammeTiers(programmeId);
  const list = tiers.length ? tiers : getCachedTiers(programmeId);
  if (!programmeId) {
    return (
      <span style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)', padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 600 }}>
        None
      </span>
    );
  }
  const pts = Number(member?.currentBalance) || 0;
  const matched = list
    .filter((t) => pts >= (t.entryPoints || 0))
    .sort((a, b) => (b.level || 0) - (a.level || 0))[0] || list[0];
  if (!matched) {
    return (
      <span style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)', padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 600 }}>
        —
      </span>
    );
  }
  const style = TIER_STYLES[matched.name] || { bg: '#E0F2FE', color: '#0369A1', border: '1px solid rgba(3,105,161,0.25)', dot: '#0369A1' };
  return (
    <span style={{
      background: style.bg,
      color: style.color,
      border: style.border || '1px solid transparent',
      padding: '3px 10px',
      borderRadius: 99,
      fontSize: 11,
      fontWeight: 700,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      fontFamily: 'var(--font-heading)'
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: style.dot || style.color }} />
      {matched.name}
    </span>
  );
}