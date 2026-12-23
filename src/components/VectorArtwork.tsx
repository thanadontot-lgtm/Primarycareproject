import React from 'react';

export const MascotLogoSvg: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="โลโก้โครงการยาไม่ค้าง บ้านไม่รก"
  >
    <defs>
      <linearGradient id="mascotBg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
        <stop stopColor="#0066FF" />
        <stop offset="1" stopColor="#06B6D4" />
      </linearGradient>
      <linearGradient id="pillTop" x1="20" y1="16" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFFFFF" />
        <stop offset="1" stopColor="#E0F2FE" />
      </linearGradient>
      <linearGradient id="pillMint" x1="22" y1="34" x2="46" y2="50" gradientUnits="userSpaceOnUse">
        <stop stopColor="#2DD4BF" />
        <stop offset="1" stopColor="#10B981" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="20" fill="url(#mascotBg)" />
    {/* Soft home roof silhouette */}
    <path
      d="M15 29L32 15L49 29"
      stroke="white"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.95"
    />
    {/* Friendly capsule body */}
    <rect x="21" y="24" width="22" height="27" rx="11" fill="url(#pillTop)" />
    <path d="M21 38H43V40C43 46.0751 38.0751 51 32 51C25.9249 51 21 46.0751 21 40V38Z" fill="url(#pillMint)" />
    {/* Eyes & smile */}
    <circle cx="28" cy="32" r="2" fill="#0F172A" />
    <circle cx="36" cy="32" r="2" fill="#0F172A" />
    <path
      d="M29 35.5C30 37 34 37 35 35.5"
      stroke="#0F172A"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Leaf / health sparkle */}
    <circle cx="48" cy="18" r="4" fill="#2DD4BF" opacity="0.9" />
  </svg>
);

