import { useState } from 'react';
import { TdsService } from '../../services/index';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

export default function FinanceTds() {
  const [memberId, setMemberId] = useState('');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!memberId.trim()) { toast.error('Enter a member ID'); return; }
    setLoading(true);
    try {
      const res = await TdsService.getByMember(memberId.trim());
      setRecords(res.data);
      setSearched(true);
    } catch {
      toast.error('Failed to fetch TDS records');
    } finally { setLoading(false); }
  };

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div>
          <div className="page-title">TDS Reports</div>
          <div className="page-subtitle">Tax Deducted at Source — search by member</div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-body" style={{ padding: '20px 24px' }}>
          <form onSubmit={handleSearch} className="d-flex gap-2">
            <input className="form-control" placeholder="Member UUID…"
              value={memberId} onChange={(e) => setMemberId(e.target.value)}
              style={{ height: 42 }} />
            <button className="btn btn-primary" disabled={loading} style={{ minWidth: 100 }}>
              {loading ? 'Fetching…' : 'Fetch TDS'}
            </button>
          </form>
        </div>
      </div>

      {loading && <Loader />}

      {searched && (
        <div className="card">
          <div className="card-body" style={{ padding: '20px 24px' }}>
            <div className="table-responsive">
              <table className="table mb-0">
                <thead>
                  <tr><th>FY</th><th>Cumulative Value</th><th>TDS Deducted</th><th>Generated</th><th>Form 16A</th></tr>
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
                      <td><span style={{ color: '#DC2626', fontWeight: 700, fontSize: 13 }}>₹{r.tdsDeducted?.toLocaleString()}</span></td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{r.generatedAt || '—'}</td>
                      <td>
                        {r.form16aUrl
                          ? <a href={r.form16aUrl} target="_blank" rel="noreferrer" className="btn btn-outline-secondary btn-sm">Download</a>
                          : <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>—</span>}
                      </td>
                    </tr>
                  ))}
                  {records.length === 0 && (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)', fontSize: 13 }}>No TDS records found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
