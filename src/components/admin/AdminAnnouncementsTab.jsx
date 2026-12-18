import React, { useRef, useState } from 'react';
import {
  Megaphone,
  Plus,
  Pencil,
  Trash2,
  Pin,
  Eye,
  EyeOff,
  Upload,
  X,
  Check
} from 'lucide-react';
import { api } from '../../services/api';
import { ANNOUNCEMENT_CATEGORY_STYLES, IMAGE_PRESET_OPTIONS, formatDateFR, toInputDate } from '../../utils/format';

const CATEGORIES = ['Promotion', 'Nouveauté', 'Actualité', 'Info'];

export default function AdminAnnouncementsTab({ announcements = [], onReload, onToast }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const openNew = () =>
    setForm({
      id: null,
      title: '',
      category: 'Promotion',
      content: '',
      date: toInputDate(0),
      image: '/images/car-sport-suv.jpg',
      ctaText: 'Voir la flotte',
      ctaLink: '#flotte',
      pinned: false,
      active: true
    });

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (!file.type.startsWith('image/')) {
      onToast?.({ type: 'error', title: 'Format invalide', message: 'Choisissez JPG, PNG, WebP ou GIF.' });
      return;
    }
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      setForm((prev) => ({ ...prev, image: res.url }));
      onToast?.({ type: 'success', title: 'Image importée', message: 'Image prête pour l’annonce.' });
    } catch (err) {
      onToast?.({ type: 'error', title: 'Import échoué', message: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form?.title?.trim() || !form?.content?.trim()) return;
    setSaving(true);
    try {
      if (form.id) {
        await api.updateAnnouncement(form.id, form);
        onToast?.({ type: 'success', title: 'Annonce mise à jour', message: form.title });
      } else {
        await api.createAnnouncement(form);
        onToast?.({ type: 'success', title: 'Annonce publiée', message: form.title });
      }
      setForm(null);
      await onReload();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (item) => {
    try {
      await api.updateAnnouncement(item.id, { active: !item.active });
      await onReload();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const togglePinned = async (item) => {
    try {
      await api.updateAnnouncement(item.id, { pinned: !item.pinned });
      await onReload();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const handleDelete = async (item) => {
    try {
      await api.deleteAnnouncement(item.id);
      onToast?.({ type: 'success', title: 'Annonce supprimée', message: item.title });
      await onReload();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0A0A0A] flex items-center gap-2">
            <Megaphone className="w-4.5 h-4.5 text-[#FF5A1F]" />
            Nouvelles annonces & promotions ({announcements.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Publiez des offres spéciales, arrivages de véhicules ou actualités affichées en direct sur l’accueil.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E0440E] text-white text-xs font-semibold cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" /> Nouvelle annonce
        </button>
      </div>

      {form && (
        <form onSubmit={handleSave} className="bg-white rounded-3xl border border-[#FF5A1F]/35 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#FF5A1F]">
              {form.id ? 'Modifier l’annonce' : 'Publier une nouvelle annonce'}
            </span>
            <button type="button" onClick={() => setForm(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Titre *</label>
              <input
                type="text"
                required
                placeholder="Ex. Offre Hiver -15% sur tous les SUV"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-[#E5E5E5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Catégorie</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
            <div className="md:col-span-12">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Texte de l’annonce *</label>
              <textarea
                rows={3}
                required
                placeholder="Détaillez l’offre, les conditions ou l’actualité..."
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className="w-full rounded-xl border border-[#E5E5E5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
            <div className="md:col-span-6">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Image (Importer ou galerie)</label>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={IMAGE_PRESET_OPTIONS.some((o) => o.url === form.image) ? form.image : ''}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="flex-1 min-w-[160px] rounded-xl border border-[#E5E5E5] px-3 py-2 text-xs"
                >
                  <option value="">Sans image / Personnalisée</option>
                  {IMAGE_PRESET_OPTIONS.map((o) => (
                    <option key={o.url} value={o.url}>{o.label}</option>
                  ))}
                </select>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A0A0A] hover:bg-[#FF5A1F] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? 'Import…' : 'Importer'}
                </button>
              </div>
              {form.image && (
                <img src={form.image} alt="Aperçu" className="mt-2 h-20 w-36 object-cover rounded-xl border border-[#E5E5E5]" />
              )}
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Texte du lien</label>
              <input
                type="text"
                placeholder="Ex. Voir les offres"
                value={form.ctaText}
                onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Cible du lien</label>
              <input
                type="text"
                placeholder="#flotte ou #reclamation"
                value={form.ctaLink}
                onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
                className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F0F0EE]">
            <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-700">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.active)}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="accent-[#FF5A1F]"
                />
                Visible sur le site public
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.pinned)}
                  onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
                  className="accent-[#FF5A1F]"
                />
                Épingler « À la une »
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0A0A0A] hover:bg-[#FF5A1F] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <Check className="w-3.5 h-3.5" />
              {saving ? 'Enregistrement…' : 'Enregistrer l’annonce'}
            </button>
          </div>
        </form>
      )}

      {announcements.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E5E5E5] p-12 text-center text-sm text-slate-500">
          Aucune annonce publiée pour le moment. Cliquez sur « Nouvelle annonce ».
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {announcements.map((item) => {
            const cat = ANNOUNCEMENT_CATEGORY_STYLES[item.category] || ANNOUNCEMENT_CATEGORY_STYLES.Actualité;
            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden flex flex-col ${
                  item.active === false ? 'opacity-65' : ''
                }`}
              >
                {item.image && (
                  <div className="relative h-36 bg-slate-100">
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    {item.pinned && (
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-[#0A0A0A]/85 text-white text-[10px] font-bold inline-flex items-center gap-1">
                        <Pin className="w-3 h-3 text-[#FF7A45]" /> À la une
                      </span>
                    )}
                  </div>
                )}
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ring-1 ${cat.bg} ${cat.text} ${cat.ring}`}>
                      {item.category}
                    </span>
                    <span className="text-[11px] text-slate-400">{formatDateFR(item.date || item.createdAt)}</span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#0A0A0A]">{item.title}</h3>
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-3 flex-1">{item.content}</p>
                  <div className="mt-4 pt-3 border-t border-[#F0F0EE] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleActive(item)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                          item.active !== false
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {item.active !== false ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        {item.active !== false ? 'Visible' : 'Masquée'}
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePinned(item)}
                        className={`p-1.5 rounded-lg cursor-pointer ${
                          item.pinned ? 'bg-[#FFF3EE] text-[#FF5A1F]' : 'bg-[#F5F5F4] text-slate-400'
                        }`}
                        title="Épingler"
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setForm({ ...item })}
                        className="p-1.5 rounded-lg bg-[#F5F5F4] hover:bg-[#0A0A0A] text-slate-600 hover:text-white cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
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
    </div>
  );
}
