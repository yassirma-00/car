import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  ArrowRight
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import LanguageSwitcher from './LanguageSwitcher';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useScrollProgress } from '../hooks/useScrollReveal';

export default function Navbar({ pendingCount = 0, onReserveClick, settings }) {
  const { isAuthenticated, logout } = useAuth();
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const progress = useScrollProgress();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: t.nav.fleet, href: '#flotte' },
    { label: t.nav.pricing, href: '#tarifs' },
    { label: t.nav.announcements, href: '#annonces' },
    { label: t.nav.agencies, href: '#agences' },
    { label: t.nav.complaint, href: '#reclamation' },
    { label: t.nav.faq, href: '#faq' }
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 backdrop-blur-xl ${
        scrolled
          ? 'bg-white/94 border-b border-neutral-200 shadow-[0_8px_30px_rgba(10,10,10,0.08)] py-3'
          : 'bg-[#0A0A0A]/35 border-b border-white/10 py-4'
      }`}
    >
      {/* Top Orange-to-Black Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 h-[3px] bg-gradient-to-r from-[#FF5A1F] via-[#FF8A3D] to-[#FFFFFF] transition-[width] duration-75 ease-out pointer-events-none"
        style={{ width: `${progress}%` }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <a href="#top" dir="ltr" className="group shrink-0">
          <BrandLogo
            light={!scrolled}
            siteName={settings?.siteName || 'AtlasDrive'}
            tagline={settings?.tagline || 'Location Premium'}
            logoUrl={settings?.logoUrl || ''}
          />
        </a>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`relative text-sm font-semibold whitespace-nowrap transition-colors py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 hover:after:w-full after:bg-[#FF5A1F] after:transition-all after:duration-200 ${
                scrolled
                  ? 'text-neutral-700 hover:text-[#FF5A1F]'
                  : 'text-white/90 hover:text-[#FF7A45]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-2">
          <LanguageSwitcher light={!scrolled} />

          <Link
            to="/admin"
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border whitespace-nowrap transition-all ${
              scrolled
                ? 'border-neutral-200 bg-neutral-50 text-[#0A0A0A] hover:border-[#0A0A0A] hover:bg-white'
                : 'border-white/25 bg-white/10 text-white hover:bg-white/20 hover:border-white/45'
            }`}
          >
            {isAuthenticated ? (
              <>
                <LayoutDashboard className="w-4 h-4 text-[#FF5A1F]" />
                <span>{t.nav.admin}</span>
                {pendingCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF5A1F] text-white text-[10px] font-bold">
                    {pendingCount}
                  </span>
                )}
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-[#FF5A1F]" />
                <span>{t.nav.adminSpace}</span>
              </>
            )}
          </Link>

          {isAuthenticated && (
            <button
              type="button"
              onClick={logout}
              title={t.nav.logout}
              className={`p-2 rounded-full border transition-colors cursor-pointer ${
                scrolled
                  ? 'border-neutral-200 text-neutral-500 hover:text-rose-600 hover:border-rose-200'
                  : 'border-white/25 text-white/80 hover:text-rose-300 hover:border-rose-300/60'
              }`}
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onReserveClick}
            className="btn-liquid-orange group inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap cursor-pointer"
          >
            <span className="relative z-10">{t.nav.reserve}</span>
            <ArrowRight className="w-3.5 h-3.5 relative z-10 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className={`lg:hidden p-2 rounded-xl border cursor-pointer ${
            scrolled
              ? 'border-neutral-200 text-[#0A0A0A]'
              : 'border-white/30 bg-white/10 text-white'
          }`}
          aria-label="Menu"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="lg:hidden bg-white border-t border-neutral-200 px-4 py-4 space-y-2 shadow-xl">
          <div className="pb-2 mb-1 border-b border-neutral-100">
            <LanguageSwitcher variant="pills" />
          </div>
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-neutral-800 hover:bg-[#FFF3EE] hover:text-[#FF5A1F]"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2 border-t border-neutral-100 flex flex-col gap-2">
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-200 text-sm font-semibold text-[#0A0A0A]"
            >
              {isAuthenticated ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-[#FF5A1F]" /> {t.nav.adminDashboard}
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-[#FF5A1F]" /> {t.nav.adminSpace}
                </>
              )}
            </Link>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onReserveClick?.();
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF5A1F] text-white text-sm font-bold"
            >
              {t.nav.reserveNow}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
