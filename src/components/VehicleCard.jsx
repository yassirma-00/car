import React from 'react';
import { Fuel, Gauge, Users, Star, MapPin, ArrowUpRight, CalendarClock } from 'lucide-react';
import { VEHICLE_STATUS_STYLES, formatDateFR } from '../utils/format';
import { useLanguage } from '../context/LanguageContext';

export default function VehicleCard({ vehicle, onSelect }) {
  const { t } = useLanguage();
  const statusStyle = VEHICLE_STATUS_STYLES[vehicle.status] || VEHICLE_STATUS_STYLES.Disponible;
  const isAvailable = vehicle.status === 'Disponible';
  const bookedRanges = Array.isArray(vehicle.bookedRanges) ? vehicle.bookedRanges : [];
  const nextBooked = bookedRanges[0] || null;

  return (
    <article
      onClick={() => onSelect(vehicle)}
      className="card-kinetic group cursor-pointer bg-white rounded-[22px] border border-[#E5E5E5] overflow-hidden shadow-[0_2px_12px_rgba(10,10,10,0.03)] hover:shadow-[0_22px_48px_rgba(10,10,10,0.11)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
    >
      {/* Image Container */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#EAE7E0]">
        <img
          src={vehicle.image}
          alt={`${vehicle.brand} ${vehicle.model}`}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

        {/* Category Pill */}
        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide bg-white/92 backdrop-blur-md text-[#0A0A0A] shadow-sm">
            {t.categories[vehicle.category] || vehicle.category}
          </span>
          {vehicle.featured && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FF5A1F] text-white shadow-sm">
              {t.vehicleCard.favorite}
            </span>
          )}
        </div>

        {/* Status Pill */}
        <div className="absolute top-3.5 right-3.5">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ring-1 backdrop-blur-md bg-white/92 ${statusStyle.text} ${statusStyle.ring}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
            {t.statuses[vehicle.status] || vehicle.status}
          </span>
        </div>

        {/* City overlay */}
        <div className="absolute bottom-3 left-3.5 flex items-center gap-1 text-white text-xs font-medium drop-shadow-sm">
          <MapPin className="w-3.5 h-3.5 text-[#FFAB85]" />
          <span>{vehicle.agency}</span>
        </div>

        {/* Rating overlay */}
        <div className="absolute bottom-3 right-3.5 inline-flex items-center gap-1 bg-black/55 backdrop-blur-sm text-white text-xs font-semibold px-2 py-0.5 rounded-full tabular-nums">
          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
          {Number(vehicle.rating).toFixed(1)}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              {vehicle.brand} · {vehicle.year}
            </p>
            <h3 className="font-display text-lg font-bold text-[#0A0A0A] mt-0.5 leading-snug group-hover:text-[#FF5A1F] transition-colors">
              {vehicle.model}
            </h3>
          </div>
        </div>

        {/* Specs Grid */}
        <div className="grid grid-cols-3 gap-2 my-4 py-3 border-y border-[#F0F0EE]">
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <Gauge className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{vehicle.transmission === 'Automatique' ? t.vehicleCard.auto : t.vehicleCard.manual}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <Fuel className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{t.fuels[vehicle.fuel] || vehicle.fuel}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{t.vehicleCard.seats(vehicle.seats)}</span>
          </div>
        </div>

        {/* Booked date ranges notice (next client can still pick other free dates) */}
        {nextBooked && (
          <div className="mb-3.5 rounded-xl bg-[#FFF3EE] border border-[#FF5A1F]/25 px-3 py-2 flex items-start gap-2">
            <CalendarClock className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0 mt-0.5" />
            <div className="min-w-0 leading-snug">
              <p className="text-[11px] font-bold text-[#B8320A] tabular-nums">
                {t.vehicleCard.bookedRange(
                  formatDateFR(nextBooked.startDate),
                  formatDateFR(nextBooked.endDate)
                )}
              </p>
              <p className="text-[10px] font-medium text-[#E0440E]/80 mt-0.5">
                {bookedRanges.length > 1
                  ? `${t.vehicleCard.moreBooked(bookedRanges.length - 1)} · ${t.vehicleCard.otherDatesOk}`
                  : t.vehicleCard.otherDatesOk}
              </p>
            </div>
          </div>
        )}

        {/* Price + Action */}
        <div className="mt-auto flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-1" dir="ltr">
              <span className="font-display text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                {new Intl.NumberFormat('fr-FR').format(vehicle.pricePerDay).replace(/\u202f|\u00a0/g, ' ')}
              </span>
              <span className="text-xs font-semibold text-slate-500">MAD</span>
            </div>
            <p className="text-[11px] text-slate-400 -mt-0.5">{t.vehicleCard.perDayNote}</p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(vehicle);
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold cursor-pointer ${
              isAvailable
                ? 'btn-liquid-dark'
                : 'bg-[#F5F5F4] text-slate-600 hover:bg-[#E5E5E5] transition-colors'
            }`}
          >
            <span className="relative z-10">{isAvailable ? t.vehicleCard.reserve : t.vehicleCard.details}</span>
            <ArrowUpRight className="w-4 h-4 relative z-10 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
