import React, { useEffect, useRef, useState } from 'react';
import { X, MapPin, ChevronUp, ChevronRight, ArrowUpRight } from 'lucide-react';
import { formatWhatsAppUrl } from '../utils/format';
import { useLanguage } from '../context/LanguageContext';

function WhatsAppIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M16.02 3C8.84 3 3 8.81 3 15.96c0 2.28.6 4.51 1.74 6.47L3 29l6.75-1.76a13.06 13.06 0 0 0 6.27 1.6h.01c7.17 0 13-5.81 13-12.96C29.03 8.81 23.2 3 16.02 3Zm0 23.65h-.01a10.8 10.8 0 0 1-5.51-1.51l-.4-.23-4.01 1.05 1.07-3.9-.26-.4a10.7 10.7 0 0 1-1.66-5.7c0-5.94 4.85-10.77 10.8-10.77 2.88 0 5.59 1.12 7.62 3.16a10.7 10.7 0 0 1 3.16 7.61c0 5.95-4.85 10.69-10.78 10.69Zm5.92-8.05c-.32-.16-1.92-.95-2.22-1.05-.3-.11-.51-.16-.73.16-.22.32-.84 1.05-1.03 1.27-.19.22-.38.24-.7.08-.32-.16-1.37-.5-2.61-1.61-.96-.86-1.62-1.92-1.8-2.24-.19-.32-.02-.5.14-.66.15-.14.32-.38.49-.57.16-.19.21-.32.32-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.76-1-2.41-.26-.63-.53-.55-.73-.56h-.62c-.22 0-.57.08-.87.4-.3.32-1.13 1.11-1.13 2.7 0 1.6 1.16 3.14 1.32 3.35.16.22 2.28 3.49 5.53 4.89.77.33 1.38.53 1.85.68.78.25 1.48.21 2.04.13.62-.09 1.92-.79 2.19-1.54.27-.76.27-1.41.19-1.54-.08-.14-.3-.22-.62-.38Z"
      />
    </svg>
  );
}

export default function WhatsAppButton({
  phone = '06 77 11 52 11',
  siteName = 'mediroc car',
  agencies = [],
  selectedCity = 'Toutes'
}) {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const defaultNumber = phone || '06 77 11 52 11';

  const activeAgency =
    selectedCity && selectedCity !== 'Toutes'
      ? agencies.find((a) => a.city === selectedCity && (a.whatsapp || a.phone))
      : null;

  const activeNumber = activeAgency
    ? activeAgency.whatsapp || activeAgency.phone
    : defaultNumber;

  const activeLabel = activeAgency
    ? t.whatsapp.cityOnline(activeAgency.city)
    : t.whatsapp.online;

  const activeHref = formatWhatsAppUrl(
    activeNumber,
    activeAgency
      ? `Bonjour ${siteName} (Agence ${activeAgency.city}), je souhaite vous contacter pour une location de véhicule.`
      : `Bonjour ${siteName}, je souhaite vous contacter pour une location de véhicule.`
  );

  const agencyOptions = agencies
    .filter((a) => a.whatsapp || a.phone)
    .map((a) => {
      const num = a.whatsapp || a.phone;
      return {
        id: a.id,
        label: t.whatsapp.agencyPrefix(a.city),
        number: num,
        href: formatWhatsAppUrl(
          num,
          `Bonjour ${siteName} (Agence ${a.city}), je souhaite vous contacter pour une location de véhicule.`
        )
      };
    });

  const showAgencySwitcher = !activeAgency && agencyOptions.length > 0;

  return (
    <div ref={wrapperRef} className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 no-print" dir="ltr">
      {showAgencySwitcher && menuOpen && (
        <div className="animate-modal-in w-76 max-w-[calc(100vw-3rem)] bg-white rounded-3xl border border-[#E5E5E5] shadow-[0_24px_60px_rgba(10,10,10,0.22)] overflow-hidden">
          <div className="bg-[#0A0A0A] text-white px-5 py-3.5 flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#25D366]">
                {t.whatsapp.panelEyebrow}
              </p>
              <p className="font-display text-xs font-bold mt-0.5">
                {t.whatsapp.panelTitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
            {agencyOptions.map((opt) => (
              <a
                key={opt.id}
                href={opt.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-2xl bg-[#F5F5F4] hover:bg-[#0A0A0A] text-[#0A0A0A] hover:text-white transition-all group"
              >
                <span className="w-9 h-9 rounded-xl bg-white group-hover:bg-[#25D366] text-[#FF5A1F] group-hover:text-white flex items-center justify-center shrink-0 border border-[#E5E5E5] group-hover:border-transparent transition-colors">
                  <MapPin className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold leading-tight truncate">{opt.label}</p>
                  <p className="text-[11px] text-slate-500 group-hover:text-white/80 tabular-nums mt-0.5">
                    {opt.number}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 opacity-50 group-hover:opacity-100 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        {showAgencySwitcher && (
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Choisir une agence sur WhatsApp"
            title="Choisir une agence"
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#0A0A0A]/95 backdrop-blur-md hover:bg-[#1F1F1F] border border-white/15 text-white text-[11px] font-bold shadow-[0_12px_28px_rgba(10,10,10,0.28)] transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            <span>{t.whatsapp.agenciesBtn}</span>
            <ChevronUp className={`w-3.5 h-3.5 text-[#25D366] transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
          </button>
        )}

        {/* Premium Floating WhatsApp Direct Pill */}
        <a
          href={activeHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Contacter ${siteName} sur WhatsApp : ${activeNumber}`}
          className="group relative flex items-center gap-3 pl-2 pr-4 sm:pr-5 py-2 rounded-full bg-[#0A0A0A] hover:bg-[#141414] text-white border border-white/10 ring-1 ring-[#25D366]/35 hover:ring-[#25D366]/70 shadow-[0_16px_40px_rgba(10,10,10,0.35),0_0_24px_rgba(37,211,102,0.22)] hover:shadow-[0_20px_48px_rgba(10,10,10,0.42),0_0_32px_rgba(37,211,102,0.38)] transition-all duration-300 hover:-translate-y-1 cursor-pointer"
        >
          {/* Ambient emerald halo behind icon */}
          <span className="relative flex items-center justify-center w-11 h-11 rounded-full bg-gradient-to-br from-[#2EE673] via-[#25D366] to-[#179E4B] text-white shadow-[0_6px_18px_rgba(37,211,102,0.45)] shrink-0">
            <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-40 animate-ping" style={{ animationDuration: '2.6s' }} />
            <WhatsAppIcon className="w-6 h-6 relative z-10 transition-transform duration-300 group-hover:scale-110" />
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#4ADE80] ring-2 ring-[#0A0A0A]" />
          </span>

          <div className="hidden sm:flex flex-col leading-tight text-left">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#4ADE80]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]" />
              {activeLabel}
            </span>
            <span className="font-display text-sm font-extrabold text-white tracking-tight tabular-nums mt-0.5">
              {activeNumber}
            </span>
          </div>

          <ArrowUpRight className="hidden sm:block w-4 h-4 text-white/45 group-hover:text-[#4ADE80] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ml-0.5" />
        </a>
      </div>
    </div>
  );
}
