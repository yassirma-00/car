import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { CITIES, calcDaysBetween, formatMAD, toInputDate } from '../utils/format';
import DateField from './DateField';

export default function ManualBookingModal({
  vehicles = [],
  extrasCatalog = [],
  agencyCities,
  onClose,
  onCreate
}) {
  const citiesList = Array.isArray(agencyCities) && agencyCities.length ? agencyCities : CITIES;
  const initialAgency =
    vehicles[0]?.agency && citiesList.includes(vehicles[0].agency)
      ? vehicles[0].agency
      : citiesList[0] || '';
  const [form, setForm] = useState({
    vehicleId: vehicles[0]?.id || '',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    licenseNumber: '',
    pickupAgency: initialAgency,
    startDate: toInputDate(0),
    endDate: toInputDate(3),
    status: 'Confirmée',
    extras: [],
    notes: ''
  });

  useEffect(() => {
    if (citiesList.length && !citiesList.includes(form.pickupAgency)) {
      setForm((p) => ({ ...p, pickupAgency: citiesList[0] }));
    }
  }, [citiesList, form.pickupAgency]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === form.vehicleId),
    [vehicles, form.vehicleId]
  );

  const days = calcDaysBetween(form.startDate, form.endDate);
  const totalPrice = useMemo(() => {
    if (!selectedVehicle) return 0;
    const base = selectedVehicle.pricePerDay * days;
    const ext = form.extras.reduce((sum, id) => {
      const e = extrasCatalog.find((x) => x.id === id);
      return sum + (e ? e.pricePerDay * days : 0);
    }, 0);
    return base + ext;
  }, [selectedVehicle, form.extras, extrasCatalog, days]);

  const toggleExtra = (id) =>
    setForm((prev) => ({
      ...prev,
      extras: prev.extras.includes(id)
        ? prev.extras.filter((x) => x !== id)
        : [...prev.extras, id]
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.vehicleId || !form.customerName.trim() || !form.customerPhone.trim()) {
      setError('Veuillez sélectionner un véhicule et renseigner le client.');
      return;
    }
    setSubmitting(true);
    try {
      await onCreate(form);
    } catch (err) {
      setError(err.message || 'Erreur lors de la création.');
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6 bg-[#0A0A0A]/60 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-2xl bg-white rounded-[26px] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0A0A0A]">
              Nouvelle réservation comptoir
            </h2>
            <p className="text-xs text-slate-500">Enregistrer un dossier client par téléphone ou en agence.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-slate-500 hover:bg-[#F5F5F4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Véhicule *</label>
              <select
                value={form.vehicleId}
                onChange={(e) => {
                  const v = vehicles.find((item) => item.id === e.target.value);
                  setForm((p) => ({
                    ...p,
                    vehicleId: e.target.value,
                    pickupAgency: v ? v.agency : p.pickupAgency
                  }));
                }}
                className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.brand} {v.model} ({v.status}) — {v.pricePerDay} MAD/j
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Statut initial</label>
              <select
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
              >
                <option value="En attente">En attente</option>
                <option value="Confirmée">Confirmée</option>
                <option value="En cours">En cours (passe véhicule en Louée)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Agence</label>
              <select
                value={form.pickupAgency}
                onChange={(e) => setForm((p) => ({ ...p, pickupAgency: e.target.value }))}
                className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
              >
                {citiesList.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Début</label>
              <DateField
                value={form.startDate}
                bookedRanges={selectedVehicle?.bookedRanges || []}
                rangeStart={form.startDate}
                rangeEnd={form.endDate}
                onChange={(val) =>
                  setForm((p) => ({
                    ...p,
                    startDate: val,
                    endDate: val && p.endDate && val > p.endDate ? val : p.endDate
                  }))
                }
                className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fin</label>
              <DateField
                min={form.startDate}
                value={form.endDate}
                bookedRanges={selectedVehicle?.bookedRanges || []}
                rangeStart={form.startDate}
                rangeEnd={form.endDate}
                onChange={(val) => setForm((p) => ({ ...p, endDate: val }))}
                className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nom client *</label>
              <input
                type="text"
                value={form.customerName}
                onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))}
                placeholder="Ex. Amine Benali"
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Téléphone *</label>
              <input
                type="tel"
                value={form.customerPhone}
                onChange={(e) => setForm((p) => ({ ...p, customerPhone: e.target.value }))}
                placeholder="+212 6 61 00 00 00"
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={form.customerEmail}
                onChange={(e) => setForm((p) => ({ ...p, customerEmail: e.target.value }))}
                placeholder="client@exemple.ma"
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">N° Permis</label>
              <input
                type="text"
                value={form.licenseNumber}
                onChange={(e) => setForm((p) => ({ ...p, licenseNumber: e.target.value }))}
                placeholder="BM-204910"
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 mb-2">Options</p>
            <div className="flex flex-wrap gap-2">
              {extrasCatalog.map((ext) => {
                const active = form.extras.includes(ext.id);
                return (
                  <button
                    type="button"
                    key={ext.id}
                    onClick={() => toggleExtra(ext.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#FFF3EE] border-[#FF5A1F] text-[#E0440E]'
                        : 'bg-white border-[#E5E5E5] text-slate-600 hover:bg-[#F5F5F4]'
                    }`}
                  >
                    {ext.label} (+{ext.pricePerDay} MAD/j)
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm resize-none"
              placeholder="Observations particulières..."
            />
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-[#F0F0EE]">
            <div>
              <p className="text-[11px] text-slate-500">Estimation ({days} jour{days > 1 ? 's' : ''})</p>
              <p className="font-display text-xl font-extrabold text-[#FF5A1F] tabular-nums">
                {formatMAD(totalPrice)}
              </p>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-full border border-[#E5E5E5] text-sm font-medium text-slate-600 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-full bg-[#FF5A1F] hover:bg-[#E0440E] text-white text-sm font-semibold cursor-pointer"
              >
                {submitting ? 'Création...' : 'Créer le dossier'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
