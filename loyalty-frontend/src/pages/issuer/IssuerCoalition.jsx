import { useState } from 'react';
import { CoalitionService } from '../../services/index';
import toast from 'react-hot-toast';
import { FiZap, FiArrowUpRight, FiArrowDownRight } from 'react-icons/fi';

function FormField({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</label>
      {children}
    </div>
  );
}

export default function IssuerCoalition() {
  const [earnForm, setEarnForm] = useState({ partnerId: '', memberId: '', partnerPoints: '', transactionId: '' });
  const [redeemForm, setRedeemForm] = useState({ partnerId: '', memberId: '', pointsToRedeem: '' });
  const [loading, setLoading] = useState(false);

  const handleEarn = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await CoalitionService.earn({ ...earnForm, partnerPoints: parseFloat(earnForm.partnerPoints) });
      toast.success('Coalition earn processed!');
      setEarnForm({ partnerId: '', memberId: '', partnerPoints: '', transactionId: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  const handleRedeem = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await CoalitionService.redeem({ ...redeemForm, pointsToRedeem: parseInt(redeemForm.pointsToRedeem) });
      toast.success('Coalition redeem processed!');
      setRedeemForm({ partnerId: '', memberId: '', pointsToRedeem: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div>
          <div className="page-title">Coalition Operations</div>
          <div className="page-subtitle">Process earn and redemption events across partner networks</div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <div className="card h-100">
            <div style={{ background: 'linear-gradient(135deg,#2563EB,#1D4ED8)', borderRadius: '12px 12px 0 0', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiArrowUpRight size={18} color="#fff" />
              </div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>Coalition Earn</div>
            </div>
            <div className="card-body" style={{ padding: '20px 24px' }}>
              <form onSubmit={handleEarn} className="row g-3">
                {['partnerId', 'memberId', 'partnerPoints', 'transactionId'].map((key) => (
                  <div className="col-12" key={key}>
                    <FormField label={key.replace(/([A-Z])/g, ' $1').trim()}>
                      <input className="form-control" value={earnForm[key]}
                        onChange={(e) => setEarnForm({ ...earnForm, [key]: e.target.value })} />
                    </FormField>
                  </div>
                ))}
                <div className="col-12">
                  <button className="btn btn-primary w-100" style={{ height: 44, fontWeight: 600 }} disabled={loading}>
                    <FiZap size={13} /> {loading ? 'Processing…' : 'Process Earn'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card h-100">
            <div style={{ background: 'linear-gradient(135deg,#EF4444,#DC2626)', borderRadius: '12px 12px 0 0', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiArrowDownRight size={18} color="#fff" />
              </div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>Coalition Redeem</div>
            </div>
            <div className="card-body" style={{ padding: '20px 24px' }}>
              <form onSubmit={handleRedeem} className="row g-3">
                {['partnerId', 'memberId', 'pointsToRedeem'].map((key) => (
                  <div className="col-12" key={key}>
                    <FormField label={key.replace(/([A-Z])/g, ' $1').trim()}>
                      <input className="form-control" value={redeemForm[key]}
                        onChange={(e) => setRedeemForm({ ...redeemForm, [key]: e.target.value })} />
                    </FormField>
                  </div>
                ))}
                <div className="col-12">
                  <button className="btn btn-danger w-100" style={{ height: 44, fontWeight: 600 }} disabled={loading}>
                    <FiArrowDownRight size={13} /> {loading ? 'Processing…' : 'Process Redeem'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
