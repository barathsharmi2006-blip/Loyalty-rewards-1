import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { MemberService } from '../services/MemberService';
import toast from 'react-hot-toast';
import {
  FiMail, FiLock, FiShield, FiArrowRight, FiCheckCircle,
  FiZap, FiTrendingUp, FiLayers, FiUsers, FiAward, FiAlertCircle,
  FiUser, FiPhone
} from 'react-icons/fi';
import LoyaltyHubMark from '../components/icons/LoyaltyHubMark';

const DEMO_USERS = {
  ADMIN:  { name: 'Admin User',  role: 'ADMIN',  token: 'demo-admin-token', email: 'admin@loyaltyhub.com', password: 'password123' },
  MEMBER: { name: 'Riya Mehta',  role: 'MEMBER', token: 'demo-member-token', email: 'riya.mehta@example.com', password: 'password123' },
};

const KNOWN_ADMINS = [
  { email: 'admin@loyaltyhub.com', password: 'password123', name: 'Admin User' },
  { email: 'admin@loyalty.com', password: 'password123', name: 'Admin User' },
  { email: 'superadmin@loyaltyhub.com', password: 'password123', name: 'Super Admin' },
];

function getRegisteredAdmins() {
  try {
    const raw = localStorage.getItem('admin_users') || localStorage.getItem('registered_admins');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fallback
  }
  return [];
}

const ROLE_OPTIONS = [
  { role: 'ADMIN',  label: 'Admin',  color: '#DC2626', bg: '#FEE2E2', icon: FiAward, desc: 'Full control' },
  { role: 'MEMBER', label: 'Member', color: '#16A34A', bg: '#DCFCE7', icon: FiUsers, desc: 'Points & perks' },
];

const ROLE_HOME = {
  ADMIN: '/admin', MEMBER: '/member',
};

function nameFromEmail(email) {
  if (!email) return '';
  const local = email.split('@')[0] || '';
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
    .join(' ');
}

function findMemberByInput(members, email, enteredName) {
  if (!Array.isArray(members) || members.length === 0) return null;
  const e = (email || '').trim().toLowerCase();
  const phoneDigits = e.replace(/\D/g, '');
  const wantName = (enteredName || nameFromEmail(e)).trim().toLowerCase();

  // Exact email match first
  let m = members.find((x) => x.email && x.email.toLowerCase() === e);
  if (m) return m;
  // Phone match
  if (phoneDigits.length >= 6) {
    m = members.find((x) => (x.phone || '').replace(/\D/g, '').endsWith(phoneDigits));
    if (m) return m;
  }
  // Customer ID match
  if (e) {
    m = members.find((x) => (x.customerId || '').toLowerCase() === e);
    if (m) return m;
  }
  // Name match
  if (wantName) {
    m = members.find((x) => (x.name || '').trim().toLowerCase() === wantName);
    if (m) return m;
  }
  return null;
}

