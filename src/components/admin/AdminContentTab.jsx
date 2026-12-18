import React, { useEffect, useRef, useState } from 'react';
import {
  Save,
  Plus,
  Trash2,
  Star,
  Sparkles,
  LayoutTemplate,
  MessageSquareQuote,
  HelpCircle,
  ExternalLink,
  Image as ImageIcon,
  Eye,
  EyeOff,
  Upload
} from 'lucide-react';
import { IMAGE_PRESET_OPTIONS } from '../../utils/format';
import { api } from '../../services/api';

const HERO_IMAGE_OPTIONS = [
  { label: 'Atlas au coucher du soleil (Défaut)', url: '/images/hero-atlas.jpg' },
  ...IMAGE_PRESET_OPTIONS
];

const SUBTABS = [
  { id: 'hero', label: 'Identité & Hero', icon: Sparkles },
  { id: 'sections', label: 'Avantages & Étapes', icon: LayoutTemplate },
  { id: 'testimonials', label: 'Témoignages', icon: MessageSquareQuote },
  { id: 'faq', label: 'FAQ', icon: HelpCircle }
];

export default function AdminContentTab({ settings, onSaveSettings, onToast }) {
  const [subTab, setSubTab] = useState('hero');
  const [draft, setDraft] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const heroFileRef = useRef(null);
  const logoFileRef = useRef(null);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (!file.type.startsWith('image/')) {
      onToast?.({ type: 'error', title: 'Format invalide', message: 'Choisissez une image JPG, PNG, WebP ou GIF.' });
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      onToast?.({ type: 'error', title: 'Fichier trop lourd', message: 'Taille maximale autorisée : 8 Mo.' });
      return;
    }
    setUploadingLogo(true);
    try {
      const result = await api.uploadImage(file);
      const nextDraft = { ...(draft || {}), logoUrl: result.url };
      setDraft(nextDraft);
      // Immediately persist & broadcast so the logo updates automatically across the site!
      await onSaveSettings(nextDraft, {
        title: 'Logo appliqué en direct !',
        message: 'Votre nouveau logo est immédiatement visible sur tout le site.'
      });
    } catch (err) {
      onToast?.({ type: 'error', title: 'Import échoué', message: err.message });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleRemoveLogo = async () => {
    const nextDraft = { ...(draft || {}), logoUrl: '' };
    setDraft(nextDraft);
    try {
      await onSaveSettings(nextDraft, {
        title: 'Logo retiré',
        message: 'Le logo par défaut est rétabli automatiquement sur tout le site.'
      });
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const handleHeroUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (!file.type.startsWith('image/')) {
      onToast?.({ type: 'error', title: 'Format invalide', message: 'Choisissez un fichier JPG, PNG, WebP ou GIF.' });
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      onToast?.({ type: 'error', title: 'Fichier trop lourd', message: 'Taille maximale autorisée : 8 Mo.' });
      return;
    }
    setUploadingHero(true);
    try {
      const result = await api.uploadImage(file);
      const nextDraft = {
        ...(draft || {}),
        hero: { ...(draft?.hero || {}), image: result.url }
      };
      setDraft(nextDraft);
      await onSaveSettings(nextDraft, {
        title: 'Image Hero appliquée en direct !',
        message: 'La nouvelle bannière est immédiatement visible sur la page d’accueil.'
      });
    } catch (err) {
      onToast?.({ type: 'error', title: 'Import échoué', message: err.message });
    } finally {
      setUploadingHero(false);
    }
  };

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  if (!draft) {
    return (
      <div className="bg-white rounded-3xl border border-[#E5E5E5] p-12 text-center text-sm text-slate-500">
        Chargement du contenu du site…
      </div>
    );
  }

  const updateField = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));
  const updateHero = (key, value) =>
    setDraft((prev) => ({ ...prev, hero: { ...(prev.hero || {}), [key]: value } }));

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings(draft);
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  // List helpers
  const updateBenefit = (idx, key, value) => {
    const next = [...(draft.benefits || [])];
    next[idx] = { ...next[idx], [key]: value };
    updateField('benefits', next);
  };
  const addBenefit = () => {
    updateField('benefits', [
      ...(draft.benefits || []),
      { id: `ben-${Date.now()}`, title: 'Nouvel avantage', desc: 'Décrivez votre engagement.' }
    ]);
  };
  const removeBenefit = (idx) => {
    updateField('benefits', (draft.benefits || []).filter((_, i) => i !== idx));
  };

  const updateStep = (idx, key, value) => {
    const next = [...(draft.steps || [])];
    next[idx] = { ...next[idx], [key]: value };
    updateField('steps', next);
  };
  const addStep = () => {
    const n = (draft.steps || []).length + 1;
    updateField('steps', [
      ...(draft.steps || []),
      { id: `step-${Date.now()}`, step: String(n).padStart(2, '0'), title: 'Nouvelle étape', desc: 'Description de l’étape.' }
    ]);
  };
  const removeStep = (idx) => {
    updateField('steps', (draft.steps || []).filter((_, i) => i !== idx));
  };

  const updateTestimonial = (idx, key, value) => {
    const next = [...(draft.testimonials || [])];
    next[idx] = { ...next[idx], [key]: value };
    updateField('testimonials', next);
  };
  const addTestimonial = () => {
    updateField('testimonials', [
      {
        id: `test-${Date.now()}`,
        name: 'Nouveau client',
        city: 'Casablanca',
        car: 'Véhicule premium',
        rating: 5,
        text: 'Excellente expérience avec notre agence.'
      },
      ...(draft.testimonials || [])
    ]);
  };
  const removeTestimonial = (idx) => {
    updateField('testimonials', (draft.testimonials || []).filter((_, i) => i !== idx));
  };

  const updateFaq = (idx, key, value) => {
    const next = [...(draft.faq || [])];
    next[idx] = { ...next[idx], [key]: value };
    updateField('faq', next);
  };
  const addFaq = () => {
    updateField('faq', [
      ...(draft.faq || []),
      { id: `faq-${Date.now()}`, q: 'Nouvelle question ?', a: 'Rédigez votre réponse ici.' }
    ]);
  };
  const removeFaq = (idx) => {
    updateField('faq', (draft.faq || []).filter((_, i) => i !== idx));
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Sub-navigation + Sticky Save Bar */}
      <div className="bg-white rounded-2xl border border-[#E5E5E5] p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-[0_2px_10px_rgba(10,10,10,0.02)]">
        <div className="flex flex-wrap gap-1.5">
          {SUBTABS.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0A0A0A] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-[#F5F5F4]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#FF7A45]' : 'text-slate-400'}`} />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-xs font-semibold text-slate-700 hover:bg-[#F5F5F4] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Prévisualiser
          </a>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#FF5A1F] hover:bg-[#E0440E] text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Enregistrement…' : 'Publier les modifications'}
          </button>
        </div>
      </div>

      {/* SUBTAB 1: GENERAL & HERO */}
      {subTab === 'hero' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-6 space-y-6">
            {/* Identity & Contact */}
            <div className="bg-white rounded-3xl border border-[#E5E5E5] p-6 space-y-5">
              <h3 className="font-display text-base font-bold text-[#0A0A0A]">
                Identité, Logo & Coordonnées
              </h3>

              {/* Logo Uploader */}
              <div className="rounded-2xl border border-[#E5E5E5] bg-[#F5F5F4]/70 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-[#E5E5E5] flex items-center justify-center overflow-hidden shadow-xs">
                    {draft.logoUrl ? (
                      <img
                        src={draft.logoUrl}
                        alt="Logo du site"
                        className="w-full h-full object-contain p-1.5"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-[#0A0A0A] text-white flex items-center justify-center">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-[#0A0A0A] border border-white/10 hidden sm:flex items-center justify-center overflow-hidden">
                    {draft.logoUrl ? (
                      <img
                        src={draft.logoUrl}
                        alt="Aperçu fond sombre"
                        className="w-full h-full object-contain p-1"
                      />
                    ) : (
                      <span className="text-[10px] font-bold text-[#FF5A1F]">Logo</span>
                    )}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#0A0A0A]">Logo du site</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                    Importez votre logo (PNG transparent recommandé, JPG ou WebP — max 8 Mo). Il est <strong className="text-emerald-700">enregistré et appliqué automatiquement</strong> sur tout le site dès l’import.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-2.5">
                    <input
                      ref={logoFileRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingLogo}
                      onClick={() => logoFileRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A0A0A] hover:bg-[#FF5A1F] text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingLogo
                        ? 'Application en cours…'
                        : draft.logoUrl
                        ? 'Changer le logo'
                        : 'Importer un logo'}
                    </button>
                    {draft.logoUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#E5E5E5] bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-xs font-semibold text-slate-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Retirer
                      </button>
                    )}
                    {draft.logoUrl && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Actif sur le site
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Nom du site</label>
                  <input
                    type="text"
                    value={draft.siteName || ''}
                    onChange={(e) => updateField('siteName', e.target.value)}
                    className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Slogan / Sous-titre logo</label>
                  <input
                    type="text"
                    value={draft.tagline || ''}
                    onChange={(e) => updateField('tagline', e.target.value)}
                    className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Téléphone principal</label>
                  <input
                    type="text"
                    value={draft.phone || ''}
                    onChange={(e) => updateField('phone', e.target.value)}
                    className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Numéro WhatsApp</label>
                  <input
                    type="text"
                    placeholder="06 77 11 52 11"
                    value={draft.whatsapp || ''}
                    onChange={(e) => updateField('whatsapp', e.target.value)}
                    className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#25D366]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Email de contact</label>
                  <input
                    type="email"
                    value={draft.email || ''}
                    onChange={(e) => updateField('email', e.target.value)}
                    className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Adresse du siège</label>
                  <input
                    type="text"
                    value={draft.address || ''}
                    onChange={(e) => updateField('address', e.target.value)}
                    className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Horaires d’ouverture</label>
                  <input
                    type="text"
                    value={draft.hours || ''}
                    onChange={(e) => updateField('hours', e.target.value)}
                    className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Message d’annonce / Promo</label>
                  <input
                    type="text"
                    value={draft.announcement || ''}
                    onChange={(e) => updateField('announcement', e.target.value)}
                    placeholder="Ex. -15% ce week-end !"
                    className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Texte de présentation (Pied de page)</label>
                  <textarea
                    rows={2}
                    value={draft.footerNote || ''}
                    onChange={(e) => updateField('footerNote', e.target.value)}
                    className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
              </div>
            </div>

            {/* Visibility toggles */}
            <div className="bg-white rounded-3xl border border-[#E5E5E5] p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-[#0A0A0A]">
                Visibilité des sections
              </h3>
              <p className="text-xs text-slate-500">
                Activez ou masquez instantanément les blocs de la page d’accueil.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                {[
                  { key: 'showAnnouncements', label: 'Annonces' },
                  { key: 'showAgencies', label: 'Agences' },
                  { key: 'showComplaints', label: 'Réclamation' },
                  { key: 'showTestimonials', label: 'Témoignages' },
                  { key: 'showFaq', label: 'FAQ' }
                ].map((item) => {
                  const enabled = draft[item.key] !== false;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => updateField(item.key, !enabled)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        enabled
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-slate-50 border-[#E5E5E5] text-slate-500'
                      }`}
                    >
                      <span>{item.label}</span>
                      {enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Hero Editor */}
          <div className="xl:col-span-6 bg-white rounded-3xl border border-[#E5E5E5] p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#0A0A0A]">
              Bannière d’accueil (Hero)
            </h3>

            {/* Live mini preview */}
            <div className="relative rounded-2xl overflow-hidden h-40 bg-[#0A0A0A]">
              <img
                src={draft.hero?.image || '/images/hero-atlas.jpg'}
                alt="Aperçu hero"
                className="w-full h-full object-cover opacity-70"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/90 to-[#0A0A0A]/25 p-5 flex flex-col justify-end">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF7A45]">
                  {draft.announcement || draft.hero?.badge}
                </span>
                <p className="font-display text-lg font-extrabold text-white leading-tight mt-0.5">
                  {draft.hero?.titleLine1}{' '}
                  <span className="text-[#FF7A45]">{draft.hero?.titleAccent}</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Badge au-dessus du titre</label>
                <input
                  type="text"
                  value={draft.hero?.badge || ''}
                  onChange={(e) => updateHero('badge', e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Titre — Ligne 1</label>
                <input
                  type="text"
                  value={draft.hero?.titleLine1 || ''}
                  onChange={(e) => updateHero('titleLine1', e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Titre — Texte accentué (cuivre)</label>
                <input
                  type="text"
                  value={draft.hero?.titleAccent || ''}
                  onChange={(e) => updateHero('titleAccent', e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Sous-titre d’accroche</label>
                <textarea
                  rows={2}
                  value={draft.hero?.subtitle || ''}
                  onChange={(e) => updateHero('subtitle', e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Bouton principal</label>
                <input
                  type="text"
                  value={draft.hero?.ctaText || ''}
                  onChange={(e) => updateHero('ctaText', e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Bouton secondaire</label>
                <input
                  type="text"
                  value={draft.hero?.secondaryCtaText || ''}
                  onChange={(e) => updateHero('secondaryCtaText', e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Note affichée (ex. 4.9)</label>
                <input
                  type="text"
                  value={draft.hero?.ratingValue || ''}
                  onChange={(e) => updateHero('ratingValue', e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Légende avis</label>
                <input
                  type="text"
                  value={draft.hero?.ratingLabel || ''}
                  onChange={(e) => updateHero('ratingLabel', e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 mb-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-[#FF5A1F]" /> Image de fond (Importer ou galerie)
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <select
                    value={HERO_IMAGE_OPTIONS.some((o) => o.url === draft.hero?.image) ? draft.hero?.image : ''}
                    onChange={(e) => e.target.value && updateHero('image', e.target.value)}
                    className="flex-1 rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 px-3 py-2.5 text-xs focus:outline-none focus:border-[#FF5A1F]"
                  >
                    <option value="">
                      {draft.hero?.image?.startsWith('/uploads/')
                        ? 'Image importée personnalisée'
                        : 'Choisir dans la galerie…'}
                    </option>
                    {HERO_IMAGE_OPTIONS.map((o) => (
                      <option key={o.url} value={o.url}>{o.label}</option>
                    ))}
                  </select>
                  <input
                    ref={heroFileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleHeroUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => heroFileRef.current?.click()}
                    disabled={uploadingHero}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A0A0A] hover:bg-[#FF5A1F] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingHero ? 'Import en cours…' : 'Importer une image'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: BENEFITS, STEPS & BANNER */}
      {subTab === 'sections' && (
        <div className="space-y-6">
          {/* Benefits */}
          <div className="bg-white rounded-3xl border border-[#E5E5E5] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-[#0A0A0A]">
                  Nos engagements / Avantages ({(draft.benefits || []).length})
                </h3>
                <p className="text-xs text-slate-500">Cartes affichées dans la section sombre « L’engagement ».</p>
              </div>
              <button
                type="button"
                onClick={addBenefit}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A0A0A] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Ajouter
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(draft.benefits || []).map((b, i) => (
                <div key={b.id || i} className="rounded-2xl border border-[#E5E5E5] bg-[#F5F5F4]/40 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF5A1F]">
                      Avantage {i + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeBenefit(i)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={b.title || ''}
                    onChange={(e) => updateBenefit(i, 'title', e.target.value)}
                    placeholder="Titre"
                    className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm font-semibold focus:outline-none focus:border-[#FF5A1F]"
                  />
                  <textarea
                    rows={2}
                    value={b.desc || ''}
                    onChange={(e) => updateBenefit(i, 'desc', e.target.value)}
                    placeholder="Description"
                    className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs text-slate-600 focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Steps */}
          <div className="bg-white rounded-3xl border border-[#E5E5E5] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-[#0A0A0A]">
                  Étapes de location ({(draft.steps || []).length})
                </h3>
                <p className="text-xs text-slate-500">Section « Prenez la route en 3 étapes ».</p>
              </div>
              <button
                type="button"
                onClick={addStep}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A0A0A] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Ajouter
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(draft.steps || []).map((s, i) => (
                <div key={s.id || i} className="rounded-2xl border border-[#E5E5E5] bg-[#F5F5F4]/40 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={s.step || ''}
                      onChange={(e) => updateStep(i, 'step', e.target.value)}
                      className="w-12 rounded-lg border border-[#E5E5E5] bg-white px-2 py-1 text-xs font-bold text-center"
                    />
                    <button
                      type="button"
                      onClick={() => removeStep(i)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={s.title || ''}
                    onChange={(e) => updateStep(i, 'title', e.target.value)}
                    className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm font-semibold focus:outline-none focus:border-[#FF5A1F]"
                  />
                  <textarea
                    rows={2}
                    value={s.desc || ''}
                    onChange={(e) => updateStep(i, 'desc', e.target.value)}
                    className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs text-slate-600 focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: TESTIMONIALS */}
      {subTab === 'testimonials' && (
        <div className="bg-white rounded-3xl border border-[#E5E5E5] p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-[#0A0A0A]">
                Témoignages clients ({(draft.testimonials || []).length})
              </h3>
              <p className="text-xs text-slate-500">Gérez les avis affichés publiquement sur le site.</p>
            </div>
            <button
              type="button"
              onClick={addTestimonial}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A0A0A] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Ajouter un avis
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(draft.testimonials || []).map((t, i) => (
              <div key={t.id || i} className="rounded-2xl border border-[#E5E5E5] bg-[#F5F5F4]/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => updateTestimonial(i, 'rating', s)}
                        className="cursor-pointer"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            s <= (t.rating || 5)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeTestimonial(i)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={t.text || ''}
                  onChange={(e) => updateTestimonial(i, 'text', e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-[#FF5A1F]"
                  placeholder="Texte de l’avis"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={t.name || ''}
                    onChange={(e) => updateTestimonial(i, 'name', e.target.value)}
                    placeholder="Nom"
                    className="rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={t.city || ''}
                    onChange={(e) => updateTestimonial(i, 'city', e.target.value)}
                    placeholder="Ville"
                    className="rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={t.car || ''}
                    onChange={(e) => updateTestimonial(i, 'car', e.target.value)}
                    placeholder="Véhicule"
                    className="rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 4: FAQ */}
      {subTab === 'faq' && (
        <div className="bg-white rounded-3xl border border-[#E5E5E5] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-[#0A0A0A]">
                Questions fréquentes ({(draft.faq || []).length})
              </h3>
              <p className="text-xs text-slate-500">Modifiez, ajoutez ou supprimez les entrées de l’accordéon FAQ.</p>
            </div>
            <button
              type="button"
              onClick={addFaq}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A0A0A] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Ajouter une question
            </button>
          </div>
          <div className="space-y-3">
            {(draft.faq || []).map((f, i) => (
              <div key={f.id || i} className="rounded-2xl border border-[#E5E5E5] bg-[#F5F5F4]/40 p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#0A0A0A] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <input
                    type="text"
                    value={f.q || ''}
                    onChange={(e) => updateFaq(i, 'q', e.target.value)}
                    placeholder="Question"
                    className="flex-1 rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-sm font-semibold focus:outline-none focus:border-[#FF5A1F]"
                  />
                  <button
                    type="button"
                    onClick={() => removeFaq(i)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={f.a || ''}
                  onChange={(e) => updateFaq(i, 'a', e.target.value)}
                  placeholder="Réponse complète"
                  className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs text-slate-600 focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}
