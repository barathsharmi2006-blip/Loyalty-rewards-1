import PageHeader from '../../components/PageHeader';
import { FiShield, FiCheckCircle, FiAlertTriangle, FiEye } from 'react-icons/fi';

export default function AdminFraud() {
  return (
    <div className="fade-in-up">
      <PageHeader subtitle="Monitor and review suspicious activity" />

      {/* Status Banner */}
      <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 12, padding: '14px 20px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
        <FiCheckCircle size={18} color="#16A34A" style={{ flexShrink: 0 }} />
        <div>
          <div style={{ fontWeight: 600, fontSize: 13, color: '#15803D' }}>System Status: Clean</div>
          <div style={{ fontSize: 12, color: '#16A34A', marginTop: 2 }}>No active fraud flags detected at this time.</div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Open Flags', value: '0', color: '#DC2626', bg: '#FEF2F2', icon: FiAlertTriangle },
          { label: 'Under Review', value: '0', color: '#D97706', bg: '#FFFBEB', icon: FiEye },
          { label: 'Resolved', value: '0', color: '#16A34A', bg: '#F0FDF4', icon: FiCheckCircle },
          { label: 'Total Monitored', value: '—', color: '#EC4899', bg: '#FDF2F8', icon: FiShield },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div className="col-6 col-md-3" key={s.label}>
              <div style={{ background: s.bg, borderRadius: 12, padding: '18px 20px', border: `1px solid ${s.bg}` }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: s.color, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
                  <Icon size={16} color={s.color} style={{ opacity: 0.7 }} />
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      <div className="card">
        <div className="card-body" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#FDF2F8', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <FiShield size={32} color="#EC4899" />
          </div>
          <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 8 }}>Fraud Monitor</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 420, margin: '0 auto', lineHeight: 1.6 }}>
            Fraud monitoring queue will appear here once fraud flag data is available from the backend.
            The system automatically flags suspicious earn patterns, duplicate transactions, and unusual redemption activity.
          </div>
          <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            {['Duplicate Transactions', 'Velocity Checks', 'Unusual Patterns', 'Account Takeover'].map((f) => (
              <span key={f} style={{ background: 'var(--bg-page)', border: '1px solid var(--border)', borderRadius: 99, padding: '6px 14px', fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>
                {f}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
