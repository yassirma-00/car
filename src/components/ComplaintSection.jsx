import React, { useState } from 'react';
import {
  MessageSquareWarning,
  Send,
  CheckCircle2,
  MessageCircle,
  Phone,
  Mail,
  Clock,
  ShieldCheck
} from 'lucide-react';
import { api } from '../services/api';
import { formatWhatsAppUrl, openWhatsAppDirect } from '../utils/format';
import { useLanguage } from '../context/LanguageContext';

const COMPLAINT_CATEGORIES = [
  'Véhicule',
  'Réservation',
  'Facturation',
  'Service client',
  'Retard / Livraison',
  'Autre'
];

export default function ComplaintSection({ settings, onToast }) {
  const { t } = useLanguage();
  const whatsapp = settings?.whatsapp || '06 77 11 52 11';
  const phone = settings?.phone || '+212 5 23 48 90 12';
  const email = settings?.email || 'contact@atlasdrive.ma';
  const siteName = settings?.siteName || 'mediroc car';

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    bookingCode: '',
    category: 'Service client',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.customerName.trim() || !form.customerPhone.trim() || !form.message.trim()) {
      setError(t.complaint.requiredError);
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.createComplaint(form);
      setSubmitted(created);
      setForm({
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        bookingCode: '',
        category: 'Service client',
        subject: '',
        message: ''
      });
      onToast?.({
        type: 'success',
        title: `Réclamation ${created.code} envoyée`,
        message: 'Notre service client vous répondra dans les plus brefs délais.'
      });
    } catch (err) {
      setError(err.message || t.complaint.sendError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reclamation" className="bg-white border-t border-[#E5E5E5] py-20 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left obsidian info card */}
          <div className="lg:col-span-5 rounded-[28px] bg-[#0A0A0A] text-white p-8 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#FF5A1F]/20 blur-3xl pointer-events-none" />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-[#FF7A45] mb-5">
                <MessageSquareWarning className="w-3.5 h-3.5" /> {t.complaint.badge}
              </div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight leading-tight">
                {t.complaint.sideTitle}
              </h2>
              <p className="text-sm text-white/65 mt-3 leading-relaxed">
                {t.complaint.sideDesc}
              </p>

              <div className="mt-7 space-y-3.5">
                <div className="flex items-center gap-3 text-sm text-white/80">
                  <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-[#FF7A45]" />
                  </span>
                  <span>{t.complaint.perk1}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-white/80">
                  <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-[#FF7A45]" />
                  </span>
                  <span>{t.complaint.perk2}</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-8 pt-6 border-t border-white/15 space-y-3">
              <a
                href={formatWhatsAppUrl(
                  whatsapp,
                  `Bonjour ${siteName}, j'ai besoin d'assistance / réclamation client.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) =>
                  openWhatsAppDirect(
                    e,
                    formatWhatsAppUrl(
                      whatsapp,
                      `Bonjour ${siteName}, j'ai besoin d'assistance / réclamation client.`
                    )
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-[#25D366] hover:bg-[#1FB858] text-white text-sm font-bold transition-colors"
              >
                <MessageCircle className="w-4.5 h-4.5 fill-white" />
                <span dir="ltr">{t.complaint.waBtn(whatsapp)}</span>
              </a>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/60 pt-1">
                <span className="inline-flex items-center gap-1.5" dir="ltr">
                  <Phone className="w-3.5 h-3.5 text-[#FF7A45]" /> {phone}
                </span>
                <span className="inline-flex items-center gap-1.5" dir="ltr">
                  <Mail className="w-3.5 h-3.5 text-[#FF7A45]" /> {email}
                </span>
              </div>
            </div>
          </div>

          {/* Right complaint form */}
          <div className="lg:col-span-7 rounded-[28px] bg-[#F5F5F4] border border-[#E5E5E5] p-7 sm:p-8 flex flex-col justify-center">
            {submitted ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-display text-2xl font-extrabold text-[#0A0A0A]">
                  {t.complaint.successTitle}
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  {t.complaint.successText(submitted.customerName)}
                </p>
                <div className="inline-flex items-center px-5 py-2.5 rounded-full bg-white border border-[#E5E5E5] font-mono text-base font-extrabold text-[#FF5A1F] shadow-xs">
                  {submitted.code}
                </div>
                <div className="pt-4 flex flex-wrap justify-center gap-3">
                  <a
                    href={formatWhatsAppUrl(
                      whatsapp,
                      `Bonjour ${siteName}, je viens d'envoyer la réclamation ${submitted.code} au nom de ${submitted.customerName}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) =>
                      openWhatsAppDirect(
                        e,
                        formatWhatsAppUrl(
                          whatsapp,
                          `Bonjour ${siteName}, je viens d'envoyer la réclamation ${submitted.code} au nom de ${submitted.customerName}.`
                        )
                      )
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    {t.complaint.followWa}
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="px-5 py-2.5 rounded-full bg-[#0A0A0A] hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {t.complaint.newComplaint}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0A0A0A]">
                    {t.complaint.formTitle}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t.complaint.formHint}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.complaint.fullName}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={t.complaint.fullNamePh}
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.complaint.phone}
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder={t.complaint.phonePh}
                      value={form.customerPhone}
                      onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                      className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.complaint.email}
                    </label>
                    <input
                      type="email"
                      placeholder={t.complaint.emailPh}
                      value={form.customerEmail}
                      onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                      className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.complaint.bookingCode}
                    </label>
                    <input
                      type="text"
                      placeholder={t.complaint.bookingCodePh}
                      value={form.bookingCode}
                      onChange={(e) => setForm({ ...form, bookingCode: e.target.value })}
                      className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-[#FF5A1F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.complaint.category}
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                    >
                      {COMPLAINT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{t.complaintCats[c] || c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.complaint.subject}
                    </label>
                    <input
                      type="text"
                      placeholder={t.complaint.subjectPh}
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.complaint.details}
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder={t.complaint.detailsPh}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm resize-none focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>

                {error && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-medium text-rose-700">
                    {error}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-[11px] text-slate-500">
                    {t.complaint.privacy}
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-liquid-orange group inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-4 h-4 relative z-10 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:rotate-180" />
                    <span className="relative z-10">{submitting ? t.complaint.submitting : t.complaint.submit}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
