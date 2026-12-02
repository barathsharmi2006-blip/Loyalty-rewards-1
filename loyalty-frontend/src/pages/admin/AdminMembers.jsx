import { useEffect, useState } from 'react';
import { MemberService } from '../../services/MemberService';
import { ProgrammeService } from '../../services/ProgrammeService';
import Loader from '../../components/Loader';
import TierBadge from '../../components/TierBadge';
import { getCachedTiers, preloadProgrammeTiers } from '../../utils/tierUtils';
import toast from 'react-hot-toast';
import {
  FiSearch, FiPlus, FiRefreshCw, FiDownload, FiEye, FiEdit2,
  FiZap, FiTrash2, FiUser, FiFilter, FiShield
} from 'react-icons/fi';

const REASONS = ['Promotional bonus', 'Festival season offer', 'Referral reward', 'Complaint resolution', 'Loyalty milestone', 'Manual correction', 'Other'];
const EMPTY_ENROL = { customerId: '', programmeId: '', phone: '', email: '', name: '' };
const EMPTY_POINTS = { points: '', reason: REASONS[0], referenceId: '', remarks: '' };
const PAGE_SIZE = 10;

function Modal({ title, onClose, children, footer }) {
  return (
    <div className="fade-in" style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: 'var(--bg-card)', borderRadius: 16, width: '100%', maxWidth: 520, maxHeight: '90vh', overflow: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{title}</div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: 'var(--text-muted)', lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: '20px 24px' }}>{children}</div>
        {footer && <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>{footer}</div>}
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>{label}</label>
      {children}
    </div>
  );
}

