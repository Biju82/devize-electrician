import React from 'react';
import { Zap } from 'lucide-react';

interface ElectricianLogoProps {
  brandTitle?: string;
  website?: string;
  logoUrl?: string;
  className?: string;
}

export const ElectricianLogo: React.FC<ElectricianLogoProps> = ({
  brandTitle = 'ELECTRICIAN VASLUI',
  website = 'www.electricianvaslui.ro',
  logoUrl,
  className = '',
}) => {
  if (logoUrl) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <img src={logoUrl} alt="Logo" className="h-16 max-w-[180px] object-contain" />
      </div>
    );
  }

  return (
    <div
      className={`inline-flex flex-col items-center justify-center border-2 border-slate-700 bg-white rounded-lg p-2 px-4 shadow-xs ${className}`}
    >
      {/* Yellow plug circle badge */}
      <div className="relative w-12 h-12 rounded-full border-2 border-amber-400 flex items-center justify-center mb-1">
        <div className="w-10 h-10 rounded-full bg-amber-400/20 flex items-center justify-center">
          <svg
            className="w-7 h-7 text-slate-900"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 2v4" />
            <path d="M15 2v4" />
            <path
              d="M6 6h12a2 2 0 0 1 2 2v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6V8a2 2 0 0 1 2-2z"
              fill="#f59e0b"
              fillOpacity="0.8"
            />
            <path d="M12 17v5" stroke="#0f172a" strokeWidth="2.5" />
          </svg>
        </div>
        <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-400 absolute -top-1 -right-1" />
      </div>

      {/* Brand title */}
      <span className="font-extrabold text-[13px] tracking-wider text-slate-900 uppercase border-b border-slate-400 pb-0.5 w-full text-center">
        {brandTitle}
      </span>
      {/* Website */}
      {website && (
        <span className="text-[9px] text-slate-500 tracking-tight mt-0.5">
          {website}
        </span>
      )}
    </div>
  );
};
