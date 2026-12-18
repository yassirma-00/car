import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck2,
  CarFront,
  FileText,
  MapPin,
  ShieldCheck,
  Megaphone,
  MessageSquareWarning,
  Plus,
  Search,
  Download,
  Clock,
  Activity,
  Eye,
  CheckCircle2,
  Play,
  Flag,
  LayoutGrid,
  Table2,
  Pencil,
  Trash2,
  Star,
  LogOut,
  ExternalLink,
  RefreshCw,
  Percent,
  Award,
  Menu,
  X
} from 'lucide-react';
import {
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import BrandLogo from '../components/BrandLogo';
import VehicleFormModal from '../components/VehicleFormModal';
import ReservationDrawer from '../components/ReservationDrawer';
import ManualBookingModal from '../components/ManualBookingModal';
import AdminContentTab from '../components/admin/AdminContentTab';
import AdminAgenciesExtrasTab from '../components/admin/AdminAgenciesExtrasTab';
import AdminAnnouncementsTab from '../components/admin/AdminAnnouncementsTab';
import AdminComplaintsTab from '../components/admin/AdminComplaintsTab';
import AdminSecurityTab from '../components/admin/AdminSecurityTab';
import { api } from '../services/api';
import { applyBrandMeta, broadcastSettingsUpdate } from '../utils/settingsSync';
import { useAuth } from '../context/AuthContext';
import {
  CITIES,
  VEHICLE_CATEGORIES,
  VEHICLE_STATUS_STYLES,
  BOOKING_STATUS_STYLES,
  formatMAD,
  formatDateShort,
  exportToCSV
} from '../utils/format';

const STATUS_TABS = ['Toutes', 'En attente', 'Confirmée', 'En cours', 'Terminée', 'Annulée'];
const PIE_COLORS = ['#FF5A1F', '#0A0A0A', '#2F6FEB', '#10B981', '#F59E0B', '#64748B'];

const HASH_TO_TAB = {
  '#statistiques': 'overview',
  '#overview': 'overview',
  '#reservations': 'reservations',
  '#flotte': 'fleet',
  '#fleet': 'fleet',
  '#annonces': 'announcements',
  '#reclamations': 'complaints',
  '#reclamation': 'complaints',
  '#contenu': 'content',
  '#parametres': 'content',
  '#agences': 'agencies',
  '#options': 'agencies',
  '#securite': 'security'
};

function RateRing({ label, subtitle, value = 0, color = '#FF5A1F', badgeText }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="bg-white rounded-2xl border border-[#E5E5E5] p-5 flex items-center gap-4 shadow-[0_2px_10px_rgba(10,10,10,0.02)]">
      <div className="relative w-20 h-20 shrink-0">
        <svg viewBox="0 0 84 84" className="w-full h-full -rotate-90">
          <circle cx="42" cy="42" r={radius} fill="none" stroke="#EFECE6" strokeWidth="8" />
          <circle
            cx="42"
            cy="42"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display text-lg font-extrabold text-[#0A0A0A] tabular-nums">
            {clamped}%
          </span>
        </div>
      </div>
      <div className="min-w-0">
        {badgeText && (
          <span
            className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-1"
            style={{ backgroundColor: `${color}18`, color }}
          >
            {badgeText}
          </span>
        )}
        <p className="font-display text-sm font-bold text-[#0A0A0A] leading-snug">{label}</p>
        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{subtitle}</p>
      </div>
    </div>
  );
}

const TAB_META = {
  overview: {
    title: 'Vue d’ensemble & Taux de réservation',
    subtitle: 'Statistiques clés, taux de conversion, performance par agence et véhicules vedettes.'
  },
  reservations: {
    title: 'Gestion des Réservations',
    subtitle: 'Validez les dossiers clients, suivez les locations et exportez vos données.'
  },
  fleet: {
    title: 'Gestion de la Flotte & Véhicules',
    subtitle: 'Ajoutez, modifiez ou retirez des véhicules — synchronisé en direct avec l’accueil.'
  },
  announcements: {
    title: 'Nouvelles Annonces & Offres',
    subtitle: 'Publiez promotions, arrivages et actualités visibles sur le site.'
  },
  complaints: {
    title: 'Réclamations Clients',
    subtitle: 'Suivez, traitez et répondez aux réclamations clients (y compris par WhatsApp).'
  },
  content: {
    title: 'Contenu & Apparence du Site',
    subtitle: 'Modifiez librement l’identité, WhatsApp, le Hero, les avantages, étapes, avis clients et FAQ.'
  },
  agencies: {
    title: 'Agences & Tarifs des Services',
    subtitle: 'Gérez vos villes d’accueil, horaires, livraisons aéroport et suppléments tarifaires.'
  },
  security: {
    title: 'Sécurité & Sauvegarde',
    subtitle: 'Modifiez vos accès administrateur, téléchargez une sauvegarde JSON ou restaurez les textes.'
  }
};

export default function AdminDashboardPage({ onToast }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(() => HASH_TO_TAB[location.hash] || 'overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [vehicles, setVehicles] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [agencies, setAgencies] = useState([]);
  const [extras, setExtras] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fleet filters
  const [fleetSearch, setFleetSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Toutes');
  const [agencyFilter, setAgencyFilter] = useState('Toutes');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [fleetView, setFleetView] = useState('table');
  const [vehicleModalOpen, setVehicleModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [deleteVehicleTarget, setDeleteVehicleTarget] = useState(null);

  // Reservations filters
  const [bookingTab, setBookingTab] = useState('Toutes');
  const [bookingSearch, setBookingSearch] = useState('');
  const [selectedRes, setSelectedRes] = useState(null);
  const [createResOpen, setCreateResOpen] = useState(false);

  useEffect(() => {
    const mapped = HASH_TO_TAB[location.hash];
    if (mapped) setActiveTab(mapped);
  }, [location.hash]);

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
    const hashMap = {
      overview: '#statistiques',
      reservations: '#reservations',
      fleet: '#flotte',
      announcements: '#annonces',
      complaints: '#reclamations',
      content: '#contenu',
      agencies: '#agences',
      security: '#securite'
    };
    window.history.replaceState(null, '', `/admin${hashMap[tabId] || ''}`);
  };

  const loadAll = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const [vehList, resList, agList, extList, annList, compList, statsData, settingsData] = await Promise.all([
        api.getVehicles(),
        api.getReservations(),
        api.getAgencies(),
        api.getExtras(),
        api.getAnnouncements(true),
        api.getComplaints(),
        api.getStats(),
        api.getSettings()
      ]);
      setVehicles(vehList);
      setReservations(resList);
      setAgencies(agList);
      setExtras(extList);
      setAnnouncements(Array.isArray(annList) ? annList : []);
      setComplaints(Array.isArray(compList) ? compList : []);
      setStats(statsData);
      setSettings(settingsData);
      setSelectedRes((prev) =>
        prev ? resList.find((r) => r.id === prev.id) || null : null
      );
    } catch (err) {
      if (err.status === 401) {
        await logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      onToast?.({ type: 'error', title: 'Erreur de chargement', message: err.message });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [logout, navigate, onToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const agencyCities = useMemo(() => {
    const fromDb = agencies.map((a) => a.city).filter(Boolean);
    return fromDb.length ? fromDb : CITIES;
  }, [agencies]);

  // Computed analytics
  const categorySorted = useMemo(
    () => [...(stats?.categoryBreakdown || [])].sort((a, b) => b.value - a.value),
    [stats]
  );
  const pieTotal = categorySorted.reduce((s, d) => s + d.value, 0);

  // Filtered Reservations
  const bookingCounts = useMemo(() => {
    const c = { Toutes: reservations.length };
    STATUS_TABS.slice(1).forEach((t) => {
      c[t] = reservations.filter((r) => r.status === t).length;
    });
    return c;
  }, [reservations]);

  const filteredBookings = useMemo(() => {
    return reservations.filter((r) => {
      if (bookingTab !== 'Toutes' && r.status !== bookingTab) return false;
      if (bookingSearch.trim()) {
        const q = bookingSearch.toLowerCase().trim();
        return (
          r.code.toLowerCase().includes(q) ||
          r.customerName.toLowerCase().includes(q) ||
          r.customerPhone.toLowerCase().includes(q) ||
          r.pickupAgency.toLowerCase().includes(q) ||
          (r.vehicle && `${r.vehicle.brand} ${r.vehicle.model} ${r.vehicle.plate}`.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [reservations, bookingTab, bookingSearch]);

  // Filtered Fleet
  const filteredFleet = useMemo(() => {
    return vehicles.filter((v) => {
      if (categoryFilter !== 'Toutes' && v.category !== categoryFilter) return false;
      if (agencyFilter !== 'Toutes' && v.agency !== agencyFilter) return false;
      if (statusFilter !== 'Tous' && v.status !== statusFilter) return false;
      if (fleetSearch.trim()) {
        const q = fleetSearch.toLowerCase().trim();
        return (
          v.brand.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q) ||
          v.plate.toLowerCase().includes(q) ||
          v.agency.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [vehicles, categoryFilter, agencyFilter, statusFilter, fleetSearch]);

  // Reservation Handlers
  const handleUpdateBookingStatus = async (id, newStatus, syncVehicleStatus = false) => {
    try {
      const updated = await api.updateReservation(id, { status: newStatus, syncVehicleStatus });
      onToast?.({
        type: 'success',
        title: `Dossier ${updated.code} → ${newStatus}`,
        message: syncVehicleStatus ? 'Statut du véhicule synchronisé.' : 'Statut mis à jour.'
      });
      await loadAll();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const handleSaveBookingNotes = async (id, notes) => {
    try {
      await api.updateReservation(id, { notes });
      onToast?.({ type: 'info', title: 'Note enregistrée', message: 'Notes sauvegardées.' });
      await loadAll();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const handleDeleteBooking = async (id) => {
    try {
      await api.deleteReservation(id);
      setSelectedRes(null);
      onToast?.({ type: 'success', title: 'Dossier supprimé', message: 'Réservation retirée.' });
      await loadAll();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const handleCreateManualBooking = async (payload) => {
    const created = await api.createReservation(payload);
    setCreateResOpen(false);
    onToast?.({
      type: 'success',
      title: `Dossier ${created.code} créé`,
      message: `Enregistré pour ${created.customerName}.`
    });
    await loadAll();
  };

  // Fleet Handlers
  const handleSaveVehicle = async (payload) => {
    if (editingVehicle) {
      await api.updateVehicle(editingVehicle.id, payload);
      onToast?.({
        type: 'success',
        title: 'Véhicule mis à jour',
        message: `${payload.brand} ${payload.model} enregistré.`
      });
    } else {
      await api.createVehicle(payload);
      onToast?.({
        type: 'success',
        title: 'Véhicule ajouté',
        message: `${payload.brand} ${payload.model} visible sur le site.`
      });
    }
    setVehicleModalOpen(false);
    setEditingVehicle(null);
    await loadAll();
  };

  const handleQuickVehicleStatus = async (vehicle, newStatus) => {
    try {
      await api.updateVehicle(vehicle.id, { status: newStatus });
      onToast?.({
        type: 'info',
        title: 'Statut modifié',
        message: `${vehicle.brand} ${vehicle.model} → ${newStatus}`
      });
      await loadAll();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const handleToggleFeatured = async (vehicle) => {
    try {
      await api.updateVehicle(vehicle.id, { featured: !vehicle.featured });
      await loadAll();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const handleDeleteVehicle = async () => {
    if (!deleteVehicleTarget) return;
    try {
      await api.deleteVehicle(deleteVehicleTarget.id);
      onToast?.({
        type: 'success',
        title: 'Véhicule supprimé',
        message: `${deleteVehicleTarget.brand} ${deleteVehicleTarget.model} retiré.`
      });
      setDeleteVehicleTarget(null);
      await loadAll();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  // Settings Handlers
  const handleSaveSettings = async (nextSettings, toastCopy) => {
    const updated = await api.updateSettings(nextSettings);
    setSettings(updated);
    applyBrandMeta(updated);
    broadcastSettingsUpdate(updated);
    onToast?.({
      type: 'success',
      title: toastCopy?.title || 'Site mis à jour en direct',
      message: toastCopy?.message || 'Toutes vos modifications sont publiées automatiquement.'
    });
  };

  const handleResetSettings = async () => {
    const defaults = await api.resetSettings();
    setSettings(defaults);
    applyBrandMeta(defaults);
    broadcastSettingsUpdate(defaults);
    onToast?.({
      type: 'info',
      title: 'Textes restaurés',
      message: 'Le contenu éditorial par défaut a été rétabli.'
    });
  };

  // Exports
  const exportBookingsCSV = () => {
    exportToCSV(
      'atlasdrive-reservations.csv',
      ['Code', 'Client', 'Téléphone', 'Email', 'Véhicule', 'Agence', 'Début', 'Fin', 'Jours', 'Total MAD', 'Statut'],
      filteredBookings.map((r) => [
        r.code,
        r.customerName,
        r.customerPhone,
        r.customerEmail,
        r.vehicle ? `${r.vehicle.brand} ${r.vehicle.model}` : '—',
        r.pickupAgency,
        r.startDate,
        r.endDate,
        r.days,
        r.totalPrice,
        r.status
      ])
    );
    onToast?.({ type: 'info', title: 'Export CSV prêt', message: 'atlasdrive-reservations.csv téléchargé.' });
  };

  const exportFleetCSV = () => {
    exportToCSV(
      'atlasdrive-flotte.csv',
      ['Marque', 'Modèle', 'Année', 'Immatriculation', 'Catégorie', 'Agence', 'Boîte', 'Carburant', 'Tarif MAD/j', 'Statut', 'Km'],
      filteredFleet.map((v) => [
        v.brand,
        v.model,
        v.year,
        v.plate,
        v.category,
        v.agency,
        v.transmission,
        v.fuel,
        v.pricePerDay,
        v.status,
        v.mileage
      ])
    );
    onToast?.({ type: 'info', title: 'Export CSV prêt', message: 'atlasdrive-flotte.csv téléchargé.' });
  };

  const reservationRate = stats?.rates?.reservationRate ?? 0;
  const occupancyRate = stats?.rates?.occupancyRate ?? 0;
  const utilizationRate = stats?.rates?.utilizationRate ?? 0;
  const cancellationRate = stats?.rates?.cancellationRate ?? 0;

  const openComplaintsCount = useMemo(
    () => complaints.filter((c) => c.status !== 'Résolue').length,
    [complaints]
  );

  const navGroups = [
    {
      group: 'Pilotage',
      items: [
        { id: 'overview', label: 'Vue d’ensemble', icon: LayoutDashboard },
        { id: 'reservations', label: 'Réservations', icon: CalendarCheck2, badge: bookingCounts['En attente'], badgeTone: 'copper' },
        { id: 'fleet', label: 'Flotte Auto', icon: CarFront, badge: vehicles.length },
        { id: 'complaints', label: 'Réclamations', icon: MessageSquareWarning, badge: openComplaintsCount, badgeTone: 'copper' }
      ]
    },
    {
      group: 'Gestion du site',
      items: [
        { id: 'announcements', label: 'Nouvelles annonces', icon: Megaphone, badge: announcements.length },
        { id: 'content', label: 'Contenu du site', icon: FileText },
        { id: 'agencies', label: 'Agences & Tarifs', icon: MapPin, badge: agencies.length + extras.length },
        { id: 'security', label: 'Sécurité & Backup', icon: ShieldCheck }
      ]
    }
  ];

  const meta = TAB_META[activeTab] || TAB_META.overview;

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-[#111318] flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0A0A0A]/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* STRUCTURED OBSIDIAN SIDEBAR */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[264px] shrink-0 bg-[#0A0A0A] text-white flex flex-col border-r border-white/10 transition-transform duration-300 no-print ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 h-16 flex items-center justify-between border-b border-white/10">
          <Link to="/" className="min-w-0">
            <BrandLogo
              light
              size="sm"
              siteName={settings?.siteName || 'AtlasDrive'}
              tagline="Console Admin"
              logoUrl={settings?.logoUrl || ''}
            />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-white/60 hover:text-white"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          {navGroups.map((g) => (
            <div key={g.group}>
              <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-2">
                {g.group}
              </p>
              <nav className="space-y-1">
                {g.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectTab(item.id)}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-[#FF5A1F] text-white shadow-sm'
                          : 'text-white/70 hover:text-white hover:bg-white/[0.06]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-white/50'}`} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums leading-none ${
                            active
                              ? 'bg-white/25 text-white'
                              : item.badgeTone === 'copper'
                              ? 'bg-[#FF5A1F] text-white'
                              : 'bg-white/10 text-white/75'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Sidebar Bottom Account & Actions */}
        <div className="p-4 border-t border-white/10 space-y-2.5">
          <Link
            to="/"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-xs font-semibold text-white/90 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#FF7A45]" />
            Ouvrir le site public
          </Link>

          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-full bg-[#FF5A1F] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {(user?.name || user?.email || 'A').charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{user?.name || 'Admin'}</p>
                <p className="text-[10px] text-white/45 truncate">{user?.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-white/50 hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer transition-colors"
              title="Déconnexion"
              aria-label="Déconnexion"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Crisp Sticky Header */}
        <header className="sticky top-0 z-30 bg-[#F5F5F4]/92 backdrop-blur-xl border-b border-[#E5E5E5] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white border border-[#E5E5E5] text-[#0A0A0A]"
              aria-label="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-extrabold text-[#0A0A0A] truncate">
                {meta.title}
              </h1>
              <p className="text-[11px] text-slate-500 hidden sm:block truncate">{meta.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => loadAll(true)}
              disabled={refreshing}
              className="p-2 rounded-xl bg-white border border-[#E5E5E5] text-slate-600 hover:text-[#0A0A0A] cursor-pointer transition-colors"
              title="Actualiser"
              aria-label="Actualiser"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setCreateResOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A0A0A] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Réservation
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingVehicle(null);
                setVehicleModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF5A1F] hover:bg-[#E0440E] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Véhicule</span>
            </button>
          </div>
        </header>

        {/* TAB CONTENT */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto space-y-6">
          {/* 1. VUE D'ENSEMBLE */}
          {activeTab === 'overview' && (
            <>
              {/* 3 Balanced Executive KPI Cards */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#0A0A0A] text-white rounded-2xl p-5 shadow-md flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <p className="text-xs font-medium text-white/65">Taux de réservation</p>
                    <span className="w-9 h-9 rounded-xl bg-[#FF5A1F]/20 text-[#FF7A45] flex items-center justify-center">
                      <Percent className="w-4.5 h-4.5" />
                    </span>
                  </div>
                  <div className="mt-3">
                    <p className="font-display text-3xl font-extrabold tabular-nums text-white">
                      {reservationRate}%
                    </p>
                    <div className="w-full h-1.5 bg-white/15 rounded-full mt-2.5 overflow-hidden">
                      <div
                        className="h-full bg-[#FF5A1F] rounded-full transition-all duration-700"
                        style={{ width: `${reservationRate}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-white/55 mt-1.5 tabular-nums">
                      {(stats?.bookings?.confirmed ?? 0) + (stats?.bookings?.active ?? 0) + (stats?.bookings?.completed ?? 0)} / {stats?.bookings?.total ?? 0} dossiers validés
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E5E5E5] p-5 flex flex-col justify-between shadow-[0_2px_10px_rgba(10,10,10,0.02)]">
                  <div className="flex items-start justify-between">
                    <p className="text-xs font-medium text-slate-500">En attente</p>
                    <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Clock className="w-4.5 h-4.5" />
                    </span>
                  </div>
                  <div className="mt-3">
                    <p className="font-display text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                      {stats?.bookings?.pending ?? 0}
                    </p>
                    <button
                      type="button"
                      onClick={() => selectTab('reservations')}
                      className="text-[11px] text-amber-700 hover:underline mt-1 tabular-nums cursor-pointer"
                    >
                      {stats?.bookings?.active ?? 0} location(s) en cours →
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E5E5E5] p-5 flex flex-col justify-between shadow-[0_2px_10px_rgba(10,10,10,0.02)]">
                  <div className="flex items-start justify-between">
                    <p className="text-xs font-medium text-slate-500">Flotte disponible</p>
                    <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <Activity className="w-4.5 h-4.5" />
                    </span>
                  </div>
                  <div className="mt-3">
                    <p className="font-display text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                      {stats?.fleet?.available ?? 0} <span className="text-sm font-semibold text-slate-400">/ {stats?.fleet?.total ?? 0}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => selectTab('fleet')}
                      className="text-[11px] text-slate-500 hover:text-[#FF5A1F] mt-1 tabular-nums cursor-pointer"
                    >
                      {stats?.fleet?.rented ?? 0} louées · {stats?.fleet?.maintenance ?? 0} maintenance →
                    </button>
                  </div>
                </div>
              </section>

              {/* 3 Rate Rings */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <RateRing
                  label="Taux de réservation confirmée"
                  subtitle="Part des demandes passées en Confirmée, En cours ou Terminée."
                  value={reservationRate}
                  color="#FF5A1F"
                  badgeText="Conversion"
                />
                <RateRing
                  label="Taux de mobilisation de la flotte"
                  subtitle={`Véhicules engagés sur une demande active (${occupancyRate}% sortis en location).`}
                  value={utilizationRate}
                  color="#10B981"
                  badgeText="Occupation"
                />
                <RateRing
                  label="Taux d’annulation"
                  subtitle={`${stats?.bookings?.cancelled ?? 0} dossier(s) annulé(s) sur ${stats?.bookings?.total ?? 0} demandes.`}
                  value={cancellationRate}
                  color={cancellationRate > 20 ? '#EF4444' : '#64748B'}
                  badgeText="Suivi qualité"
                />
              </section>

              {/* Répartition par catégorie */}
              <section>
                <div className="bg-white rounded-2xl border border-[#E5E5E5] p-5 shadow-[0_2px_10px_rgba(10,10,10,0.02)] flex flex-col">
                  <div className="mb-3">
                    <h2 className="font-display text-base font-bold text-[#0A0A0A]">
                      Répartition par catégorie
                    </h2>
                    <p className="text-xs text-slate-500">Dossiers valides</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                    <div className="md:col-span-5 h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categorySorted}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={52}
                            outerRadius={78}
                            paddingAngle={3}
                          >
                            {categorySorted.map((entry, idx) => (
                              <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              background: '#0A0A0A',
                              border: 'none',
                              borderRadius: '12px',
                              color: '#fff',
                              fontSize: '12px'
                            }}
                            formatter={(value) => formatMAD(value)}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="md:col-span-7 space-y-2 md:border-l md:border-[#F0F0EE] md:pl-6">
                      {categorySorted.map((entry, idx) => {
                        const pct = pieTotal ? Math.round((entry.value / pieTotal) * 100) : 0;
                        return (
                          <div key={entry.name} className="flex items-center justify-between text-xs py-1">
                            <span className="inline-flex items-center gap-2 text-slate-700 font-medium">
                              <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                              />
                              {entry.name}
                            </span>
                            <span className="text-slate-500 tabular-nums font-semibold">
                              {pct}% · {formatMAD(entry.value)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>

              {/* Agency Performance & Top Vehicles */}
              <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className="xl:col-span-7 bg-white rounded-2xl border border-[#E5E5E5] p-5 shadow-[0_2px_10px_rgba(10,10,10,0.02)]">
                  <h2 className="font-display text-base font-bold text-[#0A0A0A]">
                    Taux de réservation par agence
                  </h2>
                  <p className="text-xs text-slate-500 mb-4">Confirmation et volume par ville</p>
                  <div className="space-y-3.5">
                    {(stats?.agencyPerformance || []).map((ag) => (
                      <div key={ag.city} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-[#FF5A1F]" />
                            <span className="font-semibold text-[#0A0A0A]">{ag.city}</span>
                            <span className="text-slate-400">
                              {ag.reservations} rés. · {ag.available}/{ag.vehicles} dispo
                            </span>
                          </div>
                          <div className="flex items-center gap-3 tabular-nums">
                            <span className="font-semibold text-slate-700">{formatMAD(ag.revenue)}</span>
                            <span className="w-10 text-right font-bold text-[#FF5A1F]">{ag.bookingRate}%</span>
                          </div>
                        </div>
                        <div className="w-full h-2 bg-[#F0F0EE] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#0A0A0A] to-[#FF5A1F] rounded-full transition-all duration-700"
                            style={{ width: `${ag.bookingRate}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="xl:col-span-5 bg-white rounded-2xl border border-[#E5E5E5] p-5 shadow-[0_2px_10px_rgba(10,10,10,0.02)]">
                  <div className="flex items-center gap-2 mb-4">
                    <Award className="w-4.5 h-4.5 text-[#FF5A1F]" />
                    <div>
                      <h2 className="font-display text-base font-bold text-[#0A0A0A]">
                        Top véhicules les plus réservés
                      </h2>
                      <p className="text-xs text-slate-500">Classement par revenu généré</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {(stats?.topVehicles || []).map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FAF9F7] border border-[#F0F0EE]"
                      >
                        <span className="w-6 h-6 rounded-full bg-[#0A0A0A] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-9 rounded-lg object-cover shrink-0 border border-[#E5E5E5]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#0A0A0A] truncate">{item.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {item.bookings} rés. · {item.days} jour{item.days > 1 ? 's' : ''}
                          </p>
                        </div>
                        <span className="font-display text-xs sm:text-sm font-extrabold text-[#FF5A1F] tabular-nums shrink-0">
                          {formatMAD(item.revenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}

          {/* 2. RÉSERVATIONS */}
          {activeTab === 'reservations' && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={exportBookingsCSV}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E5E5E5] hover:border-slate-300 text-xs font-semibold text-[#0A0A0A] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => setCreateResOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A0A0A] hover:bg-[#FF5A1F] text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Nouveau dossier
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5E5E5] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {STATUS_TABS.map((tab) => {
                    const active = bookingTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setBookingTab(tab)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                          active ? 'bg-[#0A0A0A] text-white' : 'bg-[#F5F5F4] text-slate-600 hover:bg-[#EAE7E0]'
                        }`}
                      >
                        {tab}
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                            active ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                          }`}
                        >
                          {bookingCounts[tab] ?? 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="relative w-full lg:w-72 shrink-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Code, client, véhicule..."
                    className="w-full rounded-xl bg-[#F5F5F4] border border-transparent focus:border-[#FF5A1F] focus:bg-white pl-9 pr-3 py-2 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden shadow-[0_2px_10px_rgba(10,10,10,0.02)]">
                {loading ? (
                  <div className="p-10 text-center text-sm text-slate-500">Chargement...</div>
                ) : filteredBookings.length === 0 ? (
                  <div className="p-12 text-center text-sm text-slate-500">
                    Aucune réservation ne correspond à cette recherche.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#E5E5E5] bg-[#FAF9F7] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="py-3 pl-4 pr-2.5">Dossier</th>
                          <th className="py-3 px-2.5">Client</th>
                          <th className="py-3 px-2.5">Véhicule</th>
                          <th className="py-3 px-2.5">Période</th>
                          <th className="py-3 px-2.5">Agence</th>
                          <th className="py-3 px-2.5">Total</th>
                          <th className="py-3 px-2.5">Statut</th>
                          <th className="py-3 pl-2 pr-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0F0EE] text-sm">
                        {filteredBookings.map((r) => {
                          const st = BOOKING_STATUS_STYLES[r.status] || BOOKING_STATUS_STYLES['En attente'];
                          return (
                            <tr
                              key={r.id}
                              onClick={() => setSelectedRes(r)}
                              className="hover:bg-[#FAF9F7] transition-colors cursor-pointer"
                            >
                              <td className="py-3 pl-4 pr-2.5 whitespace-nowrap">
                                <p className="font-mono text-xs font-bold text-[#0A0A0A]">{r.code}</p>
                                <p className="text-[11px] text-slate-400">{formatDateShort(r.createdAt)}</p>
                              </td>
                              <td className="py-3 px-2.5 whitespace-nowrap">
                                <p className="font-semibold text-[#0A0A0A] text-xs">{r.customerName}</p>
                                <p className="text-[11px] text-slate-500 tabular-nums">{r.customerPhone}</p>
                              </td>
                              <td className="py-3 px-2.5">
                                {r.vehicle ? (
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-[#0A0A0A] truncate max-w-[170px]">
                                      {r.vehicle.brand} {r.vehicle.model}
                                    </p>
                                    <p className="text-[10px] font-mono text-slate-400">{r.vehicle.plate}</p>
                                  </div>
                                ) : (
                                  <span className="text-xs text-slate-400">Véhicule retiré</span>
                                )}
                              </td>
                              <td className="py-3 px-2.5 text-xs text-slate-700 whitespace-nowrap">
                                <p className="font-medium">
                                  {formatDateShort(r.startDate)} → {formatDateShort(r.endDate)}
                                </p>
                                <p className="text-[11px] text-slate-400">
                                  {r.days} jour{r.days > 1 ? 's' : ''}
                                  {r.extras?.length > 0 ? ` · ${r.extras.length} opt.` : ''}
                                </p>
                              </td>
                              <td className="py-3 px-2.5 text-xs text-slate-600 whitespace-nowrap">
                                {r.pickupAgency}
                              </td>
                              <td className="py-3 px-2.5 font-display font-bold text-[#0A0A0A] text-xs sm:text-sm tabular-nums whitespace-nowrap">
                                {formatMAD(r.totalPrice)}
                              </td>
                              <td className="py-3 px-2.5 whitespace-nowrap">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ring-1 ${st.bg} ${st.text} ${st.ring}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                                  {r.status}
                                </span>
                              </td>
                              <td className="py-3 pl-2 pr-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <div className="inline-flex items-center gap-1.5">
                                  {r.status === 'En attente' && (
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateBookingStatus(r.id, 'Confirmée', false)}
                                      className="p-1.5 rounded-lg bg-sky-50 hover:bg-sky-600 text-sky-700 hover:text-white cursor-pointer"
                                      title="Confirmer"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  {r.status === 'Confirmée' && (
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateBookingStatus(r.id, 'En cours', true)}
                                      className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white cursor-pointer"
                                      title="Démarrer location"
                                    >
                                      <Play className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  {r.status === 'En cours' && (
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateBookingStatus(r.id, 'Terminée', true)}
                                      className="p-1.5 rounded-lg bg-[#F5F5F4] hover:bg-[#0A0A0A] text-slate-700 hover:text-white cursor-pointer"
                                      title="Clôturer"
                                    >
                                      <Flag className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  {r.status !== 'Annulée' && r.status !== 'Terminée' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleUpdateBookingStatus(r.id, 'Annulée', r.status === 'En cours')
                                      }
                                      className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-600 text-amber-700 hover:text-white cursor-pointer transition-colors"
                                      title="Annuler"
                                      aria-label="Annuler la réservation"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteBooking(r.id)}
                                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white cursor-pointer transition-colors"
                                    title="Supprimer"
                                    aria-label="Supprimer la réservation"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedRes(r)}
                                    className="p-1.5 rounded-lg bg-[#F5F5F4] hover:bg-[#0A0A0A] text-slate-600 hover:text-white cursor-pointer transition-colors"
                                    title="Voir détails"
                                    aria-label="Voir détails"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* 3. FLOTTE AUTO */}
          {activeTab === 'fleet' && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={exportFleetCSV}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E5E5E5] hover:border-slate-300 text-xs font-semibold text-[#0A0A0A] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingVehicle(null);
                    setVehicleModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF5A1F] hover:bg-[#E0440E] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Ajouter un véhicule
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5E5E5] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 flex-1">
                  <div className="relative flex-1 min-w-[190px] max-w-sm">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={fleetSearch}
                      onChange={(e) => setFleetSearch(e.target.value)}
                      placeholder="Marque, modèle, plaque..."
                      className="w-full rounded-xl bg-[#F5F5F4] border border-transparent focus:border-[#FF5A1F] focus:bg-white pl-9 pr-3 py-2 text-sm focus:outline-none"
                    />
                  </div>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                  >
                    {VEHICLE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c === 'Toutes' ? 'Toutes catégories' : c}</option>
                    ))}
                  </select>
                  <select
                    value={agencyFilter}
                    onChange={(e) => setAgencyFilter(e.target.value)}
                    className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                  >
                    <option value="Toutes">Toutes agences</option>
                    {agencyCities.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                  >
                    <option value="Tous">Tous statuts</option>
                    <option value="Disponible">Disponible</option>
                    <option value="Louée">Louée</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {filteredFleet.length} véhicule{filteredFleet.length > 1 ? 's' : ''}
                  </span>
                  <div className="inline-flex bg-[#F5F5F4] rounded-xl p-1 border border-[#E5E5E5]">
                    <button
                      type="button"
                      onClick={() => setFleetView('table')}
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        fleetView === 'table' ? 'bg-white text-[#0A0A0A] shadow-xs' : 'text-slate-500'
                      }`}
                    >
                      <Table2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFleetView('grid')}
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        fleetView === 'grid' ? 'bg-white text-[#0A0A0A] shadow-xs' : 'text-slate-500'
                      }`}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {fleetView === 'table' ? (
                <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden shadow-[0_2px_10px_rgba(10,10,10,0.02)]">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#E5E5E5] bg-[#FAF9F7] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="py-3 pl-4 pr-3">Véhicule</th>
                          <th className="py-3 px-2.5">Catégorie</th>
                          <th className="py-3 px-2.5">Agence</th>
                          <th className="py-3 px-2.5">Specs</th>
                          <th className="py-3 px-2.5">Tarif / j</th>
                          <th className="py-3 px-2.5">Statut</th>
                          <th className="py-3 px-2 text-center">Vedette</th>
                          <th className="py-3 pl-2 pr-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0F0EE] text-sm">
                        {filteredFleet.map((v) => {
                          const st = VEHICLE_STATUS_STYLES[v.status] || VEHICLE_STATUS_STYLES.Disponible;
                          return (
                            <tr key={v.id} className="hover:bg-[#FAF9F7] transition-colors">
                              <td className="py-3 pl-4 pr-3">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={v.image}
                                    alt={v.model}
                                    className="w-14 h-10 rounded-lg object-cover shrink-0 border border-[#E5E5E5]"
                                  />
                                  <div className="min-w-0">
                                    <p className="font-display font-bold text-[#0A0A0A] text-xs sm:text-sm truncate max-w-[180px]">
                                      {v.brand} {v.model}
                                    </p>
                                    <p className="text-[11px] text-slate-500 font-mono">
                                      {v.plate} · {v.year}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-2.5 whitespace-nowrap">
                                <span className="px-2.5 py-1 rounded-full bg-[#F5F5F4] text-xs font-semibold text-[#0A0A0A]">
                                  {v.category}
                                </span>
                              </td>
                              <td className="py-3 px-2.5 text-xs font-medium text-slate-600 whitespace-nowrap">
                                {v.agency}
                              </td>
                              <td className="py-3 px-2.5 text-xs text-slate-500 whitespace-nowrap">
                                <p>{v.transmission === 'Automatique' ? 'Auto' : 'Manuelle'} · {v.fuel}</p>
                                <p className="text-[11px] text-slate-400 tabular-nums">
                                  {new Intl.NumberFormat('fr-FR').format(v.mileage).replace(/\u202f|\u00a0/g, ' ')} km
                                </p>
                              </td>
                              <td className="py-3 px-2.5 font-display font-bold text-[#0A0A0A] text-xs sm:text-sm tabular-nums whitespace-nowrap">
                                {formatMAD(v.pricePerDay)}
                              </td>
                              <td className="py-3 px-2.5 whitespace-nowrap">
                                <select
                                  value={v.status}
                                  onChange={(e) => handleQuickVehicleStatus(v, e.target.value)}
                                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 focus:outline-none cursor-pointer ${st.bg} ${st.text} ${st.ring}`}
                                >
                                  <option value="Disponible">Disponible</option>
                                  <option value="Louée">Louée</option>
                                  <option value="Maintenance">Maintenance</option>
                                </select>
                              </td>
                              <td className="py-3 px-2 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleToggleFeatured(v)}
                                  className="p-1.5 rounded-full hover:bg-[#FFF3EE] cursor-pointer"
                                >
                                  <Star className={`w-4 h-4 ${v.featured ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                                </button>
                              </td>
                              <td className="py-3 pl-2 pr-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingVehicle(v);
                                      setVehicleModalOpen(true);
                                    }}
                                    className="p-1.5 rounded-lg bg-[#F5F5F4] hover:bg-[#0A0A0A] text-slate-600 hover:text-white cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteVehicleTarget(v)}
                                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredFleet.map((v) => {
                    const st = VEHICLE_STATUS_STYLES[v.status] || VEHICLE_STATUS_STYLES.Disponible;
                    return (
                      <div key={v.id} className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden flex flex-col">
                        <div className="relative aspect-[16/10] bg-slate-100">
                          <img src={v.image} alt={v.model} className="w-full h-full object-cover" />
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-[11px] font-semibold">
                            {v.category}
                          </span>
                        </div>
                        <div className="p-4 flex-1 flex flex-col gap-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-display font-bold text-[#0A0A0A]">{v.brand} {v.model}</h3>
                              <p className="text-xs text-slate-500 font-mono">{v.plate} · {v.agency}</p>
                            </div>
                            <span className="font-display font-extrabold text-sm text-[#FF5A1F] tabular-nums">
                              {formatMAD(v.pricePerDay)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-[#F0F0EE] mt-auto">
                            <select
                              value={v.status}
                              onChange={(e) => handleQuickVehicleStatus(v, e.target.value)}
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 cursor-pointer ${st.bg} ${st.text} ${st.ring}`}
                            >
                              <option value="Disponible">Disponible</option>
                              <option value="Louée">Louée</option>
                              <option value="Maintenance">Maintenance</option>
                            </select>
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingVehicle(v);
                                  setVehicleModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg bg-[#F5F5F4] hover:bg-[#0A0A0A] text-slate-700 hover:text-white cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteVehicleTarget(v)}
                                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* 4. NOUVELLES ANNONCES */}
          {activeTab === 'announcements' && (
            <AdminAnnouncementsTab
              announcements={announcements}
              onReload={loadAll}
              onToast={onToast}
            />
          )}

          {/* 5. RÉCLAMATIONS CLIENTS */}
          {activeTab === 'complaints' && (
            <AdminComplaintsTab
              complaints={complaints}
              siteName={settings?.siteName || 'mediroc car'}
              onReload={loadAll}
              onToast={onToast}
            />
          )}

          {/* 6. CONTENU DU SITE (CMS COMPLET) */}
          {activeTab === 'content' && (
            <AdminContentTab
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onToast={onToast}
            />
          )}

          {/* 5. AGENCES & OPTIONS */}
          {activeTab === 'agencies' && (
            <AdminAgenciesExtrasTab
              agencies={agencies}
              extras={extras}
              onReload={loadAll}
              onToast={onToast}
            />
          )}

          {/* 6. SÉCURITÉ & SAUVEGARDE */}
          {activeTab === 'security' && (
            <AdminSecurityTab
              onResetSettings={handleResetSettings}
              onToast={onToast}
            />
          )}
        </main>
      </div>

      {/* Modals & Drawers */}
      {vehicleModalOpen && (
        <VehicleFormModal
          vehicle={editingVehicle}
          agencyCities={agencyCities}
          onClose={() => {
            setVehicleModalOpen(false);
            setEditingVehicle(null);
          }}
          onSave={handleSaveVehicle}
        />
      )}

      {selectedRes && (
        <ReservationDrawer
          reservation={selectedRes}
          extrasCatalog={extras}
          onClose={() => setSelectedRes(null)}
          onUpdateStatus={handleUpdateBookingStatus}
          onSaveNotes={handleSaveBookingNotes}
          onDelete={handleDeleteBooking}
        />
      )}

      {createResOpen && (
        <ManualBookingModal
          vehicles={vehicles}
          extrasCatalog={extras}
          agencyCities={agencyCities}
          onClose={() => setCreateResOpen(false)}
          onCreate={handleCreateManualBooking}
        />
      )}

      {deleteVehicleTarget && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0A0A0A]/60 backdrop-blur-xs"
          onClick={() => setDeleteVehicleTarget(null)}
        >
          <div
            className="animate-modal-in bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold text-[#0A0A0A]">
              Supprimer ce véhicule ?
            </h3>
            <p className="text-sm text-slate-600">
              Retirer <strong>{deleteVehicleTarget.brand} {deleteVehicleTarget.model}</strong> ({deleteVehicleTarget.plate}) de la flotte ?
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteVehicleTarget(null)}
                className="px-4 py-2 rounded-full border border-[#E5E5E5] text-sm font-medium text-slate-600 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleDeleteVehicle}
                className="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
