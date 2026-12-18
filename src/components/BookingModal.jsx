import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Users,
  Fuel,
  Gauge,
  Briefcase,
  Check,
  ShieldCheck,
  Star,
  MapPin,
  Calendar,
  Sparkles,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import {
  CITIES,
  VEHICLE_STATUS_STYLES,
  calcDaysBetween,
  findConflictingRange,
  findNextAvailableRange,
  formatDateFR,
  formatMAD,
  toInputDate
} from '../utils/format';
import { api } from '../services/api';
import DateField from './DateField';

export default function BookingModal({
  vehicle,
  extrasCatalog = [],
  agencyCities,
  defaultDates,
  defaultAgency,
  onClose,
  onSuccess
}) {
  const citiesList = Array.isArray(agencyCities) && agencyCities.length ? agencyCities : CITIES;
  const bookedRanges = useMemo(
    () => (Array.isArray(vehicle.bookedRanges) ? vehicle.bookedRanges : []),
    [vehicle.bookedRanges]
  );

  const resolveInitialAgency = () => {
    if (defaultAgency && defaultAgency !== 'Toutes' && citiesList.includes(defaultAgency)) {
      return defaultAgency;
    }
    if (vehicle.agency && citiesList.includes(vehicle.agency)) {
      return vehicle.agency;
    }
    return citiesList[0] || vehicle.agency || '';
  };

  const [startDate, setStartDate] = useState(defaultDates?.startDate || toInputDate(1));
  const [endDate, setEndDate] = useState(defaultDates?.endDate || toInputDate(4));
  const [pickupAgency, setPickupAgency] = useState(resolveInitialAgency);

  useEffect(() => {
    if (citiesList.length && !citiesList.includes(pickupAgency)) {
      setPickupAgency(citiesList[0]);
    }
  }, [citiesList, pickupAgency]);
  const [selectedExtras, setSelectedExtras] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const days = useMemo(() => calcDaysBetween(startDate, endDate), [startDate, endDate]);
  const conflictRange = useMemo(
    () => findConflictingRange(bookedRanges, startDate, endDate),
    [bookedRanges, startDate, endDate]
  );
  const nextFreeWindow = useMemo(
    () => findNextAvailableRange(bookedRanges, toInputDate(0), days),
    [bookedRanges, days]
  );
  const maxReturnDate = useMemo(() => {
    if (!startDate || !bookedRanges.length) return undefined;
    const nextRange = bookedRanges.find((r) => String(r.startDate).slice(0, 10) > String(startDate).slice(0, 10));
    if (!nextRange) return undefined;
    const d = new Date(`${String(nextRange.startDate).slice(0, 10)}T00:00:00`);
    d.setDate(d.getDate() - 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const iso = `${yyyy}-${mm}-${dd}`;
    return iso >= startDate ? iso : startDate;
  }, [bookedRanges, startDate]);
  const basePrice = days * Number(vehicle.pricePerDay || 0);
  const extrasPrice = useMemo(
    () =>
      selectedExtras.reduce((sum, id) => {
        const extra = extrasCatalog.find((e) => e.id === id);
        return sum + (extra ? extra.pricePerDay * days : 0);
      }, 0),
    [selectedExtras, extrasCatalog, days]
  );
  const totalPrice = basePrice + extrasPrice;

  const statusStyle = VEHICLE_STATUS_STYLES[vehicle.status] || VEHICLE_STATUS_STYLES.Disponible;
  const isAvailable = vehicle.status === 'Disponible';

  const toggleExtra = (id) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim() || !customerPhone.trim()) {
      setError('Veuillez saisir votre nom complet et votre numéro de téléphone.');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      setError('La date de retour doit être postérieure ou égale à la date de retrait.');
      return;
    }
    if (conflictRange) {
      setError(
        `Ce véhicule est déjà loué du ${formatDateFR(conflictRange.startDate)} au ${formatDateFR(conflictRange.endDate)}. Veuillez choisir d’autres dates.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const booking = await api.createReservation({
        vehicleId: vehicle.id,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim(),
        licenseNumber: licenseNumber.trim(),
        pickupAgency,
        startDate,
        endDate,
        extras: selectedExtras,
        notes: notes.trim(),
        status: 'En attente'
      });
      setConfirmedBooking(booking);
      if (onSuccess) onSuccess(booking);
    } catch (err) {
      setError(err.message || 'Impossible de créer la réservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6 bg-[#0A0A0A]/65 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="animate-modal-in relative w-full max-w-5xl bg-white rounded-[28px] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E5E5] shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {confirmedBooking ? 'Confirmation de demande' : 'Réservation de véhicule'}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ring-1 ${statusStyle.bg} ${statusStyle.text} ${statusStyle.ring}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
              {vehicle.status}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-[#F5F5F4] hover:text-[#0A0A0A] transition-colors cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {confirmedBooking ? (
          <div className="p-8 sm:p-12 text-center overflow-y-auto">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A1F]">
              Demande enregistrée
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A0A0A] mt-2">
              Merci {confirmedBooking.customerName.split(' ')[0]} !
            </h3>
            <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto leading-relaxed">
              Votre demande est transmise à notre agence, on va vous communiquer prochainement.
            </p>

            <div className="max-w-md mx-auto mt-7 bg-[#F5F5F4] rounded-2xl p-5 border border-[#E5E5E5] text-left space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">N° de dossier</span>
                <span className="font-mono font-bold text-[#0A0A0A]">{confirmedBooking.code}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Période</span>
                <span className="font-medium text-[#0A0A0A] tabular-nums">
                  {formatDateFR(confirmedBooking.startDate)} → {formatDateFR(confirmedBooking.endDate)} ({confirmedBooking.days} j)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Retrait</span>
                <span className="font-medium text-[#0A0A0A]">{confirmedBooking.pickupAgency}</span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-[#E5E5E5]">
                <span className="font-semibold text-[#0A0A0A]">Total estimé TTC</span>
                <span className="font-display font-extrabold text-lg text-[#FF5A1F] tabular-nums">
                  {formatMAD(confirmedBooking.totalPrice)}
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 rounded-full bg-[#0A0A0A] hover:bg-[#FF5A1F] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Retour au catalogue
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto">
            {/* Left column: Vehicle overview */}
            <div className="lg:col-span-5 bg-[#F5F5F4] p-5 border-b lg:border-b-0 lg:border-r border-[#E5E5E5] space-y-3.5">
              <div className="rounded-2xl overflow-hidden aspect-[16/9] max-h-[190px] w-full shadow-sm bg-slate-200">
                <img
                  src={vehicle.image}
                  alt={`${vehicle.brand} ${vehicle.model}`}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#FF5A1F]">
                    {vehicle.category} · {vehicle.year}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A0A0A] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {Number(vehicle.rating).toFixed(1)} ({vehicle.trips} trajets)
                  </span>
                </div>
                <h2 className="font-display text-xl font-extrabold text-[#0A0A0A] mt-0.5">
                  {vehicle.brand} {vehicle.model}
                </h2>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  Basée à {vehicle.agency} · Immat. {vehicle.plate}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed mt-2 line-clamp-2">{vehicle.description}</p>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { icon: Gauge, label: 'Boîte', val: vehicle.transmission },
                  { icon: Fuel, label: 'Énergie', val: vehicle.fuel },
                  { icon: Users, label: 'Capacité', val: `${vehicle.seats} places` },
                  { icon: Briefcase, label: 'Bagages', val: `${vehicle.luggage} valises` }
                ].map((spec) => (
                  <div
                    key={spec.label}
                    className="bg-white rounded-xl px-3 py-2 border border-[#E5E5E5] flex items-center gap-2"
                  >
                    <spec.icon className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0" />
                    <div className="leading-tight">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400">
                        {spec.label}
                      </p>
                      <p className="text-xs font-semibold text-[#0A0A0A]">{spec.val}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Included equipment */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Équipements inclus
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(vehicle.features || []).map((f) => (
                    <span
                      key={f}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#E5E5E5] text-[11px] font-medium text-slate-700"
                    >
                      <Check className="w-3 h-3 text-emerald-500" />
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              {/* Price Summary Card */}
              <div className="bg-[#0A0A0A] text-white rounded-2xl p-3.5 space-y-2">
                <div className="flex justify-between text-xs text-white/70">
                  <span>
                    {formatMAD(vehicle.pricePerDay)} × {days} jour{days > 1 ? 's' : ''}
                  </span>
                  <span className="tabular-nums font-medium text-white">{formatMAD(basePrice)}</span>
                </div>
                {extrasPrice > 0 && (
                  <div className="flex justify-between text-xs text-white/70">
                    <span>Options sélectionnées ({selectedExtras.length})</span>
                    <span className="tabular-nums font-medium text-white">
                      {formatMAD(extrasPrice)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-emerald-400">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Assurance RC & véhicule révisé
                  </span>
                  <span>Inclus</span>
                </div>
                <div className="pt-2 border-t border-white/15 flex items-baseline justify-between">
                  <span className="text-sm font-semibold">Total estimé TTC</span>
                  <span className="font-display text-xl font-extrabold text-[#FF7A45] tabular-nums">
                    {formatMAD(totalPrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* Right column: Reservation form */}
            <form onSubmit={handleSubmit} className="lg:col-span-7 p-5 sm:p-6 space-y-4">
              {!isAvailable && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
                  Ce véhicule est actuellement <strong>{vehicle.status}</strong>. Vous pouvez tout
                  de même pré-réserver pour vos prochaines dates libres — notre équipe confirmera sa
                  disponibilité.
                </div>
              )}

              {/* Already booked periods banner */}
              {bookedRanges.length > 0 && (
                <div className="rounded-2xl bg-[#FFF3EE] border border-[#FF5A1F]/25 px-4 py-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#B8320A] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#FF5A1F]" />
                      Dates déjà réservées (autres dates disponibles)
                    </p>
                    {conflictRange && (
                      <button
                        type="button"
                        onClick={() => {
                          setStartDate(nextFreeWindow.startDate);
                          setEndDate(nextFreeWindow.endDate);
                          setError('');
                        }}
                        className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FF5A1F] hover:bg-[#E0440E] text-white cursor-pointer transition-colors"
                      >
                        Dates libres : {formatDateFR(nextFreeWindow.startDate)} → {formatDateFR(nextFreeWindow.endDate)}
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {bookedRanges.map((r) => (
                      <span
                        key={r.id || `${r.startDate}-${r.endDate}`}
                        className="inline-flex items-center px-2.5 py-1 rounded-full bg-white border border-[#FF5A1F]/30 text-[11px] font-bold text-[#B8320A] tabular-nums"
                      >
                        Du {formatDateFR(r.startDate)} au {formatDateFR(r.endDate)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-display text-lg font-bold text-[#0A0A0A] flex items-center gap-2">
                  <Calendar className="w-4.5 h-4.5 text-[#FF5A1F]" /> Dates & Agence de retrait
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Agence de retrait
                    </label>
                    <select
                      value={pickupAgency}
                      onChange={(e) => setPickupAgency(e.target.value)}
                      className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/15"
                    >
                      {citiesList.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Date de retrait
                    </label>
                    <DateField
                      value={startDate}
                      min={toInputDate(0)}
                      bookedRanges={bookedRanges}
                      rangeStart={startDate}
                      rangeEnd={endDate}
                      onChange={(val) => {
                        setStartDate(val);
                        setError('');
                        if (val) {
                          const nextBooked = bookedRanges.find(
                            (r) => String(r.startDate).slice(0, 10) > val
                          );
                          let maxIso = null;
                          if (nextBooked) {
                            const d = new Date(`${String(nextBooked.startDate).slice(0, 10)}T00:00:00`);
                            d.setDate(d.getDate() - 1);
                            maxIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                          }
                          if (endDate < val) {
                            setEndDate(val);
                          } else if (maxIso && endDate > maxIso) {
                            setEndDate(maxIso >= val ? maxIso : val);
                          }
                        }
                      }}
                      className={`w-full rounded-xl border bg-white px-3 py-2.5 ${
                        conflictRange ? 'border-rose-400 ring-2 ring-rose-500/15' : 'border-[#E5E5E5] focus-within:border-[#FF5A1F]'
                      }`}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Date de retour
                    </label>
                    <DateField
                      value={endDate}
                      min={startDate}
                      max={maxReturnDate}
                      bookedRanges={bookedRanges}
                      rangeStart={startDate}
                      rangeEnd={endDate}
                      onChange={(val) => {
                        setEndDate(val);
                        setError('');
                      }}
                      className={`w-full rounded-xl border bg-white px-3 py-2.5 ${
                        conflictRange ? 'border-rose-400 ring-2 ring-rose-500/15' : 'border-[#E5E5E5] focus-within:border-[#FF5A1F]'
                      }`}
                      required
                    />
                  </div>
                </div>
                {conflictRange && (
                  <p className="mt-2 text-xs font-semibold text-rose-600">
                    Ce véhicule est déjà loué du {formatDateFR(conflictRange.startDate)} au {formatDateFR(conflictRange.endDate)}. Choisissez une autre période libre ci-dessus pour réserver.
                  </p>
                )}
              </div>

              {/* Extras */}
              <div>
                <h3 className="font-display text-sm font-bold text-[#0A0A0A] flex items-center gap-1.5 mb-2.5">
                  <Sparkles className="w-4 h-4 text-[#FF5A1F]" /> Options de confort (facultatives)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {extrasCatalog.map((extra) => {
                    const checked = selectedExtras.includes(extra.id);
                    return (
                      <button
                        type="button"
                        key={extra.id}
                        onClick={() => toggleExtra(extra.id)}
                        className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                          checked
                            ? 'border-[#FF5A1F] bg-[#FFF3EE]/65 ring-1 ring-[#FF5A1F]/30'
                            : 'border-[#E5E5E5] hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold text-[#0A0A0A]">{extra.label}</span>
                          <span
                            className={`text-[11px] font-bold shrink-0 tabular-nums ${
                              checked ? 'text-[#FF5A1F]' : 'text-slate-500'
                            }`}
                          >
                            +{extra.pricePerDay} MAD
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                          {extra.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Client Details */}
              <div className="space-y-3">
                <h3 className="font-display text-sm font-bold text-[#0A0A0A]">
                  Vos coordonnées
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Nom complet *
                    </label>
                    <input
                      type="text"
                      placeholder="Ex. Youssef El Amrani"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full rounded-xl border border-[#E5E5E5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/15"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Téléphone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      placeholder="+212 6 61 00 00 00"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full rounded-xl border border-[#E5E5E5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/15"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Adresse email
                    </label>
                    <input
                      type="email"
                      placeholder="vous@exemple.ma"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full rounded-xl border border-[#E5E5E5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      N° de permis (optionnel)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex. BM-482910"
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      className="w-full rounded-xl border border-[#E5E5E5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/15"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Précisions (vol, livraison hôtel, heure souhaitée...)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Indiquez toute préférence particulière..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-[#E5E5E5] px-3.5 py-2 text-sm focus:outline-none focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/15 resize-none"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#F0F0EE]">
                <p className="text-[11px] text-slate-500">
                  Aucun paiement requis maintenant. Annulation gratuite 24h avant retrait.
                </p>
                <button
                  type="submit"
                  disabled={submitting || Boolean(conflictRange)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#FF5A1F] hover:bg-[#E0440E] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm hover:shadow-md transition-all cursor-pointer shrink-0"
                >
                  {submitting ? 'Enregistrement...' : `Confirmer · ${formatMAD(totalPrice)}`}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