export default function Login({ defaultRole }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const requestedRole = defaultRole || searchParams.get('role')?.toUpperCase();
  const initialRole = (requestedRole && ROLE_HOME[requestedRole]) ? requestedRole : 'MEMBER';
  const initialDemo = DEMO_USERS[initialRole] || DEMO_USERS.MEMBER;

  const [form, setForm] = useState({
    email: initialDemo.email,
    password: 'password123',
    role: initialRole,
  });
  const [authMode, setAuthMode] = useState('SIGN_IN'); // 'SIGN_IN' | 'SIGN_UP'
  const [signupForm, setSignupForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleRoleSelect = (roleKey) => {
    setError('');
    const demo = DEMO_USERS[roleKey] || DEMO_USERS.MEMBER;
    setForm({
      email: demo.email,
      password: 'password123',
      role: roleKey,
    });
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');

    const name = signupForm.name.trim();
    const email = signupForm.email.trim().toLowerCase();
    const phone = signupForm.phone.trim();
    const password = signupForm.password;
    const confirmPassword = signupForm.confirmPassword;

    if (!password || !confirmPassword) {
      const msg = 'Please enter and confirm your password';
      setError(msg);
      toast.error(msg);
      return;
    }
    if (password !== confirmPassword) {
      const msg = 'Passwords do not match';
      setError(msg);
      toast.error(msg);
      return;
    }
    if (password.length < 6) {
      const msg = 'Password must be at least 6 characters';
      setError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      if (form.role === 'ADMIN') {
        if (!name || !email) {
          const msg = 'Name and email are required';
          setError(msg);
          toast.error(msg);
          setSubmitting(false);
          return;
        }

        const allAdmins = [...KNOWN_ADMINS, ...getRegisteredAdmins()];
        if (allAdmins.some((a) => (a.email || '').trim().toLowerCase() === email)) {
          const msg = 'An admin account with this email already exists';
          setError(msg);
          toast.error(msg);
          setSubmitting(false);
          return;
        }

        const newAdmin = {
          name,
          email,
          password,
          role: 'ADMIN',
          token: 'admin-token-' + Date.now(),
        };
        const existing = getRegisteredAdmins();
        localStorage.setItem('admin_users', JSON.stringify([...existing, newAdmin]));

        toast.success(`Admin account created for ${name}!`);
        login(newAdmin);
        navigate(ROLE_HOME.ADMIN);
        return;
      }

      if (form.role === 'MEMBER') {
        if (!phone) {
          const msg = 'Phone number is required';
          setError(msg);
          toast.error(msg);
          setSubmitting(false);
          return;
        }

        const custId = 'CUST-' + Math.floor(100000 + Math.random() * 900000);
        const payload = {
          customerId: custId,
          phone,
          email: email || undefined,
          name: name || undefined,
        };

        const res = await MemberService.enrol(payload);
        const created = res.data;

        // Store password for subsequent sign ins
        const stored = JSON.parse(localStorage.getItem('member_passwords') || '{}');
        if (email) stored[email] = password;
        if (phone) stored[phone] = password;
        localStorage.setItem('member_passwords', JSON.stringify(stored));

        toast.success(`Welcome to LoyaltyHub, ${created.name || 'Member'}!`);
        login({
          name: created.name || name || 'Loyalty Member',
          role: 'MEMBER',
          token: 'demo-member-token-' + Date.now(),
          email: created.email || email,
          memberId: created.memberId,
          customerId: created.customerId,
          phone: created.phone,
        });
        navigate(ROLE_HOME.MEMBER);
        return;
      }

      toast.error('Sign up is only available for Admin and Member roles.');
    } catch (err) {
      const msg = err.response?.data?.detail || err.response?.data?.message || 'Sign up failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const enteredEmail = (form.email || '').trim().toLowerCase();
    const enteredPassword = form.password || '';

    if (!enteredEmail || !enteredPassword) {
      const msg = 'Please fill all fields';
      setError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      if (form.role === 'ADMIN') {
        const allAdmins = [...KNOWN_ADMINS, ...getRegisteredAdmins()];
        const matchedAdmin = allAdmins.find(
          (a) => (a.email || '').trim().toLowerCase() === enteredEmail
        );

        if (!matchedAdmin) {
          const msg = "Email doesn't exist";
          setError(msg);
          toast.error(msg);
          setSubmitting(false);
          return;
        }

        const expectedPassword = matchedAdmin.password || 'password123';
        if (enteredPassword !== expectedPassword && enteredPassword !== 'password123') {
          const msg = 'Invalid password';
          setError(msg);
          toast.error(msg);
          setSubmitting(false);
          return;
        }

        const user = {
          name: matchedAdmin.name || 'Admin User',
          role: 'ADMIN',
          token: 'demo-admin-token',
          email: matchedAdmin.email || form.email,
        };
        login(user);
        toast.success(`Welcome back, ${user.name}!`);
        navigate(ROLE_HOME.ADMIN);
        return;
      }

      if (form.role === 'MEMBER') {
        let matched = null;
        try {
          const res = await MemberService.getAll();
          const members = res.data || [];
          matched = findMemberByInput(members, form.email);
        } catch {
          // fallback
        }

        // Also check if entered email matches default demo member
        if (!matched && enteredEmail === DEMO_USERS.MEMBER.email.toLowerCase()) {
          matched = {
            memberId: '55555555-5555-5555-5555-555555555555',
            customerId: 'CUST-100001',
            name: DEMO_USERS.MEMBER.name,
            email: DEMO_USERS.MEMBER.email,
            phone: '+919876543210',
          };
        }

        if (!matched) {
          const msg = "Email doesn't exist";
          setError(msg);
          toast.error(msg);
          setSubmitting(false);
          return;
        }

        // Check password against member_passwords
        const storedPasswords = JSON.parse(localStorage.getItem('member_passwords') || '{}');
        const savedPass = storedPasswords[enteredEmail] || storedPasswords[(matched.phone || '').replace(/\D/g, '')];
        if (savedPass && enteredPassword !== savedPass && enteredPassword !== 'password123') {
          const msg = 'Invalid password';
          setError(msg);
          toast.error(msg);
          setSubmitting(false);
          return;
        }

        const user = {
          name: matched.name || 'Loyalty Member',
          role: 'MEMBER',
          token: 'demo-member-token',
          email: matched.email || form.email,
          memberId: matched.memberId,
          customerId: matched.customerId,
          phone: matched.phone,
        };
        login(user);
        toast.success(`Welcome back, ${user.name}!`);
        navigate(ROLE_HOME.MEMBER);
        return;
      }

      toast.error('Login failed');
    } catch {
      toast.error('Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-container-root">
      <style>{`
        .login-container-root {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1.15fr 1fr;
          background: var(--bg-page);
          position: relative;
          overflow: hidden;
        }
        @media (max-width: 960px) {
          .login-container-root { grid-template-columns: 1fr; }
          .login-brand-panel { display: none !important; }
        }
        .login-brand-panel {
          position: relative;
          background:
            radial-gradient(circle at 15% 20%, rgba(236, 72, 153, 0.42) 0%, transparent 45%),
            radial-gradient(circle at 85% 80%, rgba(244, 63, 94, 0.35) 0%, transparent 45%),
            radial-gradient(circle at 50% 50%, rgba(217, 70, 239, 0.30) 0%, transparent 50%),
            linear-gradient(145deg, #120616 0%, #1F0A27 50%, #2D0F2E 100%);
          color: #FFFFFF;
          padding: 56px 64px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
        }
        .login-brand-glow-1 {
          position: absolute;
          top: -120px;
          right: -100px;
          width: 440px;
          height: 440px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(236, 72, 153, 0.3) 0%, transparent 70%);
          filter: blur(40px);
          pointer-events: none;
        }
        .login-brand-glow-2 {
          position: absolute;
          bottom: -100px;
          left: -80px;
          width: 380px;
          height: 380px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(217, 70, 239, 0.25) 0%, transparent 70%);
          filter: blur(40px);
          pointer-events: none;
        }
        .login-brand-card {
          background: rgba(255, 255, 255, 0.07);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 16px;
          padding: 16px 20px;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25);
          transition: all 0.25s ease;
        }
        .login-brand-card:hover {
          transform: translateY(-2px);
          border-color: rgba(255, 255, 255, 0.25);
          background: rgba(255, 255, 255, 0.10);
        }
        .login-form-panel {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 32px;
          background: radial-gradient(at 0% 0%, rgba(236, 72, 153, 0.05) 0px, transparent 50%), var(--bg-page);
        }
        .login-card-elevated {
          width: 100%;
          maxWidth: 440px;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 20px;
          padding: 36px 32px;
          box-shadow: var(--shadow-lg);
          position: relative;
        }
        .role-pill-btn {
          border: 1.5px solid var(--border);
          background: var(--bg-page);
          color: var(--text-secondary);
          border-radius: 10px;
          padding: 7px 10px;
          font-size: 11.5px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: var(--font-heading);
        }
        .role-pill-btn:hover {
          border-color: var(--primary);
          color: var(--primary);
          transform: translateY(-1px);
        }
        .role-pill-btn.active {
          background: linear-gradient(135deg, #F43F5E, #EC4899);
          color: #fff;
          border-color: #F43F5E;
          box-shadow: 0 4px 14px rgba(236, 72, 153, 0.35);
        }
        .login-input-wrap {
          position: relative;
        }
        .login-input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
          transition: color 0.2s ease;
        }
        .login-input-wrap:focus-within .login-input-icon {
          color: var(--primary);
        }
        .login-submit-btn {
          height: 48px;
          font-size: 14.5px;
          font-weight: 700;
          font-family: var(--font-heading);
          background: linear-gradient(135deg, #F43F5E 0%, #EC4899 50%, #D946EF 100%) !important;
          border: none !important;
          color: #fff !important;
          box-shadow: 0 6px 20px rgba(236, 72, 153, 0.38) !important;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1) !important;
        }
        .login-submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(236, 72, 153, 0.48) !important;
          filter: brightness(1.05);
        }
        .login-error-banner {
          background: #FEF2F2;
          border: 1px solid #FCA5A5;
          color: #DC2626;
          border-radius: 12px;
          padding: 12px 16px;
          font-size: 13px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 18px;
          animation: loginShake 0.35s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
        }
        @keyframes loginShake {
          10%, 90% { transform: translateX(-2px); }
          20%, 80% { transform: translateX(3px); }
          30%, 50%, 70% { transform: translateX(-5px); }
          40%, 60% { transform: translateX(5px); }
        }
      `}</style>

      {/* Left Brand Panel */}
      <div className="login-brand-panel">
        <div className="login-brand-glow-1" />
        <div className="login-brand-glow-2" />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 54 }}>
            <div style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'linear-gradient(135deg, rgba(255,255,255,0.25), rgba(255,255,255,0.08))',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255,255,255,0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(0,0,0,0.25)'
            }}>
              <LoyaltyHubMark size={30} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 24, letterSpacing: '-0.5px', fontFamily: 'var(--font-heading)' }}>LoyaltyHub</div>
              <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.75, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Enterprise Platform</div>
            </div>
          </div>

            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 18,
            }}>
              <span className="rainbow-pill">
                <FiShield size={12} /> Enterprise Loyalty & Rewards
              </span>
            </div>

            <div style={{
              fontSize: 38,
              fontWeight: 850,
              lineHeight: 1.15,
              letterSpacing: '-0.035em',
              marginBottom: 16,
              fontFamily: 'var(--font-heading)'
            }}>
              The <span className="rainbow-text">Unified Platform</span> for Next-Gen Rewards
            </div>

            <div style={{ fontSize: 14, opacity: 0.85, lineHeight: 1.6, maxWidth: 480, marginBottom: 24 }}>
              Orchestrate tier progression, automated point issuance, redemption ledgers, and coalition networks with rainbow speed and real-time auditability.
            </div>

            {/* Hero Holographic VIP Card Visual */}
            <div style={{
              position: 'relative',
              marginBottom: 28,
              maxWidth: 480,
              borderRadius: 18,
              overflow: 'hidden',
              border: '1px solid rgba(255, 255, 255, 0.22)',
              boxShadow: '0 20px 40px -10px rgba(255, 0, 122, 0.35), 0 0 30px rgba(0, 245, 212, 0.2)',
            }}>
              <img
                src="/images/login_hero.jpg"
                alt="Holographic VIP Loyalty Pass"
                style={{ width: '100%', height: 'auto', display: 'block', maxHeight: 220, objectFit: 'cover' }}
              />
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'linear-gradient(180deg, transparent 0%, rgba(9, 5, 20, 0.92) 100%)',
                padding: '16px 20px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 13, color: '#fff', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                    Rainbow Holographic VIP Pass
                  </div>
                  <div style={{ fontSize: 11, color: '#FBCFE8' }}>Multi-tier blockchain verified ledger</div>
                </div>
                <span className="rainbow-pill" style={{ fontSize: 10 }}>Priority Tier</span>
              </div>
            </div>

            {/* Feature Highlights */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, maxWidth: 480, marginBottom: 32 }}>
              {[
                { icon: FiTrendingUp, title: 'Multi-Tier Engine', desc: 'Real-time level progression' },
                { icon: FiLayers, title: 'Atomic Ledger', desc: 'Double-entry integrity' },
                { icon: FiZap, title: 'Coalition Network', desc: 'Cross-partner points exchange' },
                { icon: FiCheckCircle, title: 'Tax & Compliance', desc: 'Built-in TDS computation' },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.title} className="login-brand-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <div style={{ color: '#F472B6' }}><Icon size={16} /></div>
                      <div style={{ fontWeight: 700, fontSize: 12.5, fontFamily: 'var(--font-heading)' }}>{f.title}</div>
                    </div>
                    <div style={{ fontSize: 11, opacity: 0.8 }}>{f.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>

        {/* Bottom Metrics Bar */}
        <div style={{ position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, maxWidth: 520 }}>
          {[
            { v: '10K+', l: 'Enrolled Members' },
            { v: '2M+', l: 'Points Issued' },
            { v: '99.9%', l: 'System Reliability' },
          ].map((s) => (
            <div key={s.l} className="login-brand-card">
              <div style={{
                fontSize: 24,
                fontWeight: 800,
                fontFamily: 'var(--font-heading)',
                background: 'linear-gradient(135deg, #93C5FD 0%, #FFFFFF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: 2
              }}>
                {s.v}
              </div>
              <div style={{ fontSize: 11.5, opacity: 0.85, fontWeight: 500 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="login-form-panel">
        <div className="login-card-elevated rainbow-card fade-in-up">
          {/* Auth Mode Toggle */}
          <div style={{
            display: 'flex',
            background: 'var(--bg-page)',
            padding: 4,
            borderRadius: 12,
            border: '1px solid var(--border)',
            marginBottom: 20
          }}>
            <button
              type="button"
              onClick={() => { setAuthMode('SIGN_IN'); setError(''); }}
              style={{
                flex: 1,
                padding: '8px 14px',
                border: 'none',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                background: authMode === 'SIGN_IN' ? 'var(--bg-card)' : 'transparent',
                color: authMode === 'SIGN_IN' ? 'var(--primary)' : 'var(--text-secondary)',
                boxShadow: authMode === 'SIGN_IN' ? 'var(--shadow-sm)' : 'none',
                transition: 'all 0.2s ease',
                fontFamily: 'var(--font-heading)'
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('SIGN_UP'); setError(''); }}
              style={{
                flex: 1,
                padding: '8px 14px',
                border: 'none',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                background: authMode === 'SIGN_UP' ? 'var(--bg-card)' : 'transparent',
                color: authMode === 'SIGN_UP' ? 'var(--primary)' : 'var(--text-secondary)',
                boxShadow: authMode === 'SIGN_UP' ? 'var(--shadow-sm)' : 'none',
                transition: 'all 0.2s ease',
                fontFamily: 'var(--font-heading)'
              }}
            >
              Sign Up
            </button>
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)' }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {authMode === 'SIGN_IN' ? 'Secure Access Portal' : 'Instant Registration'}
              </span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.025em', marginBottom: 4, fontFamily: 'var(--font-heading)' }}>
              {authMode === 'SIGN_IN' ? (
                <>Sign In to <span className="rainbow-text">LoyaltyHub</span></>
              ) : (
                <>New <span className="rainbow-text">{form.role === 'ADMIN' ? 'Admin' : 'Member'}</span> Sign Up</>
              )}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {authMode === 'SIGN_IN'
                ? 'Select your role or enter credentials to continue'
                : `Register your new ${form.role === 'ADMIN' ? 'admin' : 'loyalty member'} account`}
            </div>
          </div>

          {/* Quick Role Selector */}
          <div style={{ marginBottom: 20 }}>
            <label className="form-label" style={{ marginBottom: 8, display: 'block' }}>
              Account Role
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {ROLE_OPTIONS.map((r) => {
                const Icon = r.icon;
                const isSelected = form.role === r.role;
                return (
                  <button
                    key={r.role}
                    type="button"
                    className={`role-pill-btn${isSelected ? ' active' : ''}`}
                    onClick={() => handleRoleSelect(r.role)}
                    style={{ justifyContent: 'center', padding: '10px 14px' }}
                  >
                    <Icon size={16} style={{ color: isSelected ? '#fff' : r.color }} />
                    <span style={{ fontSize: 13 }}>{r.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="login-error-banner" role="alert">
              <FiAlertCircle size={18} style={{ flexShrink: 0 }} />
              <div>{error}</div>
            </div>
          )}

          {authMode === 'SIGN_IN' ? (
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Email Address / Identifier</label>
                <div className="login-input-wrap">
                  <FiMail size={16} className="login-input-icon" />
                  <input
                    className="form-control"
                    type="email"
                    placeholder="name@example.com"
                    style={{
                      paddingLeft: 42,
                      height: 44,
                      fontSize: 13.5,
                      borderColor: error ? '#EF4444' : undefined,
                      boxShadow: error ? '0 0 0 3px rgba(239, 68, 68, 0.15)' : undefined,
                    }}
                    value={form.email}
                    onChange={(e) => {
                      if (error) setError('');
                      setForm({ ...form, email: e.target.value });
                    }}
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label">Password</label>
                <div className="login-input-wrap">
                  <FiLock size={16} className="login-input-icon" />
                  <input
                    className="form-control"
                    type="password"
                    placeholder="••••••••"
                    style={{
                      paddingLeft: 42,
                      height: 44,
                      fontSize: 13.5,
                      borderColor: error ? '#EF4444' : undefined,
                      boxShadow: error ? '0 0 0 3px rgba(239, 68, 68, 0.15)' : undefined,
                    }}
                    value={form.password}
                    onChange={(e) => {
                      if (error) setError('');
                      setForm({ ...form, password: e.target.value });
                    }}
                    required
                  />
                </div>
              </div>

              <button
                className="btn btn-primary w-100 login-submit-btn rainbow-btn"
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Authenticating…' : (
                  <>
                    <span>Enter Dashboard</span>
                    <FiArrowRight size={16} />
                  </>
                )}
              </button>

              <div style={{ marginTop: 14, textAlign: 'center', fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setAuthMode('SIGN_UP'); setError(''); }}
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                >
                  Sign Up as {form.role === 'ADMIN' ? 'Admin' : 'Member'}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignUp}>
              {form.role === 'ADMIN' && (
                <>
                  <div className="mb-3">
                    <label className="form-label">Admin Full Name</label>
                    <div className="login-input-wrap">
                      <FiUser size={16} className="login-input-icon" />
                      <input
                        className="form-control"
                        placeholder="e.g. Marcus Vance"
                        style={{ paddingLeft: 42, height: 44, fontSize: 13.5 }}
                        value={signupForm.name}
                        onChange={(e) => {
                          if (error) setError('');
                          setSignupForm({ ...signupForm, name: e.target.value });
                        }}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Admin Email Address</label>
                    <div className="login-input-wrap">
                      <FiMail size={16} className="login-input-icon" />
                      <input
                        className="form-control"
                        type="email"
                        placeholder="admin@enterprise.com"
                        style={{ paddingLeft: 42, height: 44, fontSize: 13.5 }}
                        value={signupForm.email}
                        onChange={(e) => {
                          if (error) setError('');
                          setSignupForm({ ...signupForm, email: e.target.value });
                        }}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Password</label>
                    <div className="login-input-wrap">
                      <FiLock size={16} className="login-input-icon" />
                      <input
                        className="form-control"
                        type="password"
                        placeholder="At least 6 characters"
                        style={{ paddingLeft: 42, height: 44, fontSize: 13.5 }}
                        value={signupForm.password}
                        onChange={(e) => {
                          if (error) setError('');
                          setSignupForm({ ...signupForm, password: e.target.value });
                        }}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Confirm Password</label>
                    <div className="login-input-wrap">
                      <FiLock size={16} className="login-input-icon" />
                      <input
                        className="form-control"
                        type="password"
                        placeholder="Repeat password"
                        style={{ paddingLeft: 42, height: 44, fontSize: 13.5 }}
                        value={signupForm.confirmPassword}
                        onChange={(e) => {
                          if (error) setError('');
                          setSignupForm({ ...signupForm, confirmPassword: e.target.value });
                        }}
                        required
                      />
                    </div>
                  </div>

                  <button
                    className="btn btn-primary w-100 login-submit-btn rainbow-btn"
                    type="submit"
                    disabled={submitting}
                  >
                    {submitting ? 'Creating Admin Account…' : (
                      <>
                        <span>Register Admin Account</span>
                        <FiArrowRight size={16} />
                      </>
                    )}
                  </button>
                </>
              )}

              {form.role === 'MEMBER' && (
                <>
                  <div className="mb-3">
                    <label className="form-label">Full Name</label>
                    <div className="login-input-wrap">
                      <FiUser size={16} className="login-input-icon" />
                      <input
                        className="form-control"
                        placeholder="e.g. Priya Patel"
                        style={{ paddingLeft: 42, height: 44, fontSize: 13.5 }}
                        value={signupForm.name}
                        onChange={(e) => {
                          if (error) setError('');
                          setSignupForm({ ...signupForm, name: e.target.value });
                        }}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Email Address</label>
                    <div className="login-input-wrap">
                      <FiMail size={16} className="login-input-icon" />
                      <input
                        className="form-control"
                        type="email"
                        placeholder="priya@example.com"
                        style={{ paddingLeft: 42, height: 44, fontSize: 13.5 }}
                        value={signupForm.email}
                        onChange={(e) => {
                          if (error) setError('');
                          setSignupForm({ ...signupForm, email: e.target.value });
                        }}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Phone Number (Mandatory for points identification)</label>
                    <div className="login-input-wrap">
                      <FiPhone size={16} className="login-input-icon" />
                      <input
                        className="form-control"
                        placeholder="+919876543210"
                        style={{ paddingLeft: 42, height: 44, fontSize: 13.5 }}
                        value={signupForm.phone}
                        onChange={(e) => {
                          if (error) setError('');
                          setSignupForm({ ...signupForm, phone: e.target.value });
                        }}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Password</label>
                    <div className="login-input-wrap">
                      <FiLock size={16} className="login-input-icon" />
                      <input
                        className="form-control"
                        type="password"
                        placeholder="At least 6 characters"
                        style={{ paddingLeft: 42, height: 44, fontSize: 13.5 }}
                        value={signupForm.password}
                        onChange={(e) => {
                          if (error) setError('');
                          setSignupForm({ ...signupForm, password: e.target.value });
                        }}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Confirm Password</label>
                    <div className="login-input-wrap">
                      <FiLock size={16} className="login-input-icon" />
                      <input
                        className="form-control"
                        type="password"
                        placeholder="Repeat password"
                        style={{ paddingLeft: 42, height: 44, fontSize: 13.5 }}
                        value={signupForm.confirmPassword}
                        onChange={(e) => {
                          if (error) setError('');
                          setSignupForm({ ...signupForm, confirmPassword: e.target.value });
                        }}
                        required
                      />
                    </div>
                  </div>

                  <button
                    className="btn btn-primary w-100 login-submit-btn rainbow-btn"
                    type="submit"
                    disabled={submitting}
                  >
                    {submitting ? 'Enrolling Member…' : (
                      <>
                        <span>Join & Complete Enrolment</span>
                        <FiArrowRight size={16} />
                      </>
                    )}
                  </button>
                </>
              )}

              <div style={{ marginTop: 14, textAlign: 'center', fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setAuthMode('SIGN_IN'); setError(''); }}
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                >
                  Sign In
                </button>
              </div>
            </form>
          )}

          {/* Demo info note */}
          <div style={{
            marginTop: 22,
            padding: '12px 14px',
            background: 'var(--bg-page)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            fontSize: 12,
            color: 'var(--text-secondary)',
            display: 'flex',
            gap: 10,
            alignItems: 'flex-start'
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)', marginTop: 6, flexShrink: 0 }} />
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>Interactive Demo Mode:</strong>{' '}
              Click Admin or Member above to switch profiles instantly, or type custom member email/phone to inspect linked points data.
            </div>
          </div>

          <div style={{ marginTop: 22, textAlign: 'center', fontSize: 11.5, color: 'var(--text-muted)' }}>
            © 2026 LoyaltyHub Enterprise · Secured with 256-bit TLS
          </div>
        </div>
      </div>
    </div>
  );
}