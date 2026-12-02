import { useEffect, useState } from 'react';
import { useAuth } from '../../context/useAuth';
import { CatalogueService, RedemptionService } from '../../services/index';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';
import { FiSearch, FiGift, FiTag, FiPackage, FiHeart, FiDollarSign, FiStar, FiShoppingCart } from 'react-icons/fi';

const CATEGORY_CONFIG = {
  VOUCHER:     { bg: '#EFF6FF', color: '#2563EB', icon: FiTag },
  GIFT_CARD:   { bg: '#F0FDF4', color: '#16A34A', icon: FiGift },
  CASHBACK:    { bg: '#FFFBEB', color: '#D97706', icon: FiDollarSign },
  MERCHANDISE: { bg: '#F5F3FF', color: '#7C3AED', icon: FiPackage },
  EXPERIENCE:  { bg: '#FEF2F2', color: '#DC2626', icon: FiStar },
  CHARITY:     { bg: '#ECFEFF', color: '#0891B2', icon: FiHeart },
};

export default function MemberCatalogue() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    CatalogueService.browse()
      .then((r) => setItems(r.data))
      .catch(() => toast.error('Failed to load catalogue'))
      .finally(() => setLoading(false));
  }, []);

  const handleRedeem = async (rewardId) => {
    if (!user?.memberId) { toast.error('No member ID linked'); return; }
    setRedeeming(rewardId);
    try {
      await RedemptionService.redeem({ memberId: user.memberId, rewardId });
      toast.success('Reward redeemed successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Redemption failed');
    } finally { setRedeeming(null); }
  };

  const filtered = items.filter(i => i.name?.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <Loader />;

  return (
    <div className="fade-in-up">
      <div className="page-header">
        <div>
          <div className="page-title">Rewards Catalogue</div>
          <div className="page-subtitle">{items.length} rewards available to redeem</div>
        </div>
      </div>

      <div style={{ position: 'relative', maxWidth: 340, marginBottom: 24 }}>
        <FiSearch style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={14} />
        <input className="form-control" placeholder="Search rewards..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          style={{ paddingLeft: 40, height: 40 }} />
      </div>

      <div className="row g-3">
        {filtered.map((item) => {
          const cfg = CATEGORY_CONFIG[item.category] || { bg: '#F8FAFC', color: '#64748B', icon: FiGift };
          const Icon = cfg.icon;
          return (
            <div className="col-sm-6 col-md-4 col-lg-3" key={item.rewardId}>
              <div className="card h-100" style={{ transition: 'all 0.2s', cursor: 'default' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(37,99,235,0.12)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
                <div style={{ background: cfg.bg, padding: '24px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '12px 12px 0 0' }}>
                  <div style={{ width: 52, height: 52, borderRadius: 14, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                    <Icon size={22} color={cfg.color} />
                  </div>
                </div>
                <div className="card-body d-flex flex-column" style={{ padding: '14px 16px' }}>
                  <span style={{ background: cfg.bg, color: cfg.color, padding: '3px 8px', borderRadius: 6, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', alignSelf: 'flex-start', marginBottom: 8 }}>
                    {item.category?.replace('_', ' ')}
                  </span>
                  <div style={{ fontWeight: 600, fontSize: 13, lineHeight: 1.4, flexGrow: 1, marginBottom: 10 }}>{item.name}</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--primary)', marginBottom: 4 }}>
                    {item.pointsCost?.toLocaleString()} <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)' }}>pts</span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 12 }}>Min Tier: Level {item.minTierLevel}</div>
                  <button className="btn btn-primary btn-sm" style={{ width: '100%' }}
                    onClick={() => handleRedeem(item.rewardId)}
                    disabled={redeeming === item.rewardId}>
                    <FiShoppingCart size={12} />
                    {redeeming === item.rewardId ? 'Redeeming…' : 'Redeem'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-12" style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <FiGift size={40} style={{ opacity: 0.2, marginBottom: 12 }} /><br />
            <div style={{ fontSize: 14 }}>No rewards found</div>
          </div>
        )}
      </div>
    </div>
  );
}
