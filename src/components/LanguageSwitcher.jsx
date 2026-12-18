import React, { useEffect, useRef, useState } from 'react';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { SUPPORTED_LANGS, useLanguage } from '../context/LanguageContext';

export default function LanguageSwitcher({ light = false, variant = 'dropdown' }) {
  const { lang, setLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const current = SUPPORTED_LANGS.find((l) => l.code === lang) || SUPPORTED_LANGS[0];

  // Compact segmented pill bar for mobile drawer
  if (variant === 'pills') {
    return (
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-neutral-100 border border-neutral-200">
        {SUPPORTED_LANGS.map((item) => {
          const active = item.code === lang;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => setLang(item.code)}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-[#FF5A1F] text-white shadow-sm'
                  : 'text-neutral-700 hover:bg-white'
              }`}
            >
              {item.native}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t.nav.language}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
          light
            ? 'border-white/25 bg-white/10 text-white hover:bg-white/20 hover:border-white/45'
            : 'border-neutral-200 bg-neutral-50 text-[#0A0A0A] hover:border-[#FF5A1F] hover:bg-white'
        }`}
      >
        <Globe className={`w-3.5 h-3.5 ${light ? 'text-[#FF7A45]' : 'text-[#FF5A1F]'}`} />
        <span>{current.short}</span>
        <ChevronDown
          className={`w-3 h-3 opacity-70 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="animate-modal-in absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-40 rounded-2xl bg-white border border-neutral-200 shadow-[0_18px_40px_rgba(10,10,10,0.16)] p-1.5 z-50">
          {SUPPORTED_LANGS.map((item) => {
            const active = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  setLang(item.code);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FFF3EE] text-[#FF5A1F]'
                    : 'text-[#0A0A0A] hover:bg-neutral-100'
                }`}
              >
                <span>{item.native}</span>
                {active && <Check className="w-3.5 h-3.5 text-[#FF5A1F]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
