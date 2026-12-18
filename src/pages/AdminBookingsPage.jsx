import React, { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Plus,
  Search,
  Download,
  Wallet,
  Clock,
  Activity,
  TrendingUp,
  Eye,
  CheckCircle2,
  Play,
  Flag,
  MapPin
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import ReservationDrawer from '../components/ReservationDrawer';
import ManualBookingModal from '../components/ManualBookingModal';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  BOOKING_STATUS_STYLES,
  exportToCSV,
  formatDateShort,
  formatMAD
} from '../utils/format';

const STATUS_TABS = ['Toutes', 'En attente', 'Confirmée', 'En cours', 'Terminée', 'Annulée'];
const PIE_COLORS = ['#FF5A1F', '#0A0A0A', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];

export default function AdminBookingsPage({ onToast }) {
  const { logout } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [extras, setExtras] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('Toutes');
  const [search, setSearch] = useState('');
  const [selectedRes, setSelectedRes] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  const loadData = async () => {
    try {
      const [resList, vehList, extList, statsData] = await Promise.all([
        api.getReservations(),
        api.getVehicles(),
        api.getExtras(),
        api.getStats()
      ]);
      setReservations(resList);
      setVehicles(vehList);
      setExtras(extList);
      setStats(statsData);

      if (selectedRes) {
        const refreshed = resList.find((r) => r.id === selectedRes.id);
        setSelectedRes(refreshed || null);
      }
    } catch (err) {
      if (err.status === 401) {
        await logout();
        return;
      }
      onToast?.({ type: 'error', title: 'Erreur API', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const tabCounts = useMemo(() => {
    const counts = { Toutes: reservations.length };
    STATUS_TABS.slice(1).forEach((s) => {
      counts[s] = reservations.filter((r) => r.status === s).length;
    });
    return counts;
  }, [reservations]);

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      if (activeTab !== 'Toutes' && r.status !== activeTab) return false;
      if (search.trim()) {
        const q = search.toLowerCase().trim();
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
  }, [reservations, activeTab, search]);

  const handleUpdateStatus = async (id, newStatus, syncVehicleStatus = false) => {
    try {
      const updated = await api.updateReservation(id, {
        status: newStatus,
        syncVehicleStatus
      });
      onToast?.({
        type: 'success',
        title: `Dossier ${updated.code} → ${newStatus}`,
        message: syncVehicleStatus
          ? 'Le statut du véhicule a été synchronisé automatiquement.'
          : 'Statut mis à jour.'
      });
      await loadData();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const handleSaveNotes = async (id, notes) => {
    try {
      await api.updateReservation(id, { notes });
      onToast?.({ type: 'info', title: 'Note enregistrée', message: 'Les notes du dossier sont à jour.' });
      await loadData();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteReservation(id);
      setSelectedRes(null);
      onToast?.({ type: 'success', title: 'Dossier supprimé', message: 'Réservation retirée.' });
      await loadData();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const handleCreateManual = async (payload) => {
    const created = await api.createReservation(payload);
    setCreateOpen(false);
    onToast?.({
      type: 'success',
      title: `Dossier ${created.code} créé`,
      message: `Réservation enregistrée pour ${created.customerName}.`
    });
    await loadData();
  };

  const handleExport = () => {
    exportToCSV(
      'atlasdrive-reservations.csv',
      ['Code', 'Client', 'Téléphone', 'Email', 'Véhicule', 'Agence', 'Début', 'Fin', 'Jours', 'Total MAD', 'Statut'],
      filtered.map((r) => [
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
    onToast?.({
      type: 'info',
      title: 'Export CSV prêt',
      message: 'Fichier atlasdrive-reservations.csv téléchargé.'
    });
  };

  const categorySorted = useMemo(
    () => [...(stats?.categoryBreakdown || [])].sort((a, b) => b.value - a.value),
    [stats]
  );
  const pieTotal = categorySorted.reduce((s, d) => s + d.value, 0);

  const momDelta = useMemo(() => {
    const series = stats?.monthlySeries || [];
    if (series.length < 2) return null;
    const prev = series[series.length - 2].revenue;
    const curr = series[series.length - 1].revenue;
    if (!prev) return null;
    return (((curr - prev) / prev) * 100).toFixed(1);
  }, [stats]);

  const kpis = [
    {
      label: 'Revenu confirmé',
      value: formatMAD(stats?.bookings?.confirmedRevenue ?? 0),
      icon: Wallet,
      color: 'text-[#FF5A1F]',
      bg: 'bg-[#FFF3EE]'
    },
    {
      label: 'En attente de validation',
      value: stats?.bookings?.pending ?? 0,
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-50'
    },
    {
      label: 'Locations en cours',
      value: stats?.bookings?.active ?? 0,
      icon: Activity,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50'
    },
    {
      label: 'Panier moyen',
      value: formatMAD(stats?.bookings?.avgBookingValue ?? 0),
      icon: TrendingUp,
      color: 'text-sky-600',
      bg: 'bg-sky-50'
    }
  ];

  return (
    <AdminLayout
      title="Gestion des Réservations & Analytique"
      subtitle="Validez les demandes clients, suivez vos revenus et pilotez vos locations actives."
      stats={stats}
      actions={
        <>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#E5E5E5] hover:border-slate-300 text-xs sm:text-sm font-semibold text-[#0A0A0A] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FF5A1F] hover:bg-[#E0440E] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nouvelle réservation
          </button>
        </>
      }
    >
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-2xl border border-[#E5E5E5] p-5 flex items-center justify-between gap-4 shadow-[0_2px_10px_rgba(10,10,10,0.02)]"
          >
            <div>
              <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
              <p className="font-display text-2xl font-extrabold text-[#0A0A0A] mt-1 tabular-nums">
                {kpi.value}
              </p>
            </div>
            <div className={`w-11 h-11 rounded-2xl ${kpi.bg} ${kpi.color} flex items-center justify-center shrink-0`}>
              <kpi.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 mb-6">
        {/* Monthly Revenue Area Chart */}
        <div className="xl:col-span-8 bg-white rounded-2xl border border-[#E5E5E5] p-5 shadow-[0_2px_10px_rgba(10,10,10,0.02)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#0A0A0A]">
                Évolution du chiffre d’affaires (MAD)
              </h2>
              <p className="text-xs text-slate-500">
                Performance mensuelle 2026 (décembre mis à jour en temps réel)
              </p>
            </div>
            {momDelta !== null && (
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${
                Number(momDelta) >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
              }`}>
                {Number(momDelta) >= 0 ? '+' : ''}{momDelta}% vs Nov.
              </span>
            )}
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.monthlySeries || []} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF5A1F" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#FF5A1F" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  contentStyle={{
                    background: '#0A0A0A',
                    border: 'none',
                    borderRadius: '14px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                  formatter={(value) => [formatMAD(value), 'Revenu']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#FF5A1F"
                  strokeWidth={2.6}
                  fill="url(#revGrad)"
                  activeDot={{ r: 5, fill: '#FF5A1F', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Donut Chart */}
        <div className="xl:col-span-4 bg-white rounded-2xl border border-[#E5E5E5] p-5 shadow-[0_2px_10px_rgba(10,10,10,0.02)] flex flex-col">
          <h2 className="font-display text-base font-bold text-[#0A0A0A]">
            Revenus par catégorie
          </h2>
          <p className="text-xs text-slate-500 mb-2">Répartition des dossiers actifs</p>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categorySorted}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={72}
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

          <div className="space-y-1.5 mt-auto pt-2 border-t border-[#F0F0EE]">
            {categorySorted.map((entry, idx) => {
              const pct = pieTotal ? Math.round((entry.value / pieTotal) * 100) : 0;
              return (
                <div key={entry.name} className="flex items-center justify-between text-xs">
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

      {/* Filter Tabs + Search */}
      <div className="bg-white rounded-2xl border border-[#E5E5E5] p-4 mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {STATUS_TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0A0A0A] text-white'
                    : 'bg-[#F5F5F4] text-slate-600 hover:bg-[#EAE7E0]'
                }`}
              >
                {tab}
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                  }`}
                >
                  {tabCounts[tab] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Code, client, véhicule..."
            className="w-full rounded-xl bg-[#F5F5F4] border border-transparent focus:border-[#FF5A1F] focus:bg-white pl-9 pr-3 py-2 text-sm focus:outline-none"
          />
        </div>
      </div>

      {/* Reservations Table */}
      <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden shadow-[0_2px_10px_rgba(10,10,10,0.02)]">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Chargement des réservations...</div>
        ) : filtered.length === 0 ? (
          <div className="p-14 text-center">
            <p className="font-display font-bold text-[#0A0A0A]">Aucune réservation dans cette vue</p>
            <p className="text-xs text-slate-500 mt-1">Essayez un autre filtre ou créez une réservation comptoir.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#FAF9F7] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 pl-4 pr-2.5">Dossier</th>
                  <th className="py-3.5 px-2.5">Client</th>
                  <th className="py-3.5 px-2.5">Véhicule</th>
                  <th className="py-3.5 px-2.5">Période</th>
                  <th className="py-3.5 px-2.5">Agence</th>
                  <th className="py-3.5 px-2.5">Total</th>
                  <th className="py-3.5 px-2.5">Statut</th>
                  <th className="py-3.5 pl-2 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0EE] text-sm">
                {filtered.map((r) => {
                  const st = BOOKING_STATUS_STYLES[r.status] || BOOKING_STATUS_STYLES['En attente'];
                  return (
                    <tr
                      key={r.id}
                      onClick={() => setSelectedRes(r)}
                      className="hover:bg-[#FAF9F7] transition-colors cursor-pointer"
                    >
                      <td className="py-3 pl-4 pr-2.5 whitespace-nowrap">
                        <p className="font-mono text-xs font-bold text-[#0A0A0A]">{r.code}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {formatDateShort(r.createdAt)}
                        </p>
                      </td>
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        <p className="font-semibold text-[#0A0A0A] text-xs">
                          {r.customerName}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">{r.customerPhone}</p>
                      </td>
                      <td className="py-3 px-2.5">
                        {r.vehicle ? (
                          <div className="flex items-center gap-2">
                            <img
                              src={r.vehicle.image}
                              alt={r.vehicle.model}
                              className="w-11 h-7.5 rounded-md object-cover shrink-0 border border-[#E5E5E5] hidden xl:block"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#0A0A0A] truncate max-w-[155px]">
                                {r.vehicle.brand} {r.vehicle.model}
                              </p>
                              <p className="text-[10px] font-mono text-slate-400">
                                {r.vehicle.plate}
                              </p>
                            </div>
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
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0" />
                          {r.pickupAgency}
                        </span>
                      </td>
                      <td className="py-3 px-2.5 font-display font-bold text-[#0A0A0A] text-xs sm:text-sm tabular-nums whitespace-nowrap">
                        {formatMAD(r.totalPrice)}
                      </td>
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ring-1 whitespace-nowrap ${st.bg} ${st.text} ${st.ring}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                          {r.status}
                        </span>
                      </td>
                      <td
                        className="py-3 pl-2 pr-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          {r.status === 'En attente' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateStatus(r.id, 'Confirmée', false)}
                              className="p-2 rounded-xl bg-sky-50 hover:bg-sky-600 text-sky-700 hover:text-white transition-colors cursor-pointer"
                              title="Confirmer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {r.status === 'Confirmée' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateStatus(r.id, 'En cours', true)}
                              className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white transition-colors cursor-pointer"
                              title="Démarrer location"
                            >
                              <Play className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {r.status === 'En cours' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateStatus(r.id, 'Terminée', true)}
                              className="p-2 rounded-xl bg-[#F5F5F4] hover:bg-[#0A0A0A] text-slate-700 hover:text-white transition-colors cursor-pointer"
                              title="Clôturer & libérer"
                            >
                              <Flag className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedRes(r)}
                            className="p-2 rounded-xl bg-[#F5F5F4] hover:bg-[#0A0A0A] text-slate-600 hover:text-white transition-colors cursor-pointer"
                            title="Voir détails"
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

      {selectedRes && (
        <ReservationDrawer
          reservation={selectedRes}
          extrasCatalog={extras}
          onClose={() => setSelectedRes(null)}
          onUpdateStatus={handleUpdateStatus}
          onSaveNotes={handleSaveNotes}
          onDelete={handleDelete}
        />
      )}

      {createOpen && (
        <ManualBookingModal
          vehicles={vehicles}
          extrasCatalog={extras}
          onClose={() => setCreateOpen(false)}
          onCreate={handleCreateManual}
        />
      )}
    </AdminLayout>
  );
}
