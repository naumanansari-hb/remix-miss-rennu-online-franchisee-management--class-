import React from 'react';

interface BrandLogoProps {
  variant?: 'admin' | 'franchisee';
  className?: string;
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'admin',
  className = '',
  onClick,
}) => {
  if (variant === 'franchisee') {
    return (
      <div
        onClick={onClick}
        className={`flex items-center gap-2 cursor-pointer select-none group ${className}`}
        title="Miss RENNU Online - Franchisee Portal"
      >
        {/* Circular School Bus Emblem matching screenshot */}
        <div className="relative w-10 h-10 rounded-full bg-[#ffd100] border-2 border-white/90 shadow-sm flex items-center justify-center overflow-hidden shrink-0">
          {/* Stylized School Bus Vector */}
          <svg viewBox="0 0 40 40" className="w-8 h-8 drop-shadow-xs" fill="none">
            {/* Bus Body */}
            <path
              d="M6 14C6 11.7909 7.79086 10 10 10H30C32.2091 10 34 11.7909 34 14V25C34 26.1046 33.1046 27 32 27H8C6.89543 27 6 26.1046 6 25V14Z"
              fill="#F59E0B"
            />
            {/* Bus Roof Light / Sign */}
            <rect x="14" y="7" width="12" height="3.5" rx="1.5" fill="#DC2626" />
            <circle x="12" y="8.5" r="1" fill="#FEF08A" />
            <circle x="28" y="8.5" r="1" fill="#FEF08A" />
            {/* Bus Windows */}
            <rect x="9" y="13" width="5" height="5" rx="1" fill="#E0F2FE" />
            <rect x="16" y="13" width="8" height="5" rx="1" fill="#E0F2FE" />
            <rect x="26" y="13" width="5" height="5" rx="1" fill="#E0F2FE" />
            {/* Front Grill / Black stripe */}
            <rect x="6" y="21" width="28" height="2" fill="#1F2937" />
            {/* Headlights */}
            <circle cx="8.5" cy="24.5" r="1.5" fill="#FEF08A" stroke="#B45309" strokeWidth="0.5" />
            <circle cx="31.5" cy="24.5" r="1.5" fill="#FEF08A" stroke="#B45309" strokeWidth="0.5" />
            {/* Wheels */}
            <circle cx="11" cy="28" r="3" fill="#1F2937" />
            <circle cx="11" cy="28" r="1.2" fill="#9CA3AF" />
            <circle cx="29" cy="28" r="3" fill="#1F2937" />
            <circle cx="29" cy="28" r="1.2" fill="#9CA3AF" />
          </svg>
        </div>

        {/* Text Brand */}
        <div className="flex flex-col justify-center leading-none">
          <div className="flex items-baseline">
            <span
              className="text-white text-xl font-medium"
              style={{
                fontFamily:
                  '"Brush Script MT", "Caveat", "Dancing Script", cursive, sans-serif',
                fontStyle: 'italic',
              }}
            >
              Miss
            </span>
            <span
              className="text-[#ffd100] text-sm font-black tracking-tight ml-1 uppercase"
              style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
            >
              RENNU
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`flex items-baseline cursor-pointer select-none ${className}`}
      title="Miss RENNU Online"
    >
      <span
        className="text-white text-3xl font-medium tracking-wide"
        style={{
          fontFamily:
            '"Brush Script MT", "Caveat", "Dancing Script", cursive, sans-serif',
          fontStyle: 'italic',
        }}
      >
        Miss
      </span>
      <span
        className="text-[#ffd100] text-2xl font-black tracking-tight ml-1.5 uppercase"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        RENNU
      </span>
    </div>
  );
};
