import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  INITIAL_AGENCIES,
  INITIAL_VEHICLES,
  INITIAL_RESERVATIONS,
  EXTRAS_CATALOG,
  HISTORICAL_REVENUE
} from './seed.js';
import { createAuthManager } from './auth.js';
import { DEFAULT_SETTINGS, INITIAL_ANNOUNCEMENTS, mergeSettings } from './defaults.js';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const DIST_DIR = path.join(ROOT, 'dist');
const auth = createAuthManager(DATA_DIR);

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = {
      vehicles: INITIAL_VEHICLES,
      reservations: INITIAL_RESERVATIONS,
      agencies: INITIAL_AGENCIES,
      extras: EXTRAS_CATALOG,
      historicalRevenue: HISTORICAL_REVENUE,
      settings: DEFAULT_SETTINGS
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
    let dirty = false;
    if (!Array.isArray(parsed.extras)) {
      parsed.extras = EXTRAS_CATALOG;
      dirty = true;
    }
    if (!Array.isArray(parsed.agencies)) {
      parsed.agencies = INITIAL_AGENCIES;
      dirty = true;
    }
    if (!parsed.settings) {
      parsed.settings = DEFAULT_SETTINGS;
      dirty = true;
    } else if (!parsed.settings.whatsapp) {
      parsed.settings.whatsapp = '06 77 11 52 11';
      dirty = true;
    }
    if (!Array.isArray(parsed.announcements)) {
      parsed.announcements = INITIAL_ANNOUNCEMENTS;
      dirty = true;
    }
    if (!Array.isArray(parsed.complaints)) {
      parsed.complaints = [];
      dirty = true;
    }
    if (dirty) {
      fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), 'utf-8');
    }
    return parsed;
  } catch {
    const initial = {
      vehicles: INITIAL_VEHICLES,
      reservations: INITIAL_RESERVATIONS,
      agencies: INITIAL_AGENCIES,
      extras: EXTRAS_CATALOG,
      historicalRevenue: HISTORICAL_REVENUE,
      settings: DEFAULT_SETTINGS
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
}

function readDb() {
  return ensureDb();
}

function writeDb(db) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

function calcDays(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
}

function calculateBookingPrices(vehicle, startDate, endDate, extraIds = [], extrasCatalog = EXTRAS_CATALOG) {
  const days = calcDays(startDate, endDate);
  const basePrice = days * Number(vehicle.pricePerDay || 0);
  const extrasPrice = extraIds.reduce((sum, id) => {
    const extra = extrasCatalog.find((e) => e.id === id);
    return sum + (extra ? Number(extra.pricePerDay) * days : 0);
  }, 0);
  return {
    days,
    basePrice,
    extrasPrice,
    totalPrice: basePrice + extrasPrice
  };
}

function generateCode() {
  const num = Math.floor(100 + Math.random() * 900);
  return `ATD-2026-${num}`;
}

const app = express();
app.set('trust proxy', true);
app.use(cors({
  origin: true,
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Admin-Token']
}));
app.use(express.json({ limit: '12mb' }));

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

const ALLOWED_IMAGE_MIMES = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif'
};

