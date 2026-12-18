import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Download,
  LayoutGrid,
  Table2,
  Pencil,
  Trash2,
  Star,
  CarFront,
  CheckCircle2,
  KeyRound,
  Wrench,
  TrendingUp,
  MapPin
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import VehicleFormModal from '../components/VehicleFormModal';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  CITIES,
  VEHICLE_CATEGORIES,
  VEHICLE_STATUS_STYLES,
  exportToCSV,
  formatMAD
} from '../utils/format';

export default function AdminFleetPage({ onToast }) {
  const { logout } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Toutes');
  const [agencyFilter, setAgencyFilter] = useState('Toutes');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [viewMode, setViewMode] = useState('table');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = async () => {
    try {
      const [vehList, statsData] = await Promise.all([
        api.getVehicles(),
        api.getStats()
      ]);
      setVehicles(vehList);
      setStats(statsData);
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

  const filtered = useMemo(() => {
    return vehicles.filter((v) => {
      if (categoryFilter !== 'Toutes' && v.category !== categoryFilter) return false;
      if (agencyFilter !== 'Toutes' && v.agency !== agencyFilter) return false;
      if (statusFilter !== 'Tous' && v.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        return (
          v.brand.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q) ||
          v.plate.toLowerCase().includes(q) ||
          v.agency.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [vehicles, search, categoryFilter, agencyFilter, statusFilter]);

  const handleSave = async (payload) => {
    if (editingVehicle) {
      await api.updateVehicle(editingVehicle.id, payload);
      onToast?.({
        type: 'success',
        title: 'Véhicule mis à jour',
        message: `${payload.brand} ${payload.model} a été enregistré.`
      });
    } else {
      await api.createVehicle(payload);
      onToast?.({
        type: 'success',
        title: 'Véhicule ajouté',
        message: `${payload.brand} ${payload.model} est maintenant visible sur le site.`
      });
    }
    setModalOpen(false);
    setEditingVehicle(null);
    await loadData();
  };

  const handleQuickStatus = async (vehicle, newStatus) => {
    try {
      await api.updateVehicle(vehicle.id, { status: newStatus });
      onToast?.({
        type: 'info',
        title: 'Statut modifié',
        message: `${vehicle.brand} ${vehicle.model} → ${newStatus}`
      });
      await loadData();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const handleToggleFeatured = async (vehicle) => {
    try {
      await api.updateVehicle(vehicle.id, { featured: !vehicle.featured });
      await loadData();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.deleteVehicle(deleteTarget.id);
      onToast?.({
        type: 'success',
        title: 'Véhicule supprimé',
        message: `${deleteTarget.brand} ${deleteTarget.model} retiré de la flotte.`
      });
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const handleExport = () => {
    exportToCSV(
      'atlasdrive-flotte.csv',
      ['Marque', 'Modèle', 'Année', 'Immatriculation', 'Catégorie', 'Agence', 'Boîte', 'Carburant', 'Tarif MAD/j', 'Statut', 'Km'],
      filtered.map((v) => [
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
    onToast?.({ type: 'info', title: 'Export CSV prêt', message: 'Fichier atlasdrive-flotte.csv téléchargé.' });
  };

  const kpis = [
    {
      label: 'Total Flotte',
      value: stats?.fleet?.total ?? vehicles.length,
      icon: CarFront,
      color: 'text-[#0A0A0A]',
      bg: 'bg-[#F5F5F4]'
    },
    {
      label: 'Disponibles',
      value: stats?.fleet?.available ?? 0,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50'
    },
    {
      label: 'En location / Maintenance',
      value: `${stats?.fleet?.rented ?? 0} / ${stats?.fleet?.maintenance ?? 0}`,
      icon: KeyRound,
      color: 'text-amber-600',
      bg: 'bg-amber-50'
    },
    {
      label: 'Potentiel / jour',
      value: formatMAD(stats?.fleet?.dailyPotential ?? 0),
      icon: TrendingUp,
      color: 'text-[#FF5A1F]',
      bg: 'bg-[#FFF3EE]'
    }
  ];

  return (
    <AdminLayout
      title="Gestion de la Flotte"
      subtitle="Ajoutez, modifiez et pilotez la disponibilité et les tarifs de vos véhicules en temps réel."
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
            onClick={() => {
              setEditingVehicle(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FF5A1F] hover:bg-[#E0440E] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Ajouter un véhicule
          </button>
        </>
      }
    >
      {/* KPI Cards */}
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

      {/* Filters Toolbar */}
      <div className="bg-white rounded-2xl border border-[#E5E5E5] p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher marque, modèle, plaque..."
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
            {CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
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

        <div className="flex items-center justify-between lg:justify-end gap-3">
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {filtered.length} véhicule{filtered.length > 1 ? 's' : ''}
          </span>
          <div className="inline-flex bg-[#F5F5F4] rounded-xl p-1 border border-[#E5E5E5]">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                viewMode === 'table' ? 'bg-white text-[#0A0A0A] shadow-xs' : 'text-slate-500 hover:text-[#0A0A0A]'
              }`}
              title="Vue tableau"
            >
              <Table2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                viewMode === 'grid' ? 'bg-white text-[#0A0A0A] shadow-xs' : 'text-slate-500 hover:text-[#0A0A0A]'
              }`}
              title="Vue grille"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-12 text-center text-sm text-slate-500">
          Chargement de la flotte...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-14 text-center">
          <Wrench className="w-9 h-9 text-slate-300 mx-auto mb-3" />
          <p className="font-display font-bold text-[#0A0A0A]">Aucun véhicule trouvé</p>
          <p className="text-xs text-slate-500 mt-1">Modifiez vos filtres ou ajoutez un nouveau véhicule.</p>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden shadow-[0_2px_10px_rgba(10,10,10,0.02)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#FAF9F7] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 pl-5 pr-3">Véhicule</th>
                  <th className="py-3.5 px-3">Catégorie</th>
                  <th className="py-3.5 px-3">Agence</th>
                  <th className="py-3.5 px-3">Specs</th>
                  <th className="py-3.5 px-3">Tarif / j</th>
                  <th className="py-3.5 px-3">Statut</th>
                  <th className="py-3.5 px-2 text-center">Vedette</th>
                  <th className="py-3.5 pl-2 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0EE] text-sm">
                {filtered.map((v) => {
                  const st = VEHICLE_STATUS_STYLES[v.status] || VEHICLE_STATUS_STYLES.Disponible;
                  return (
                    <tr key={v.id} className="hover:bg-[#FAF9F7] transition-colors group">
                      <td className="py-3 pl-5 pr-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={v.image}
                            alt={v.model}
                            className="w-16 h-11 rounded-lg object-cover shrink-0 bg-slate-100 border border-[#E5E5E5]"
                          />
                          <div className="min-w-0">
                            <p className="font-display font-bold text-[#0A0A0A] text-xs sm:text-sm truncate max-w-[180px]">
                              {v.brand} {v.model}
                            </p>
                            <p className="text-[11px] text-slate-500 font-mono mt-0.5 whitespace-nowrap">
                              {v.plate} · {v.year}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-full bg-[#F5F5F4] text-xs font-semibold text-[#0A0A0A]">
                          {v.category}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs font-medium text-slate-600 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0" />
                          {v.agency}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500 whitespace-nowrap">
                        <p>{v.transmission === 'Automatique' ? 'Auto' : 'Manuelle'} · {v.fuel}</p>
                        <p className="text-[11px] text-slate-400 tabular-nums">
                          {new Intl.NumberFormat('fr-FR').format(v.mileage).replace(/\u202f|\u00a0/g, ' ')} km
                        </p>
                      </td>
                      <td className="py-3 px-3 font-display font-bold text-[#0A0A0A] text-xs sm:text-sm tabular-nums whitespace-nowrap">
                        {formatMAD(v.pricePerDay)}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <select
                          value={v.status}
                          onChange={(e) => handleQuickStatus(v, e.target.value)}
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
                          className="p-1.5 rounded-full hover:bg-[#FFF3EE] cursor-pointer transition-colors"
                          title={v.featured ? 'Retirer de la sélection' : 'Mettre en vedette'}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              v.featured ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      </td>
                      <td className="py-3 pl-2 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingVehicle(v);
                              setModalOpen(true);
                            }}
                            className="p-2 rounded-xl bg-[#F5F5F4] hover:bg-[#0A0A0A] text-slate-600 hover:text-white transition-colors cursor-pointer"
                            title="Modifier"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(v)}
                            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white transition-colors cursor-pointer"
                            title="Supprimer"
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
          {filtered.map((v) => {
            const st = VEHICLE_STATUS_STYLES[v.status] || VEHICLE_STATUS_STYLES.Disponible;
            return (
              <div
                key={v.id}
                className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden flex flex-col shadow-[0_2px_10px_rgba(10,10,10,0.02)]"
              >
                <div className="relative aspect-[16/10] bg-slate-100">
                  <img src={v.image} alt={v.model} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(v)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-sm cursor-pointer"
                  >
                    <Star className={`w-4 h-4 ${v.featured ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
                  </button>
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-[11px] font-semibold text-[#0A0A0A]">
                    {v.category}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-[#0A0A0A]">
                        {v.brand} {v.model}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono">
                        {v.plate} · {v.agency}
                      </p>
                    </div>
                    <span className="font-display font-extrabold text-base text-[#FF5A1F] tabular-nums shrink-0">
                      {formatMAD(v.pricePerDay)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F0F0EE] mt-auto">
                    <select
                      value={v.status}
                      onChange={(e) => handleQuickStatus(v, e.target.value)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 focus:outline-none cursor-pointer ${st.bg} ${st.text} ${st.ring}`}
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
                          setModalOpen(true);
                        }}
                        className="p-2 rounded-xl bg-[#F5F5F4] hover:bg-[#0A0A0A] text-slate-700 hover:text-white transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(v)}
                        className="p-2 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white transition-colors cursor-pointer"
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

      {modalOpen && (
        <VehicleFormModal
          vehicle={editingVehicle}
          onClose={() => {
            setModalOpen(false);
            setEditingVehicle(null);
          }}
          onSave={handleSave}
        />
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0A0A0A]/60 backdrop-blur-xs"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="animate-modal-in bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold text-[#0A0A0A]">
              Supprimer ce véhicule ?
            </h3>
            <p className="text-sm text-slate-600">
              Voulez-vous vraiment retirer{' '}
              <strong>{deleteTarget.brand} {deleteTarget.model}</strong> ({deleteTarget.plate})
              de votre flotte ? Cette action est immédiate.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-full border border-[#E5E5E5] text-sm font-medium text-slate-600 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
