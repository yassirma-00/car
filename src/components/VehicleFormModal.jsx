import React, { useEffect, useRef, useState } from 'react';
import { X, Check, Image as ImageIcon, Upload } from 'lucide-react';
import { CITIES, IMAGE_PRESET_OPTIONS } from '../utils/format';
import { api } from '../services/api';

export default function VehicleFormModal({ vehicle, agencyCities, onClose, onSave }) {
  const citiesList = Array.isArray(agencyCities) && agencyCities.length ? agencyCities : CITIES;
  const isEditing = Boolean(vehicle);
  const initialAgency =
    vehicle?.agency && citiesList.includes(vehicle.agency)
      ? vehicle.agency
      : citiesList[0] || vehicle?.agency || '';
  const [form, setForm] = useState({
    brand: vehicle?.brand || '',
    model: vehicle?.model || '',
    year: vehicle?.year || 2025,
    plate: vehicle?.plate || '',
    category: vehicle?.category || 'SUV',
    agency: initialAgency,
    transmission: vehicle?.transmission || 'Automatique',
    fuel: vehicle?.fuel || 'Diesel',
    seats: vehicle?.seats || 5,
    luggage: vehicle?.luggage || 3,
    doors: vehicle?.doors || 5,
    pricePerDay: vehicle?.pricePerDay || 650,
    mileage: vehicle?.mileage || 12000,
    color: vehicle?.color || 'Noir Obsidienne',
    status: vehicle?.status || 'Disponible',
    featured: vehicle?.featured || false,
    image: vehicle?.image || IMAGE_PRESET_OPTIONS[2].url,
    description: vehicle?.description || '',
    featuresText: (vehicle?.features || ['Climatisation auto', 'Apple CarPlay', 'Caméra de recul', 'Régulateur de vitesse']).join(', ')
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (citiesList.length && !citiesList.includes(form.agency)) {
      setForm((p) => ({ ...p, agency: citiesList[0] }));
    }
  }, [citiesList, form.agency]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (!file.type.startsWith('image/')) {
      setError('Veuillez choisir un fichier image (JPG, PNG, WebP ou GIF).');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('L’image dépasse la limite maximale de 8 Mo.');
      return;
    }
    setError('');
    setUploading(true);
    try {
      const result = await api.uploadImage(file);
      setField('image', result.url);
    } catch (err) {
      setError(err.message || 'Échec de l’import de l’image.');
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.brand.trim() || !form.model.trim() || !form.pricePerDay) {
      setError('Veuillez renseigner la marque, le modèle et le tarif journalier.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        year: Number(form.year),
        seats: Number(form.seats),
        luggage: Number(form.luggage),
        doors: Number(form.doors),
        pricePerDay: Number(form.pricePerDay),
        mileage: Number(form.mileage),
        features: form.featuresText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      };
      delete payload.featuresText;
      await onSave(payload);
    } catch (err) {
      setError(err.message || 'Erreur lors de l’enregistrement.');
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6 bg-[#0A0A0A]/60 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-3xl bg-white rounded-[26px] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0A0A0A]">
              {isEditing ? `Modifier · ${vehicle.brand} ${vehicle.model}` : 'Ajouter un nouveau véhicule'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Les modifications sont immédiatement visibles sur le site public.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-[#F5F5F4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Marque *</label>
              <input
                type="text"
                placeholder="Ex. Porsche"
                value={form.brand}
                onChange={(e) => setField('brand', e.target.value)}
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Modèle *</label>
              <input
                type="text"
                placeholder="Ex. Macan GTS"
                value={form.model}
                onChange={(e) => setField('model', e.target.value)}
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Immatriculation</label>
              <input
                type="text"
                placeholder="48210-B-26"
                value={form.plate}
                onChange={(e) => setField('plate', e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
          </div>

          {/* Classification */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Catégorie</label>
              <select
                value={form.category}
                onChange={(e) => setField('category', e.target.value)}
                className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
              >
                {['Citadine', 'SUV', 'Berline', '4x4', 'Luxe'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Agence</label>
              <select
                value={form.agency}
                onChange={(e) => setField('agency', e.target.value)}
                className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
              >
                {citiesList.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Statut</label>
              <select
                value={form.status}
                onChange={(e) => setField('status', e.target.value)}
                className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
              >
                {['Disponible', 'Louée', 'Maintenance'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tarif / jour (MAD) *</label>
              <input
                type="number"
                min="100"
                step="10"
                value={form.pricePerDay}
                onChange={(e) => setField('pricePerDay', e.target.value)}
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm font-semibold tabular-nums focus:outline-none focus:border-[#FF5A1F]"
                required
              />
            </div>
          </div>

          {/* Tech Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Année</label>
              <input
                type="number"
                value={form.year}
                onChange={(e) => setField('year', e.target.value)}
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Boîte</label>
              <select
                value={form.transmission}
                onChange={(e) => setField('transmission', e.target.value)}
                className="w-full rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-2 text-sm"
              >
                <option value="Automatique">Automatique</option>
                <option value="Manuelle">Manuelle</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Énergie</label>
              <select
                value={form.fuel}
                onChange={(e) => setField('fuel', e.target.value)}
                className="w-full rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-2 text-sm"
              >
                <option value="Diesel">Diesel</option>
                <option value="Essence">Essence</option>
                <option value="Hybride">Hybride</option>
                <option value="Électrique">Électrique</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Places</label>
              <input
                type="number"
                min="2"
                max="9"
                value={form.seats}
                onChange={(e) => setField('seats', e.target.value)}
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Km compteur</label>
              <input
                type="number"
                min="0"
                step="500"
                value={form.mileage}
                onChange={(e) => setField('mileage', e.target.value)}
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          {/* Image Picker & Upload */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <ImageIcon className="w-3.5 h-3.5 text-[#FF5A1F]" /> Photo du véhicule
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0A0A0A] hover:bg-[#FF5A1F] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Import en cours…' : 'Importer une image'}
              </button>
            </div>

            {/* Active preview */}
            {form.image && (
              <div className="mb-3 flex items-center gap-3 p-2.5 rounded-2xl border border-[#E5E5E5] bg-[#F5F5F4]/60">
                <img
                  src={form.image}
                  alt="Aperçu véhicule"
                  className="w-24 h-16 rounded-xl object-cover shrink-0 border border-[#E5E5E5]"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#0A0A0A]">
                    {form.image.startsWith('/uploads/')
                      ? 'Image importée depuis votre appareil'
                      : IMAGE_PRESET_OPTIONS.find((p) => p.url === form.image)?.label || 'Photo sélectionnée'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Formats acceptés : JPG, PNG, WebP ou GIF (max 8 Mo)
                  </p>
                </div>
              </div>
            )}

            <p className="text-[11px] font-medium text-slate-500 mb-1.5">
              Ou choisir dans la galerie rapide :
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {IMAGE_PRESET_OPTIONS.map((preset) => {
                const selected = form.image === preset.url;
                return (
                  <button
                    type="button"
                    key={preset.url}
                    onClick={() => setField('image', preset.url)}
                    className={`relative rounded-xl overflow-hidden aspect-[16/10] border-2 transition-all cursor-pointer ${
                      selected ? 'border-[#FF5A1F] ring-2 ring-[#FF5A1F]/30' : 'border-transparent hover:border-slate-300'
                    }`}
                    title={preset.label}
                  >
                    <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                    {selected && (
                      <div className="absolute inset-0 bg-[#FF5A1F]/25 flex items-center justify-center">
                        <span className="w-6 h-6 rounded-full bg-[#FF5A1F] text-white flex items-center justify-center shadow">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description & Features */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setField('description', e.target.value)}
                placeholder="Points forts du véhicule..."
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm resize-none focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Équipements (séparés par virgules)
                </label>
                <input
                  type="text"
                  value={form.featuresText}
                  onChange={(e) => setField('featuresText', e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setField('featured', e.target.checked)}
                  className="w-4 h-4 rounded accent-[#FF5A1F]"
                />
                <span className="text-xs font-semibold text-[#0A0A0A]">
                  Mettre en avant (« Coup de cœur » sur l’accueil)
                </span>
              </label>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#F0F0EE]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-[#E5E5E5] text-sm font-medium text-slate-600 hover:bg-[#F5F5F4] cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-full bg-[#FF5A1F] hover:bg-[#E0440E] disabled:opacity-60 text-white text-sm font-semibold shadow-sm cursor-pointer"
            >
              {saving ? 'Enregistrement...' : isEditing ? 'Enregistrer les modifications' : 'Ajouter à la flotte'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
