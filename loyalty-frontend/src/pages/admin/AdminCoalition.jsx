import { useState } from 'react';
import { CoalitionService } from '../../services/index';
import toast from 'react-hot-toast';
import { FiZap, FiArrowUpRight, FiArrowDownRight } from 'react-icons/fi';

function FormField({ label, children }) {
  return (
    <div>
      <label className="form-label">{label}</label>
      {children}
    </div>
  );
}

export default function AdminCoalition() {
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
      toast.error(err.response?.data?.message || 'Coalition earn failed');
    } finally { setLoading(false); }
  };

  const handleRedeem = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await CoalitionService.redeem({ ...redeemForm, pointsToRedeem: parseInt(redeemForm.pointsToRedeem) });
      toast.success('Coalition redemption processed!');
      setRedeemForm({ partnerId: '', memberId: '', pointsToRedeem: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Coalition redeem failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div>
          <div className="page-title">Coalition Partners</div>
          <div className="page-subtitle">Process earn and redemption events across partner networks</div>
        </div>
      </div>

      <div className="row g-4">
        {/* Earn */}
        <div className="col-md-6">
          <div className="card h-100">
            <div style={{ background: 'linear-gradient(135deg,#F43F5E,#EC4899)', borderRadius: '12px 12px 0 0', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiArrowUpRight size={18} color="#fff" />
              </div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>Coalition Earn</div>
            </div>
            <div className="card-body" style={{ padding: '20px' }}>
              <form onSubmit={handleEarn} className="row g-3">
                {[
                  { label: 'Partner ID *', key: 'partnerId', placeholder: 'Partner UUID' },
                  { label: 'Member ID *', key: 'memberId', placeholder: 'Member UUID' },
                  { label: 'Partner Points *', key: 'partnerPoints', placeholder: '100.00' },
                  { label: 'Transaction ID', key: 'transactionId', placeholder: 'TXN-001' },
                ].map(({ label, key, placeholder }) => (
                  <div className="col-12" key={key}>
                    <FormField label={label}>
                      <input className="form-control" placeholder={placeholder}
                        value={earnForm[key]} onChange={(e) => setEarnForm({ ...earnForm, [key]: e.target.value })} />
                    </FormField>
                  </div>
                ))}
                <div className="col-12">
                  <button className="btn btn-primary w-100" disabled={loading}>
                    <FiZap size={13} /> {loading ? 'Processing…' : 'Process Earn'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Redeem */}
        <div className="col-md-6">
          <div className="card h-100">
            <div style={{ background: 'linear-gradient(135deg,#EF4444,#DC2626)', borderRadius: '12px 12px 0 0', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiArrowDownRight size={18} color="#fff" />
              </div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>Coalition Redeem</div>
            </div>
            <div className="card-body" style={{ padding: '20px' }}>
              <form onSubmit={handleRedeem} className="row g-3">
                {[
                  { label: 'Partner ID *', key: 'partnerId', placeholder: 'Partner UUID' },
                  { label: 'Member ID *', key: 'memberId', placeholder: 'Member UUID' },
                  { label: 'Points to Redeem *', key: 'pointsToRedeem', placeholder: '500' },
                ].map(({ label, key, placeholder }) => (
                  <div className="col-12" key={key}>
                    <FormField label={label}>
                      <input className="form-control" placeholder={placeholder}
                        value={redeemForm[key]} onChange={(e) => setRedeemForm({ ...redeemForm, [key]: e.target.value })} />
                    </FormField>
                  </div>
                ))}
                <div className="col-12">
                  <button className="btn btn-danger w-100" disabled={loading}>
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