export const HeroWellnessVector: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 420 280"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="ภาพประกอบเวกเตอร์การดูแลยาผู้สูงอายุและบ้านปลอดยาตกค้าง"
  >
    <defs>
      <linearGradient id="heroCardGlass" x1="40" y1="20" x2="380" y2="250" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFFFFF" stopOpacity="0.32" />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.12" />
      </linearGradient>
      <linearGradient id="heroMintGrad" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#5EEAD4" />
        <stop offset="1" stopColor="#10B981" />
      </linearGradient>
      <linearGradient id="heroSkyGrad" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#BAE6FD" />
        <stop offset="1" stopColor="#38BDF8" />
      </linearGradient>
    </defs>

    {/* Soft glowing orbit circles */}
    <circle cx="325" cy="65" r="78" fill="#38BDF8" fillOpacity="0.22" />
    <circle cx="95" cy="215" r="64" fill="#2DD4BF" fillOpacity="0.22" />

    {/* Main glass house container */}
    <rect
      x="68"
      y="54"
      width="284"
      height="182"
      rx="32"
      fill="url(#heroCardGlass)"
      stroke="white"
      strokeOpacity="0.45"
      strokeWidth="1.5"
    />

    {/* Tidy House Icon + Heart */}
    <path
      d="M112 128L162 86L212 128V194C212 200.627 206.627 206 200 206H124C117.373 206 112 200.627 112 194V128Z"
      fill="white"
      fillOpacity="0.92"
    />
    <path
      d="M100 132L162 78L224 132"
      stroke="#E0F2FE"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Organized Medicine Cabinet inside house */}
    <rect x="134" y="138" width="56" height="48" rx="12" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.5" />
    <line x1="134" y1="162" x2="190" y2="162" stroke="#BFDBFE" strokeWidth="1.5" />
    {/* Row 1 pills */}
    <rect x="142" y="145" width="16" height="10" rx="5" fill="#0066FF" />
    <rect x="164" y="145" width="18" height="10" rx="5" fill="url(#heroMintGrad)" />
    {/* Row 2 bottle & check */}
    <rect x="144" y="168" width="12" height="13" rx="3" fill="#38BDF8" />
    <circle cx="173" cy="174" r="7" fill="#10B981" />
    <path d="M170 174L172.2 176.2L176.5 171.8" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

    {/* Floating Telepharmacy / Care Card on right */}
    <rect
      x="228"
      y="84"
      width="104"
      height="60"
      rx="18"
      fill="white"
      fillOpacity="0.95"
    />
    <circle cx="250" cy="114" r="14" fill="#EFF6FF" />
    <path
      d="M244 114H256M250 108V120"
      stroke="#0066FF"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <rect x="272" y="102" width="46" height="7" rx="3.5" fill="#1E293B" fillOpacity="0.82" />
    <rect x="272" y="115" width="34" height="6" rx="3" fill="#10B981" />
    <rect x="272" y="126" width="42" height="5" rx="2.5" fill="#CBD5E1" />

    {/* Floating Sorted Med Box Card */}
    <rect
      x="228"
      y="156"
      width="104"
      height="54"
      rx="18"
      fill="url(#heroSkyGrad)"
      fillOpacity="0.28"
      stroke="white"
      strokeOpacity="0.6"
    />
    <rect x="242" y="170" width="32" height="24" rx="7" fill="white" fillOpacity="0.92" />
    <rect x="247" y="176" width="22" height="4" rx="2" fill="#0066FF" />
    <rect x="247" y="183" width="14" height="4" rx="2" fill="#06B6D4" />
    <rect x="282" y="170" width="36" height="24" rx="7" fill="white" fillOpacity="0.92" />
    <circle cx="300" cy="182" r="7" fill="#FB7185" fillOpacity="0.25" />
    <path d="M297 179L303 185M303 179L297 185" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" />

    {/* Decorative floating badge top-left */}
    <rect x="44" y="88" width="54" height="30" rx="15" fill="url(#heroMintGrad)" />
    <path d="M62 103L67 108L78 97" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const GalleryPlaceholderVector: React.FC<{ variant: number; label: string }> = ({
  variant,
  label,
}) => {
  const palettes = [
    { from: '#DBEAFE', to: '#CCFBF1', accent: '#0066FF', sub: '#0D9488' },
    { from: '#E0F2FE', to: '#E0E7FF', accent: '#2563EB', sub: '#06B6D4' },
    { from: '#ECFEFF', to: '#D1FAE5', accent: '#0891B2', sub: '#10B981' },
  ];
  const p = palettes[variant % palettes.length];

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center p-5 relative overflow-hidden"
      style={{ background: `linear-gradient(135deg, ${p.from}, ${p.to})` }}
    >
      <svg viewBox="0 0 180 110" className="w-36 h-24 drop-shadow-sm" fill="none">
        <rect x="18" y="16" width="144" height="78" rx="18" fill="white" fillOpacity="0.88" />
        {variant % 3 === 0 && (
          <>
            <path d="M55 56L90 28L125 56V82H55V56Z" fill={p.accent} fillOpacity="0.14" stroke={p.accent} strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="78" y="54" width="24" height="14" rx="7" fill={p.sub} />
            <rect x="78" y="54" width="12" height="14" rx="7" fill={p.accent} />
          </>
        )}
        {variant % 3 === 1 && (
          <>
            <rect x="38" y="34" width="44" height="44" rx="12" fill="#FEE2E2" />
            <path d="M50 56H70M60 46V66" stroke="#FB7185" strokeWidth="3" strokeLinecap="round" />
            <path d="M88 56H98" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="104" y="34" width="44" height="44" rx="12" fill="#D1FAE5" />
            <path d="M117 56L123 62L135 50" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {variant % 3 === 2 && (
          <>
            <rect x="42" y="36" width="42" height="42" rx="11" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
            <rect x="52" y="45" width="22" height="5" rx="2.5" fill="#2563EB" />
            <rect x="52" y="55" width="15" height="5" rx="2.5" fill="#06B6D4" />
            <rect x="96" y="36" width="42" height="42" rx="11" fill="#FFE4E6" stroke="#FB7185" strokeWidth="2" />
            <rect x="106" y="45" width="22" height="5" rx="2.5" fill="#FB7185" />
            <rect x="106" y="55" width="15" height="5" rx="2.5" fill="#F59E0B" />
          </>
        )}
      </svg>
      <span className="mt-2 text-xs font-medium text-slate-600 text-center line-clamp-1">{label}</span>
    </div>
  );
};

export const DropoffStationVector: React.FC<{ className?: string }> = ({ className = 'w-full h-48' }) => (
  <svg viewBox="0 0 360 190" fill="none" className={className} aria-label="จุดรับคืนยา รพ.สต.บ้านทุ่งสุข">
    <defs>
      <linearGradient id="dropBg" x1="0" y1="0" x2="360" y2="190" gradientUnits="userSpaceOnUse">
        <stop stopColor="#EFF6FF" />
        <stop offset="1" stopColor="#ECFEFF" />
      </linearGradient>
      <linearGradient id="boxBlue" x1="48" y1="54" x2="158" y2="156" gradientUnits="userSpaceOnUse">
        <stop stopColor="#2563EB" />
        <stop offset="1" stopColor="#06B6D4" />
      </linearGradient>
      <linearGradient id="boxCoral" x1="202" y1="54" x2="312" y2="156" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FB7185" />
        <stop offset="1" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
    <rect width="360" height="190" rx="24" fill="url(#dropBg)" />
    {/* Header banner sign */}
    <rect x="92" y="16" width="176" height="24" rx="12" fill="white" stroke="#BFDBFE" />
    <text x="180" y="32" textAnchor="middle" fill="#1E40AF" fontSize="11" fontWeight="600" fontFamily="Prompt, sans-serif">
      จุดรับคืนยา รพ.สต.บ้านทุ่งสุข
    </text>

    {/* Box 1 */}
    <rect x="46" y="54" width="118" height="108" rx="20" fill="url(#boxBlue)" />
    <rect x="66" y="64" width="78" height="10" rx="5" fill="#0F172A" fillOpacity="0.22" />
    <rect x="60" y="88" width="90" height="58" rx="12" fill="white" fillOpacity="0.92" />
    <text x="105" y="109" textAnchor="middle" fill="#1D4ED8" fontSize="11" fontWeight="700" fontFamily="Prompt, sans-serif">
      กล่องที่ 1
    </text>
    <text x="105" y="126" textAnchor="middle" fill="#334155" fontSize="10" fontFamily="IBM Plex Sans Thai, sans-serif">
      ยาเหลือใช้สภาพดี
    </text>

    {/* Box 2 */}
    <rect x="196" y="54" width="118" height="108" rx="20" fill="url(#boxCoral)" />
    <rect x="216" y="64" width="78" height="10" rx="5" fill="#0F172A" fillOpacity="0.22" />
    <rect x="210" y="88" width="90" height="58" rx="12" fill="white" fillOpacity="0.92" />
    <text x="255" y="109" textAnchor="middle" fill="#BE123C" fontSize="11" fontWeight="700" fontFamily="Prompt, sans-serif">
      กล่องที่ 2
    </text>
    <text x="255" y="126" textAnchor="middle" fill="#334155" fontSize="10" fontFamily="IBM Plex Sans Thai, sans-serif">
      ยาหมดอายุ / เสื่อม
    </text>
  </svg>
);
