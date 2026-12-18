import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const DEFAULT_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@mediroc.com').toLowerCase().trim();
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'mediroc';
export const SESSION_COOKIE_NAME = 'atlasdrive_session';

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, keyHex] = stored.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  });
  return out;
}

function isHttpsRequest(req) {
  if (!req) return false;
  if (req.secure) return true;
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  return proto.includes('https');
}

export function createAuthManager(dataDir) {
  const authFile = path.join(dataDir, 'auth.json');
  const sessionsFile = path.join(dataDir, 'sessions.json');

  function ensureAuthStore() {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(authFile)) {
      const initial = {
        users: [
          {
            email: DEFAULT_ADMIN_EMAIL,
            name: 'Administrateur',
            role: 'admin',
            passwordHash: hashPassword(DEFAULT_ADMIN_PASSWORD),
            createdAt: new Date().toISOString()
          }
        ]
      };
      fs.writeFileSync(authFile, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    return JSON.parse(fs.readFileSync(authFile, 'utf-8'));
  }

  function readSessions() {
    try {
      if (!fs.existsSync(sessionsFile)) return {};
      const parsed = JSON.parse(fs.readFileSync(sessionsFile, 'utf-8'));
      const now = Date.now();
      let changed = false;
      Object.keys(parsed).forEach((tok) => {
        if (!parsed[tok] || parsed[tok].expiresAt < now) {
          delete parsed[tok];
          changed = true;
        }
      });
      if (changed) writeSessions(parsed);
      return parsed;
    } catch {
      return {};
    }
  }

  function writeSessions(sessions) {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(sessionsFile, JSON.stringify(sessions, null, 2), 'utf-8');
  }

  function authenticate(email, password, remember = true) {
    const store = ensureAuthStore();
    const normalizedEmail = String(email || '').toLowerCase().trim();
    const user = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user || !verifyPassword(String(password || '').trim(), user.passwordHash)) {
      return null;
    }

    const token = crypto.randomBytes(32).toString('hex');
    const ttlMs = remember ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
    const expiresAt = Date.now() + ttlMs;
    const sessions = readSessions();
    const safeUser = { email: user.email, name: user.name, role: user.role };
    sessions[token] = {
      ...safeUser,
      createdAt: Date.now(),
      expiresAt
    };
    writeSessions(sessions);

    return { token, user: safeUser, expiresAt, maxAgeSec: Math.floor(ttlMs / 1000) };
  }

  function getSessionFromRequest(req) {
    let token = null;

    // 1. Custom X-Admin-Token header (immune to proxies stripping Authorization)
    const xToken = req.headers['x-admin-token'];
    if (typeof xToken === 'string' && xToken.trim() && xToken !== 'null' && xToken !== 'undefined') {
      token = xToken.trim();
    }

    // 2. Authorization Bearer header
    if (!token) {
      const header = req.headers.authorization || '';
      if (header.startsWith('Bearer ')) {
        const candidate = header.slice(7).trim();
        if (candidate && candidate !== 'null' && candidate !== 'undefined') {
          token = candidate;
        }
      }
    }

    // 3. HttpOnly session cookie (CHIPS Partitioned for cross-origin preview iframes)
    if (!token) {
      const cookies = parseCookies(req.headers.cookie || '');
      if (cookies[SESSION_COOKIE_NAME]) {
        token = cookies[SESSION_COOKIE_NAME];
      }
    }

    if (!token) return null;

    const sessions = readSessions();
    const session = sessions[token];
    if (!session || session.expiresAt < Date.now()) {
      return null;
    }
    return { token, user: { email: session.email, name: session.name, role: session.role } };
  }

  function setSessionCookie(req, res, token, maxAgeSec) {
    const attrs = [
      `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
      'Path=/',
      'HttpOnly',
      `Max-Age=${maxAgeSec}`
    ];
    if (isHttpsRequest(req)) {
      // Required for cookies to persist inside cross-origin HTTPS iframes (Chrome CHIPS)
      attrs.push('SameSite=None', 'Secure', 'Partitioned');
    } else {
      attrs.push('SameSite=Lax');
    }
    res.setHeader('Set-Cookie', attrs.join('; '));
  }

  function clearSessionCookie(req, res) {
    const attrs = [
      `${SESSION_COOKIE_NAME}=`,
      'Path=/',
      'HttpOnly',
      'Max-Age=0'
    ];
    if (isHttpsRequest(req)) {
      attrs.push('SameSite=None', 'Secure', 'Partitioned');
    } else {
      attrs.push('SameSite=Lax');
    }
    res.setHeader('Set-Cookie', attrs.join('; '));
  }

  function revokeToken(token) {
    if (!token) return;
    const sessions = readSessions();
    if (sessions[token]) {
      delete sessions[token];
      writeSessions(sessions);
    }
  }

  function updateCredentials(currentEmail, currentPassword, newEmail, newPassword) {
    const store = ensureAuthStore();
    const normalizedCurrent = String(currentEmail || '').toLowerCase().trim();
    const idx = store.users.findIndex((u) => u.email.toLowerCase() === normalizedCurrent);
    if (idx === -1) {
      return { error: 'Compte administrateur introuvable.' };
    }
    if (!verifyPassword(String(currentPassword || '').trim(), store.users[idx].passwordHash)) {
      return { error: 'Mot de passe actuel incorrect.' };
    }

    const updatedEmail = String(newEmail || normalizedCurrent).toLowerCase().trim();
    if (!updatedEmail || !updatedEmail.includes('@')) {
      return { error: 'Veuillez renseigner une adresse email valide.' };
    }

    const trimmedNewPass = String(newPassword || '').trim();
    if (trimmedNewPass && trimmedNewPass.length < 4) {
      return { error: 'Le nouveau mot de passe doit contenir au moins 4 caractères.' };
    }

    store.users[idx] = {
      ...store.users[idx],
      email: updatedEmail,
      passwordHash: trimmedNewPass ? hashPassword(trimmedNewPass) : store.users[idx].passwordHash,
      updatedAt: new Date().toISOString()
    };
    fs.writeFileSync(authFile, JSON.stringify(store, null, 2), 'utf-8');

    // Issue fresh session token and clear previous ones
    const token = crypto.randomBytes(32).toString('hex');
    const ttlMs = 30 * 24 * 60 * 60 * 1000;
    const expiresAt = Date.now() + ttlMs;
    const safeUser = {
      email: store.users[idx].email,
      name: store.users[idx].name,
      role: store.users[idx].role
    };
    writeSessions({
      [token]: { ...safeUser, createdAt: Date.now(), expiresAt }
    });

    return { token, user: safeUser, expiresAt, maxAgeSec: Math.floor(ttlMs / 1000) };
  }

  function requireAuth(req, res, next) {
    const session = getSessionFromRequest(req);
    if (!session) {
      return res.status(401).json({ error: 'Authentification requise. Veuillez vous connecter.' });
    }
    req.adminUser = session.user;
    req.adminToken = session.token;
    next();
  }

  ensureAuthStore();

  return {
    authenticate,
    getSessionFromRequest,
    setSessionCookie,
    clearSessionCookie,
    revokeToken,
    updateCredentials,
    requireAuth
  };
}
