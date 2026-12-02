import { useEffect, useState } from 'react';
import { ProgrammeService } from '../../services/ProgrammeService';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';
import { FiPlus, FiSettings, FiTrendingUp, FiClock } from 'react-icons/fi';

const STATUS_CONFIG = {
  ACTIVE:   { bg: '#F0FDF4', color: '#16A34A' },
  DRAFT:    { bg: '#F8FAFC', color: '#64748B' },
  PAUSED:   { bg: '#FFFBEB', color: '#D97706' },
  ARCHIVED: { bg: '#FEF2F2', color: '#DC2626' },
};

export default function AdminProgrammes() {
  const [programmes, setProgrammes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ tenantId: '', name: '', earnRate: '', redemptionRate: '', expiryMonths: '', status: 'ACTIVE' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    ProgrammeService.getAll()
      .then((r) => setProgrammes(r.data))
      .catch(() => toast.error('Failed to load programmes'))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await ProgrammeService.create({
        ...form,
        earnRate: parseFloat(form.earnRate),
        redemptionRate: parseFloat(form.redemptionRate),
        expiryMonths: parseInt(form.expiryMonths),
      });
      setProgrammes([res.data, ...programmes]);
      setShowModal(false);
      setForm({ tenantId: '', name: '', earnRate: '', redemptionRate: '', expiryMonths: '', status: 'ACTIVE' });
      toast.success('Programme created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create programme');
    } finally { setSubmitting(false); }
  };

  if (loading) return <Loader />;

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div>
          <div className="page-title">Programmes</div>
          <div className="page-subtitle">{programmes.length} loyalty programmes configured</div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
          <FiPlus size={13} /> New Programme
        </button>
      </div>

      <div className="row g-3">
        {programmes.map((p) => {
          const sc = STATUS_CONFIG[p.status] || STATUS_CONFIG.DRAFT;
          return (
            <div className="col-md-4" key={p.programmeId}>
              <div className="card h-100" style={{ transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(37,99,235,0.12)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
                <div className="card-body" style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FiSettings size={20} color="var(--primary)" />
                    </div>
                    <span style={{ background: sc.bg, color: sc.color, padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                      {p.status}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>{p.name}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      { icon: FiTrendingUp, label: 'Earn Rate', value: p.earnRate },
                      { icon: FiTrendingUp, label: 'Redeem Rate', value: p.redemptionRate },
                      { icon: FiClock, label: 'Expiry', value: `${p.expiryMonths} months` },
                    ].map(({ icon: Icon, label, value }) => (
                      <div key={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                        <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                          <Icon size={12} /> {label}
                        </span>
                        <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {programmes.length === 0 && (
          <div className="col-12" style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <FiSettings size={40} style={{ opacity: 0.2, marginBottom: 12 }} /><br />
            <div style={{ fontSize: 14 }}>No programmes configured yet</div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fade-in" style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ background: 'var(--bg-card)', borderRadius: 16, width: '100%', maxWidth: 480, maxHeight: '90vh', overflow: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Create Programme</div>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: 'var(--text-muted)' }}>×</button>
            </div>
            <form onSubmit={handleCreate}>
              <div style={{ padding: '20px 24px' }}>
                <div className="row g-3">
                  {[
                    { label: 'Tenant ID *', key: 'tenantId', placeholder: 'UUID' },
                    { label: 'Programme Name *', key: 'name', placeholder: 'Gold Rewards' },
                    { label: 'Earn Rate *', key: 'earnRate', placeholder: '0.20' },
                    { label: 'Redemption Rate *', key: 'redemptionRate', placeholder: '0.05' },
                    { label: 'Expiry Months *', key: 'expiryMonths', placeholder: '12' },
                  ].map(({ label, key, placeholder }) => (
                    <div className="col-6" key={key}>
                      <label className="form-label">{label}</label>
                      <input className="form-control" placeholder={placeholder}
                        value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                    </div>
                  ))}
                  <div className="col-6">
                    <label className="form-label">Status</label>
                    <select className="form-select" value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}>
                      {['DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED'].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                  {submitting ? 'Creating…' : <><FiPlus size={13} /> Create</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
