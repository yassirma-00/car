import React, { useMemo, useState } from 'react';
import {
  MessageSquareWarning,
  Search,
  MessageCircle,
  Phone,
  Mail,
  Trash2,
  CheckCircle2
} from 'lucide-react';
import { api } from '../../services/api';
import { COMPLAINT_STATUS_STYLES, formatDateFR, formatWhatsAppUrl, openWhatsAppDirect } from '../../utils/format';

const STATUS_TABS = ['Toutes', 'Nouvelle', 'En cours', 'Résolue'];

export default function AdminComplaintsTab({ complaints = [], siteName = 'mediroc car', onReload, onToast }) {
  const [tab, setTab] = useState('Toutes');
  const [search, setSearch] = useState('');

  const counts = useMemo(() => {
    const c = { Toutes: complaints.length };
    STATUS_TABS.slice(1).forEach((s) => {
      c[s] = complaints.filter((item) => item.status === s).length;
    });
    return c;
  }, [complaints]);

  const filtered = useMemo(() => {
    return complaints.filter((item) => {
      if (tab !== 'Toutes' && item.status !== tab) return false;
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        return (
          item.code.toLowerCase().includes(q) ||
          item.customerName.toLowerCase().includes(q) ||
          item.customerPhone.toLowerCase().includes(q) ||
          (item.bookingCode || '').toLowerCase().includes(q) ||
          (item.subject || '').toLowerCase().includes(q) ||
          item.message.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [complaints, tab, search]);

  const updateStatus = async (item, status) => {
    try {
      await api.updateComplaint(item.id, { status });
      onToast?.({ type: 'success', title: `${item.code} → ${status}`, message: 'Statut mis à jour.' });
      await onReload();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  const handleDelete = async (item) => {
    try {
      await api.deleteComplaint(item.id);
      onToast?.({ type: 'success', title: 'Réclamation supprimée', message: item.code });
      await onReload();
    } catch (err) {
      onToast?.({ type: 'error', title: 'Erreur', message: err.message });
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#E5E5E5] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {STATUS_TABS.map((t) => {
            const active = tab === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  active ? 'bg-[#0A0A0A] text-white' : 'bg-[#F5F5F4] text-slate-600 hover:bg-[#EAE7E0]'
                }`}
              >
                {t}
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                  }`}
                >
                  {counts[t] ?? 0}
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
            placeholder="Code, client, réservation..."
            className="w-full rounded-xl bg-[#F5F5F4] border border-transparent focus:border-[#FF5A1F] focus:bg-white pl-9 pr-3 py-2 text-sm focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E5E5E5] p-12 text-center space-y-2">
          <MessageSquareWarning className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-600">Aucune réclamation trouvée</p>
          <p className="text-xs text-slate-400">
            Les demandes envoyées depuis la section « Réclamation » du site apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const st = COMPLAINT_STATUS_STYLES[item.status] || COMPLAINT_STATUS_STYLES.Nouvelle;
            const replyWa = formatWhatsAppUrl(
              item.customerPhone,
              `Bonjour ${item.customerName}, suite à votre réclamation ${item.code} auprès de ${siteName} : `
            );

            return (
              <div key={item.id} className="bg-white rounded-2xl border border-[#E5E5E5] p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-extrabold text-[#FF5A1F]">
                        {item.code}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ring-1 ${st.bg} ${st.text} ${st.ring}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                        {item.status}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#F5F5F4] text-[11px] font-semibold text-slate-600">
                        {item.category}
                      </span>
                      {item.bookingCode && (
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">
                          Rés. {item.bookingCode}
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400">
                        {formatDateFR(item.createdAt)}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0A0A0A]">
                      {item.subject || `Réclamation de ${item.customerName}`}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="font-semibold text-[#0A0A0A]">{item.customerName}</span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" /> {item.customerPhone}
                      </span>
                      {item.customerEmail && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5" /> {item.customerEmail}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={replyWa}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => openWhatsAppDirect(e, replyWa)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1FB858] text-white text-xs font-semibold transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 fill-white" /> Répondre WhatsApp
                    </a>
                    {item.status !== 'Résolue' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(item, 'Résolue')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white text-xs font-semibold cursor-pointer transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Marquer résolue
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white cursor-pointer transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-[#FAF9F7] border border-[#F0F0EE] p-3.5 text-sm text-slate-700 leading-relaxed">
                  {item.message}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
