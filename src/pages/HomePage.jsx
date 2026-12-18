import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  MapPin,
  Calendar,
  CarFront,
  ShieldCheck,
  Clock,
  RefreshCcw,
  Infinity as InfinityIcon,
  Star,
  ChevronDown,
  ArrowRight,
  Plane,
  Phone,
  SlidersHorizontal,
  Sparkles,
  MessageCircle
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import VehicleCard from '../components/VehicleCard';
import BookingModal from '../components/BookingModal';
import WhatsAppButton from '../components/WhatsAppButton';
import BackToTopButton from '../components/BackToTopButton';
import DateField from '../components/DateField';
import AnnouncementsSection from '../components/AnnouncementsSection';
import ServicesPricingSection from '../components/ServicesPricingSection';
import ComplaintSection from '../components/ComplaintSection';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LanguageProvider, useLanguage } from '../context/LanguageContext';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { applyBrandMeta, subscribeSettingsUpdate } from '../utils/settingsSync';
import {
  CITIES,
  VEHICLE_CATEGORIES,
  findConflictingRange,
  formatDateFR,
  toInputDate,
  formatWhatsAppUrl,
  openWhatsAppDirect
} from '../utils/format';

const FAQ_ITEMS = [
  {
    q: 'Quels documents sont nécessaires pour louer un véhicule ?',
    a: 'Une pièce d’identité ou passeport en cours de validité, un permis de conduire valide depuis au moins 2 ans, ainsi qu’un dépôt de garantie (empreinte bancaire ou chèque de caution selon la catégorie).'
  },
  {
    q: 'L’annulation est-elle vraiment gratuite ?',
    a: 'Oui, vous pouvez modifier ou annuler votre réservation sans aucun frais jusqu’à 24 heures avant l’heure prévue de retrait.'
  },
  {
    q: 'Proposez-vous la livraison à l’aéroport ou à l’hôtel ?',
    a: 'Absolument. Nos équipes assurent l’accueil VIP aux aéroports de Casablanca (CMN), Marrakech (RAK), Rabat (RBA), Agadir (AGA) et Tanger (TNG), ainsi que la livraison directe à votre hôtel ou domicile.'
  },
  {
    q: 'Les véhicules sont-ils contrôlés avant chaque location ?',
    a: 'Oui, chaque véhicule bénéficie d’un contrôle technique rigoureux, d’un nettoyage complet et d’un entretien suivi avant sa remise, avec assistance dépannage 24h/24 et 7j/7.'
  },
  {
    q: 'Puis-je ajouter un deuxième conducteur ou prolonger ma location ?',
    a: 'Bien sûr. Vous pouvez ajouter un conducteur supplémentaire lors de la réservation ou demander une prolongation de durée à tout moment en nous contactant directement sur WhatsApp ou par téléphone.'
  }
];

const TESTIMONIALS = [
  {
    name: 'Amine Rahmani',
    city: 'Casablanca',
    car: 'BMW Série 5 M Sport',
    text: 'Service irréprochable du début à la fin. Voiture livrée impeccable à l’aéroport Mohammed V, contrat clair en 3 minutes et retour ultra-rapide.'
  },
  {
    name: 'Claire Moreau',
    city: 'Beni Mellal · Bin El Ouidane',
    car: 'Toyota Land Cruiser 300',
    text: 'Nous avons traversé le Haut Atlas et les gorges du Dadès avec un 4x4 préparé à la perfection. L’équipe de Beni Mellal a été d’une gentillesse remarquable.'
  },
  {
    name: 'Rachid Benkirane',
    city: 'Marrakech',
    car: 'Porsche Macan GTS',
    text: 'Une vraie différence de standing par rapport aux agences classiques. Véhicule récent, tarifs transparents en MAD et disponibilité immédiate.'
  }
];

