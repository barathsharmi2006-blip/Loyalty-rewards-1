import { useState } from 'react';
import { MemberService } from '../../services/MemberService';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';
import { FiSearch, FiUser, FiZap, FiList } from 'react-icons/fi';

const EVENT_CONFIG = {
  EARN:   { bg: '#F0FDF4', color: '#16A34A' },
  REDEEM: { bg: '#FEF2F2', color: '#DC2626' },
  ADJUST: { bg: '#EFF6FF', color: '#2563EB' },
  MANUAL: { bg: '#F5F3FF', color: '#7C3AED' },
  EXPIRE: { bg: '#FFF7ED', color: '#C2410C' },
};

export default function SupportDashboard() {
  const [memberId, setMemberId] = useState('');
  const [member, setMember] = useState(null);
  const [ledger, setLedger] = useState([]);
  const [loading, setLoading] = useState(false);
  const [adjustForm, setAdjustForm] = useState({ points: '', reason: '', agentId: '' });
  const [adjusting, setAdjusting] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!memberId.trim()) { toast.error('Enter a member ID'); return; }
    setLoading(true);
    try {
      const [m, l] = await Promise.all([
        MemberService.getById(memberId.trim()),
        MemberService.getLedger(memberId.trim()),
      ]);
      setMember(m.data);
      setLedger(l.data);
    } catch {
      toast.error('Member not found');
      setMember(null);
      setLedger([]);
    } finally { setLoading(false); }
  };

  const handleAdjust = async (e) => {
    e.preventDefault();
    if (!adjustForm.points || !adjustForm.reason) { toast.error('Points and reason are required'); return; }
    setAdjusting(true);
    try {
      await MemberService.manualAdjust(memberId, {
        points: parseInt(adjustForm.points),
        reason: adjustForm.reason,
        agentId: adjustForm.agentId || undefined,
      });
      toast.success('Adjustment applied!');
      setAdjustForm({ points: '', reason: '', agentId: '' });
      const l = await MemberService.getLedger(memberId);
      setLedger(l.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Adjustment failed');
    } finally { setAdjusting(false); }
  };

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div>
          <div className="page-title">Customer Support Dashboard</div>
          <div className="page-subtitle">Search members and manage manual adjustments</div>
        </div>
      </div>

      {/* Search */}
      <div className="card mb-4">
        <div className="card-body" style={{ padding: '20px 24px' }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiSearch size={15} color="var(--primary)" /> Search Member
          </div>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10 }}>
            <input className="form-control" placeholder="Enter Member UUID…"
              value={memberId} onChange={(e) => setMemberId(e.target.value)}
              style={{ height: 42 }} />
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ whiteSpace: 'nowrap', minWidth: 100 }}>
              {loading ? 'Searching…' : <><FiSearch size={13} /> Search</>}
            </button>
          </form>
        </div>
      </div>

      {loading && <Loader />}

      {member && (
        <>
          {/* Member Profile */}
          <div className="card mb-4">
            <div className="card-body" style={{ padding: '20px 24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
                <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, flexShrink: 0 }}>
                  {member.name?.[0]?.toUpperCase() || <FiUser size={22} />}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{member.name || '—'}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{member.email || member.phone}</div>
                </div>
                <span style={{ marginLeft: 'auto', background: '#F0FDF4', color: '#16A34A', padding: '6px 14px', borderRadius: 8, fontSize: 14, fontWeight: 800 }}>
                  {member.currentBalance?.toLocaleString()} pts
                </span>
              </div>
              <div className="row g-2">
                {[
                  ['Phone', member.phone], ['Email', member.email || '—'],
                  ['PAN', member.pan || '—'], ['Balance', `${member.currentBalance} pts`],
                  ['Enrolled', member.enrolledAt ? new Date(member.enrolledAt).toLocaleDateString() : '—'],
                  ['Member ID', member.memberId?.slice(0, 16) + '…'],
                ].map(([label, value]) => (
                  <div className="col-6 col-md-4" key={label}>
                    <div style={{ background: 'var(--bg-page)', borderRadius: 8, padding: '10px 12px' }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>{label}</div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Manual Adjustment */}
          <div className="card mb-4">
            <div className="card-body" style={{ padding: '20px 24px' }}>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiZap size={15} color="#16A34A" /> Manual Adjustment
              </div>
              <form onSubmit={handleAdjust}>
                <div className="row g-3">
                  <div className="col-md-3">
                    <label className="form-label">Points (+ credit / − debit)</label>
                    <input className="form-control" type="number" placeholder="e.g. 500 or -200"
                      value={adjustForm.points} onChange={(e) => setAdjustForm({ ...adjustForm, points: e.target.value })} />
                  </div>
                  <div className="col-md-5">
                    <label className="form-label">Reason *</label>
                    <input className="form-control" placeholder="Reason for adjustment"
                      value={adjustForm.reason} onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Agent ID (optional)</label>
                    <input className="form-control" placeholder="UUID"
                      value={adjustForm.agentId} onChange={(e) => setAdjustForm({ ...adjustForm, agentId: e.target.value })} />
                  </div>
                  <div className="col-md-1 d-flex align-items-end">
                    <button className="btn btn-success w-100" disabled={adjusting}>
                      {adjusting ? '…' : 'Apply'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Ledger */}
          <div className="card">
            <div className="card-body" style={{ padding: '20px 24px' }}>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiList size={15} color="var(--primary)" /> Ledger History
              </div>
              <div className="table-responsive">
                <table className="table mb-0">
                  <thead>
                    <tr><th>Date</th><th>Type</th><th>Points</th><th>Reference</th></tr>
                  </thead>
                  <tbody>
                    {ledger.map((l) => {
                      const cfg = EVENT_CONFIG[l.eventType] || EVENT_CONFIG.EARN;
                      return (
                        <tr key={l.ledgerId}>
                          <td style={{ fontSize: 13 }}>{l.earnDate || new Date(l.createdAt).toLocaleDateString()}</td>
                          <td>
                            <span style={{ background: cfg.bg, color: cfg.color, padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                              {l.eventType}
                            </span>
                          </td>
                          <td>
                            <span style={{ fontWeight: 700, fontSize: 13, color: l.points > 0 ? '#16A34A' : '#DC2626' }}>
                              {l.points > 0 ? '+' : ''}{l.points}
                            </span>
                          </td>
                          <td style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{l.referenceId || '—'}</td>
                        </tr>
                      );
                    })}
                    {ledger.length === 0 && (
                      <tr><td colSpan={4} style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)' }}>No transactions</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