// Protected image upload endpoint (saves to data/uploads/ so files persist across restarts)
app.post('/api/upload', auth.requireAuth, (req, res) => {
  const { dataUrl } = req.body || {};
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return res.status(400).json({ error: 'Fichier image invalide.' });
  }
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) {
    return res.status(400).json({ error: 'Format d’image non reconnu.' });
  }
  const mime = match[1].toLowerCase();
  const ext = ALLOWED_IMAGE_MIMES[mime];
  if (!ext) {
    return res.status(400).json({ error: 'Formats acceptés : JPG, PNG, WebP ou GIF.' });
  }
  const buffer = Buffer.from(match[2], 'base64');
  if (!buffer.length || buffer.length > 8 * 1024 * 1024) {
    return res.status(400).json({ error: 'Taille maximale autorisée : 8 Mo.' });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const filename = `img-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  res.status(201).json({ url: `/uploads/${filename}`, filename });
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Authentication endpoints
app.post('/api/auth/login', (req, res) => {
  const { email, password, remember = true } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Veuillez renseigner votre email et votre mot de passe.' });
  }
  const result = auth.authenticate(email, password, Boolean(remember));
  if (!result) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }
  auth.setSessionCookie(req, res, result.token, result.maxAgeSec);
  res.json({ token: result.token, user: result.user, expiresAt: result.expiresAt });
});

// Always returns 200 (never spams console with 401 when visitor is logged out)
app.get('/api/auth/session', (req, res) => {
  const session = auth.getSessionFromRequest(req);
  if (!session) {
    return res.json({ authenticated: false, user: null });
  }
  res.json({ authenticated: true, user: session.user });
});

app.get('/api/auth/me', auth.requireAuth, (req, res) => {
  res.json({ user: req.adminUser });
});

app.post('/api/auth/credentials', auth.requireAuth, (req, res) => {
  const { currentPassword, newEmail, newPassword } = req.body || {};
  if (!currentPassword) {
    return res.status(400).json({ error: 'Veuillez saisir votre mot de passe actuel.' });
  }
  const result = auth.updateCredentials(
    req.adminUser.email,
    currentPassword,
    newEmail,
    newPassword
  );
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }
  auth.setSessionCookie(req, res, result.token, result.maxAgeSec);
  res.json({ token: result.token, user: result.user, expiresAt: result.expiresAt });
});

app.post('/api/auth/logout', (req, res) => {
  const session = auth.getSessionFromRequest(req);
  if (session) {
    auth.revokeToken(session.token);
  }
  auth.clearSessionCookie(req, res);
  res.json({ ok: true });
});

// Site settings & CMS content (public read, admin write)
app.get('/api/settings', (_req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  const db = readDb();
  res.json(mergeSettings(db.settings));
});

app.put('/api/settings', auth.requireAuth, (req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  const db = readDb();
  const next = mergeSettings(db.settings, req.body || {});
  db.settings = next;
  writeDb(db);
  res.json(next);
});

app.post('/api/settings/reset', auth.requireAuth, (_req, res) => {
  const db = readDb();
  db.settings = DEFAULT_SETTINGS;
  writeDb(db);
  res.json(DEFAULT_SETTINGS);
});

// Full JSON backup export (admin only)
app.get('/api/admin/export', auth.requireAuth, (_req, res) => {
  const db = readDb();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="atlasdrive-backup.json"');
  res.send(JSON.stringify(db, null, 2));
});

// Meta: agencies CRUD
app.get('/api/agencies', (_req, res) => {
  const db = readDb();
  const agenciesWithCounts = db.agencies.map((ag) => ({
    ...ag,
    vehicleCount: db.vehicles.filter((v) => v.agency === ag.city).length,
    availableCount: db.vehicles.filter((v) => v.agency === ag.city && v.status === 'Disponible').length
  }));
  res.json(agenciesWithCounts);
});

app.post('/api/agencies', auth.requireAuth, (req, res) => {
  const db = readDb();
  const body = req.body || {};
  const city = String(body.city || '').trim();
  if (!city) {
    return res.status(400).json({ error: 'Le nom de la ville est requis.' });
  }
  const newAgency = {
    id: `ag-${Date.now()}`,
    city,
    name: String(body.name || `AtlasDrive ${city}`).trim(),
    address: String(body.address || '').trim(),
    phone: String(body.phone || '').trim(),
    whatsapp: String(body.whatsapp || '').trim(),
    hours: String(body.hours || '7j/7 · 08:00 - 20:00').trim(),
    airport: Boolean(body.airport)
  };
  db.agencies.push(newAgency);
  writeDb(db);
  res.status(201).json({ ...newAgency, vehicleCount: 0, availableCount: 0 });
});

app.put('/api/agencies/:id', auth.requireAuth, (req, res) => {
  const db = readDb();
  const idx = db.agencies.findIndex((a) => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Agence introuvable' });
  const prev = db.agencies[idx];
  const body = req.body || {};
  const nextCity = body.city !== undefined ? String(body.city).trim() : prev.city;
  const updated = {
    ...prev,
    city: nextCity || prev.city,
    name: body.name !== undefined ? String(body.name).trim() : prev.name,
    address: body.address !== undefined ? String(body.address).trim() : prev.address,
    phone: body.phone !== undefined ? String(body.phone).trim() : prev.phone,
    whatsapp: body.whatsapp !== undefined ? String(body.whatsapp).trim() : (prev.whatsapp || ''),
    hours: body.hours !== undefined ? String(body.hours).trim() : prev.hours,
    airport: body.airport !== undefined ? Boolean(body.airport) : prev.airport
  };
  // Keep vehicle & reservation city links synced if renamed
  if (nextCity && nextCity !== prev.city) {
    db.vehicles = db.vehicles.map((v) => (v.agency === prev.city ? { ...v, agency: nextCity } : v));
    db.reservations = db.reservations.map((r) => (r.pickupAgency === prev.city ? { ...r, pickupAgency: nextCity } : r));
  }
  db.agencies[idx] = updated;
  writeDb(db);
  res.json(updated);
});

app.delete('/api/agencies/:id', auth.requireAuth, (req, res) => {
  const db = readDb();
  const exists = db.agencies.some((a) => a.id === req.params.id);
  if (!exists) return res.status(404).json({ error: 'Agence introuvable' });
  db.agencies = db.agencies.filter((a) => a.id !== req.params.id);
  writeDb(db);
  res.json({ deleted: true, id: req.params.id });
});

// Extras / Options CRUD
app.get('/api/extras', (_req, res) => {
  const db = readDb();
  res.json(db.extras || EXTRAS_CATALOG);
});

app.post('/api/extras', auth.requireAuth, (req, res) => {
  const db = readDb();
  const body = req.body || {};
  const label = String(body.label || '').trim();
  const pricePerDay = Number(body.pricePerDay);
  if (!label || Number.isNaN(pricePerDay) || pricePerDay < 0) {
    return res.status(400).json({ error: 'Libellé et tarif/jour valide requis.' });
  }
  const newExtra = {
    id: `ext_${Date.now()}`,
    label,
    pricePerDay,
    description: String(body.description || '').trim()
  };
  db.extras = [...(db.extras || EXTRAS_CATALOG), newExtra];
  writeDb(db);
  res.status(201).json(newExtra);
});

app.put('/api/extras/:id', auth.requireAuth, (req, res) => {
  const db = readDb();
  db.extras = db.extras || EXTRAS_CATALOG;
  const idx = db.extras.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Option introuvable' });
  const prev = db.extras[idx];
  const body = req.body || {};
  const updated = {
    ...prev,
    label: body.label !== undefined ? String(body.label).trim() : prev.label,
    pricePerDay: body.pricePerDay !== undefined ? Number(body.pricePerDay) : prev.pricePerDay,
    description: body.description !== undefined ? String(body.description).trim() : prev.description
  };
  db.extras[idx] = updated;
  writeDb(db);
  res.json(updated);
});

app.delete('/api/extras/:id', auth.requireAuth, (req, res) => {
  const db = readDb();
  db.extras = (db.extras || EXTRAS_CATALOG).filter((e) => e.id !== req.params.id);
  writeDb(db);
  res.json({ deleted: true, id: req.params.id });
});

// Vehicles CRUD
const ACTIVE_BOOKING_STATUSES = new Set(['Confirmée', 'En cours']);

function fmtDateDMY(iso) {
  if (!iso) return '—';
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(iso);
}

function datesOverlap(aStart, aEnd, bStart, bEnd) {
  if (!aStart || !aEnd || !bStart || !bEnd) return false;
  return String(aStart).slice(0, 10) <= String(bEnd).slice(0, 10) &&
         String(aEnd).slice(0, 10) >= String(bStart).slice(0, 10);
}

function getVehicleBookedRanges(reservations, vehicleId) {
  const todayIso = new Date().toISOString().slice(0, 10);
  return (reservations || [])
    .filter(
      (r) =>
        r.vehicleId === vehicleId &&
        ACTIVE_BOOKING_STATUSES.has(r.status) &&
        String(r.endDate).slice(0, 10) >= todayIso
    )
    .sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)))
    .map((r) => ({
      id: r.id,
      startDate: r.startDate,
      endDate: r.endDate,
      status: r.status
    }));
}

app.get('/api/vehicles', (req, res) => {
  const db = readDb();
  let list = db.vehicles.map((v) => ({
    ...v,
    bookedRanges: getVehicleBookedRanges(db.reservations, v.id)
  }));
  const { category, agency, status, search, availableOnly, sort } = req.query;

  if (category && category !== 'Toutes') {
    list = list.filter((v) => v.category === category);
  }
  if (agency && agency !== 'Toutes') {
    list = list.filter((v) => v.agency === agency);
  }
  if (status && status !== 'Tous') {
    list = list.filter((v) => v.status === status);
  }
  if (availableOnly === 'true') {
    list = list.filter((v) => v.status === 'Disponible');
  }
  if (search && String(search).trim()) {
    const q = String(search).toLowerCase().trim();
    list = list.filter(
      (v) =>
        v.brand.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.plate.toLowerCase().includes(q) ||
        v.agency.toLowerCase().includes(q)
    );
  }

  if (sort === 'price_asc') list.sort((a, b) => a.pricePerDay - b.pricePerDay);
  else if (sort === 'price_desc') list.sort((a, b) => b.pricePerDay - a.pricePerDay);
  else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
  else if (sort === 'year') list.sort((a, b) => b.year - a.year);

  res.json(list);
});

app.get('/api/vehicles/:id', (req, res) => {
  const db = readDb();
  const vehicle = db.vehicles.find((v) => v.id === req.params.id);
  if (!vehicle) return res.status(404).json({ error: 'Véhicule introuvable' });
  res.json({
    ...vehicle,
    bookedRanges: getVehicleBookedRanges(db.reservations, vehicle.id)
  });
});

app.post('/api/vehicles', auth.requireAuth, (req, res) => {
  const db = readDb();
  const body = req.body || {};
  if (!body.brand || !body.model || !body.pricePerDay) {
    return res.status(400).json({ error: 'Marque, modèle et tarif journalier sont requis.' });
  }

  const newVehicle = {
    id: `veh-${Date.now()}`,
    brand: String(body.brand).trim(),
    model: String(body.model).trim(),
    year: Number(body.year) || 2025,
    plate: String(body.plate || `${Math.floor(10000 + Math.random() * 89999)}-A-26`).trim().toUpperCase(),
    category: body.category || 'SUV',
    agency: body.agency || 'Beni Mellal',
    transmission: body.transmission || 'Automatique',
    fuel: body.fuel || 'Diesel',
    seats: Number(body.seats) || 5,
    luggage: Number(body.luggage) || 3,
    doors: Number(body.doors) || 5,
    pricePerDay: Number(body.pricePerDay),
    rating: Number(body.rating) || 4.8,
    trips: Number(body.trips) || 0,
    status: ['Disponible', 'Louée', 'Maintenance'].includes(body.status) ? body.status : 'Disponible',
    featured: Boolean(body.featured),
    color: String(body.color || 'Noir Métallisé').trim(),
    mileage: Number(body.mileage) || 5000,
    image: body.image || '/images/car-suv-silver.jpg',
    description: String(body.description || 'Véhicule récent entretenu dans nos ateliers AtlasDrive.').trim(),
    features: Array.isArray(body.features) && body.features.length
      ? body.features
      : ['Climatisation auto', 'Bluetooth / CarPlay', 'Aide au stationnement', 'Assurance incluse']
  };

  db.vehicles.unshift(newVehicle);
  writeDb(db);
  res.status(201).json(newVehicle);
});

app.put('/api/vehicles/:id', auth.requireAuth, (req, res) => {
  const db = readDb();
  const idx = db.vehicles.findIndex((v) => v.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Véhicule introuvable' });

  const current = db.vehicles[idx];
  const body = req.body || {};
  const updated = {
    ...current,
    ...body,
    id: current.id,
    year: body.year !== undefined ? Number(body.year) : current.year,
    seats: body.seats !== undefined ? Number(body.seats) : current.seats,
    luggage: body.luggage !== undefined ? Number(body.luggage) : current.luggage,
    doors: body.doors !== undefined ? Number(body.doors) : current.doors,
    pricePerDay: body.pricePerDay !== undefined ? Number(body.pricePerDay) : current.pricePerDay,
    mileage: body.mileage !== undefined ? Number(body.mileage) : current.mileage,
    featured: body.featured !== undefined ? Boolean(body.featured) : current.featured
  };

  db.vehicles[idx] = updated;
  writeDb(db);
  res.json(updated);
});

app.delete('/api/vehicles/:id', auth.requireAuth, (req, res) => {
  const db = readDb();
  const exists = db.vehicles.some((v) => v.id === req.params.id);
  if (!exists) return res.status(404).json({ error: 'Véhicule introuvable' });

  db.vehicles = db.vehicles.filter((v) => v.id !== req.params.id);
  writeDb(db);
  res.json({ deleted: true, id: req.params.id });
});

// Reservations CRUD
app.get('/api/reservations', auth.requireAuth, (req, res) => {
  const db = readDb();
  let list = db.reservations.map((r) => {
    const vehicle = db.vehicles.find((v) => v.id === r.vehicleId);
    return {
      ...r,
      vehicle: vehicle
        ? {
            id: vehicle.id,
            brand: vehicle.brand,
            model: vehicle.model,
            plate: vehicle.plate,
            category: vehicle.category,
            image: vehicle.image,
            pricePerDay: vehicle.pricePerDay
          }
        : null
    };
  });

  const { status, search } = req.query;
  if (status && status !== 'Toutes') {
    list = list.filter((r) => r.status === status);
  }
  if (search && String(search).trim()) {
    const q = String(search).toLowerCase().trim();
    list = list.filter(
      (r) =>
        r.code.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.customerEmail.toLowerCase().includes(q) ||
        r.customerPhone.toLowerCase().includes(q) ||
        r.pickupAgency.toLowerCase().includes(q) ||
        (r.vehicle && `${r.vehicle.brand} ${r.vehicle.model} ${r.vehicle.plate}`.toLowerCase().includes(q))
    );
  }

  list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(list);
});

app.post('/api/reservations', (req, res) => {
  const db = readDb();
  const body = req.body || {};
  const vehicle = db.vehicles.find((v) => v.id === body.vehicleId);
  if (!vehicle) {
    return res.status(400).json({ error: 'Véhicule sélectionné introuvable.' });
  }
  if (!body.customerName || !body.customerPhone || !body.startDate || !body.endDate) {
    return res.status(400).json({ error: 'Veuillez renseigner le nom, le téléphone et les dates de location.' });
  }
  if (new Date(body.endDate) < new Date(body.startDate)) {
    return res.status(400).json({ error: 'La date de retour doit être postérieure à la date de retrait.' });
  }

  // Prevent double-booking on overlapping dates while allowing other free dates
  const allowedStatuses = ['En attente', 'Confirmée', 'En cours', 'Terminée', 'Annulée'];
  const isAdmin = Boolean(auth.getSessionFromRequest(req));
  const status = isAdmin && allowedStatuses.includes(body.status) ? body.status : 'En attente';

  if (status !== 'Annulée' && status !== 'Terminée') {
    const conflict = db.reservations.find(
      (r) =>
        r.vehicleId === vehicle.id &&
        ACTIVE_BOOKING_STATUSES.has(r.status) &&
        datesOverlap(body.startDate, body.endDate, r.startDate, r.endDate)
    );
    if (conflict) {
      return res.status(409).json({
        error: `Ce véhicule est déjà loué du ${fmtDateDMY(conflict.startDate)} au ${fmtDateDMY(conflict.endDate)}. Veuillez choisir d’autres dates.`,
        conflict: { startDate: conflict.startDate, endDate: conflict.endDate }
      });
    }
  }

  const extras = Array.isArray(body.extras) ? body.extras : [];
  const { days, basePrice, extrasPrice, totalPrice } = calculateBookingPrices(
    vehicle,
    body.startDate,
    body.endDate,
    extras,
    db.extras || EXTRAS_CATALOG
  );

  const newRes = {
    id: `res-${Date.now()}`,
    code: generateCode(),
    vehicleId: vehicle.id,
    customerName: String(body.customerName).trim(),
    customerEmail: String(body.customerEmail || '').trim(),
    customerPhone: String(body.customerPhone).trim(),
    licenseNumber: String(body.licenseNumber || 'Non renseigné').trim().toUpperCase(),
    pickupAgency: body.pickupAgency || vehicle.agency,
    startDate: body.startDate,
    endDate: body.endDate,
    days,
    extras,
    basePrice,
    extrasPrice,
    totalPrice,
    status,
    notes: String(body.notes || '').trim(),
    createdAt: new Date().toISOString()
  };

  db.reservations.unshift(newRes);

  // Sync vehicle status when booking starts immediately
  if (status === 'En cours') {
    const vIdx = db.vehicles.findIndex((v) => v.id === vehicle.id);
    if (vIdx !== -1) db.vehicles[vIdx].status = 'Louée';
  }

  writeDb(db);
  res.status(201).json({
    ...newRes,
    vehicle: {
      id: vehicle.id,
      brand: vehicle.brand,
      model: vehicle.model,
      plate: vehicle.plate,
      category: vehicle.category,
      image: vehicle.image,
      pricePerDay: vehicle.pricePerDay
    }
  });
});

app.put('/api/reservations/:id', auth.requireAuth, (req, res) => {
  const db = readDb();
  const idx = db.reservations.findIndex((r) => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Réservation introuvable' });

  const current = db.reservations[idx];
  const body = req.body || {};
  const allowedStatuses = ['En attente', 'Confirmée', 'En cours', 'Terminée', 'Annulée'];

  const updated = {
    ...current,
    status: body.status && allowedStatuses.includes(body.status) ? body.status : current.status,
    notes: body.notes !== undefined ? String(body.notes) : current.notes,
    pickupAgency: body.pickupAgency || current.pickupAgency,
    startDate: body.startDate || current.startDate,
    endDate: body.endDate || current.endDate
  };

  if (ACTIVE_BOOKING_STATUSES.has(updated.status)) {
    const conflict = db.reservations.find(
      (r) =>
        r.id !== current.id &&
        r.vehicleId === current.vehicleId &&
        ACTIVE_BOOKING_STATUSES.has(r.status) &&
        datesOverlap(updated.startDate, updated.endDate, r.startDate, r.endDate)
    );
    if (conflict) {
      return res.status(409).json({
        error: `Ce véhicule est déjà loué du ${fmtDateDMY(conflict.startDate)} au ${fmtDateDMY(conflict.endDate)}.`,
        conflict: { startDate: conflict.startDate, endDate: conflict.endDate }
      });
    }
  }

  // Optional vehicle status sync requested by admin workflow
  if (body.syncVehicleStatus && body.status) {
    const vIdx = db.vehicles.findIndex((v) => v.id === current.vehicleId);
    if (vIdx !== -1) {
      if (body.status === 'En cours') {
        db.vehicles[vIdx].status = 'Louée';
      } else if (body.status === 'Terminée' || body.status === 'Annulée') {
        db.vehicles[vIdx].status = 'Disponible';
        if (body.status === 'Terminée' && current.status !== 'Terminée') {
          db.vehicles[vIdx].trips = (db.vehicles[vIdx].trips || 0) + 1;
        }
      }
    }
  }

  db.reservations[idx] = updated;
  writeDb(db);

  const vehicle = db.vehicles.find((v) => v.id === updated.vehicleId);
  res.json({
    ...updated,
    vehicle: vehicle
      ? {
          id: vehicle.id,
          brand: vehicle.brand,
          model: vehicle.model,
          plate: vehicle.plate,
          category: vehicle.category,
          image: vehicle.image,
          pricePerDay: vehicle.pricePerDay
        }
      : null
  });
});

app.delete('/api/reservations/:id', auth.requireAuth, (req, res) => {
  const db = readDb();
  const exists = db.reservations.some((r) => r.id === req.params.id);
  if (!exists) return res.status(404).json({ error: 'Réservation introuvable' });

  db.reservations = db.reservations.filter((r) => r.id !== req.params.id);
  writeDb(db);
  res.json({ deleted: true, id: req.params.id });
});

// Analytics & Dashboard KPIs
app.get('/api/stats', auth.requireAuth, (_req, res) => {
  const db = readDb();
  const totalVehicles = db.vehicles.length;
  const availableVehicles = db.vehicles.filter((v) => v.status === 'Disponible').length;
  const rentedVehicles = db.vehicles.filter((v) => v.status === 'Louée').length;
  const maintenanceVehicles = db.vehicles.filter((v) => v.status === 'Maintenance').length;
  const dailyPotential = db.vehicles.reduce((sum, v) => sum + Number(v.pricePerDay || 0), 0);

  const validReservations = db.reservations.filter((r) => r.status !== 'Annulée');
  const confirmedRevenue = db.reservations
    .filter((r) => ['Confirmée', 'En cours', 'Terminée'].includes(r.status))
    .reduce((sum, r) => sum + Number(r.totalPrice || 0), 0);

  const pendingCount = db.reservations.filter((r) => r.status === 'En attente').length;
  const activeCount = db.reservations.filter((r) => r.status === 'En cours').length;
  const confirmedCount = db.reservations.filter((r) => r.status === 'Confirmée').length;
  const completedCount = db.reservations.filter((r) => r.status === 'Terminée').length;
  const cancelledCount = db.reservations.filter((r) => r.status === 'Annulée').length;

  const occupancyRate = totalVehicles > 0
    ? Math.round((rentedVehicles / totalVehicles) * 100)
    : 0;

  const totalBookings = db.reservations.length;
  const confirmedOrBetter = confirmedCount + activeCount + completedCount;
  const reservationRate = totalBookings > 0
    ? Math.round((confirmedOrBetter / totalBookings) * 100)
    : 0;
  const cancellationRate = totalBookings > 0
    ? Math.round((cancelledCount / totalBookings) * 100)
    : 0;
  const pendingRate = totalBookings > 0
    ? Math.round((pendingCount / totalBookings) * 100)
    : 0;

  const bookedVehicleIds = new Set(
    db.reservations
      .filter((r) => ['En attente', 'Confirmée', 'En cours'].includes(r.status))
      .map((r) => r.vehicleId)
  );
  const utilizationRate = totalVehicles > 0
    ? Math.round((bookedVehicleIds.size / totalVehicles) * 100)
    : 0;

  const avgBookingValue = validReservations.length > 0
    ? Math.round(validReservations.reduce((s, r) => s + r.totalPrice, 0) / validReservations.length)
    : 0;

  const totalDaysBooked = validReservations.reduce((s, r) => s + Number(r.days || 0), 0);

  // Dynamic current month (Déc.) revenue (no demo offset once reset)
  const decRevenue = validReservations.reduce((s, r) => s + Number(r.totalPrice || 0), 0);
  const hasHistory = Array.isArray(db.historicalRevenue) && db.historicalRevenue.length > 0;
  const monthlySeries = hasHistory
    ? [
        ...db.historicalRevenue,
        { month: 'Déc.', revenue: decRevenue + 32400, bookings: validReservations.length + 14 }
      ]
    : [
        { month: 'Déc.', revenue: decRevenue, bookings: validReservations.length }
      ];

  // Category breakdown from reservations
  const catMap = {};
  db.reservations.forEach((r) => {
    if (r.status === 'Annulée') return;
    const v = db.vehicles.find((veh) => veh.id === r.vehicleId);
    const cat = v ? v.category : 'Autre';
    catMap[cat] = (catMap[cat] || 0) + r.totalPrice;
  });
  const categoryBreakdown = Object.entries(catMap).map(([name, value]) => ({ name, value }));

  // Per-agency performance & reservation rate
  const agencyPerformance = db.agencies.map((ag) => {
    const cityVehicles = db.vehicles.filter((v) => v.agency === ag.city);
    const cityBookings = db.reservations.filter((r) => r.pickupAgency === ag.city);
    const cityValid = cityBookings.filter((r) => r.status !== 'Annulée');
    const cityConfirmed = cityBookings.filter((r) => ['Confirmée', 'En cours', 'Terminée'].includes(r.status));
    const revenue = cityValid.reduce((s, r) => s + Number(r.totalPrice || 0), 0);
    const bookingRate = cityBookings.length > 0
      ? Math.round((cityConfirmed.length / cityBookings.length) * 100)
      : 0;
    return {
      city: ag.city,
      vehicles: cityVehicles.length,
      available: cityVehicles.filter((v) => v.status === 'Disponible').length,
      reservations: cityBookings.length,
      confirmed: cityConfirmed.length,
      bookingRate,
      revenue
    };
  }).sort((a, b) => b.revenue - a.revenue);

  // Top performing vehicles
  const vehicleStatsMap = {};
  db.reservations.forEach((r) => {
    if (r.status === 'Annulée') return;
    if (!vehicleStatsMap[r.vehicleId]) {
      vehicleStatsMap[r.vehicleId] = { bookings: 0, days: 0, revenue: 0 };
    }
    vehicleStatsMap[r.vehicleId].bookings += 1;
    vehicleStatsMap[r.vehicleId].days += Number(r.days || 0);
    vehicleStatsMap[r.vehicleId].revenue += Number(r.totalPrice || 0);
  });
  const topVehicles = Object.entries(vehicleStatsMap)
    .map(([vehId, info]) => {
      const v = db.vehicles.find((item) => item.id === vehId);
      if (!v) return null;
      return {
        id: v.id,
        name: `${v.brand} ${v.model}`,
        category: v.category,
        image: v.image,
        ...info
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 4);

  res.json({
    fleet: {
      total: totalVehicles,
      available: availableVehicles,
      rented: rentedVehicles,
      maintenance: maintenanceVehicles,
      dailyPotential,
      occupancyRate
    },
    bookings: {
      total: totalBookings,
      pending: pendingCount,
      confirmed: confirmedCount,
      active: activeCount,
      completed: completedCount,
      cancelled: cancelledCount,
      confirmedRevenue,
      avgBookingValue,
      totalDaysBooked
    },
    rates: {
      reservationRate,
      occupancyRate,
      utilizationRate,
      cancellationRate,
      pendingRate
    },
    agencyPerformance,
    topVehicles,
    monthlySeries,
    categoryBreakdown,
    complaints: {
      total: (db.complaints || []).length,
      open: (db.complaints || []).filter((c) => c.status !== 'Résolue').length
    }
  });
});

// Announcements CRUD (public active read, admin full CRUD)
app.get('/api/announcements', (req, res) => {
  const db = readDb();
  const isAdmin = Boolean(auth.getSessionFromRequest(req));
  const includeAll = isAdmin && req.query.all === '1';
  let list = Array.isArray(db.announcements) ? [...db.announcements] : [];
  if (!includeAll) {
    list = list.filter((a) => a.active !== false);
  }
  list.sort((a, b) => {
    if (Boolean(b.pinned) !== Boolean(a.pinned)) return Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
    return new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt);
  });
  res.json(list);
});

app.post('/api/announcements', auth.requireAuth, (req, res) => {
  const db = readDb();
  const body = req.body || {};
  const title = String(body.title || '').trim();
  const content = String(body.content || '').trim();
  if (!title || !content) {
    return res.status(400).json({ error: 'Titre et contenu sont requis.' });
  }
  const item = {
    id: `ann-${Date.now()}`,
    title,
    category: ['Promotion', 'Nouveauté', 'Actualité', 'Info'].includes(body.category) ? body.category : 'Actualité',
    content,
    date: body.date || new Date().toISOString().slice(0, 10),
    image: String(body.image || '').trim(),
    ctaText: String(body.ctaText || '').trim(),
    ctaLink: String(body.ctaLink || '').trim(),
    pinned: Boolean(body.pinned),
    active: body.active !== false,
    createdAt: new Date().toISOString()
  };
  db.announcements = [item, ...(db.announcements || [])];
  writeDb(db);
  res.status(201).json(item);
});

app.put('/api/announcements/:id', auth.requireAuth, (req, res) => {
  const db = readDb();
  const list = db.announcements || [];
  const idx = list.findIndex((a) => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Annonce introuvable' });
  const prev = list[idx];
  const body = req.body || {};
  const updated = {
    ...prev,
    ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
    ...(body.category !== undefined ? { category: body.category } : {}),
    ...(body.content !== undefined ? { content: String(body.content).trim() } : {}),
    ...(body.date !== undefined ? { date: body.date } : {}),
    ...(body.image !== undefined ? { image: String(body.image).trim() } : {}),
    ...(body.ctaText !== undefined ? { ctaText: String(body.ctaText).trim() } : {}),
    ...(body.ctaLink !== undefined ? { ctaLink: String(body.ctaLink).trim() } : {}),
    ...(body.pinned !== undefined ? { pinned: Boolean(body.pinned) } : {}),
    ...(body.active !== undefined ? { active: Boolean(body.active) } : {})
  };
  list[idx] = updated;
  db.announcements = list;
  writeDb(db);
  res.json(updated);
});

app.delete('/api/announcements/:id', auth.requireAuth, (req, res) => {
  const db = readDb();
  db.announcements = (db.announcements || []).filter((a) => a.id !== req.params.id);
  writeDb(db);
  res.json({ deleted: true, id: req.params.id });
});

// Client Complaints CRUD (public POST, protected management)
app.get('/api/complaints', auth.requireAuth, (_req, res) => {
  const db = readDb();
  const list = [...(db.complaints || [])].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  res.json(list);
});

app.post('/api/complaints', (req, res) => {
  const db = readDb();
  const body = req.body || {};
  const customerName = String(body.customerName || '').trim();
  const customerPhone = String(body.customerPhone || '').trim();
  const message = String(body.message || '').trim();
  if (!customerName || !customerPhone || !message) {
    return res.status(400).json({ error: 'Nom, téléphone et message sont obligatoires.' });
  }
  const code = `REC-2026-${Math.floor(100 + Math.random() * 900)}`;
  const item = {
    id: `rec-${Date.now()}`,
    code,
    customerName,
    customerPhone,
    customerEmail: String(body.customerEmail || '').trim(),
    bookingCode: String(body.bookingCode || '').trim().toUpperCase(),
    category: String(body.category || 'Service client').trim(),
    subject: String(body.subject || '').trim(),
    message,
    status: 'Nouvelle',
    adminNote: '',
    createdAt: new Date().toISOString()
  };
  db.complaints = [item, ...(db.complaints || [])];
  writeDb(db);
  res.status(201).json(item);
});

app.put('/api/complaints/:id', auth.requireAuth, (req, res) => {
  const db = readDb();
  const list = db.complaints || [];
  const idx = list.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Réclamation introuvable' });
  const prev = list[idx];
  const body = req.body || {};
  const allowed = ['Nouvelle', 'En cours', 'Résolue'];
  const updated = {
    ...prev,
    ...(body.status && allowed.includes(body.status) ? { status: body.status } : {}),
    ...(body.adminNote !== undefined ? { adminNote: String(body.adminNote).trim() } : {})
  };
  list[idx] = updated;
  db.complaints = list;
  writeDb(db);
  res.json(updated);
});

app.delete('/api/complaints/:id', auth.requireAuth, (req, res) => {
  const db = readDb();
  db.complaints = (db.complaints || []).filter((c) => c.id !== req.params.id);
  writeDb(db);
  res.json({ deleted: true, id: req.params.id });
});

// Serve built Vite SPA
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, '0.0.0.0', () => {
  ensureDb();
  console.log(`AtlasDrive server listening on http://0.0.0.0:${PORT}`);
});