export default function AdminMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [programmes, setProgrammes] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);

  const [showEnrol, setShowEnrol] = useState(false);
  const [enrolForm, setEnrolForm] = useState(EMPTY_ENROL);
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [adminForm, setAdminForm] = useState({ name: '', email: '', password: '' });
  const [viewMember, setViewMember] = useState(null);
  const [editMember, setEditMember] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_ENROL);
  const [issueMember, setIssueMember] = useState(null);
  const [pointsForm, setPointsForm] = useState(EMPTY_POINTS);

  const handleAddAdmin = (e) => {
    e.preventDefault();
    if (!adminForm.name.trim() || !adminForm.email.trim() || !adminForm.password) {
      toast.error('Please fill in all fields');
      return;
    }
    if (adminForm.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    const email = adminForm.email.trim().toLowerCase();
    const existing = JSON.parse(localStorage.getItem('admin_users') || '[]');
    if (existing.some((a) => (a.email || '').toLowerCase() === email) || email === 'admin@loyaltyhub.com') {
      toast.error('An admin account with this email already exists');
      return;
    }
    const newAdmin = {
      name: adminForm.name.trim(),
      email,
      password: adminForm.password,
      role: 'ADMIN',
      token: 'admin-token-' + Date.now(),
    };
    localStorage.setItem('admin_users', JSON.stringify([...existing, newAdmin]));
    toast.success(`Admin account for ${newAdmin.name} created!`);
    setShowAddAdmin(false);
    setAdminForm({ name: '', email: '', password: '' });
  };

  const loadMembers = () => {
    setLoading(true);
    return MemberService.getAll()
      .then((r) => setMembers(r.data))
      .catch(() => toast.error('Failed to refresh members'))
      .finally(() => setLoading(false));
  };

  const handleExport = async () => {
    try {
      // Pre-load tier lists for every distinct programme the members belong to
      const programmeIds = Array.from(new Set(members.map((m) => m.programmeId).filter(Boolean)));
      await Promise.all(programmeIds.map((id) => preloadProgrammeTiers(id)));

      const resolveName = (m) => {
        const list = getCachedTiers(m.programmeId);
        if (!list.length) return m.tierId ? 'Assigned' : 'None';
        const pts = Number(m.currentBalance) || 0;
        const matched = list.filter((t) => pts >= (t.entryPoints || 0)).sort((a, b) => (b.level || 0) - (a.level || 0))[0] || list[0];
        return matched ? matched.name : 'None';
      };
      const rows = [
        ['Customer ID', 'Name', 'Phone', 'Email', 'Balance', 'Tier', 'Enrolled', 'Status'],
        ...members.map((m) => [
          m.customerId || '',
          m.name || '',
          m.phone || '',
          m.email || '',
          m.currentBalance ?? 0,
          resolveName(m),
          m.enrolledAt ? new Date(m.enrolledAt).toISOString() : '',
          'Active',
        ]),
      ];
      const csv = rows
        .map((r) => r.map((v) => {
          const s = String(v ?? '');
          return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        }).join(','))
        .join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `members-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Members exported');
    } catch {
      toast.error('Export failed');
    }
  };

  useEffect(() => {
    Promise.all([MemberService.getAll(), ProgrammeService.getAll()])
      .then(([m, p]) => { setMembers(m.data); setProgrammes(p.data); })
      .catch(() => toast.error('Failed to load members'))
      .finally(() => setLoading(false));
  }, []);

  const handleEnrol = async (e) => {
    e.preventDefault();
    if (!enrolForm.phone) { toast.error('Phone is required'); return; }
    setSubmitting(true);
    try {
      const payload = { ...enrolForm };
      if (!payload.customerId) delete payload.customerId;
      if (!payload.programmeId) delete payload.programmeId;
      const res = await MemberService.enrol(payload);
      setMembers([res.data, ...members]);
      setShowEnrol(false); setEnrolForm(EMPTY_ENROL);
      toast.success('Member enrolled successfully!');
    } catch (err) {
      toast.error(err.response?.data?.detail || err.response?.data?.message || 'Enrolment failed');
    } finally { setSubmitting(false); }
  };

  const openEdit = (m) => {
    setEditMember(m);
    setEditForm({ customerId: m.customerId, phone: m.phone, email: m.email || '', name: m.name || '' });
  };

  const handleEdit = async (e) => {
    e.preventDefault(); setSubmitting(true);
    try {
      const res = await MemberService.update(editMember.memberId, { name: editForm.name || null, email: editForm.email || null });
      setMembers(members.map((m) => m.memberId === editMember.memberId ? res.data : m));
      setEditMember(null); toast.success('Member updated!');
    } catch (err) {
      toast.error(err.response?.data?.detail || err.response?.data?.message || 'Update failed');
    } finally { setSubmitting(false); }
  };

  const openIssuePoints = (m) => { setIssueMember(m); setPointsForm(EMPTY_POINTS); };

  const handleIssuePoints = async (e) => {
    e.preventDefault();
    const pts = parseInt(pointsForm.points, 10);
    if (!pts || pts === 0) { toast.error('Points must be a non-zero number'); return; }
    const reason = pointsForm.remarks ? `${pointsForm.reason} — ${pointsForm.remarks}` : pointsForm.reason;
    setSubmitting(true);
    try {
      await MemberService.manualAdjust(issueMember.memberId, { points: pts, reason, referenceId: pointsForm.referenceId || null, agentId: null });
      toast.success(`${pts > 0 ? '+' : ''}${pts} pts issued to ${issueMember.name || issueMember.phone}`);
      setIssueMember(null); setPointsForm(EMPTY_POINTS);
      await loadMembers();
    } catch (err) {
      toast.error(err.response?.data?.detail || err.response?.data?.message || 'Failed to issue points');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (m) => {
    if (!window.confirm(`Delete "${m.name || m.phone}"? This cannot be undone.`)) return;
    try {
      await MemberService.delete(m.memberId);
      setMembers(members.filter((x) => x.memberId !== m.memberId));
      toast.success('Member deleted');
    } catch (err) {
      toast.error(err.response?.data?.detail || err.response?.data?.message || 'Delete failed');
    }
  };

  const filtered = members.filter((m) =>
    [m.name, m.phone, m.email].some((v) => v?.toLowerCase().includes(search.toLowerCase()))
  );
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (loading) return <Loader />;

  return (
    <div className="fade-in-up">
      {/* Header */}
      <div className="page-header d-flex align-items-start justify-content-between flex-wrap gap-2">
        <div>
          <div className="page-title">Members</div>
          <div className="page-subtitle">{members.length} total members enrolled</div>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <button className="btn btn-outline-secondary btn-sm" onClick={loadMembers} disabled={loading}>
            <FiRefreshCw size={13} style={{ animation: loading ? 'spin 0.8s linear infinite' : 'none' }} /> {loading ? 'Refreshing…' : 'Refresh'}
          </button>
          <button className="btn btn-outline-secondary btn-sm" onClick={handleExport}><FiDownload size={13} /> Export</button>
          <button className="btn btn-outline-primary btn-sm" onClick={() => setShowAddAdmin(true)}><FiShield size={13} /> Add Admin</button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowEnrol(true)}><FiPlus size={13} /> Enrol Member</button>
        </div>
      </div>

      {/* Table Card */}
      <div className="card">
        <div className="card-body" style={{ padding: '20px 24px' }}>
          {/* Toolbar */}
          <div className="d-flex gap-2 mb-4 flex-wrap align-items-center">
            <div className="search-input-wrap flex-grow-1" style={{ maxWidth: 340 }}>
              <FiSearch className="search-icon" size={14} />
              <input className="form-control" placeholder="Search by name, phone or email..."
                value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                style={{ height: 38 }} />
            </div>
            <button className="btn btn-outline-secondary btn-sm"><FiFilter size={13} /> Filter</button>
          </div>

          {/* Table */}
          <div className="table-responsive">
            <table className="table mb-0">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Customer ID</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Balance</th>
                  <th>Tier</th>
                  <th>Enrolled</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((m) => (
                  <tr key={m.memberId}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div className="avatar" style={{ background: '#FDF2F8', color: '#EC4899', width: 34, height: 34, fontSize: 12 }}>
                          {m.name?.[0]?.toUpperCase() || <FiUser size={14} />}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{m.name || '—'}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.email || '—'}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--primary)', fontWeight: 700 }}>
                        {m.customerId || '—'}
                      </span>
                    </td>
                    <td style={{ fontSize: 13 }}>{m.phone}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{m.email || '—'}</td>
                    <td>
                      <span style={{ background: '#F0FDF4', color: '#16A34A', padding: '4px 10px', borderRadius: 6, fontSize: 12, fontWeight: 700 }}>
                        {m.currentBalance?.toLocaleString()} pts
                      </span>
                    </td>
                    <td>
                      <TierBadge member={m} programmeId={m.programmeId} />
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {m.enrolledAt ? new Date(m.enrolledAt).toLocaleDateString() : '—'}
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <button title="View" onClick={() => setViewMember(m)}
                          style={{ background: '#FDF2F8', border: 'none', color: '#EC4899', borderRadius: 7, padding: '5px 8px', cursor: 'pointer', transition: 'all 0.15s' }}
                          onMouseEnter={e => e.currentTarget.style.background='#FCE7F3'}
                          onMouseLeave={e => e.currentTarget.style.background='#FDF2F8'}>
                          <FiEye size={13} />
                        </button>
                        <button title="Edit" onClick={() => openEdit(m)}
                          style={{ background: '#F8FAFC', border: 'none', color: '#64748B', borderRadius: 7, padding: '5px 8px', cursor: 'pointer', transition: 'all 0.15s' }}
                          onMouseEnter={e => e.currentTarget.style.background='#E2E8F0'}
                          onMouseLeave={e => e.currentTarget.style.background='#F8FAFC'}>
                          <FiEdit2 size={13} />
                        </button>
                        <button title="Issue Points" onClick={() => openIssuePoints(m)}
                          style={{ background: '#F0FDF4', border: 'none', color: '#16A34A', borderRadius: 7, padding: '5px 8px', cursor: 'pointer', transition: 'all 0.15s' }}
                          onMouseEnter={e => e.currentTarget.style.background='#DCFCE7'}
                          onMouseLeave={e => e.currentTarget.style.background='#F0FDF4'}>
                          <FiZap size={13} />
                        </button>
                        <button title="Delete" onClick={() => handleDelete(m)}
                          style={{ background: '#FEF2F2', border: 'none', color: '#DC2626', borderRadius: 7, padding: '5px 8px', cursor: 'pointer', transition: 'all 0.15s' }}
                          onMouseEnter={e => e.currentTarget.style.background='#FEE2E2'}
                          onMouseLeave={e => e.currentTarget.style.background='#FEF2F2'}>
                          <FiTrash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginated.length === 0 && (
                  <tr><td colSpan={8} className="text-center py-5" style={{ color: 'var(--text-muted)' }}>
                    <FiUser size={32} style={{ marginBottom: 8, opacity: 0.3 }} /><br />No members found
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="d-flex align-items-center justify-content-between mt-3 pt-3" style={{ borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
              </div>
              <div className="d-flex gap-1">
                <button className="btn btn-outline-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹ Prev</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)}
                    className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-outline-secondary'}`}
                    style={{ minWidth: 32 }}>{p}</button>
                ))}
                <button className="btn btn-outline-secondary btn-sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next ›</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Enrol Modal ── */}
      {showEnrol && (
        <Modal title="Enrol New Member" onClose={() => setShowEnrol(false)}
          footer={<>
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setShowEnrol(false)}>Cancel</button>
            <button className="btn btn-primary btn-sm" form="enrol-form" type="submit" disabled={submitting}>
              {submitting ? 'Enrolling…' : <><FiPlus size={13} /> Enrol Member</>}
            </button>
          </>}>
          <form id="enrol-form" onSubmit={handleEnrol}>
            <div className="row g-3">
              <div className="col-12">
                <FormField label="Customer ID (leave blank to auto-generate)">
                  <input className="form-control" type="text" placeholder="e.g. CUST-100245"
                    value={enrolForm.customerId} onChange={(e) => setEnrolForm({ ...enrolForm, customerId: e.target.value })} />
                </FormField>
              </div>
              <div className="col-12">
                <FormField label="Programme">
                  <select className="form-select" value={enrolForm.programmeId}
                    onChange={(e) => setEnrolForm({ ...enrolForm, programmeId: e.target.value })}>
                    <option value="">No programme (optional)</option>
                    {programmes.map((p) => <option key={p.programmeId} value={p.programmeId}>{p.name}</option>)}
                  </select>
                </FormField>
              </div>
              {[
                { label: 'Phone *', key: 'phone', placeholder: '+919876543210' },
                { label: 'Full Name', key: 'name', placeholder: 'John Doe' },
                { label: 'Email', key: 'email', placeholder: 'john@example.com' },
              ].map(({ label, key, placeholder }) => (
                <div className="col-6" key={key}>
                  <FormField label={label}>
                    <input className="form-control" type="text" placeholder={placeholder}
                      value={enrolForm[key]} onChange={(e) => setEnrolForm({ ...enrolForm, [key]: e.target.value })} />
                  </FormField>
                </div>
              ))}
            </div>
          </form>
        </Modal>
      )}

      {/* ── View Modal ── */}
      {viewMember && (
        <Modal title="Member Profile" onClose={() => setViewMember(null)}
          footer={<button className="btn btn-outline-secondary btn-sm" onClick={() => setViewMember(null)}>Close</button>}>
          <div className="d-flex align-items-center gap-3 mb-4 p-3" style={{ background: 'var(--bg-page)', borderRadius: 10 }}>
            <div className="avatar" style={{ background: 'linear-gradient(135deg, #F43F5E, #EC4899)', color: '#fff', width: 52, height: 52, fontSize: 20 }}>
              {viewMember.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{viewMember.name || '—'}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{viewMember.email || viewMember.phone}</div>
              <span style={{ background: '#F0FDF4', color: '#16A34A', padding: '2px 8px', borderRadius: 5, fontSize: 11, fontWeight: 700 }}>
                {viewMember.currentBalance?.toLocaleString()} pts
              </span>
            </div>
          </div>
          <div className="row g-2">
            {[
              ['Customer ID', viewMember.customerId || '—'],
              ['Member ID', viewMember.memberId],
              ['Phone', viewMember.phone],
              ['Email', viewMember.email || '—'],
              ['Tier', <TierBadge key="tier" member={viewMember} programmeId={viewMember.programmeId} />],
              ['Enrolled', viewMember.enrolledAt ? new Date(viewMember.enrolledAt).toLocaleString() : '—'],
              ['Last Earn', viewMember.lastEarnAt ? new Date(viewMember.lastEarnAt).toLocaleString() : '—'],
            ].map(([label, value]) => (
              <div className="col-6" key={label}>
                <div style={{ background: 'var(--bg-page)', borderRadius: 8, padding: '10px 12px' }}>
                  <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>{label}</div>
                  <div style={{ fontSize: 12, fontWeight: 500, wordBreak: 'break-all' }}>{value}</div>
                </div>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {/* ── Edit Modal ── */}
      {editMember && (
        <Modal title="Edit Member" onClose={() => setEditMember(null)}
          footer={<>
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setEditMember(null)}>Cancel</button>
            <button className="btn btn-primary btn-sm" form="edit-form" type="submit" disabled={submitting}>
              {submitting ? 'Saving…' : 'Save Changes'}
            </button>
          </>}>
          <form id="edit-form" onSubmit={handleEdit}>
            <div className="row g-3">
              {[
                { label: 'Full Name', key: 'name', placeholder: 'John Doe' },
                { label: 'Email', key: 'email', placeholder: 'john@example.com' },
              ].map(({ label, key, placeholder }) => (
                <div className="col-6" key={key}>
                  <FormField label={label}>
                    <input className="form-control" type="text" placeholder={placeholder}
                      value={editForm[key]} onChange={(e) => setEditForm({ ...editForm, [key]: e.target.value })} />
                  </FormField>
                </div>
              ))}
              <div className="col-6">
                <FormField label="Phone (read-only)">
                  <input className="form-control" value={editForm.phone} readOnly style={{ background: 'var(--bg-page)' }} />
                </FormField>
              </div>
              <div className="col-6">
                <FormField label="Customer ID (read-only)">
                  <input className="form-control" readOnly style={{ background: 'var(--bg-page)' }}
                    value={editForm.customerId || '—'} />
                </FormField>
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* ── Issue Points Modal ── */}
      {issueMember && (
        <Modal title="Issue Points" onClose={() => setIssueMember(null)}
          footer={<>
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setIssueMember(null)}>Cancel</button>
            <button className="btn btn-success btn-sm" form="points-form" type="submit" disabled={submitting}>
              {submitting ? 'Issuing…' : <><FiZap size={13} /> Issue Points</>}
            </button>
          </>}>
          <form id="points-form" onSubmit={handleIssuePoints}>
            {/* Member info banner */}
            <div className="d-flex align-items-center gap-3 mb-4 p-3" style={{ background: 'var(--bg-page)', borderRadius: 10 }}>
              <div className="avatar" style={{ background: 'linear-gradient(135deg, #F43F5E, #EC4899)', color: '#fff', width: 40, height: 40, fontSize: 15 }}>
                {issueMember.name?.[0]?.toUpperCase() || '?'}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{issueMember.name || issueMember.phone}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Current: {issueMember.currentBalance?.toLocaleString()} pts</div>
              </div>
            </div>
            <div className="row g-3">
              <div className="col-6">
                <FormField label="Points * (+ credit / − debit)">
                  <input className="form-control" type="number" placeholder="e.g. 500 or -200"
                    value={pointsForm.points} onChange={(e) => setPointsForm({ ...pointsForm, points: e.target.value })} />
                </FormField>
              </div>
              <div className="col-6">
                <FormField label="Reference ID">
                  <input className="form-control" placeholder="e.g. TXN-2024-001"
                    value={pointsForm.referenceId} onChange={(e) => setPointsForm({ ...pointsForm, referenceId: e.target.value })} />
                </FormField>
              </div>
              <div className="col-12">
                <FormField label="Reason *">
                  <select className="form-select" value={pointsForm.reason}
                    onChange={(e) => setPointsForm({ ...pointsForm, reason: e.target.value })}>
                    {REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </FormField>
              </div>
              <div className="col-12">
                <FormField label="Remarks (optional)">
                  <textarea className="form-control" rows={2} placeholder="Additional notes…"
                    value={pointsForm.remarks} onChange={(e) => setPointsForm({ ...pointsForm, remarks: e.target.value })} />
                </FormField>
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* ── Add Admin Modal ── */}
      {showAddAdmin && (
        <Modal title="Add New Admin Account" onClose={() => setShowAddAdmin(false)}
          footer={<>
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setShowAddAdmin(false)}>Cancel</button>
            <button className="btn btn-primary btn-sm" form="add-admin-form" type="submit">
              <FiShield size={13} /> Register Admin
            </button>
          </>}>
          <form id="add-admin-form" onSubmit={handleAddAdmin}>
            <div className="row g-3">
              <div className="col-12">
                <FormField label="Full Name *">
                  <input className="form-control" placeholder="e.g. Sandra Lee" required
                    value={adminForm.name} onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })} />
                </FormField>
              </div>
              <div className="col-12">
                <FormField label="Email Address *">
                  <input className="form-control" type="email" placeholder="e.g. sandra.admin@loyaltyhub.com" required
                    value={adminForm.email} onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })} />
                </FormField>
              </div>
              <div className="col-12">
                <FormField label="Password * (Min 6 characters)">
                  <input className="form-control" type="password" placeholder="••••••••" required
                    value={adminForm.password} onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })} />
                </FormField>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
