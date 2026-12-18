import React, { useState } from 'react';
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Phone,
  Clock,
  Plane,
  Sparkles,
  Check,
  X
} from 'lucide-react';
import { api } from '../../services/api';
import { formatMAD } from '../../utils/format';

export default function AdminAgenciesExtrasTab({ agencies, extras, onReload, onToast }) {
  // Agencies state
  const [agencyForm, setAgencyForm] = useState(null);
  const [savingAgency, setSavingAgency] = useState(false);

  // Extras state
  const [extraForm, setExtraForm] = useState(null);
  const [savingExtra, setSavingExtra] = useState(false);

  const openNewAgency = () =>
    setAgencyForm({
      id: null,
      city: '',
      name: '',
      address: '',
      phone: '',
      whatsapp: '',
      hours: '7j/7 · 08:00 - 20:00',
      airport: false
    });

  const handleSaveAgency = async (e) => {
    e.preventDefault();
    if (!agencyForm?.city?.trim()) return;
    setSavingAgency(true);
    try {
      if (agencyForm.id) {
        await api.updateAgency(agencyForm.id, agencyForm);
        onToast?.({ type: 'success', title: 'Agence mise à jour', message: `${agencyForm.city} enregistrée.` });
      } else {
        await api.createAgency(agencyForm);
        onToast?.({ type: 'success', title: 'Agence ajoutée', message: `${agencyForm.city} est en ligne.` });
      }
      setAgencyForm(null);
      await onReload();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    } finally {
      setSavingAgency(false);
    }
  };

  const handleDeleteAgency = async (ag) => {
    try {
      await api.deleteAgency(ag.id);
      onToast?.({ type: 'success', title: 'Agence supprimée', message: `${ag.city} retirée.` });
      await onReload();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const openNewExtra = () =>
    setExtraForm({ id: null, label: '', pricePerDay: 50, description: '' });

  const handleSaveExtra = async (e) => {
    e.preventDefault();
    if (!extraForm?.label?.trim()) return;
    setSavingExtra(true);
    try {
      if (extraForm.id) {
        await api.updateExtra(extraForm.id, extraForm);
        onToast?.({ type: 'success', title: 'Option mise à jour', message: extraForm.label });
      } else {
        await api.createExtra(extraForm);
        onToast?.({ type: 'success', title: 'Option ajoutée', message: extraForm.label });
      }
      setExtraForm(null);
      await onReload();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    } finally {
      setSavingExtra(false);
    }
  };

  const handleDeleteExtra = async (ext) => {
    try {
      await api.deleteExtra(ext.id);
      onToast?.({ type: 'success', title: 'Option supprimée', message: ext.label });
      await onReload();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  return (
    <div className="space-y-8">
      {/* AGENCIES CRUD */}
      <section className="bg-white rounded-3xl border border-[#E5E5E5] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0A0A0A] flex items-center gap-2">
              <MapPin className="w-4.5 h-4.5 text-[#FF5A1F]" /> Agences & Villes ({agencies.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Synchronisées avec la recherche d’accueil, les filtres véhicules et le module de réservation.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewAgency}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF5A1F] hover:bg-[#E0440E] text-white text-xs font-semibold cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" /> Nouvelle agence
          </button>
        </div>

        {agencyForm && (
          <form onSubmit={handleSaveAgency} className="rounded-2xl border border-[#FF5A1F]/30 bg-[#FFF3EE]/40 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#FF5A1F]">
                {agencyForm.id ? 'Modifier l’agence' : 'Ajouter une agence'}
              </span>
              <button type="button" onClick={() => setAgencyForm(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Ville (ex. Fès)"
                value={agencyForm.city}
                onChange={(e) => setAgencyForm({ ...agencyForm, city: e.target.value })}
                className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
              />
              <input
                type="text"
                placeholder="Nom commercial"
                value={agencyForm.name}
                onChange={(e) => setAgencyForm({ ...agencyForm, name: e.target.value })}
                className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
              />
              <input
                type="text"
                placeholder="Téléphone"
                value={agencyForm.phone}
                onChange={(e) => setAgencyForm({ ...agencyForm, phone: e.target.value })}
                className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
              />
              <input
                type="text"
                placeholder="WhatsApp (optionnel, ex. 06 77 11 52 11)"
                value={agencyForm.whatsapp || ''}
                onChange={(e) => setAgencyForm({ ...agencyForm, whatsapp: e.target.value })}
                className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#25D366]"
              />
              <input
                type="text"
                placeholder="Adresse complète"
                value={agencyForm.address}
                onChange={(e) => setAgencyForm({ ...agencyForm, address: e.target.value })}
                className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
              />
              <input
                type="text"
                placeholder="Horaires"
                value={agencyForm.hours}
                onChange={(e) => setAgencyForm({ ...agencyForm, hours: e.target.value })}
                className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(agencyForm.airport)}
                  onChange={(e) => setAgencyForm({ ...agencyForm, airport: e.target.checked })}
                  className="rounded border-slate-300 text-[#FF5A1F] focus:ring-[#FF5A1F]"
                />
                <Plane className="w-3.5 h-3.5 text-sky-600" /> Accueil / Livraison Aéroport
              </label>
              <button
                type="submit"
                disabled={savingAgency}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A0A0A] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <Check className="w-3.5 h-3.5" /> {savingAgency ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {agencies.map((ag) => (
            <div key={ag.id} className="rounded-2xl border border-[#E5E5E5] bg-[#F5F5F4]/40 p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0A0A0A]">{ag.city}</h3>
                    <p className="text-[11px] text-slate-500">{ag.name}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setAgencyForm({ ...ag })}
                      className="p-1.5 rounded-lg bg-white border border-[#E5E5E5] text-slate-600 hover:text-[#0A0A0A] cursor-pointer"
                      aria-label="Modifier"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAgency(ag)}
                      className="p-1.5 rounded-lg bg-white border border-[#E5E5E5] text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-3 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0 mt-0.5" />
                  <span>{ag.address || 'Adresse non renseignée'}</span>
                </p>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{ag.phone || '—'}</span>
                </p>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{ag.hours}</span>
                </p>
              </div>
              <div className="pt-2 border-t border-[#E5E5E5] flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#0A0A0A] tabular-nums">
                  {ag.vehicleCount ?? 0} véhicule(s)
                </span>
                {ag.airport && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-semibold">
                    <Plane className="w-3 h-3" /> Aéroport
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* EXTRAS / SERVICES & TARIFS CRUD */}
      <section className="bg-white rounded-3xl border border-[#E5E5E5] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0A0A0A] flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-[#FF5A1F]" /> Tarifs des services ajoutés ({extras.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Chaque service et tarif s’affiche <strong className="text-[#0A0A0A]">automatiquement sur le site public (#tarifs)</strong> et s’ajoute aux réservations.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewExtra}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF5A1F] hover:bg-[#E0440E] text-white text-xs font-bold cursor-pointer shrink-0 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Nouveau service / tarif
          </button>
        </div>

        {/* Quick 1-click preset pills to speed up adding services from 0 */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
            Modèles rapides :
          </span>
          {[
            { label: 'Siège bébé / enfant', pricePerDay: 40, description: 'Siège homologué installé avant votre départ.' },
            { label: '2ème conducteur', pricePerDay: 35, description: 'Ajoutez un second conducteur assuré au contrat.' },
            { label: 'Livraison aéroport / hôtel', pricePerDay: 120, description: 'Remise express des clés à l’adresse de votre choix.' },
            { label: 'GPS Maroc & Wi-Fi 4G', pricePerDay: 50, description: 'Navigation et connexion internet illimitée à bord.' },
            { label: 'Assurance zéro franchise', pricePerDay: 90, description: 'Protection complète sans avance de franchise.' }
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setExtraForm({ id: null, ...preset })}
              className="px-3 py-1 rounded-full border border-[#E5E5E5] bg-[#F5F5F4] hover:border-[#FF5A1F] hover:bg-[#FFF3EE] hover:text-[#E0440E] text-[11px] font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              + {preset.label}
            </button>
          ))}
        </div>

        {extraForm && (
          <form onSubmit={handleSaveExtra} className="rounded-2xl border border-[#FF5A1F]/30 bg-[#FFF3EE]/40 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#FF5A1F]">
                {extraForm.id ? 'Modifier l’option' : 'Ajouter une option'}
              </span>
              <button type="button" onClick={() => setExtraForm(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="text"
                required
                placeholder="Nom (ex. Chaînes neige)"
                value={extraForm.label}
                onChange={(e) => setExtraForm({ ...extraForm, label: e.target.value })}
                className="sm:col-span-4 rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
              />
              <input
                type="number"
                required
                min="0"
                placeholder="Tarif / jour (MAD)"
                value={extraForm.pricePerDay}
                onChange={(e) => setExtraForm({ ...extraForm, pricePerDay: e.target.value })}
                className="sm:col-span-2 rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#FF5A1F]"
              />
              <input
                type="text"
                placeholder="Courte description"
                value={extraForm.description}
                onChange={(e) => setExtraForm({ ...extraForm, description: e.target.value })}
                className="sm:col-span-6 rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingExtra}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A0A0A] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <Check className="w-3.5 h-3.5" /> {savingExtra ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {extras.map((ext) => (
            <div key={ext.id} className="rounded-2xl border border-[#E5E5E5] bg-[#F5F5F4]/40 p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-[#0A0A0A] truncate">{ext.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{ext.description || 'Option additionnelle'}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-3 py-1 rounded-full bg-white border border-[#E5E5E5] text-xs font-extrabold text-[#FF5A1F] tabular-nums">
                  +{formatMAD(ext.pricePerDay)}/j
                </span>
                <button
                  type="button"
                  onClick={() => setExtraForm({ ...ext })}
                  className="p-1.5 rounded-lg bg-white border border-[#E5E5E5] text-slate-600 hover:text-[#0A0A0A] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteExtra(ext)}
                  className="p-1.5 rounded-lg bg-white border border-[#E5E5E5] text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
