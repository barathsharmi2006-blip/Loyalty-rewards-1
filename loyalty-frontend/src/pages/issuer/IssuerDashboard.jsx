import { useState } from 'react';
import { PointsService } from '../../services/index';
import toast from 'react-hot-toast';
import { FiZap, FiArrowUpRight, FiCheckCircle } from 'react-icons/fi';

export default function IssuerDashboard() {
  const [form, setForm] = useState({ memberId: '', amount: '', transactionId: '', category: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.memberId || !form.amount || !form.transactionId) {
      toast.error('Member ID, amount and transaction ID are required');
      return;
    }
    setLoading(true);
    try {
      const res = await PointsService.issueEarn({
        memberId: form.memberId,
        amount: parseFloat(form.amount),
        transactionId: form.transactionId,
        category: form.category || undefined,
      });
      setResult(res.data);
      toast.success(`Earn event issued! +${res.data.points} pts`);
      setForm({ memberId: '', amount: '', transactionId: '', category: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Earn event failed');
    } finally { setLoading(false); }
  };

  const fields = [
    { label: 'Member ID *', key: 'memberId', placeholder: 'UUID' },
    { label: 'Transaction Amount (₹) *', key: 'amount', placeholder: '1500.00' },
    { label: 'Transaction ID *', key: 'transactionId', placeholder: 'TXN-2024-001' },
    { label: 'Category', key: 'category', placeholder: 'PURCHASE (optional)' },
  ];

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div>
          <div className="page-title">Points Issuer Dashboard</div>
          <div className="page-subtitle">Issue earn events for member transactions</div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <div className="card h-100">
            <div style={{ background: 'linear-gradient(135deg,#2563EB,#1D4ED8)', borderRadius: '12px 12px 0 0', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiArrowUpRight size={18} color="#fff" />
              </div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>Issue Earn Event</div>
            </div>
            <div className="card-body" style={{ padding: '20px 24px' }}>
              <form onSubmit={handleSubmit} className="row g-3">
                {fields.map(({ label, key, placeholder }) => (
                  <div className="col-12" key={key}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</label>
                    <input className="form-control" placeholder={placeholder}
                      value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                  </div>
                ))}
                <div className="col-12">
                  <button className="btn btn-primary w-100" style={{ height: 44, fontWeight: 600 }} disabled={loading}>
                    <FiZap size={14} /> {loading ? 'Processing…' : 'Issue Points'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {result && (
          <div className="col-md-6 fade-in">
            <div className="card h-100" style={{ borderColor: '#22C55E' }}>
              <div style={{ background: 'linear-gradient(135deg,#22C55E,#16A34A)', borderRadius: '12px 12px 0 0', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FiCheckCircle size={18} color="#fff" />
                </div>
                <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>Earn Event Recorded</div>
              </div>
              <div className="card-body" style={{ padding: '20px 24px' }}>
                {[
                  ['Ledger ID', result.ledgerId],
                  ['Member ID', result.memberId],
                  ['Points Earned', result.points],
                  ['Event Type', result.eventType],
                  ['Reference', result.referenceId],
                  ['Earn Date', result.earnDate],
                  ['Expiry Date', result.expiryDate],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid var(--border-light)' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', fontFamily: label === 'Ledger ID' || label === 'Member ID' || label === 'Reference' ? 'monospace' : 'inherit' }}>{value ?? '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