function HomePageInner({ onToast }) {
  const { isAuthenticated } = useAuth();
  const { lang, t, isRTL } = useLanguage();
  const [vehicles, setVehicles] = useState([]);
  const [agencies, setAgencies] = useState([]);
  const [extras, setExtras] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [settings, setSettings] = useState(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useScrollReveal('.reveal', [vehicles.length, agencies.length, announcements.length, loading]);

  // Filters
  const [searchCity, setSearchCity] = useState('Toutes');
  const [searchCategory, setSearchCategory] = useState('Toutes');
  const [startDate, setStartDate] = useState(toInputDate(1));
  const [endDate, setEndDate] = useState(toInputDate(4));
  const [dateFilterActive, setDateFilterActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');

  // UI states
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const fleetRef = useRef(null);

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setHeroTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 9,
      gx: px * 100,
      gy: py * 100
    });
  };
  const resetHeroTilt = () => setHeroTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const loadData = async () => {
    try {
      const [vehList, agList, extList, settingsData, annList] = await Promise.all([
        api.getVehicles(),
        api.getAgencies(),
        api.getExtras(),
        api.getSettings().catch(() => null),
        api.getAnnouncements().catch(() => [])
      ]);
      setVehicles(vehList);
      setAgencies(agList);
      setExtras(extList);
      setAnnouncements(Array.isArray(annList) ? annList : []);
      if (settingsData) setSettings(settingsData);
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur de chargement', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeSettingsUpdate(
      (nextSettings) => {
        if (nextSettings) {
          setSettings(nextSettings);
          applyBrandMeta(nextSettings);
        }
      },
      () => {
        api.getSettings()
          .then((fresh) => {
            if (fresh) {
              setSettings(fresh);
              applyBrandMeta(fresh);
            }
          })
          .catch(() => {});
      }
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (settings) applyBrandMeta(settings);
  }, [settings]);

  useEffect(() => {
    if (!isAuthenticated) {
      setPendingCount(0);
      return;
    }
    api.getStats()
      .then((s) => setPendingCount(s?.bookings?.pending || 0))
      .catch(() => setPendingCount(0));
  }, [isAuthenticated]);

  const scrollToFleet = () => {
    fleetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const categoryCounts = useMemo(() => {
    const counts = { Toutes: vehicles.length };
    VEHICLE_CATEGORIES.slice(1).forEach((cat) => {
      counts[cat] = vehicles.filter((v) => v.category === cat).length;
    });
    return counts;
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    let list = [...vehicles];
    if (searchCity !== 'Toutes') {
      list = list.filter((v) => v.agency === searchCity);
    }
    if (searchCategory !== 'Toutes') {
      list = list.filter((v) => v.category === searchCategory);
    }
    if (availableOnly) {
      list = list.filter((v) => v.status === 'Disponible');
    }
    if (dateFilterActive && startDate && endDate) {
      list = list.filter(
        (v) =>
          v.status !== 'Maintenance' &&
          !findConflictingRange(v.bookedRanges, startDate, endDate)
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (v) =>
          v.brand.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q) ||
          v.agency.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q) ||
          v.fuel.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price_asc') list.sort((a, b) => a.pricePerDay - b.pricePerDay);
    else if (sortBy === 'price_desc') list.sort((a, b) => b.pricePerDay - a.pricePerDay);
    else if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    else {
      list.sort((a, b) => Number(b.featured) - Number(a.featured) || (a.status === 'Disponible' ? -1 : 1));
    }
    return list;
  }, [vehicles, searchCity, searchCategory, availableOnly, dateFilterActive, startDate, endDate, searchQuery, sortBy]);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    setDateFilterActive(true);
    scrollToFleet();
  };

  const resetFilters = () => {
    setSearchCity('Toutes');
    setSearchCategory('Toutes');
    setDateFilterActive(false);
    setSearchQuery('');
    setAvailableOnly(false);
    setSortBy('featured');
  };

  const handleBookingSuccess = (booking) => {
    if (isAuthenticated) {
      setPendingCount((c) => c + 1);
    }
    loadData();
    onToast?.({
      type: 'success',
      title: `Réservation ${booking.code} enregistrée`,
      message: 'Votre demande est transmise à notre agence, on va vous communiquer prochainement.'
    });
  };

  const availableCount = vehicles.filter((v) => v.status === 'Disponible').length;

  const agencyCities = useMemo(() => {
    const fromDb = agencies.map((a) => a.city).filter(Boolean);
    return fromDb.length ? fromDb : CITIES;
  }, [agencies]);

  const hero = settings?.hero || {};
  const isFr = lang === 'fr';
  const benefitsList = isFr && Array.isArray(settings?.benefits) && settings.benefits.length
    ? settings.benefits
    : t.benefits.items;
  const benefitIcons = [ShieldCheck, CarFront, RefreshCcw, Clock];
  const stepsList = isFr && Array.isArray(settings?.steps) && settings.steps.length
    ? settings.steps
    : t.steps.items;
  const testimonialsList = Array.isArray(settings?.testimonials) ? settings.testimonials : TESTIMONIALS;
  const faqList = isFr && Array.isArray(settings?.faq) ? settings.faq : t.faq.items;

  return (
    <div id="top" dir={isRTL ? 'rtl' : 'ltr'} lang={lang} className="min-h-screen bg-[#FFFFFF] text-[#0A0A0A]">
      <Navbar pendingCount={pendingCount} onReserveClick={scrollToFleet} settings={settings} />

      {/* ── FULL-BLEED CINEMATIC DESIGNER BACKGROUND HERO (WHITE / ORANGE / BLACK) ── */}
      <section
        className="relative min-h-[80vh] lg:min-h-[78vh] flex flex-col justify-center overflow-hidden bg-[#0A0A0A]"
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={resetHeroTilt}
      >
        {/* Background Photo Layer with Slow Ken Burns + Smooth Mouse Parallax */}
        <div
          className="absolute inset-0 transition-transform duration-500 ease-out will-change-transform"
          style={{
            transform: `scale(1.04) translate3d(${-heroTilt.ry * 1.4}px, ${heroTilt.rx * 1.2}px, 0)`
          }}
        >
          <img
            src={hero.image || '/images/hero-atlas.jpg'}
            alt="Véhicule de prestige prêt au départ"
            className="w-full h-full object-cover object-[72%_center] lg:object-center animate-ken-burns"
          />
        </div>

        {/* Designer Layered Scrims (sharp readability + vivid car glow on right / left in RTL) */}
        <div className="absolute inset-0 bg-gradient-to-r rtl:bg-gradient-to-l from-[#0A0A0A]/93 via-[#0A0A0A]/62 to-[#0A0A0A]/18" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/92 via-transparent to-[#0A0A0A]/52" />

        {/* Subtle Architectural Diagonal Orange Light Accent & Drifting Halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full bg-[#FF5A1F]/22 blur-[140px] animate-float-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-10 w-[340px] h-[340px] rounded-full bg-[#FF5A1F]/16 blur-[130px] animate-float-reverse"
        />
        {/* Crisp diagonal designer orange hairline beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute top-0 right-[34%] w-[1px] h-full bg-gradient-to-b from-transparent via-[#FF5A1F]/40 to-transparent rotate-[18deg] origin-top"
        />
        {/* Ultra-subtle fine dot film texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(#FFFFFF 1px, transparent 1px)',
            backgroundSize: '32px 32px'
          }}
        />

        {/* Hero Foreground Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24 w-full">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div className="max-w-2xl">
              <div className="animate-fade-up inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0A0A0A]/65 backdrop-blur-md border border-[#FF5A1F]/45 text-white text-[11px] font-bold uppercase tracking-[0.16em] mb-6 shadow-lg">
                <span className="w-2 h-2 rounded-full bg-[#FF5A1F] animate-pulse" />
                {isFr ? (settings?.announcement || hero.badge || t.hero.badgeFallback(agencies.length)) : t.hero.badgeFallback(agencies.length)}
              </div>

              <h1 className="animate-fade-up-d1 font-display text-4xl sm:text-5xl lg:text-[68px] font-extrabold text-white tracking-[-0.035em] leading-[1.03] drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
                {isFr ? (hero.titleLine1 || t.hero.titleLine1) : t.hero.titleLine1}{' '}
                <span className="block text-gradient-animated mt-1">
                  {isFr ? (hero.titleAccent || t.hero.titleAccent) : t.hero.titleAccent}
                </span>
              </h1>

              {/* Signature Orange + White Architectural Bar */}
              <div className="animate-fade-up-d2 mt-5 flex items-center gap-2">
                <span className="h-1.5 w-16 rounded-full bg-[#FF5A1F]" />
                <span className="h-1.5 w-5 rounded-full bg-white/80" />
              </div>

              <p className="animate-fade-up-d2 mt-5 text-base sm:text-lg text-white/85 leading-relaxed max-w-xl drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)]">
                {isFr ? (hero.subtitle || t.hero.subtitle) : t.hero.subtitle}
              </p>

              <div className="animate-fade-up-d3 mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={scrollToFleet}
                  className="btn-liquid-orange btn-pulse-cta group inline-flex items-center gap-2.5 px-7 py-4 rounded-full font-bold text-sm cursor-pointer"
                >
                  <span className="relative z-10">{isFr ? (hero.ctaText || t.hero.cta) : t.hero.cta}</span>
                  <ArrowRight className="w-4 h-4 relative z-10 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </button>
                <a
                  href="#agences"
                  className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-white/10 hover:bg-white text-white hover:text-[#0A0A0A] backdrop-blur-md border border-white/35 font-bold text-sm transition-all duration-300 hover:-translate-y-0.5"
                >
                  <span>{isFr ? (hero.secondaryCtaText || t.hero.secondaryCta(agencies.length)) : t.hero.secondaryCta(agencies.length)}</span>
                </a>
              </div>

              {/* Glass Architectural 3-Cell Metrics Strip */}
              <div className="animate-fade-up-d4 mt-11 inline-grid grid-cols-3 divide-x rtl:divide-x-reverse divide-white/15 rounded-2xl bg-[#0A0A0A]/55 backdrop-blur-xl border border-white/15 px-5 py-4 max-w-lg w-full">
                <div className="pr-4 rtl:pr-0 rtl:pl-4">
                  <p className="font-display text-2xl font-extrabold text-white tabular-nums flex items-center gap-1" dir="ltr">
                    {hero.ratingValue || '4.9'}
                    <span className="text-xs font-semibold text-white/55">/5</span>
                    <Star className="w-4 h-4 fill-[#FF5A1F] text-[#FF5A1F]" />
                  </p>
                  <p className="text-[11px] font-medium text-white/65 mt-0.5 truncate">
                    {isFr ? (hero.ratingLabel || t.hero.ratingLabel) : t.hero.ratingLabel}
                  </p>
                </div>
                <div className="px-4">
                  <p className="font-display text-2xl font-extrabold text-[#FF7A45] tabular-nums" dir="ltr">
                    {availableCount}/{vehicles.length}
                  </p>
                  <p className="text-[11px] font-medium text-white/65 mt-0.5">
                    {t.hero.availableLabel}
                  </p>
                </div>
                <div className="pl-4 rtl:pl-0 rtl:pr-4">
                  <p className="font-display text-2xl font-extrabold text-white tabular-nums" dir="ltr">
                    {hero.supportValue || t.hero.supportValue}
                  </p>
                  <p className="text-[11px] font-medium text-white/65 mt-0.5 truncate">
                    {isFr ? (hero.supportLabel || t.hero.supportLabel) : t.hero.supportLabel}
                  </p>
                </div>
              </div>
            </div>

            {/* Subtle Floating Designer Pill on Right */}
            <div className="hidden lg:flex flex-col items-end gap-2.5 animate-fade-up-d4 shrink-0">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FF5A1F] text-white text-[11px] font-extrabold uppercase tracking-[0.14em] shadow-[0_10px_28px_rgba(255,90,31,0.4)]">
                <ShieldCheck className="w-3.5 h-3.5" />
                {t.hero.insuranceBadge}
              </div>
              <div className="rounded-2xl bg-[#0A0A0A]/65 backdrop-blur-xl border border-white/15 px-5 py-3.5 text-right rtl:text-left text-white">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF7A45]">
                  {settings?.siteName || 'mediroc car'}
                </p>
                <p className="font-display text-sm font-bold mt-0.5">
                  {t.hero.expressNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FLOATING JET BLACK ARCHITECTURAL SEARCH DOCK ── */}
      <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 -mt-14 animate-fade-up-d4">
        <form
          onSubmit={handleQuickSearch}
          className="bg-[#0A0A0A] rounded-[28px] p-4 sm:p-5 border border-white/10 shadow-[0_28px_70px_rgba(10,10,10,0.3)] grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end"
        >
            <div className="md:col-span-3">
              <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/60 mb-1.5 px-1">
                <MapPin className="w-3.5 h-3.5 text-[#FF5A1F]" /> {t.search.city}
              </label>
              <select
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                className="w-full rounded-xl bg-white border border-transparent focus:border-[#FF5A1F] px-3.5 py-3 text-sm font-semibold text-[#0A0A0A] focus:outline-none transition-colors"
              >
                <option value="Toutes">{t.search.allAgencies}</option>
                {agencyCities.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/60 mb-1.5 px-1">
                <Calendar className="w-3.5 h-3.5 text-[#FF5A1F]" /> {t.search.pickup}
              </label>
              <DateField
                value={startDate}
                min={toInputDate(0)}
                rangeStart={startDate}
                rangeEnd={endDate}
                onChange={(val) => {
                  setStartDate(val);
                  setDateFilterActive(true);
                  if (val && val > endDate) setEndDate(val);
                }}
                className="w-full rounded-xl bg-white border border-transparent focus-within:border-[#FF5A1F] px-3 py-3"
                ariaLabel={t.search.pickup}
              />
            </div>

            <div className="md:col-span-2">
              <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/60 mb-1.5 px-1">
                <Calendar className="w-3.5 h-3.5 text-[#FF5A1F]" /> {t.search.dropoff}
              </label>
              <DateField
                value={endDate}
                min={startDate}
                rangeStart={startDate}
                rangeEnd={endDate}
                onChange={(val) => {
                  setEndDate(val);
                  setDateFilterActive(true);
                }}
                className="w-full rounded-xl bg-white border border-transparent focus-within:border-[#FF5A1F] px-3 py-3"
                ariaLabel={t.search.dropoff}
              />
            </div>

            <div className="md:col-span-3">
              <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/60 mb-1.5 px-1">
                <CarFront className="w-3.5 h-3.5 text-[#FF5A1F]" /> {t.search.category}
              </label>
              <select
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="w-full rounded-xl bg-white border border-transparent focus:border-[#FF5A1F] px-3.5 py-3 text-sm font-semibold text-[#0A0A0A] focus:outline-none transition-colors"
              >
                {VEHICLE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat === 'Toutes' ? t.search.allCategories : (t.categories[cat] || cat)}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="btn-liquid-orange group w-full inline-flex items-center justify-center gap-2 rounded-xl font-bold text-sm py-3 px-4 cursor-pointer"
              >
                <Search className="w-4 h-4 relative z-10 transition-transform duration-300 group-hover:scale-110" />
                <span className="relative z-10">{t.search.submit}</span>
              </button>
            </div>
          </form>
        </div>

      {/* ── VIBRANT SIGNAL ORANGE INFINITE MARQUEE BAND ── */}
      <div className="marquee-wrapper overflow-hidden bg-[#FF5A1F] text-white py-4 mt-10">
        <div className="marquee-track flex items-center gap-10">
          {[...Array(2)].map((_, loopIdx) => (
            <div key={loopIdx} className="flex items-center gap-10 pr-10 shrink-0">
              {t.marquee(settings?.whatsapp || '06 77 11 52 11').map((label) => (
                <span
                  key={`${loopIdx}-${label}`}
                  className="inline-flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.18em] text-white whitespace-nowrap"
                >
                  <span className="w-2 h-2 rounded-full bg-[#0A0A0A]" />
                  {label}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── NOUVELLES ANNONCES & PROMOTIONS EN HAUT DE LA PAGE ── */}
      {settings?.showAnnouncements !== false && announcements.length > 0 && (
        <div className="bg-white border-b border-[#E5E5E5]">
          <AnnouncementsSection
            announcements={announcements}
            whatsapp={settings?.whatsapp || '06 77 11 52 11'}
            siteName={settings?.siteName || 'mediroc car'}
          />
        </div>
      )}

      {/* FLEET CATALOG */}
      <div className="bg-[#F5F5F4]">
      <section ref={fleetRef} id="flotte" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 scroll-mt-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-9">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A1F]">
              {t.fleet.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0A0A0A] tracking-tight mt-1.5">
              {t.fleet.title}
            </h2>
            <p className="text-sm text-slate-500 mt-2 max-w-xl">
              {t.fleet.subtitle}
            </p>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.fleet.searchPlaceholder}
                className="w-full rounded-full bg-white border border-[#E5E5E5] pl-9 pr-4 rtl:pl-4 rtl:pr-9 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>

            <div className="relative inline-flex items-center">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 rtl:left-auto rtl:right-3.5 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-full bg-white border border-[#E5E5E5] pl-9 pr-4 rtl:pl-4 rtl:pr-9 py-2 text-sm font-medium text-[#0A0A0A] focus:outline-none focus:border-[#FF5A1F]"
              >
                <option value="featured">{t.fleet.sortFeatured(settings?.siteName || 'mediroc car')}</option>
                <option value="price_asc">{t.fleet.sortPriceAsc}</option>
                <option value="price_desc">{t.fleet.sortPriceDesc}</option>
                <option value="rating">{t.fleet.sortRating}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills + Availability Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {VEHICLE_CATEGORIES.map((cat) => {
              const active = searchCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSearchCategory(cat)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                    active
                      ? 'bg-[#0A0A0A] text-white border-[#0A0A0A] shadow-sm'
                      : 'bg-white text-slate-600 border-[#E5E5E5] hover:border-slate-300'
                  }`}
                >
                  {t.categories[cat] || cat}
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                      active ? 'bg-white/15 text-white' : 'bg-[#F5F5F4] text-slate-500'
                    }`}
                  >
                    {categoryCounts[cat] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none shrink-0">
            <div className="relative">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-200 rounded-full peer-checked:bg-emerald-500 transition-colors" />
              <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4" />
            </div>
            <span className="text-xs font-semibold text-slate-700">{t.fleet.availableOnly}</span>
          </label>
        </div>

        {/* Active city & date filter pills */}
        {(searchCity !== 'Toutes' || dateFilterActive) && (
          <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-600">
            {searchCity !== 'Toutes' && (
              <>
                <span>{t.fleet.filteredBy}</span>
                <button
                  type="button"
                  onClick={() => setSearchCity('Toutes')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3EE] text-[#E0440E] font-semibold cursor-pointer hover:bg-[#FADFD1]"
                >
                  {searchCity} ×
                </button>
              </>
            )}
            {dateFilterActive && (
              <button
                type="button"
                onClick={() => setDateFilterActive(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0A0A0A] text-white font-semibold cursor-pointer hover:bg-[#FF5A1F] transition-colors tabular-nums"
              >
                <Calendar className="w-3.5 h-3.5 text-[#FF7A45]" />
                {t.fleet.filteredDates(formatDateFR(startDate), formatDateFR(endDate))} ×
              </button>
            )}
          </div>
        )}

        {/* Fleet Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="bg-white rounded-[22px] border border-[#E5E5E5] h-96 animate-pulse" />
            ))}
          </div>
        ) : filteredVehicles.length === 0 ? (
          vehicles.length === 0 ? (
            <div className="card-kinetic bg-white rounded-[28px] border border-[#E5E5E5] py-16 px-6 text-center shadow-[0_12px_36px_rgba(10,10,10,0.04)]">
              <div className="w-16 h-16 rounded-2xl bg-[#0A0A0A] text-[#FF5A1F] flex items-center justify-center mx-auto mb-5 shadow-lg">
                <CarFront className="w-8 h-8" />
              </div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF5A1F]">
                {t.fleet.emptyEyebrow}
              </p>
              <h3 className="font-display text-2xl font-extrabold text-[#0A0A0A] mt-1.5">
                {t.fleet.emptyTitle}
              </h3>
              <p className="text-sm text-neutral-500 mt-2 max-w-md mx-auto leading-relaxed">
                {t.fleet.emptyDesc}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={formatWhatsAppUrl(
                    settings?.whatsapp || '06 77 11 52 11',
                    `Bonjour ${settings?.siteName || 'mediroc car'}, quels véhicules sont disponibles actuellement ?`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-liquid-orange group inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-bold"
                >
                  <MessageCircle className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">{t.fleet.emptyWaCta}</span>
                </a>
                <a
                  href="#reclamation"
                  className="btn-outline-slide inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-bold"
                >
                  <span className="relative z-10">{t.fleet.emptyContactCta}</span>
                </a>
              </div>
            </div>
          ) : dateFilterActive ? (
            <div className="card-kinetic bg-white rounded-[28px] border border-[#FF5A1F]/30 py-14 px-6 text-center shadow-[0_12px_36px_rgba(10,10,10,0.04)]">
              <div className="w-16 h-16 rounded-2xl bg-[#FFF3EE] text-[#FF5A1F] flex items-center justify-center mx-auto mb-4 border border-[#FF5A1F]/25">
                <Calendar className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-extrabold text-[#0A0A0A]">
                {t.fleet.noDateTitle}
              </h3>
              <p className="text-sm text-neutral-600 mt-2.5 max-w-lg mx-auto leading-relaxed">
                {t.fleet.noDateDesc('0677115211')}
              </p>
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F5F5F4] border border-[#E5E5E5] text-sm font-extrabold text-[#0A0A0A] tabular-nums" dir="ltr">
                <Phone className="w-4 h-4 text-[#FF5A1F]" />
                <a href="tel:0677115211" className="hover:text-[#FF5A1F] transition-colors">
                  0677115211
                </a>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={formatWhatsAppUrl(
                    '0677115211',
                    `Bonjour ${settings?.siteName || 'mediroc car'}, aucune voiture n'est disponible du ${formatDateFR(startDate)} au ${formatDateFR(endDate)}. Pouvez-vous m'aider ?`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-sm font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  {t.fleet.noDateWa}
                </a>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn-liquid-dark px-6 py-3 rounded-full text-sm font-bold cursor-pointer"
                >
                  <span className="relative z-10">{t.fleet.noDateReset}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-[26px] border border-[#E5E5E5] py-16 px-6 text-center">
              <CarFront className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="font-display text-lg font-bold text-[#0A0A0A]">
                {t.fleet.noMatchTitle}
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                {t.fleet.noMatchDesc}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="btn-liquid-dark mt-5 px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
              >
                <span className="relative z-10">{t.fleet.resetFilters}</span>
              </button>
            </div>
          )
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                onSelect={setSelectedVehicle}
              />
            ))}
          </div>
        )}
      </section>
      </div>

      {/* DARK CONTRAST SECTION: WHY MEDIROC CAR */}
      <section id="avantages" className="relative overflow-hidden bg-[#0A0A0A] text-white py-24 scroll-mt-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[380px] h-[380px] rounded-full bg-[#FF5A1F]/18 blur-[120px] animate-float-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 w-[320px] h-[320px] rounded-full bg-[#FF7A45]/15 blur-[120px] animate-float-reverse"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="reveal max-w-2xl mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF7A45]">
              {t.benefits.eyebrow(settings?.siteName || 'mediroc car')}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-2 leading-tight">
              {t.benefits.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {benefitsList.map((item, idx) => {
              const Icon = benefitIcons[idx % benefitIcons.length];
              const delayClass = `reveal-delay-${(idx % 4) + 1}`;
              return (
                <div
                  key={item.id || item.title}
                  className={`reveal ${delayClass} group rounded-2xl bg-white/[0.04] backdrop-blur-sm border border-white/10 p-6 hover:bg-white/[0.08] hover:border-[#FF7A45]/50 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgba(255,90,31,0.2)] transition-all duration-300`}
                >
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#FF5A1F]/25 to-[#FF7A45]/20 text-[#FF7A45] flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-white/65 mt-2 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="reveal text-center max-w-xl mx-auto mb-14">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A1F]">
            {t.steps.eyebrow}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0A0A0A] tracking-tight mt-1.5">
            {t.steps.title(stepsList.length)}
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Animated traveling Orange rail linking 01 -> 02 -> 03 on desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute top-[54px] left-[16%] right-[16%] h-[2px] bg-gradient-to-r from-[#E5E5E5] via-[#FF5A1F]/40 to-[#E5E5E5] overflow-hidden"
          >
            <span className="timeline-travel-dot absolute top-1/2 -translate-y-1/2 w-14 h-[3px] rounded-full bg-gradient-to-r from-transparent via-[#FF5A1F] to-transparent" />
          </div>
          {stepsList.map((s, idx) => (
            <div
              key={s.id || s.step}
              className={`reveal reveal-delay-${(idx % 3) + 1} card-kinetic group relative bg-white rounded-[24px] border border-[#E5E5E5] hover:border-[#FF5A1F]/40 p-7 hover:-translate-y-1.5 hover:shadow-[0_22px_50px_rgba(255,90,31,0.12)] transition-all duration-300`}
            >
              <span className="font-display text-6xl font-extrabold text-[#FFF3EE] group-hover:text-[#FFE4D6] transition-colors select-none absolute top-4 right-6 rtl:right-auto rtl:left-6">
                {s.step}
              </span>
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0A0A0A] to-[#FF5A1F] group-hover:from-[#FF5A1F] group-hover:to-[#FF7A45] text-white font-display font-bold text-sm flex items-center justify-center mb-5 shadow-md shadow-[#FF5A1F]/20 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                {s.step}
              </div>
              <h3 className="font-display text-lg font-bold text-[#0A0A0A]">{s.title}</h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES & TARIFS ADDITIONNELS (modifiables dans /admin → Agences & Tarifs) */}
      <ServicesPricingSection
        extras={extras}
        whatsapp={settings?.whatsapp || '06 77 11 52 11'}
        siteName={settings?.siteName || 'mediroc car'}
      />

      {/* AGENCIES SECTION */}
      {settings?.showAgencies !== false && (
      <section id="agences" className="bg-white border-y border-[#E5E5E5] py-20 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A1F]">
                {t.agencies.eyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0A0A0A] tracking-tight mt-1.5">
                {t.agencies.title(agencies.length)}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {agencies.map((ag) => {
              const agWa = ag.whatsapp || ag.phone;
              const agWaHref = agWa
                ? formatWhatsAppUrl(
                    agWa,
                    `Bonjour ${settings?.siteName || 'mediroc car'} (Agence ${ag.city}), je souhaite des informations pour une location.`
                  )
                : null;
              return (
                <div
                  key={ag.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setSearchCity(ag.city);
                    scrollToFleet();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSearchCity(ag.city);
                      scrollToFleet();
                    }
                  }}
                  className="text-left rtl:text-right group bg-[#F5F5F4] hover:bg-white rounded-[22px] border border-[#E5E5E5] hover:border-[#FF5A1F]/50 p-6 transition-all hover:shadow-md cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#0A0A0A] group-hover:text-[#FF5A1F] transition-colors">
                          {ag.city}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">{ag.hours}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="px-2.5 py-1 rounded-full bg-white border border-[#E5E5E5] text-[11px] font-bold text-[#0A0A0A] tabular-nums">
                          {ag.vehicleCount} {t.agencies.vehiclesSuffix}
                        </span>
                        {ag.airport && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-sky-700">
                            <Plane className="w-3 h-3" /> {t.agencies.airport}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 mt-4 flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0 mt-0.5" />
                      <span>{ag.address}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-2 flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span dir="ltr">{ag.phone}</span>
                    </p>
                  </div>

                  {agWaHref && (
                    <div className="mt-4 pt-3 border-t border-[#E5E5E5]/70 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#FF5A1F]">{t.agencies.viewVehicles}</span>
                      <a
                        href={agWaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          e.stopPropagation();
                          openWhatsAppDirect(e, agWaHref);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#25D366]/12 hover:bg-[#25D366] text-[#128C43] hover:text-white text-xs font-bold transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        {t.agencies.whatsapp}
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* TESTIMONIALS & FAQ */}
      {(settings?.showTestimonials !== false || settings?.showFaq !== false) && (
      <section id="faq" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 scroll-mt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Testimonials */}
          {settings?.showTestimonials !== false && (
          <div className={`${settings?.showFaq !== false ? 'lg:col-span-5' : 'lg:col-span-12'} space-y-5`}>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A1F]">
                Témoignages vérifiés
              </p>
              <h2 className="font-display text-3xl font-extrabold text-[#0A0A0A] tracking-tight mt-1.5">
                Ils voyagent avec {settings?.siteName || 'AtlasDrive'}
              </h2>
            </div>

            {testimonialsList.map((t) => (
              <div
                key={t.id || t.name}
                className="bg-white rounded-2xl border border-[#E5E5E5] p-5 shadow-[0_2px_10px_rgba(10,10,10,0.02)]"
              >
                <div className="flex items-center gap-0.5 mb-2.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= (t.rating || 5)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">« {t.text} »</p>
                <div className="mt-4 pt-3 border-t border-[#F0F0EE] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0A0A0A]">{t.name}</span>
                  <span className="text-slate-400">{t.car} · {t.city}</span>
                </div>
              </div>
            ))}
          </div>
          )}

          {/* FAQ Accordion */}
          {settings?.showFaq !== false && (
          <div className={settings?.showTestimonials !== false ? 'lg:col-span-7' : 'lg:col-span-12 max-w-3xl mx-auto w-full'}>
            <div className={`mb-6 ${settings?.showTestimonials === false ? 'text-center' : ''}`}>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A1F]">
                {t.faq.eyebrow}
              </p>
              <h2 className="font-display text-3xl font-extrabold text-[#0A0A0A] tracking-tight mt-1.5">
                {t.faq.title}
              </h2>
            </div>

            <div className="space-y-3">
              {faqList.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.id || item.q}
                    className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden transition-all"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full px-6 py-4.5 text-left rtl:text-right flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="font-display text-sm sm:text-base font-bold text-[#0A0A0A]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#FF5A1F]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-[#F5F5F4] pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          )}
        </div>
      </section>
      )}

      {/* ESPACE RÉCLAMATION CLIENT */}
      {settings?.showComplaints !== false && (
        <ComplaintSection settings={settings} onToast={onToast} />
      )}

      <Footer settings={settings} agencyCount={agencies.length} />

      <BackToTopButton />

      <WhatsAppButton
        phone={settings?.whatsapp || '06 77 11 52 11'}
        siteName={settings?.siteName || 'mediroc car'}
        agencies={agencies}
        selectedCity={searchCity}
      />

      {selectedVehicle && (
        <BookingModal
          vehicle={selectedVehicle}
          extrasCatalog={extras}
          agencyCities={agencyCities}
          defaultDates={{ startDate, endDate }}
          defaultAgency={searchCity}
          onClose={() => setSelectedVehicle(null)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
}

export default function HomePage(props) {
  return (
    <LanguageProvider>
      <HomePageInner {...props} />
    </LanguageProvider>
  );
}
