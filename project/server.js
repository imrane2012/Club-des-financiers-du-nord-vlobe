
const express = require('express');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const app = express();
app.set('trust proxy', 1);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'state.json');
const PUBLIC_DIR = path.join(__dirname, 'public');
const DEFAULT_ADMIN_USER = process.env.ADMIN_USER || 'admin';
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'cfn2008';
const SESSION_SECRET = process.env.SESSION_SECRET || 'change-this-secret-before-production';
const SESSION_TTL = 1000 * 60 * 60 * 8; // 8h

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

ensureDir(DATA_DIR);
ensureDir(PUBLIC_DIR);

// ---------- Password hashing (scrypt, built-in) ----------
function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(String(password), salt, 64);
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`;
}
function verifyPassword(password, stored) {
  if (!stored || typeof stored !== 'string') return false;
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  try {
    const salt = Buffer.from(parts[1], 'hex');
    const expected = Buffer.from(parts[2], 'hex');
    const actual = crypto.scryptSync(String(password), salt, expected.length);
    return crypto.timingSafeEqual(actual, expected);
  } catch { return false; }
}

function seedState() {
  const now = new Date().toISOString();
  return {
    users: [
      { id: 'user-admin', username: DEFAULT_ADMIN_USER, passwordHash: hashPassword(DEFAULT_ADMIN_PASSWORD), createdAt: now, lastLoginAt: null }
    ],
    events: [
      {
        id: 'event-1',
        badge: 'Juin 2026',
        date: '2026-06-06',
        title: 'Innovation et conformité — facture électronique',
        description: 'Conférence consacrée aux principaux enjeux de la facture électronique au Maroc, avec un focus sur le modèle Clearance et le respect des délais de paiement.',
        images: ['/assets/events/facturation-1.jpg', '/assets/events/facturation-2.jpg', '/assets/events/facturation-3.jpg'],
        createdAt: now, updatedAt: now
      },
      { id: 'event-2', badge: 'Juin 2025', date: '2025-06-14', title: 'Workshop — Contrôle interne', description: 'Workshop à l’Hôtel Farah Tanger sur le contrôle interne, animé par Amine Bouyousfi et Loubna Ourtassi, avec des échanges sur les leviers et bonnes pratiques du contrôle interne.', images: [], createdAt: now, updatedAt: now },
      { id: 'event-3', badge: 'Juillet 2024', date: '2024-07-06', title: 'Conférence — Transformation digitale', description: 'Conférence sur la transformation digitale au service des métiers de la finance, avec un regard sur les nouvelles dispositions fiscales et les enjeux d’adaptation des fonctions financières.', images: [], createdAt: now, updatedAt: now },
      { id: 'event-4', badge: 'Avril 2024', date: '2024-04-22', title: 'Afterwork — Risques opérationnels & RH', description: 'Rencontre autour de la maîtrise des risques opérationnels et de la digitalisation des processus RH, en partenariat avec EPEGA Assurance.', images: [], createdAt: now, updatedAt: now },
      { id: 'event-5', badge: 'Juin 2023', date: '2023-06-24', title: 'MAPF23 — Meeting Africain des Professionnels de la Finance', description: 'Troisième édition du MAPF23 à Tanger, organisée avec des partenaires institutionnels autour des défis majeurs de la fonction finance en période de crise.', images: [], createdAt: now, updatedAt: now }
    ],
    members: [
      { id:'karima-fkihi', order:1, name:'MME. KARIMA FKIHI', role:'Présidente', description:'Responsable de la direction générale et de la représentation officielle du bureau. Elle supervise l’ensemble des activités, coordonne les efforts des différents pôles et veille à l’atteinte des objectifs stratégiques fixés par l’assemblée.', photo:'/assets/members/karima-fkihi.png', createdAt: now, updatedAt: now },
      { id:'alami-youssef', order:2, name:'M. ALAMI YOUSSEF', role:'1er Vice-président', description:'Assiste la Présidente dans ses fonctions et la remplace de plein droit en cas d’absence. Il coordonne des projets spécifiques et assure le suivi régulier des initiatives majeures portées par le bureau.', photo:'/assets/members/alami-youssef.png', createdAt: now, updatedAt: now },
      { id:'asfouri-hicham', order:3, name:'M. ASFOURI HICHAM', role:'2ème Vice-président', description:'Apporte un soutien opérationnel et stratégique à la présidence. Il participe activement à la prise de décisions, à l’animation des commissions et représente le bureau lors d’événements officiels.', photo:'/assets/members/asfouri-hicham.png', createdAt: now, updatedAt: now },
      { id:'rahmane-samira', order:4, name:'MME. RAHMANE SAMIRA', role:'Secrétaire Générale', description:'Gère l’administration courante, la correspondance officielle et les archives du bureau. Elle assure la préparation logistique des réunions et la rédaction minutieuse des procès-verbaux.', photo:'/assets/members/rahmane-samira.png', createdAt: now, updatedAt: now },
      { id:'bouri-rachid', order:5, name:'M. BOURI RACHID', role:'Secrétaire Général Adjoint', description:'Seconde la Secrétaire Générale dans toutes ses missions administratives quotidiennes. Il veille à la fluidité de la communication interne entre les membres et garantit la bonne tenue des dossiers.', photo:'/assets/members/bouri-rachid.png', createdAt: now, updatedAt: now },
      { id:'sitaleb-jalal', order:6, name:'M. SITALEB JALAL', role:'Trésorier', description:'Responsable exclusif de la gestion financière et comptable. Il élabore le budget annuel, suit rigoureusement les dépenses et recettes, et prépare les bilans financiers présentés aux instances dirigeantes.', photo:'/assets/members/sitaleb-jalal.png', createdAt: now, updatedAt: now },
      { id:'lkharchichi-youssef', order:7, name:'M. LKHARCHICHI YOUSSEF', role:'Trésorier Adjoint', description:'Assiste le Trésorier dans la tenue quotidienne des comptes et le recouvrement effectif des cotisations. Il garantit la transparence, la sécurité et la régularité de toutes les opérations financières.', photo:'/assets/members/lkharchichi-youssef.png', createdAt: now, updatedAt: now },
      { id:'jalouane-abdellah', order:8, name:'M. JALOUANE ABDELLAH', role:'Assesseur', description:'En tant qu’assesseur, il participe activement aux délibérations du bureau et apporte son expertise technique sur les dossiers en cours. Il veille au strict respect des statuts et du règlement intérieur.', photo:'/assets/members/jalouane-abdellah.png', createdAt: now, updatedAt: now },
      { id:'lazhar-hamid', order:9, name:'M. LAZHAR HAMID', role:'Assesseur', description:'En tant qu’assesseur, il participe activement aux délibérations du bureau et apporte son expertise technique sur les dossiers en cours. Il veille au strict respect des statuts et du règlement intérieur.', photo:'/assets/members/lazhar-hamid.png', createdAt: now, updatedAt: now },
      { id:'debbagh-taib-abdelhanine', order:10, name:'M. DEBBAGH TAIB ABDELHANINE', role:'Assesseur', description:'En tant qu’assesseur, il participe activement aux délibérations du bureau et apporte son expertise technique sur les dossiers en cours. Il veille au strict respect des statuts et du règlement intérieur.', photo:'/assets/members/debbagh-taib-abdelhanine.png', createdAt: now, updatedAt: now },
      { id:'akri-adil', order:11, name:'M. AKRI ADIL', role:'Assesseur', description:'En tant qu’assesseur, il participe activement aux délibérations du bureau et apporte son expertise technique sur les dossiers en cours. Il veille au strict respect des statuts et du règlement intérieur.', photo:'/assets/members/akri-adil.png', createdAt: now, updatedAt: now }
    ],
    documents: [
      { id:'doc-charte', title:'Charte CFN', filename:'charte-cfn.pdf', url:'/documents/charte-cfn.pdf', mime:'application/pdf', createdAt: now },
      { id:'doc-statuts', title:'Statuts CFN', filename:'statuts-cfn.pdf', url:'/documents/statuts-cfn.pdf', mime:'application/pdf', createdAt: now },
      { id:'doc-adhesion', title:'Demande d’adhésion', filename:'demande-adhesion-cfn.doc', url:'/documents/demande-adhesion-cfn.doc', mime:'application/msword', createdAt: now },
      { id:'doc-renouvellement', title:'Renouvellement d’adhésion', filename:'renouvellement-adhesion-cfn.doc', url:'/documents/renouvellement-adhesion-cfn.doc', mime:'application/msword', createdAt: now },
      { id:'doc-rib', title:'RIB CFN', filename:'rib-cfn.pdf', url:'/documents/rib-cfn.pdf', mime:'application/pdf', createdAt: now },
      { id:'doc-invitation', title:'Invitation réunion bureau', filename:'invitation-reunion-bureau.doc', url:'/documents/invitation-reunion-bureau.doc', mime:'application/msword', createdAt: now },
      { id:'doc-pv', title:'PV réunion bureau', filename:'pv-reunion-bureau.doc', url:'/documents/pv-reunion-bureau.doc', mime:'application/msword', createdAt: now }
    ]
  };
}

async function readState() {
  let parsed = null;
  try {
    parsed = JSON.parse(await fsp.readFile(STATE_FILE, 'utf8'));
  } catch {}
  if (!parsed || !parsed.events || !parsed.members) {
    parsed = seedState();
    await writeState(parsed);
    return parsed;
  }
  let dirty = false;
  if (!Array.isArray(parsed.documents)) { parsed.documents = seedState().documents; dirty = true; }
  if (!Array.isArray(parsed.users) || parsed.users.length === 0) {
    parsed.users = [{ id: 'user-admin', username: DEFAULT_ADMIN_USER, passwordHash: hashPassword(DEFAULT_ADMIN_PASSWORD), createdAt: new Date().toISOString(), lastLoginAt: null }];
    dirty = true;
  }
  if (dirty) await writeState(parsed);
  return parsed;
}

async function writeState(state) {
  await fsp.writeFile(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
}

function base64UrlEncode(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}
function base64UrlDecode(str) {
  str = String(str).replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  return Buffer.from(str, 'base64');
}
function hmac(payload) {
  return base64UrlEncode(crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest());
}
function issueSession(username, ttlMs = SESSION_TTL) {
  const payload = base64UrlEncode(JSON.stringify({ u: username, exp: Date.now() + ttlMs }));
  return `${payload}.${hmac(payload)}`;
}
function verifySession(token) {
  if (!token) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig || hmac(payload) !== sig) return null;
  try {
    const data = JSON.parse(base64UrlDecode(payload).toString('utf8'));
    if (!data.u || !data.exp || Date.now() > data.exp) return null;
    return data.u;
  } catch { return null; }
}
function cookieValue(req, name) {
  const cookie = req.headers.cookie || '';
  for (const part of cookie.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return rest.join('=');
  }
  return null;
}
function cookieFor(req, token, maxAge = SESSION_TTL) {
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  return [`cfn_session=${token}`,'Path=/','HttpOnly','SameSite=Lax',secure ? 'Secure' : '',`Max-Age=${Math.floor(maxAge / 1000)}`].filter(Boolean).join('; ');
}
function clearCookie(req) {
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  return ['cfn_session=','Path=/','HttpOnly','SameSite=Lax',secure ? 'Secure' : '','Max-Age=0'].filter(Boolean).join('; ');
}
function requireAuth(req, res, next) {
  const token = cookieValue(req, 'cfn_session');
  const user = verifySession(token);
  if (!user) return res.status(401).json({ ok: false, error: 'Unauthorized' });
  req.user = user;
  next();
}
async function mutate(fn) {
  const state = await readState();
  const result = await fn(state);
  await writeState(state);
  return result;
}
function sortEvents(events) {
  return [...events].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
}
function sortMembers(members) {
  return [...members].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0) || String(a.name || '').localeCompare(String(b.name || '')));
}
function normalizeImages(images) {
  if (!Array.isArray(images)) return [];
  return images.filter(v => typeof v === 'string' && v.trim());
}
function normalizeString(v, fallback = '') { return String(v ?? fallback).trim(); }

function composeMemberName(body) {
  const explicit = normalizeString(body?.name);
  if (explicit) return explicit;
  const first = normalizeString(body?.firstName);
  const last = normalizeString(body?.lastName);
  return [first, last].filter(Boolean).join(' ').toUpperCase();
}

function publicUser(u) {
  return { id: u.id, username: u.username, createdAt: u.createdAt, lastLoginAt: u.lastLoginAt || null };
}

app.get('/cfn2008ph', (req, res) => res.redirect(302, '/cfn2008'));
app.get('/admin', (req, res) => res.redirect(302, '/cfn2008'));

app.use(express.static(PUBLIC_DIR, { extensions: ['html'] }));

app.get('/', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'index.html')));
app.get('/cfn2008', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'admin.html')));

app.get('/api/auth/me', (req, res) => {
  const user = verifySession(cookieValue(req, 'cfn_session'));
  if (!user) return res.status(401).json({ ok: false, authenticated: false });
  return res.json({ ok: true, authenticated: true, user });
});

app.post('/api/auth/login', async (req, res) => {
  const username = normalizeString(req.body?.username);
  const password = String(req.body?.password ?? '');
  if (!username || !password) return res.status(401).json({ ok: false, error: 'Identifiants incorrects.' });
  const state = await readState();
  const user = (state.users || []).find(u => u.username.toLowerCase() === username.toLowerCase());
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ ok: false, error: 'Identifiants incorrects.' });
  }
  await mutate(s => {
    const u = s.users.find(x => x.id === user.id);
    if (u) u.lastLoginAt = new Date().toISOString();
  });
  const token = issueSession(user.username);
  res.setHeader('Set-Cookie', cookieFor(req, token));
  return res.json({ ok: true, user: publicUser(user) });
});

app.post('/api/auth/logout', (req, res) => {
  res.setHeader('Set-Cookie', clearCookie(req));
  return res.json({ ok: true });
});

// ---------- Users (admin accounts) ----------
app.get('/api/users', requireAuth, async (req, res) => {
  const state = await readState();
  res.json((state.users || []).map(publicUser));
});

app.post('/api/users', requireAuth, async (req, res) => {
  const username = normalizeString(req.body?.username);
  const password = String(req.body?.password ?? '');
  if (!username || password.length < 4) {
    return res.status(400).json({ ok: false, error: 'Nom d’utilisateur requis et mot de passe d’au moins 4 caractères.' });
  }
  let created = null;
  await mutate(state => {
    if (state.users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      throw new Error('exists');
    }
    created = { id: `user-${crypto.randomUUID()}`, username, passwordHash: hashPassword(password), createdAt: new Date().toISOString(), lastLoginAt: null };
    state.users.push(created);
  }).catch(err => { if (err.message === 'exists') created = 'exists'; else throw err; });
  if (created === 'exists') return res.status(409).json({ ok: false, error: 'Ce nom d’utilisateur existe déjà.' });
  const state = await readState();
  res.json({ ok: true, user: publicUser(created), users: state.users.map(publicUser) });
});

app.put('/api/users/:id', requireAuth, async (req, res) => {
  const id = req.params.id;
  const newUsername = normalizeString(req.body?.username);
  const newPassword = req.body?.password != null ? String(req.body.password) : '';
  let error = null;
  await mutate(state => {
    const u = state.users.find(x => x.id === id);
    if (!u) { error = 'notfound'; return; }
    if (newUsername) {
      if (state.users.some(x => x.id !== id && x.username.toLowerCase() === newUsername.toLowerCase())) { error = 'exists'; return; }
      u.username = newUsername;
    }
    if (newPassword) {
      if (newPassword.length < 4) { error = 'short'; return; }
      u.passwordHash = hashPassword(newPassword);
    }
  });
  if (error === 'notfound') return res.status(404).json({ ok: false, error: 'Utilisateur introuvable.' });
  if (error === 'exists') return res.status(409).json({ ok: false, error: 'Ce nom d’utilisateur existe déjà.' });
  if (error === 'short') return res.status(400).json({ ok: false, error: 'Mot de passe d’au moins 4 caractères.' });
  const state = await readState();
  res.json({ ok: true, users: state.users.map(publicUser) });
});

app.delete('/api/users/:id', requireAuth, async (req, res) => {
  const id = req.params.id;
  let error = null;
  await mutate(state => {
    if (state.users.length <= 1) { error = 'last'; return; }
    const before = state.users.length;
    state.users = state.users.filter(u => u.id !== id);
    if (state.users.length === before) { error = 'notfound'; return; }
  });
  if (error === 'last') return res.status(400).json({ ok: false, error: 'Impossible de supprimer le dernier administrateur.' });
  if (error === 'notfound') return res.status(404).json({ ok: false, error: 'Utilisateur introuvable.' });
  const state = await readState();
  res.json({ ok: true, users: state.users.map(publicUser) });
});

// ---------- Events ----------
app.get('/api/events', async (req, res) => {
  const state = await readState();
  res.json(sortEvents(state.events));
});

app.post('/api/events', requireAuth, async (req, res) => {
  const title = normalizeString(req.body?.title);
  const date = normalizeString(req.body?.date);
  const badge = normalizeString(req.body?.badge);
  const description = normalizeString(req.body?.description);
  const images = normalizeImages(req.body?.images);
  if (!title || !date || !description) return res.status(400).json({ ok: false, error: 'Le titre, la date et la description sont obligatoires.' });
  const id = `event-${crypto.randomUUID()}`;
  await mutate(state => {
    state.events.push({ id, title, date, badge, description, images, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  });
  const state = await readState();
  res.json({ ok: true, id, events: sortEvents(state.events) });
});

app.put('/api/events/:id', requireAuth, async (req, res) => {
  const id = req.params.id;
  const title = normalizeString(req.body?.title);
  const date = normalizeString(req.body?.date);
  const badge = normalizeString(req.body?.badge);
  const description = normalizeString(req.body?.description);
  const images = normalizeImages(req.body?.images);
  if (!title || !date || !description) return res.status(400).json({ ok: false, error: 'Le titre, la date et la description sont obligatoires.' });
  let notFound = false;
  await mutate(state => {
    const idx = state.events.findIndex(e => e.id === id);
    if (idx === -1) { notFound = true; return; }
    state.events[idx] = { ...state.events[idx], title, date, badge, description, images, updatedAt: new Date().toISOString() };
  });
  if (notFound) return res.status(404).json({ ok: false, error: 'Introuvable.' });
  const state = await readState();
  res.json({ ok: true, events: sortEvents(state.events) });
});

app.delete('/api/events/:id', requireAuth, async (req, res) => {
  const id = req.params.id;
  let notFound = false;
  await mutate(state => {
    const before = state.events.length;
    state.events = state.events.filter(e => e.id !== id);
    if (state.events.length === before) notFound = true;
  });
  if (notFound) return res.status(404).json({ ok: false, error: 'Introuvable.' });
  const state = await readState();
  res.json({ ok: true, events: sortEvents(state.events) });
});

// ---------- Members ----------
app.get('/api/members', async (req, res) => {
  const state = await readState();
  res.json(sortMembers(state.members));
});

app.post('/api/members', requireAuth, async (req, res) => {
  const name = composeMemberName(req.body);
  const role = normalizeString(req.body?.role);
  const description = normalizeString(req.body?.description);
  const photo = normalizeString(req.body?.photo);
  const firstName = normalizeString(req.body?.firstName);
  const lastName = normalizeString(req.body?.lastName);
  if (!name || !role || !description) return res.status(400).json({ ok: false, error: 'Le nom, le poste et la description sont obligatoires.' });
  const id = `member-${crypto.randomUUID()}`;
  await mutate(state => {
    const maxOrder = state.members.reduce((m, x) => Math.max(m, Number(x.order) || 0), 0);
    state.members.push({ id, order: maxOrder + 1, name, firstName, lastName, role, description, photo, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  });
  const state = await readState();
  res.json({ ok: true, id, members: sortMembers(state.members) });
});

app.put('/api/members/:id', requireAuth, async (req, res) => {
  const id = req.params.id;
  const name = composeMemberName(req.body);
  const role = normalizeString(req.body?.role);
  const description = normalizeString(req.body?.description);
  const photo = normalizeString(req.body?.photo);
  const firstName = normalizeString(req.body?.firstName);
  const lastName = normalizeString(req.body?.lastName);
  if (!name || !role || !description) return res.status(400).json({ ok: false, error: 'Le nom, le poste et la description sont obligatoires.' });
  let notFound = false;
  await mutate(state => {
    const idx = state.members.findIndex(m => m.id === id);
    if (idx === -1) { notFound = true; return; }
    state.members[idx] = { ...state.members[idx], name, firstName, lastName, role, description, photo, updatedAt: new Date().toISOString() };
  });
  if (notFound) return res.status(404).json({ ok: false, error: 'Introuvable.' });
  const state = await readState();
  res.json({ ok: true, members: sortMembers(state.members) });
});

app.delete('/api/members/:id', requireAuth, async (req, res) => {
  const id = req.params.id;
  let notFound = false;
  await mutate(state => {
    const before = state.members.length;
    state.members = state.members.filter(m => m.id !== id);
    if (state.members.length === before) notFound = true;
  });
  if (notFound) return res.status(404).json({ ok: false, error: 'Introuvable.' });
  const state = await readState();
  res.json({ ok: true, members: sortMembers(state.members) });
});

// ---------- Documents ----------
function sortDocs(docs) {
  return [...docs].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
}

app.get('/api/documents', async (req, res) => {
  const state = await readState();
  res.json(sortDocs(state.documents || []));
});

app.post('/api/documents', requireAuth, async (req, res) => {
  const title = normalizeString(req.body?.title);
  const filename = normalizeString(req.body?.filename);
  const dataUrl = normalizeString(req.body?.dataUrl);
  const mime = normalizeString(req.body?.mime) || 'application/octet-stream';
  if (!title || !filename || !dataUrl) return res.status(400).json({ ok: false, error: 'Titre, nom du fichier et contenu sont obligatoires.' });
  const id = `doc-${crypto.randomUUID()}`;
  await mutate(state => {
    state.documents = state.documents || [];
    state.documents.push({ id, title, filename, url: dataUrl, mime, createdAt: new Date().toISOString() });
  });
  const state = await readState();
  res.json({ ok: true, id, documents: sortDocs(state.documents) });
});

app.delete('/api/documents/:id', requireAuth, async (req, res) => {
  const id = req.params.id;
  await mutate(state => { state.documents = (state.documents || []).filter(d => d.id !== id); });
  const state = await readState();
  res.json({ ok: true, documents: sortDocs(state.documents) });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ ok: false, error: 'Erreur serveur.' });
});

app.listen(PORT, () => {
  console.log(`CFN server listening on port ${PORT}`);
});
