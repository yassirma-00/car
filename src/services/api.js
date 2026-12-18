const API_BASE = '/api';
const TOKEN_KEY = 'atlasdrive_admin_token';

// Always keep token in JS memory so authentication works even inside
// sandboxed iframes where localStorage / sessionStorage are blocked.
let memoryToken = null;

export function getStoredToken() {
  if (memoryToken) return memoryToken;
  try {
    const stored = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || null;
    if (stored) memoryToken = stored;
    return stored;
  } catch {
    return memoryToken;
  }
}

export function setStoredToken(token, remember = true) {
  memoryToken = token || null;
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    if (!token) return;
    if (remember) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      sessionStorage.setItem(TOKEN_KEY, token);
    }
  } catch {
    // Storage blocked in sandboxed iframe — memoryToken + HttpOnly cookie still work!
  }
}

async function request(url, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
          'X-Admin-Token': token
        }
      : {}),
    ...(options.headers || {})
  };

  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
    credentials: 'same-origin'
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Erreur serveur (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  // Auth
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  session: () => request('/auth/session'),
  me: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),
  updateCredentials: (payload) =>
    request('/auth/credentials', { method: 'POST', body: JSON.stringify(payload) }),

  // Public meta & settings
  getAgencies: () => request('/agencies'),
  createAgency: (payload) =>
    request('/agencies', { method: 'POST', body: JSON.stringify(payload) }),
  updateAgency: (id, payload) =>
    request(`/agencies/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAgency: (id) =>
    request(`/agencies/${id}`, { method: 'DELETE' }),

  getExtras: () => request('/extras'),
  createExtra: (payload) =>
    request('/extras', { method: 'POST', body: JSON.stringify(payload) }),
  updateExtra: (id, payload) =>
    request(`/extras/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteExtra: (id) =>
    request(`/extras/${id}`, { method: 'DELETE' }),

  getSettings: () => request(`/settings?_=${Date.now()}`, { cache: 'no-store' }),
  updateSettings: (payload) =>
    request('/settings', { method: 'PUT', body: JSON.stringify(payload) }),
  resetSettings: () =>
    request('/settings/reset', { method: 'POST' }),
  uploadImage: async (file) => {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Impossible de lire le fichier sélectionné.'));
      reader.readAsDataURL(file);
    });
    return request('/upload', {
      method: 'POST',
      body: JSON.stringify({ dataUrl, filename: file.name })
    });
  },
  exportBackup: async () => {
    const token = getStoredToken();
    const res = await fetch(`${API_BASE}/admin/export`, {
      headers: token
        ? { Authorization: `Bearer ${token}`, 'X-Admin-Token': token }
        : {},
      credentials: 'same-origin'
    });
    if (!res.ok) throw new Error(`Export échoué (${res.status})`);
    return res.blob();
  },

  // Protected stats
  getStats: () => request('/stats'),

  // Announcements
  getAnnouncements: (all = false) =>
    request(`/announcements${all ? '?all=1' : ''}`),
  createAnnouncement: (payload) =>
    request('/announcements', { method: 'POST', body: JSON.stringify(payload) }),
  updateAnnouncement: (id, payload) =>
    request(`/announcements/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAnnouncement: (id) =>
    request(`/announcements/${id}`, { method: 'DELETE' }),

  // Complaints (public POST, protected read/update/delete)
  getComplaints: () => request('/complaints'),
  createComplaint: (payload) =>
    request('/complaints', { method: 'POST', body: JSON.stringify(payload) }),
  updateComplaint: (id, payload) =>
    request(`/complaints/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteComplaint: (id) =>
    request(`/complaints/${id}`, { method: 'DELETE' }),

  // Vehicles
  getVehicles: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') query.set(k, String(v));
    });
    const qs = query.toString();
    return request(`/vehicles${qs ? `?${qs}` : ''}`);
  },
  createVehicle: (payload) =>
    request('/vehicles', { method: 'POST', body: JSON.stringify(payload) }),
  updateVehicle: (id, payload) =>
    request(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteVehicle: (id) =>
    request(`/vehicles/${id}`, { method: 'DELETE' }),

  // Reservations
  getReservations: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') query.set(k, String(v));
    });
    const qs = query.toString();
    return request(`/reservations${qs ? `?${qs}` : ''}`);
  },
  createReservation: (payload) =>
    request('/reservations', { method: 'POST', body: JSON.stringify(payload) }),
  updateReservation: (id, payload) =>
    request(`/reservations/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteReservation: (id) =>
    request(`/reservations/${id}`, { method: 'DELETE' })
};
