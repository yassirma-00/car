import React, { useEffect, useState } from 'react';

export default function BrandLogo({
  light = false,
  size = 'md',
  siteName = 'AtlasDrive',
  tagline = 'Location Premium',
  logoUrl = ''
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [logoUrl]);

  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  const safeName = String(siteName || 'AtlasDrive').trim();
  const isDefault = safeName.toLowerCase() === 'atlasdrive';
  const showCustomLogo = Boolean(logoUrl) && !imgError;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {showCustomLogo ? (
        <div
          className={`${iconSize} rounded-xl overflow-hidden flex items-center justify-center shrink-0 shadow-sm ring-1 transition-transform duration-300 group-hover:scale-105 ${
            light ? 'bg-white/95 ring-white/25' : 'bg-white ring-[#E5E5E5]'
          }`}
        >
          <img
            src={logoUrl}
            alt={safeName}
            onError={() => setImgError(true)}
            className="w-full h-full object-contain p-0.5"
          />
        </div>
      ) : (
        <div
          className={`${iconSize} rounded-xl flex items-center justify-center shadow-[0_8px_20px_rgba(255,90,31,0.28)] transition-all duration-300 group-hover:scale-105 group-hover:rotate-[-2deg] shrink-0 ${
            light
              ? 'bg-gradient-to-br from-[#FF5A1F] to-[#E0440E] text-white'
              : 'bg-[#0A0A0A] text-white'
          }`}
        >
          <svg viewBox="0 0 28 28" className="w-5 h-5" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M4 21L11.5 6.5C12.2 5.2 14.1 5.2 14.8 6.5L22.3 21"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M8.8 18.5C11.2 15.2 15.1 15.2 17.5 18.5"
              stroke={light ? '#FFE9DF' : '#FF5A1F'}
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <circle cx="22.8" cy="7.2" r="2.2" fill={light ? '#FFFFFF' : '#FF5A1F'} />
          </svg>
        </div>
      )}
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight ${textSize} ${
            light ? 'text-white' : 'text-[#0A0A0A]'
          }`}
        >
          {isDefault ? (
            <>
              Atlas<span className="text-[#FF5A1F]">Drive</span>
            </>
          ) : (
            safeName
          )}
        </span>
        <span
          className={`text-[10px] font-medium uppercase tracking-[0.18em] mt-0.5 truncate max-w-[180px] ${
            light ? 'text-white/60' : 'text-slate-500'
          }`}
        >
          {tagline}
        </span>
      </div>
    </div>
  );
}
