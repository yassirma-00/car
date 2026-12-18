export function formatMAD(value) {
  const num = Number(value) || 0;
  const formatted = new Intl.NumberFormat('fr-FR')
    .format(Math.round(num))
    .replace(/\u202f|\u00a0/g, ' ');
  return `${formatted} MAD`;
}

function parseLocalDate(dateStr) {
  if (!dateStr) return null;
  const s = String(dateStr).trim();
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return new Date(Number(y), Number(m) - 1, Number(d));
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDateFR(dateStr) {
  if (!dateStr) return '—';
  const d = parseLocalDate(dateStr);
  if (!d) return dateStr;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function formatDateShort(dateStr) {
  return formatDateFR(dateStr);
}

export function formatDateISO(date) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${yyyy}-${mm}-${dd}`;
}

export function calcDaysBetween(startDate, endDate) {
  if (!startDate || !endDate) return 1;
  const start = parseLocalDate(startDate);
  const end = parseLocalDate(endDate);
  if (!start || !end) return 1;
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
}

export function toInputDate(offsetDays = 0) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return formatDateISO(d);
}

export function rangesOverlap(startA, endA, startB, endB) {
  if (!startA || !endA || !startB || !endB) return false;
  return String(startA).slice(0, 10) <= String(endB).slice(0, 10) &&
         String(endA).slice(0, 10) >= String(startB).slice(0, 10);
}

export function findConflictingRange(ranges = [], startDate, endDate) {
  if (!Array.isArray(ranges) || !startDate || !endDate) return null;
  return ranges.find((r) => rangesOverlap(startDate, endDate, r.startDate, r.endDate)) || null;
}

export function findNextAvailableRange(ranges = [], minStart = toInputDate(0), durationDays = 3) {
  const safeDays = Math.max(1, durationDays);
  let cursor = parseLocalDate(minStart) || new Date();
  cursor.setHours(0, 0, 0, 0);
  for (let i = 0; i < 365; i += 1) {
    const startIso = formatDateISO(cursor);
    const endDate = new Date(cursor);
    endDate.setDate(endDate.getDate() + safeDays);
    const endIso = formatDateISO(endDate);
    const conflict = findConflictingRange(ranges, startIso, endIso);
    if (!conflict) {
      return { startDate: startIso, endDate: endIso };
    }
    const after = parseLocalDate(conflict.endDate);
    after.setDate(after.getDate() + 1);
    cursor = after > cursor ? after : new Date(cursor.getTime() + 86400000);
  }
  return { startDate: minStart, endDate: minStart };
}

export const VEHICLE_STATUS_STYLES = {
  Disponible: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    ring: 'ring-emerald-600/20',
    dot: 'bg-emerald-500'
  },
  Louée: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    ring: 'ring-amber-600/20',
    dot: 'bg-amber-500'
  },
  Maintenance: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    ring: 'ring-rose-600/20',
    dot: 'bg-rose-500'
  }
};

export const BOOKING_STATUS_STYLES = {
  'En attente': {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    ring: 'ring-amber-600/20',
    dot: 'bg-amber-500'
  },
  Confirmée: {
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    ring: 'ring-sky-600/20',
    dot: 'bg-sky-500'
  },
  'En cours': {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    ring: 'ring-emerald-600/20',
    dot: 'bg-emerald-500'
  },
  Terminée: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    ring: 'ring-slate-500/20',
    dot: 'bg-slate-500'
  },
  Annulée: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    ring: 'ring-rose-600/20',
    dot: 'bg-rose-500'
  }
};

export const VEHICLE_CATEGORIES = ['Toutes', 'Citadine', 'SUV', 'Berline', '4x4', 'Luxe'];
export const CITIES = ['Beni Mellal', 'Casablanca', 'Marrakech', 'Rabat', 'Agadir', 'Tanger'];

export const IMAGE_PRESET_OPTIONS = [
  { label: 'Opel Corsa (Cuivre)', url: '/images/car-hatch-copper.jpg' },
  { label: 'VW Golf 8 (Blanc)', url: '/images/car-hatch-white.jpg' },
  { label: 'Toyota RAV4 (Sable)', url: '/images/car-duster.jpg' },
  { label: 'Volvo XC60 (Argent)', url: '/images/car-suv-silver.jpg' },
  { label: 'BMW Série 5 (Bleu nuit)', url: '/images/car-sedan-blue.jpg' },
  { label: 'Mercedes Classe S (Noir)', url: '/images/car-sedan-black.jpg' },
  { label: 'Porsche Macan (Craie)', url: '/images/car-sport-suv.jpg' },
  { label: 'Range Rover Velar (Bronze)', url: '/images/car-range-bronze.jpg' },
  { label: 'Land Cruiser 300 (4x4)', url: '/images/car-4x4-white.jpg' }
];

export function formatWhatsAppUrl(phone = '06 77 11 52 11', text = '') {
  let digits = String(phone || '0677115211').replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0') && digits.length === 10) {
    digits = `212${digits.slice(1)}`;
  }
  const cleanPhone = digits || '212677115211';
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${cleanPhone}${query}`;
}

// Kept as a no-op so native <a href="https://wa.me/..." target="_blank" rel="noopener noreferrer">
// always handles navigation cleanly without triggering popup blockers or iframe X-Frame-Options errors.
export function openWhatsAppDirect() {}

export const COMPLAINT_STATUS_STYLES = {
  Nouvelle: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    ring: 'ring-rose-600/20',
    dot: 'bg-rose-500'
  },
  'En cours': {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    ring: 'ring-amber-600/20',
    dot: 'bg-amber-500'
  },
  Résolue: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    ring: 'ring-emerald-600/20',
    dot: 'bg-emerald-500'
  }
};

export const ANNOUNCEMENT_CATEGORY_STYLES = {
  Promotion: { bg: 'bg-[#FFF3EE]', text: 'text-[#FF5A1F]', ring: 'ring-[#FF5A1F]/20' },
  Nouveauté: { bg: 'bg-sky-50', text: 'text-sky-700', ring: 'ring-sky-600/20' },
  Actualité: { bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-600/20' },
  Info: { bg: 'bg-slate-100', text: 'text-slate-700', ring: 'ring-slate-500/20' }
};

export function exportToCSV(filename, headers, rows) {
  const escape = (val) => {
    const str = String(val ?? '');
    if (str.includes(';') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escape).join(';'), ...rows.map((r) => r.map(escape).join(';'))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
