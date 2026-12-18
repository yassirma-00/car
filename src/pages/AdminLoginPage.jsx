import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CarFront,
  BarChart3,
  AlertCircle,
  Loader2
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function AdminLoginPage({ onToast }) {
  const { isAuthenticated, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = '/admin';
  const [siteSettings, setSiteSettings] = useState(null);

  useEffect(() => {
    api.getSettings().then(setSiteSettings).catch(() => {});
  }, []);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && isAuthenticated) {
    return <Navigate to={destination} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Veuillez saisir votre adresse email et votre mot de passe.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(email.trim(), password, remember);
      onToast?.({
        type: 'success',
        title: 'Connexion réussie',
        message: `Bienvenue dans l’espace gestion (${user.email}).`
      });
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || 'Identifiants invalides.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F4] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand / Atmospheric Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-[#0A0A0A] text-white flex-col justify-between p-12">
        <img
          src="/images/hero-atlas.jpg"
          alt="AtlasDrive"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0A0A0A]/90 via-[#0A0A0A]/70 to-[#0A0A0A]/85" />

        <div className="relative z-10">
          <Link to="/" className="group inline-block">
            <BrandLogo
              light
              siteName={siteSettings?.siteName || 'AtlasDrive'}
              tagline={siteSettings?.tagline || 'Location Premium'}
              logoUrl={siteSettings?.logoUrl || ''}
            />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-[#FFAB85]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Espace sécurisé Mediroc · AtlasDrive
          </div>

          <h1 className="font-display text-4xl font-extrabold tracking-tight leading-[1.12]">
            Pilotez votre agence en toute sécurité.
          </h1>
          <p className="text-sm text-white/70 leading-relaxed">
            Connectez-vous avec vos identifiants administrateur pour accéder à la gestion de la
            flotte, valider les réservations clients et consulter vos statistiques de revenus.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-4 border-t border-white/15">
            {[
              { icon: CarFront, text: 'Gestion complète du parc, tarifs et statuts en direct' },
              { icon: BarChart3, text: 'Validation des réservations et tableaux de bord analytiques' },
              { icon: Lock, text: 'Session chiffrée avec authentification par jeton sécurisé' }
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 text-xs text-white/80">
                <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <item.icon className="w-4 h-4 text-[#FF7A45]" />
                </div>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-white/50">
          <span>© {new Date().getFullYear()} AtlasDrive · Administration</span>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-white/75 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Retour au site public
          </Link>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-10 lg:p-16">
        <div className="flex items-center justify-between lg:justify-end">
          <Link to="/" className="lg:hidden">
            <BrandLogo
              size="sm"
              siteName={siteSettings?.siteName || 'AtlasDrive'}
              tagline={siteSettings?.tagline || 'Location Premium'}
              logoUrl={siteSettings?.logoUrl || ''}
            />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E5E5E5] text-xs font-semibold text-slate-700 hover:border-[#FF5A1F]/50 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Site public
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto my-10">
          <div className="bg-white rounded-[28px] border border-[#E5E5E5] shadow-[0_20px_60px_rgba(10,10,10,0.06)] p-7 sm:p-9 animate-fade-up">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF3EE] text-[#FF5A1F] flex items-center justify-center mb-5">
              <Lock className="w-5.5 h-5.5" />
            </div>

            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF5A1F]">
              Espace Gestion
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A0A0A] tracking-tight mt-1">
              Connexion
            </h2>
            <p className="text-sm text-slate-500 mt-1.5">
              Identifiez-vous pour accéder au tableau de bord unifié (statistiques, taux de réservation, réservations, flotte et paramètres).
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Adresse email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    placeholder="votre@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl bg-[#F5F5F4] border border-[#E5E5E5] focus:bg-white focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/15 pl-10 pr-4 py-3 text-sm text-[#0A0A0A] focus:outline-none transition-all"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Mot de passe / Code d’accès
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl bg-[#F5F5F4] border border-[#E5E5E5] focus:bg-white focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/15 pl-10 pr-11 py-3 text-sm text-[#0A0A0A] focus:outline-none transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="p-1.5 text-slate-400 hover:text-[#0A0A0A] absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#FF5A1F]"
                  />
                  <span className="text-xs font-medium text-slate-600">Rester connecté</span>
                </label>
                <span className="text-[11px] text-slate-400">Accès réservé</span>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700 animate-fade-up">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#E0440E] disabled:opacity-65 text-white font-semibold text-sm py-3.5 px-6 shadow-md shadow-[#FF5A1F]/20 hover:shadow-lg transition-all cursor-pointer mt-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Vérification...
                  </>
                ) : (
                  <>
                    Accéder à l’espace gestion
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <p className="text-center text-[11px] text-slate-400">
          Protection par mot de passe haché (scrypt) et sessions vérifiées côté serveur.
        </p>
      </div>
    </div>
  );
}
