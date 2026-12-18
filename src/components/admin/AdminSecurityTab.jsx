import React, { useState } from 'react';
import {
  ShieldCheck,
  Download,
  RotateCcw,
  Eye,
  EyeOff,
  Save,
  Database
} from 'lucide-react';
import { api, setStoredToken } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function AdminSecurityTab({ onResetSettings, onToast }) {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newEmail, setNewEmail] = useState(user?.email || '');
  const [newPassword, setNewPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleUpdateCredentials = async (e) => {
    e.preventDefault();
    if (!currentPassword) {
      onToast?.({ type: 'error', title: 'Mot de passe requis', message: 'Saisissez votre mot de passe actuel.' });
      return;
    }
    setSaving(true);
    try {
      const res = await api.updateCredentials({
        currentPassword,
        newEmail: newEmail.trim(),
        newPassword: newPassword.trim()
      });
      if (res.token) setStoredToken(res.token, true);
      setCurrentPassword('');
      setNewPassword('');
      onToast?.({
        type: 'success',
        title: 'Identifiants mis à jour',
        message: `Compte admin configuré sur ${res.user?.email}.`
      });
    } catch (err) {
      onToast?.({ type: 'error', title: 'Échec', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleBackup = async () => {
    setExporting(true);
    try {
      const blob = await api.exportBackup();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `atlasdrive-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      onToast?.({ type: 'success', title: 'Sauvegarde exportée', message: 'Fichier JSON téléchargé.' });
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur export', message: err.message });
    } finally {
      setExporting(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      await onResetSettings();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Credentials form */}
      <form
        onSubmit={handleUpdateCredentials}
        className="lg:col-span-7 bg-white rounded-3xl border border-[#E5E5E5] p-6 space-y-5"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FFF3EE] text-[#FF5A1F] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0A0A0A]">
              Accès Administrateur
            </h2>
            <p className="text-xs text-slate-500">
              Modifiez l’email ou le mot de passe de connexion. Toutes les autres sessions seront révoquées.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Nouvel email administrateur
            </label>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Mot de passe actuel *
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 pr-10 text-sm focus:outline-none focus:border-[#FF5A1F]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Nouveau mot de passe (optionnel)
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Laisser vide pour conserver"
                className="w-full rounded-xl border border-[#E5E5E5] bg-[#F5F5F4]/50 focus:bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A0A0A] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Mise à jour…' : 'Mettre à jour les identifiants'}
          </button>
        </div>
      </form>

      {/* Backup & Reset */}
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-white rounded-3xl border border-[#E5E5E5] p-6 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#0A0A0A]">
                Sauvegarde complète (JSON)
              </h3>
              <p className="text-xs text-slate-500">
                Téléchargez flotte, réservations, agences, options et textes.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleBackup}
            disabled={exporting}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            {exporting ? 'Export en cours…' : 'Télécharger la sauvegarde'}
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-[#E5E5E5] p-6 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#0A0A0A]">
                Réinitialiser les textes
              </h3>
              <p className="text-xs text-slate-500">
                Restaure les textes par défaut (Hero, FAQ, avis) sans supprimer vos véhicules ni réservations.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            disabled={resetting}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            <RotateCcw className="w-4 h-4" />
            {resetting ? 'Restauration…' : 'Restaurer le contenu par défaut'}
          </button>
        </div>
      </div>
    </div>
  );
}
