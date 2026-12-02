import { useEffect, useState } from 'react';
import { useAuth } from '../../context/useAuth';
import { TdsService } from '../../services/index';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';
import { FiDownload, FiFileText } from 'react-icons/fi';

export default function MemberTds() {
  const { user } = useAuth();
  const memberId = user?.memberId;
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(Boolean(memberId));

  useEffect(() => {
    if (!memberId) return;
    let mounted = true;
    TdsService.getByMember(memberId)
      .then((r) => { if (mounted) setRecords(r.data); })
      .catch(() => toast.error('Failed to load TDS records'))
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [memberId]);

  if (loading) return <Loader />;

  const totalTds = records.reduce((s, r) => s + (r.tdsDeducted || 0), 0);

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div>
          <div className="page-title">TDS Records</div>
          <div className="page-subtitle">Tax Deducted at Source on reward redemptions</div>
        </div>
      </div>

      {records.length > 0 && (
        <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 12, padding: '14px 18px', marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ fontSize: 13, color: '#92400E', fontWeight: 600 }}>
            Total TDS Deducted: <span style={{ fontSize: 18, fontWeight: 800 }}>₹{totalTds.toLocaleString()}</span>
          </div>
          <div style={{ fontSize: 12, color: '#B45309' }}>Download Form 16A for each financial year below</div>
        </div>
      )}

      <div className="card">
        <div className="card-body" style={{ padding: '20px 24px' }}>
          <div className="table-responsive">
            <table className="table mb-0">
              <thead>
                <tr><th>Financial Year</th><th>Cumulative Value</th><th>TDS Deducted</th><th>Generated</th><th>Form 16A</th></tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.tdsId}>
                    <td>
                      <span style={{ background: '#ECFEFF', color: '#0E7490', padding: '4px 10px', borderRadius: 6, fontSize: 12, fontWeight: 700 }}>
                        {r.financialYear}
                      </span>
                    </td>
                    <td style={{ fontSize: 13, fontWeight: 600 }}>₹{r.cumulativeValue?.toLocaleString()}</td>
                    <td>
                      <span style={{ color: '#DC2626', fontWeight: 700, fontSize: 13 }}>₹{r.tdsDeducted?.toLocaleString()}</span>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{r.generatedAt || '—'}</td>
                    <td>
                      {r.form16aUrl
                        ? <a href={r.form16aUrl} target="_blank" rel="noreferrer" className="btn btn-outline-secondary btn-sm">
                            <FiDownload size={12} /> Download
                          </a>
                        : <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>—</span>}
                    </td>
                  </tr>
                ))}
                {records.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
                      <FiFileText size={32} style={{ opacity: 0.2, marginBottom: 8 }} /><br />No TDS records
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
