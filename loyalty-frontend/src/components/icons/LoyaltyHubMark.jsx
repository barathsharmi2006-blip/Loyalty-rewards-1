export default function LoyaltyHubMark({ size = 24, className = '', style = {} }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
    >
      <defs>
        <linearGradient id="lhm-grad-primary" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F43F5E" />
          <stop offset="50%" stopColor="#EC4899" />
          <stop offset="100%" stopColor="#BE185D" />
        </linearGradient>
        <linearGradient id="lhm-grad-accent" x1="10" y1="6" x2="22" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <filter id="lhm-glow" x="0" y="0" width="32" height="32" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      
      {/* Outer rounded polygon / badge base */}
      <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#lhm-grad-primary)" />
      
      {/* Inner highlight line */}
      <rect x="3" y="3" width="26" height="26" rx="7" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
      
      {/* Dynamic crown / loyalty emblem */}
      <path
        d="M8.5 21.5L9.8 11.5L13.8 15.5L16 9.5L18.2 15.5L22.2 11.5L23.5 21.5H8.5Z"
        fill="url(#lhm-grad-accent)"
      />
      <circle cx="9.8" cy="11.5" r="1.3" fill="#FFFBEB" />
      <circle cx="16" cy="9.5" r="1.5" fill="#FFFBEB" />
      <circle cx="22.2" cy="11.5" r="1.3" fill="#FFFBEB" />
      
      {/* Base platform line */}
      <rect x="8" y="21.5" width="16" height="2.2" rx="1.1" fill="#FEF08A" />
    </svg>
  );
}
