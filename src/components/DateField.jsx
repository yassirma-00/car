import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDateFR, formatDateISO } from '../utils/format';

const WEEKDAYS_FR = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'];
const MONTHS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

function parseISO(iso) {
  if (!iso) return null;
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function isInsideRanges(iso, ranges) {
  if (!iso || !Array.isArray(ranges) || !ranges.length) return false;
  return ranges.some(
    (r) => iso >= String(r.startDate).slice(0, 10) && iso <= String(r.endDate).slice(0, 10)
  );
}

/**
 * Interactive DateField displaying DD/MM/YYYY (jour/mois/année) everywhere.
 * Clicking anywhere on the box opens a custom monthly calendar popover (rendered in a portal
 * so it never clips inside modals) with confirmed booked dates visibly marked & disabled.
 */
export default function DateField({
  value,
  onChange,
  min,
  max,
  bookedRanges = [],
  rangeStart,
  rangeEnd,
  required = false,
  disabled = false,
  placeholder = 'JJ/MM/AAAA',
  className = '',
  id,
  name,
  ariaLabel
}) {
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 288 });

  const initialMonth = useMemo(() => {
    const base = parseISO(value) || parseISO(min) || new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  }, [value, min]);

  const [viewMonth, setViewMonth] = useState(initialMonth);

  useEffect(() => {
    if (open) {
      const base = parseISO(value) || parseISO(min) || new Date();
      setViewMonth(new Date(base.getFullYear(), base.getMonth(), 1));
    }
  }, [open, value, min]);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const popW = Math.min(304, window.innerWidth - 24);
    const popH = 345;
    let left = rect.left;
    if (left + popW > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - popW - 12);
    }
    if (left < 12) left = 12;

    let top = rect.bottom + 8;
    if (top + popH > window.innerHeight - 12 && rect.top > popH + 16) {
      top = Math.max(12, rect.top - popH - 8);
    }
    setCoords({ top, left, width: popW });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();
    const onOutside = (e) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(e.target) &&
        popoverRef.current &&
        !popoverRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onReposition = () => updatePosition();
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onReposition);
    window.addEventListener('scroll', onReposition, true);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onReposition);
      window.removeEventListener('scroll', onReposition, true);
    };
  }, [open]);

  const calendarCells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Monday-first grid: Mon=0 ... Sun=6
    const startWeekday = (firstDay.getDay() + 6) % 7;
    const cells = [];
    for (let i = 0; i < startWeekday; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const d = new Date(year, month, day);
      cells.push({
        day,
        iso: formatDateISO(d)
      });
    }
    return cells;
  }, [viewMonth]);

  const todayIso = formatDateISO(new Date());
  const displayValue = value ? formatDateFR(value) : '';
  const hasBooked = Array.isArray(bookedRanges) && bookedRanges.length > 0;

  const shiftMonth = (delta) => {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        name={name}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => !disabled && setOpen((v) => !v)}
        className={`relative flex items-center justify-between gap-2 text-left cursor-pointer select-none focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${className} ${
          open ? '!border-[#FF5A1F] ring-2 ring-[#FF5A1F]/20' : ''
        }`}
      >
        <span
          dir="ltr"
          className={`text-sm tabular-nums truncate ${
            displayValue ? 'font-semibold text-[#0A0A0A]' : 'font-normal text-slate-400'
          }`}
        >
          {displayValue || placeholder}
        </span>
        <Calendar
          className={`w-4 h-4 shrink-0 transition-colors ${
            open ? 'text-[#FF5A1F]' : 'text-slate-500'
          }`}
        />
        {required && (
          <input
            type="text"
            tabIndex={-1}
            required
            readOnly
            value={value || ''}
            aria-hidden="true"
            className="pointer-events-none sr-only"
          />
        )}
      </button>

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            dir="ltr"
            aria-label="Sélectionner une date"
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              zIndex: 9999
            }}
            className="animate-modal-in rounded-2xl bg-white border border-[#E5E5E5] shadow-[0_24px_60px_rgba(10,10,10,0.24)] p-4 select-none"
          >
            {/* Header Month Navigation */}
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Mois précédent"
                className="w-8 h-8 rounded-xl bg-[#F5F5F4] hover:bg-[#0A0A0A] text-[#0A0A0A] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-display text-sm font-extrabold text-[#0A0A0A]">
                {MONTHS_FR[viewMonth.getMonth()]} {viewMonth.getFullYear()}
              </span>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Mois suivant"
                className="w-8 h-8 rounded-xl bg-[#F5F5F4] hover:bg-[#0A0A0A] text-[#0A0A0A] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-1 mb-1">
              {WEEKDAYS_FR.map((wd) => (
                <div
                  key={wd}
                  className="text-center text-[10px] font-bold uppercase tracking-wider text-slate-400 py-1"
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((cell, idx) => {
                if (!cell) return <div key={`empty-${idx}`} />;
                const { day, iso } = cell;
                const isBooked = isInsideRanges(iso, bookedRanges);
                const isBeforeMin = Boolean(min && iso < String(min).slice(0, 10));
                const isAfterMax = Boolean(max && iso > String(max).slice(0, 10));
                const isDisabled = isBooked || isBeforeMin || isAfterMax;
                const isSelected = value && iso === String(value).slice(0, 10);
                const isInRange =
                  rangeStart &&
                  rangeEnd &&
                  iso > String(rangeStart).slice(0, 10) &&
                  iso < String(rangeEnd).slice(0, 10) &&
                  !isBooked;
                const isRangeEdge =
                  (rangeStart && iso === String(rangeStart).slice(0, 10)) ||
                  (rangeEnd && iso === String(rangeEnd).slice(0, 10));
                const isToday = iso === todayIso;

                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={isDisabled}
                    title={
                      isBooked
                        ? `Déjà réservée (${formatDateFR(iso)})`
                        : isDisabled
                        ? 'Date indisponible'
                        : formatDateFR(iso)
                    }
                    onClick={() => {
                      if (isDisabled) return;
                      onChange?.(iso);
                      setOpen(false);
                    }}
                    className={`relative h-9 rounded-xl text-xs font-semibold tabular-nums flex items-center justify-center transition-all ${
                      isBooked
                        ? 'bg-rose-50 text-rose-400 line-through decoration-rose-400/80 border border-rose-200/70 cursor-not-allowed'
                        : isSelected || isRangeEdge
                        ? 'bg-[#FF5A1F] text-white font-extrabold shadow-sm shadow-[#FF5A1F]/40 cursor-pointer'
                        : isInRange
                        ? 'bg-[#FFF3EE] text-[#E0440E] hover:bg-[#FFE3D5] cursor-pointer'
                        : isDisabled
                        ? 'text-slate-300 cursor-not-allowed'
                        : isToday
                        ? 'bg-[#0A0A0A] text-white font-bold hover:bg-[#FF5A1F] cursor-pointer'
                        : 'text-[#0A0A0A] hover:bg-[#F5F5F4] hover:text-[#FF5A1F] cursor-pointer'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Footer Legend */}
            <div className="mt-3 pt-2.5 border-t border-[#F0F0EE] flex items-center justify-between gap-2 text-[10px] font-semibold">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A1F]" /> Sélection
                </span>
                {hasBooked && (
                  <span className="inline-flex items-center gap-1 text-rose-600">
                    <span className="w-2.5 h-2.5 rounded bg-rose-100 border border-rose-300" /> Réservée
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-slate-400 hover:text-[#0A0A0A] cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
