import React, { useEffect, useState } from 'react';
import {
  X,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  Printer,
  CheckCircle2,
  Play,
  Flag,
  Ban,
  Trash2,
  Save,
  Calendar,
  FileText
} from 'lucide-react';
import {
  BOOKING_STATUS_STYLES,
  formatDateFR,
  formatMAD
} from '../utils/format';

export default function ReservationDrawer({
  reservation,
  extrasCatalog = [],
  onClose,
  onUpdateStatus,
  onSaveNotes,
  onDelete
}) {
  const [notes, setNotes] = useState(reservation?.notes || '');
  const [savingNotes, setSavingNotes] = useState(false);

  useEffect(() => {
    setNotes(reservation?.notes || '');
  }, [reservation]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!reservation) return null;

  const badge = BOOKING_STATUS_STYLES[reservation.status] || BOOKING_STATUS_STYLES['En attente'];

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      await onSaveNotes(reservation.id, notes);
    } finally {
      setSavingNotes(false);
    }
  };

  const selectedExtraItems = (reservation.extras || [])
    .map((id) => extrasCatalog.find((e) => e.id === id))
    .filter(Boolean);

  const steps = ['En attente', 'Confirmée', 'En cours', 'Terminée'];
  const currentStepIdx = steps.indexOf(reservation.status);

  return (
    <div
      className="fixed inset-0 z-[95] flex justify-end bg-[#0A0A0A]/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="animate-slide-right relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E5E5E5] flex items-start justify-between gap-3 shrink-0 bg-[#F5F5F4]/60">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-sm font-bold text-[#0A0A0A]">{reservation.code}</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ring-1 ${badge.bg} ${badge.text} ${badge.ring}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                {reservation.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Créée le {formatDateFR(reservation.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-1.5 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="p-2 rounded-full text-slate-500 hover:bg-white hover:text-[#0A0A0A] transition-colors cursor-pointer"
              title="Imprimer le bon de réservation"
            >
              <Printer className="w-4.5 h-4.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full text-slate-500 hover:bg-white hover:text-[#0A0A0A] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Status Timeline */}
          {reservation.status !== 'Annulée' && (
            <div className="bg-[#F5F5F4] rounded-2xl p-4 border border-[#E5E5E5]">
              <div className="flex items-center justify-between">
                {steps.map((step, i) => {
                  const done = i <= currentStepIdx;
                  return (
                    <React.Fragment key={step}>
                      <div className="flex flex-col items-center gap-1.5">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${
                            done
                              ? 'bg-[#FF5A1F] text-white'
                              : 'bg-white border border-slate-300 text-slate-400'
                          }`}
                        >
                          {i + 1}
                        </div>
                        <span
                          className={`text-[10px] font-semibold ${
                            done ? 'text-[#0A0A0A]' : 'text-slate-400'
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                      {i < steps.length - 1 && (
                        <div
                          className={`flex-1 h-0.5 mx-1.5 -mt-5 ${
                            i < currentStepIdx ? 'bg-[#FF5A1F]' : 'bg-slate-200'
                          }`}
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}

          {/* Vehicle */}
          {reservation.vehicle && (
            <div className="flex items-center gap-4 p-3.5 rounded-2xl border border-[#E5E5E5] bg-white">
              <img
                src={reservation.vehicle.image}
                alt={reservation.vehicle.model}
                className="w-24 h-16 rounded-xl object-cover shrink-0 bg-slate-100"
              />
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#FF5A1F]">
                  {reservation.vehicle.category}
                </p>
                <p className="font-display font-bold text-[#0A0A0A] truncate">
                  {reservation.vehicle.brand} {reservation.vehicle.model}
                </p>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  {reservation.vehicle.plate} · {formatMAD(reservation.vehicle.pricePerDay)}/j
                </p>
              </div>
            </div>
          )}

          {/* Client */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Informations Client
            </h4>
            <div className="rounded-2xl border border-[#E5E5E5] p-4 space-y-2.5 text-sm">
              <p className="font-display font-bold text-base text-[#0A0A0A]">
                {reservation.customerName}
              </p>
              <div className="flex items-center gap-2 text-slate-600 text-xs">
                <Phone className="w-3.5 h-3.5 text-[#FF5A1F]" />
                <span>{reservation.customerPhone}</span>
              </div>
              {reservation.customerEmail && (
                <div className="flex items-center gap-2 text-slate-600 text-xs">
                  <Mail className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  <span>{reservation.customerEmail}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-slate-600 text-xs">
                <CreditCard className="w-3.5 h-3.5 text-[#FF5A1F]" />
                <span>Permis : <strong className="font-mono">{reservation.licenseNumber}</strong></span>
              </div>
            </div>
          </div>

          {/* Dates & Pricing */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Détails de location
            </h4>
            <div className="rounded-2xl border border-[#E5E5E5] p-4 space-y-3 text-sm">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <Calendar className="w-3.5 h-3.5" /> Période
                </span>
                <span className="font-semibold text-[#0A0A0A]">
                  {formatDateFR(reservation.startDate)} → {formatDateFR(reservation.endDate)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <MapPin className="w-3.5 h-3.5" /> Agence de retrait
                </span>
                <span className="font-semibold text-[#0A0A0A]">{reservation.pickupAgency}</span>
              </div>

              <div className="border-t border-[#F0F0EE] pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Location ({reservation.days} jour{reservation.days > 1 ? 's' : ''})</span>
                  <span className="tabular-nums font-medium">{formatMAD(reservation.basePrice)}</span>
                </div>
                {selectedExtraItems.map((extra) => (
                  <div key={extra.id} className="flex justify-between text-slate-600">
                    <span>{extra.label}</span>
                    <span className="tabular-nums font-medium">
                      {formatMAD(extra.pricePerDay * reservation.days)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between items-baseline pt-2.5 border-t border-[#E5E5E5]">
                  <span className="font-bold text-sm text-[#0A0A0A]">Total TTC</span>
                  <span className="font-display font-extrabold text-xl text-[#FF5A1F] tabular-nums">
                    {formatMAD(reservation.totalPrice)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> Notes internes / client
              </span>
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ajouter une note de suivi (état des lieux, vol, acompte...)"
              className="w-full rounded-xl border border-[#E5E5E5] p-3 text-sm focus:outline-none focus:border-[#FF5A1F] resize-none"
            />
            <div className="flex justify-end no-print">
              <button
                type="button"
                onClick={handleSaveNotes}
                disabled={savingNotes}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F5F5F4] hover:bg-[#E5E5E5] text-xs font-semibold text-[#0A0A0A] transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {savingNotes ? 'Sauvegarde...' : 'Enregistrer la note'}
              </button>
            </div>
          </div>
        </div>

        {/* Workflow Actions Footer */}
        <div className="p-4 border-t border-[#E5E5E5] bg-[#F5F5F4]/80 space-y-2.5 shrink-0 no-print">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1">
            Actions rapides (met à jour la flotte automatiquement)
          </p>
          <div className="flex flex-wrap gap-2">
            {reservation.status === 'En attente' && (
              <button
                type="button"
                onClick={() => onUpdateStatus(reservation.id, 'Confirmée', false)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> Confirmer
              </button>
            )}
            {(reservation.status === 'En attente' || reservation.status === 'Confirmée') && (
              <button
                type="button"
                onClick={() => onUpdateStatus(reservation.id, 'En cours', true)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Play className="w-4 h-4" /> Démarrer location
              </button>
            )}
            {reservation.status === 'En cours' && (
              <button
                type="button"
                onClick={() => onUpdateStatus(reservation.id, 'Terminée', true)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0A0A0A] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                <Flag className="w-4 h-4" /> Clôturer & libérer véhicule
              </button>
            )}
            {reservation.status !== 'Annulée' && reservation.status !== 'Terminée' && (
              <button
                type="button"
                onClick={() => onUpdateStatus(reservation.id, 'Annulée', true)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold cursor-pointer"
              >
                <Ban className="w-4 h-4" /> Annuler
              </button>
            )}
            <button
              type="button"
              onClick={() => onDelete(reservation.id)}
              className="inline-flex items-center justify-center p-2.5 rounded-xl bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-[#E5E5E5] transition-colors cursor-pointer"
              title="Supprimer la réservation"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
