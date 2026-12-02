import { useEffect, useState } from 'react';
import { CatalogueService } from '../../services/index';
import { ProgrammeService } from '../../services/ProgrammeService';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';
import { FiPlus, FiSearch, FiGift, FiTag, FiPackage, FiHeart, FiDollarSign, FiStar } from 'react-icons/fi';

const CATEGORY_CONFIG = {
  VOUCHER:      { bg: '#EFF6FF', color: '#2563EB', icon: FiTag,      label: 'Voucher' },
  GIFT_CARD:    { bg: '#F0FDF4', color: '#16A34A', icon: FiGift,     label: 'Gift Card' },
  CASHBACK:     { bg: '#FFFBEB', color: '#D97706', icon: FiDollarSign,label: 'Cashback' },
  MERCHANDISE:  { bg: '#F5F3FF', color: '#7C3AED', icon: FiPackage,  label: 'Merchandise' },
  EXPERIENCE:   { bg: '#FEF2F2', color: '#DC2626', icon: FiStar,     label: 'Experience' },
  CHARITY:      { bg: '#ECFEFF', color: '#0891B2', icon: FiHeart,    label: 'Charity' },
};

const CATEGORIES = Object.keys(CATEGORY_CONFIG);

function FormField({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>{label}</label>
      {children}
    </div>
  );
}

export default function AdminCatalogue() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('ALL');
  const [programmes, setProgrammes] = useState([]);
  const [form, setForm] = useState({ programmeId: '', name: '', category: 'VOUCHER', pointsCost: '', minTierLevel: 1, stock: '', isActive: true });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([CatalogueService.browse(), ProgrammeService.getAll()])
      .then(([c, p]) => { setItems(c.data); setProgrammes(p.data); })
      .catch(() => toast.error('Failed to load catalogue'))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await CatalogueService.addItem({
        ...form,
        pointsCost: parseInt(form.pointsCost),
        minTierLevel: parseInt(form.minTierLevel),
        stock: form.stock ? parseInt(form.stock) : null,
      });
      setItems([res.data, ...items]);
      setShowModal(false);
      setForm({ programmeId: '', name: '', category: 'VOUCHER', pointsCost: '', minTierLevel: 1, stock: '', isActive: true });
      toast.success('Reward added!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add reward');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = items.filter((item) => {
    const matchSearch = item.name?.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === 'ALL' || item.category === filterCat;
    return matchSearch && matchCat;
  });

  if (loading) return <Loader />;

  return (
    <div className="fade-in-up">
      {/* Header */}
      <div className="page-header d-flex align-items-start justify-content-between flex-wrap gap-2">
        <div>
          <div className="page-title">Rewards Catalogue</div>
          <div className="page-subtitle">{items.length} rewards available</div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
          <FiPlus size={13} /> Add Reward
        </button>
      </div>

      {/* Filters */}
      <div className="d-flex gap-2 mb-4 flex-wrap align-items-center">
        <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
          <FiSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={14} />
          <input className="form-control" placeholder="Search rewards..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 36, height: 38 }} />
        </div>
        <div className="d-flex gap-1 flex-wrap">
          {['ALL', ...CATEGORIES].map((cat) => (
            <button key={cat} onClick={() => setFilterCat(cat)}
              style={{
                padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 500, cursor: 'pointer',
                background: filterCat === cat ? 'var(--primary)' : 'var(--bg-card)',
                color: filterCat === cat ? '#fff' : 'var(--text-secondary)',
                border: filterCat === cat ? 'none' : '1.5px solid var(--border)',
                transition: 'all 0.15s',
              }}>
              {cat === 'ALL' ? 'All' : CATEGORY_CONFIG[cat]?.label || cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="row g-3">
        {filtered.map((item) => {
          const cfg = CATEGORY_CONFIG[item.category] || CATEGORY_CONFIG.VOUCHER;
          const Icon = cfg.icon;
          return (
            <div className="col-sm-6 col-md-4 col-lg-3" key={item.rewardId}>
              <div className="card card-hover h-100" style={{ cursor: 'default' }}>
                {/* Icon header */}
                <div style={{ background: cfg.bg, borderRadius: '12px 12px 0 0', padding: '24px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: 56, height: 56, borderRadius: 14, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                    <Icon size={24} color={cfg.color} />
                  </div>
                </div>
                <div className="card-body" style={{ padding: '16px 18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ background: cfg.bg, color: cfg.color, padding: '3px 8px', borderRadius: 6, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>
                      {cfg.label}
                    </span>
                    {!item.isActive && (
                      <span style={{ background: '#FEF2F2', color: '#DC2626', padding: '3px 8px', borderRadius: 6, fontSize: 10, fontWeight: 600 }}>Inactive</span>
                    )}
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6, lineHeight: 1.4 }}>{item.name}</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--primary)', marginBottom: 8 }}>
                    {item.pointsCost?.toLocaleString()} <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)' }}>pts</span>
                  </div>
                  <div style={{ display: 'flex', gap: 12, fontSize: 11, color: 'var(--text-muted)' }}>
                    <span>Min Tier: <strong style={{ color: 'var(--text-secondary)' }}>L{item.minTierLevel}</strong></span>
                    {item.stock != null && <span>Stock: <strong style={{ color: 'var(--text-secondary)' }}>{item.stock}</strong></span>}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-12" style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <FiGift size={40} style={{ opacity: 0.2, marginBottom: 12 }} />
            <div style={{ fontSize: 14 }}>No rewards found</div>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fade-in" style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ background: 'var(--bg-card)', borderRadius: 16, width: '100%', maxWidth: 500, maxHeight: '90vh', overflow: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Add Reward Item</div>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: 'var(--text-muted)' }}>×</button>
            </div>
            <form onSubmit={handleAdd}>
              <div style={{ padding: '20px 24px' }}>
                <div className="row g-3">
                  <div className="col-12">
                    <FormField label="Programme *">
                      <select className="form-select" value={form.programmeId}
                        onChange={(e) => setForm({ ...form, programmeId: e.target.value })}>
                        <option value="">Select programme…</option>
                        {programmes.map((p) => <option key={p.programmeId} value={p.programmeId}>{p.name}</option>)}
                      </select>
                    </FormField>
                  </div>
                  <div className="col-12">
                    <FormField label="Reward Name *">
                      <input className="form-control" placeholder="e.g. INR 500 Amazon Gift Card" value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </FormField>
                  </div>
                  <div className="col-6">
                    <FormField label="Category">
                      <select className="form-select" value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}>
                        {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_CONFIG[c].label}</option>)}
                      </select>
                    </FormField>
                  </div>
                  <div className="col-6">
                    <FormField label="Points Cost *">
                      <input className="form-control" type="number" placeholder="e.g. 5000" value={form.pointsCost}
                        onChange={(e) => setForm({ ...form, pointsCost: e.target.value })} />
                    </FormField>
                  </div>
                  <div className="col-6">
                    <FormField label="Min Tier Level">
                      <input className="form-control" type="number" min="1" value={form.minTierLevel}
                        onChange={(e) => setForm({ ...form, minTierLevel: e.target.value })} />
                    </FormField>
                  </div>
                  <div className="col-6">
                    <FormField label="Stock (blank = unlimited)">
                      <input className="form-control" type="number" placeholder="e.g. 100" value={form.stock}
                        onChange={(e) => setForm({ ...form, stock: e.target.value })} />
                    </FormField>
                  </div>
                </div>
              </div>
              <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                  {submitting ? 'Adding…' : <><FiPlus size={13} /> Add Reward</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
