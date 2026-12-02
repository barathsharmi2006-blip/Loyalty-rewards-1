import { useState } from 'react';
import { MemberService } from '../../services/MemberService';
import toast from 'react-hot-toast';
import { FiSearch, FiUser } from 'react-icons/fi';

export default function SupportSearch() {
  const [memberId, setMemberId] = useState('');
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await MemberService.getById(memberId.trim());
      setMember(res.data);
    } catch {
      toast.error('Member not found');
      setMember(null);
    } finally { setLoading(false); }
  };

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div>
          <div className="page-title">Search Member</div>
          <div className="page-subtitle">Look up any member by their UUID</div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-body" style={{ padding: '20px 24px' }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10 }}>
            <input className="form-control" placeholder="Member UUID…"
              value={memberId} onChange={(e) => setMemberId(e.target.value)}
              style={{ height: 42 }} />
            <button className="btn btn-primary" disabled={loading} style={{ minWidth: 100 }}>
              {loading ? 'Searching…' : <><FiSearch size={13} /> Search</>}
            </button>
          </form>
        </div>
      </div>

      {member && (
        <div className="card fade-in">
          <div className="card-body" style={{ padding: '20px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700 }}>
                {member.name?.[0]?.toUpperCase() || <FiUser size={22} />}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{member.name || '—'}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{member.email || '—'}</div>
              </div>
              <span style={{ marginLeft: 'auto', background: '#F0FDF4', color: '#16A34A', padding: '6px 14px', borderRadius: 8, fontSize: 14, fontWeight: 800 }}>
                {member.currentBalance?.toLocaleString()} pts
              </span>
            </div>
            <div className="row g-2">
              {Object.entries(member).map(([k, v]) => (
                <div className="col-6 col-md-4" key={k}>
                  <div style={{ background: 'var(--bg-page)', borderRadius: 8, padding: '10px 12px' }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>
                      {k.replace(/([A-Z])/g, ' $1').trim()}
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 500, wordBreak: 'break-all' }}>{v != null ? String(v) : '—'}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
