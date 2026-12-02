import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

export default function StatCard({ title, value, icon, color = 'primary', sub, trend }) {
  const colorMap = {
    primary: {
      accent: '#EC4899',
      gradient: 'linear-gradient(135deg, #F43F5E, #EC4899)',
      bg: 'rgba(236, 72, 153, 0.08)',
      border: 'rgba(236, 72, 153, 0.22)',
      glow: 'rgba(236, 72, 153, 0.35)',
      bar: 'linear-gradient(90deg, #F43F5E, #EC4899)'
    },
    success: {
      accent: '#10B981',
      gradient: 'linear-gradient(135deg, #10B981, #059669)',
      bg: 'rgba(16, 185, 129, 0.08)',
      border: 'rgba(16, 185, 129, 0.22)',
      glow: 'rgba(16, 185, 129, 0.35)',
      bar: 'linear-gradient(90deg, #10B981, #34D399)'
    },
    warning: {
      accent: '#F59E0B',
      gradient: 'linear-gradient(135deg, #F59E0B, #D97706)',
      bg: 'rgba(245, 158, 11, 0.08)',
      border: 'rgba(245, 158, 11, 0.22)',
      glow: 'rgba(245, 158, 11, 0.35)',
      bar: 'linear-gradient(90deg, #F59E0B, #FBBF24)'
    },
    danger: {
      accent: '#EF4444',
      gradient: 'linear-gradient(135deg, #EF4444, #DC2626)',
      bg: 'rgba(239, 68, 68, 0.08)',
      border: 'rgba(239, 68, 68, 0.22)',
      glow: 'rgba(239, 68, 68, 0.35)',
      bar: 'linear-gradient(90deg, #EF4444, #F87171)'
    },
    info: {
      accent: '#06B6D4',
      gradient: 'linear-gradient(135deg, #06B6D4, #0891B2)',
      bg: 'rgba(6, 182, 212, 0.08)',
      border: 'rgba(6, 182, 212, 0.22)',
      glow: 'rgba(6, 182, 212, 0.35)',
      bar: 'linear-gradient(90deg, #06B6D4, #38BDF8)'
    },
    purple: {
      accent: '#8B5CF6',
      gradient: 'linear-gradient(135deg, #8B5CF6, #6D28D9)',
      bg: 'rgba(139, 92, 246, 0.08)',
      border: 'rgba(139, 92, 246, 0.22)',
      glow: 'rgba(139, 92, 246, 0.35)',
      bar: 'linear-gradient(90deg, #8B5CF6, #C084FC)'
    },
  };
  const c = colorMap[color] || colorMap.primary;

  return (
    <div
      className="stat-card card-hover"
      style={{
        borderTop: `3px solid ${c.accent}`,
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Background ambient glow behind icon */}
      <div
        style={{
          position: 'absolute',
          top: -30,
          right: -30,
          width: 110,
          height: 110,
          borderRadius: '50%',
          background: c.bg,
          filter: 'blur(24px)',
          pointerEvents: 'none'
        }}
      />

      <div className="d-flex align-items-start justify-content-between" style={{ position: 'relative', zIndex: 1 }}>
        <div className="flex-grow-1" style={{ minWidth: 0, paddingRight: 8 }}>
          <div className="stat-label">{title}</div>
          <div className="stat-value">{value ?? '—'}</div>

          {sub && <div className="stat-sub">{sub}</div>}

          {trend !== undefined && (
            <div
              className="stat-trend"
              style={{
                color: trend >= 0 ? '#10B981' : '#EF4444',
                background: trend >= 0 ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                border: trend >= 0 ? '1px solid rgba(16, 185, 129, 0.28)' : '1px solid rgba(239, 68, 68, 0.28)',
                padding: '3px 8px',
                borderRadius: 6,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontWeight: 700,
                fontSize: 11.5,
              }}
            >
              {trend >= 0 ? (
                <FiTrendingUp size={13} style={{ strokeWidth: 2.5 }} />
              ) : (
                <FiTrendingDown size={13} style={{ strokeWidth: 2.5 }} />
              )}
              <span>{Math.abs(trend)}% vs last month</span>
            </div>
          )}
        </div>

        {/* Floating Glowing Icon Pod */}
        <div
          className="stat-icon"
          style={{
            background: c.gradient,
            color: '#FFFFFF',
            boxShadow: `0 8px 20px ${c.glow}`,
            borderRadius: 14,
            width: 48,
            height: 48,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          {icon}
        </div>
      </div>

      {/* Subtle bottom indicator accent */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 2,
          background: c.bar,
          opacity: 0.7
        }}
      />
    </div>
  );
}