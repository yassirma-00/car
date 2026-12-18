import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  CarFront,
  CalendarCheck2,
  ExternalLink,
  Menu,
  X,
  ArrowLeft,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout({
  title,
  subtitle,
  stats,
  actions,
  children
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const navItems = [
    {
      to: '/admin/flotte',
      label: 'Flotte Auto',
      desc: 'Véhicules, tarifs & statuts',
      icon: CarFront,
      badge: stats?.fleet?.total ?? null,
      badgeStyle: 'bg-white/15 text-white'
    },
    {
      to: '/admin/reservations',
      label: 'Réservations',
      desc: 'Clients, revenus & suivi',
      icon: CalendarCheck2,
      badge: stats?.bookings?.pending > 0 ? stats.bookings.pending : null,
      badgeStyle: 'bg-[#FF5A1F] text-white'
    }
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0A0A0A] text-white">
      <div className="px-6 py-6 border-b border-white/10">
        <Link to="/" className="group inline-block">
          <BrandLogo light size="sm" />
        </Link>
        <div className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/8 text-[11px] font-medium text-white/75">
          <ShieldCheck className="w-3.5 h-3.5 text-[#FF5A1F]" />
          Console d’administration
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40 mb-3">
          Pages de gestion
        </p>

        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-start gap-3 px-3.5 py-3.5 rounded-2xl transition-all group ${
                isActive
                  ? 'bg-[#FF5A1F] text-white shadow-lg shadow-[#FF5A1F]/20'
                  : 'text-white/75 hover:bg-white/8 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isActive ? 'bg-white/20 text-white' : 'bg-white/8 text-white/80 group-hover:bg-white/15'
                  }`}
                >
                  <item.icon className="w-4.5 h-4.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold truncate">{item.label}</span>
                    {item.badge !== null && (
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold rounded-full tabular-nums ${
                          isActive ? 'bg-white text-[#FF5A1F]' : item.badgeStyle
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className={`text-[11px] mt-0.5 truncate ${isActive ? 'text-white/85' : 'text-white/45'}`}>
                    {item.desc}
                  </p>
                </div>
              </>
            )}
          </NavLink>
        ))}

        {/* Quick Live Status Box */}
        {stats && (
          <div className="mt-8 mx-1 p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
              Aperçu instantané
            </p>
            <div className="grid grid-cols-2 gap-3 text-left">
              <div>
                <p className="text-xl font-display font-bold text-white tabular-nums">
                  {stats.fleet?.available ?? 0}
                </p>
                <p className="text-[11px] text-emerald-400">Disponibles</p>
              </div>
              <div>
                <p className="text-xl font-display font-bold text-white tabular-nums">
                  {stats.fleet?.occupancyRate ?? 0}%
                </p>
                <p className="text-[11px] text-amber-400">Occupation</p>
              </div>
            </div>
          </div>
        )}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2.5">
        {user && (
          <div className="px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#FF5A1F]/25 text-[#FFAB85] flex items-center justify-center text-xs font-bold uppercase shrink-0">
              {user.email?.[0] || 'A'}
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="text-[11px] font-semibold text-white truncate">
                {user.name || 'Administrateur'}
              </p>
              <p className="text-[10px] text-white/50 truncate" title={user.email}>
                {user.email}
              </p>
            </div>
          </div>
        )}
        <Link
          to="/"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-medium text-white transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <ArrowLeft className="w-3.5 h-3.5 text-[#FF5A1F]" />
            Voir le site public
          </span>
          <ExternalLink className="w-3.5 h-3.5 text-white/50" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-white/15 hover:bg-rose-500/15 hover:border-rose-400/40 text-xs font-semibold text-white/75 hover:text-rose-200 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Déconnexion
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F5F4] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen z-30 no-print">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 animate-slide-right">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-[#F5F5F4]/90 backdrop-blur-md border-b border-[#E5E5E5] px-4 sm:px-6 lg:px-8 py-4 no-print">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-w-[1400px] mx-auto">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-white border border-[#E5E5E5] text-[#0A0A0A]"
                aria-label="Ouvrir le menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#0A0A0A] tracking-tight leading-tight">
                  {title}
                </h1>
                {subtitle && <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Quick mobile pill switcher */}
              <div className="flex lg:hidden items-center bg-white border border-[#E5E5E5] rounded-full p-0.5 text-xs font-semibold">
                <NavLink
                  to="/admin/flotte"
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-full ${isActive ? 'bg-[#0A0A0A] text-white' : 'text-slate-600'}`
                  }
                >
                  Flotte
                </NavLink>
                <NavLink
                  to="/admin/reservations"
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-full ${isActive ? 'bg-[#0A0A0A] text-white' : 'text-slate-600'}`
                  }
                >
                  Réservations
                </NavLink>
              </div>
              {actions}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
