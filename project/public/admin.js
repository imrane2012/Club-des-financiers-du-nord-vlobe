
const qs = (sel, root = document) => root.querySelector(sel);
const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const escapeHTML = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

async function fileToDataURL(file) {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function api(path, method = 'GET', body) {
  const res = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin'
  });
  let data = null;
  try { data = await res.json(); } catch {}
  if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
  return data;
}

function setMessage(el, text, ok = false) {
  if (!el) return;
  el.textContent = text;
  el.className = `msg ${ok ? 'ok' : 'err'}`;
}

let editingEventId = null;
let currentEventImages = [];
let editingMemberId = null;
let currentMemberPhoto = '';
let editingUserId = null;

function tabTo(tab) {
  qsa('.tab').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tab));
  qs('#eventsTab').classList.toggle('hidden', tab !== 'events');
  qs('#membersTab').classList.toggle('hidden', tab !== 'members');
  qs('#documentsTab').classList.toggle('hidden', tab !== 'documents');
  qs('#usersTab').classList.toggle('hidden', tab !== 'users');
  if (tab === 'users') loadUsers();
}

function showDashboard(show) {
  qs('#loginPanel').classList.toggle('hidden', show);
  qs('#dashboard').classList.toggle('hidden', !show);
  qs('#logoutBtn').classList.toggle('hidden', !show);
}

async function checkAuth() {
  try {
    const me = await api('/api/auth/me');
    if (me?.ok) return true;
  } catch {}
  return false;
}

async function loadEvents() {
  const events = await api('/api/events');
  const list = qs('#eventsList');
  if (!events.length) {
    list.innerHTML = '<p class="empty-state">Aucun événement pour le moment.</p>';
    return;
  }
  list.innerHTML = events.map(ev => {
    const thumbs = (ev.images || []).slice(0, 6).map(img => `<img src="${escapeHTML(img)}" alt="">`).join('');
    return `
      <article class="admin-row">
        <div class="admin-row__head">
          <h3>${escapeHTML(ev.title)}</h3>
          <div class="meta">${escapeHTML(ev.badge || '')} — ${escapeHTML(ev.date)}</div>
        </div>
        ${thumbs ? `<div class="thumbs">${thumbs}</div>` : '<div class="thumbs empty">Aucune photo</div>'}
        <p>${escapeHTML(ev.description)}</p>
        <div class="row-actions">
          <button class="btn secondary" data-edit-event="${ev.id}">Modifier</button>
          <button class="btn dark" data-delete-event="${ev.id}">Supprimer</button>
        </div>
      </article>
    `;
  }).join('');
  qsa('[data-edit-event]', list).forEach(btn => btn.addEventListener('click', () => loadEventIntoForm(btn.dataset.editEvent, events)));
  qsa('[data-delete-event]', list).forEach(btn => btn.addEventListener('click', async () => {
    if (!confirm('Supprimer cet événement ?')) return;
    await api(`/api/events/${btn.dataset.deleteEvent}`, 'DELETE');
    await loadEvents();
    resetEventForm();
  }));
}

function renderEventImages() {
  const box = qs('#eventImagesPreview');
  box.innerHTML = currentEventImages.length ? currentEventImages.map((img, idx) => `
    <div class="thumb-wrap">
      <img src="${escapeHTML(img)}" alt="">
      <button type="button" class="thumb-remove" data-remove-event-image="${idx}">×</button>
    </div>
  `).join('') : '<p class="hint">Aucune photo ajoutée.</p>';
  qsa('[data-remove-event-image]', box).forEach(btn => btn.addEventListener('click', () => {
    currentEventImages.splice(Number(btn.dataset.removeEventImage), 1);
    renderEventImages();
  }));
}

function loadEventIntoForm(id, events) {
  const ev = events.find(e => e.id === id);
  if (!ev) return;
  editingEventId = id;
  currentEventImages = Array.isArray(ev.images) ? [...ev.images] : [];
  qs('#eventTitle').value = ev.title || '';
  qs('#eventDate').value = ev.date || '';
  qs('#eventBadge').value = ev.badge || '';
  qs('#eventDescription').value = ev.description || '';
  qs('#eventFiles').value = '';
  qs('#eventFormTitle').textContent = 'Modifier l’événement';
  qs('#eventSaveBtn').textContent = 'Enregistrer les modifications';
  qs('#eventCancelBtn').classList.remove('hidden');
  renderEventImages();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetEventForm() {
  editingEventId = null;
  currentEventImages = [];
  qs('#eventTitle').value = '';
  qs('#eventDate').value = '';
  qs('#eventBadge').value = '';
  qs('#eventDescription').value = '';
  qs('#eventFiles').value = '';
  qs('#eventFormTitle').textContent = 'Ajouter un événement';
  qs('#eventSaveBtn').textContent = 'Ajouter l’événement';
  qs('#eventCancelBtn').classList.add('hidden');
  renderEventImages();
}

function fileInputToImages(files) {
  return Promise.all(Array.from(files || []).map(fileToDataURL));
}

async function saveEvent() {
  const msg = qs('#eventMsg');
  const title = qs('#eventTitle').value.trim();
  const date = qs('#eventDate').value;
  const badge = qs('#eventBadge').value.trim();
  const description = qs('#eventDescription').value.trim();
  const newImages = await fileInputToImages(qs('#eventFiles').files);
  const images = [...currentEventImages, ...newImages];
  if (!title || !date || !description) {
    setMessage(msg, 'Le titre, la date et la description sont obligatoires.');
    return;
  }
  setMessage(msg, 'Enregistrement...');
  const payload = { title, date, badge, description, images };
  try {
    if (editingEventId) await api(`/api/events/${editingEventId}`, 'PUT', payload);
    else await api('/api/events', 'POST', payload);
    setMessage(msg, 'Événement enregistré.', true);
    await loadEvents();
    resetEventForm();
  } catch (e) {
    setMessage(msg, e.message || 'Erreur lors de l’enregistrement.');
  }
}

async function loadMembers() {
  const members = await api('/api/members');
  const list = qs('#membersList');
  if (!members.length) {
    list.innerHTML = '<p class="empty-state">Aucun membre pour le moment.</p>';
    return;
  }
  list.innerHTML = members.map(m => `
    <article class="admin-row member-row">
      <div class="member-mini">
        <img src="${escapeHTML(m.photo || '/logo.jpg')}" alt="">
      </div>
      <div class="admin-row__body">
        <h3>${escapeHTML(m.name)}</h3>
        <div class="meta">${escapeHTML(m.role)}</div>
        <p>${escapeHTML(m.description)}</p>
      </div>
      <div class="row-actions">
        <button class="btn secondary" data-edit-member="${m.id}">Modifier</button>
        <button class="btn dark" data-delete-member="${m.id}">Supprimer</button>
      </div>
    </article>
  `).join('');
  qsa('[data-edit-member]', list).forEach(btn => btn.addEventListener('click', () => loadMemberIntoForm(btn.dataset.editMember, members)));
  qsa('[data-delete-member]', list).forEach(btn => btn.addEventListener('click', async () => {
    if (!confirm('Supprimer ce membre ?')) return;
    await api(`/api/members/${btn.dataset.deleteMember}`, 'DELETE');
    await loadMembers();
    resetMemberForm();
  }));
}

function renderMemberPhoto() {
  const box = qs('#memberPhotoPreview');
  if (!currentMemberPhoto) {
    box.innerHTML = '<p class="hint">Aucune photo sélectionnée.</p>';
    return;
  }
  box.innerHTML = `<div class="thumb-wrap thumb-wrap--member"><img src="${escapeHTML(currentMemberPhoto)}" alt=""><button type="button" class="thumb-remove" id="removeMemberPhoto">×</button></div>`;
  qs('#removeMemberPhoto').addEventListener('click', () => {
    currentMemberPhoto = '';
    qs('#memberPhoto').value = '';
    renderMemberPhoto();
  });
}

function loadMemberIntoForm(id, members) {
  const m = members.find(v => v.id === id);
  if (!m) return;
  editingMemberId = id;
  currentMemberPhoto = m.photo || '';
  qs('#memberFirstName').value = m.firstName || '';
  qs('#memberLastName').value = m.lastName || '';
  qs('#memberName').value = m.name || '';
  qs('#memberRole').value = m.role || '';
  qs('#memberDescription').value = m.description || '';
  qs('#memberPhoto').value = '';
  qs('#memberFormTitle').textContent = 'Modifier un membre';
  qs('#memberSaveBtn').textContent = 'Enregistrer les modifications';
  qs('#memberCancelBtn').classList.remove('hidden');
  renderMemberPhoto();
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

function resetMemberForm() {
  editingMemberId = null;
  currentMemberPhoto = '';
  qs('#memberFirstName').value = '';
  qs('#memberLastName').value = '';
  qs('#memberName').value = '';
  qs('#memberRole').value = '';
  qs('#memberDescription').value = '';
  qs('#memberPhoto').value = '';
  qs('#memberFormTitle').textContent = 'Ajouter un membre';
  qs('#memberSaveBtn').textContent = 'Ajouter le membre';
  qs('#memberCancelBtn').classList.add('hidden');
  renderMemberPhoto();
}

async function saveMember() {
  const msg = qs('#memberMsg');
  const firstName = qs('#memberFirstName').value.trim();
  const lastName = qs('#memberLastName').value.trim();
  const explicitName = qs('#memberName').value.trim();
  const name = explicitName || [firstName, lastName].filter(Boolean).join(' ').toUpperCase();
  const role = qs('#memberRole').value.trim();
  const description = qs('#memberDescription').value.trim();
  const photoFile = qs('#memberPhoto').files[0];
  const photo = photoFile ? await fileToDataURL(photoFile) : currentMemberPhoto;
  if (!name || !role || !description) {
    setMessage(msg, 'Le nom (ou prénom + nom), le poste et la description sont obligatoires.');
    return;
  }
  setMessage(msg, 'Enregistrement...');
  const payload = { name, firstName, lastName, role, description, photo };
  try {
    if (editingMemberId) await api(`/api/members/${editingMemberId}`, 'PUT', payload);
    else await api('/api/members', 'POST', payload);
    setMessage(msg, 'Membre enregistré.', true);
    await loadMembers();
    resetMemberForm();
  } catch (e) {
    setMessage(msg, e.message || 'Erreur lors de l’enregistrement.');
  }
}

async function login() {
  const msg = qs('#authMsg');
  setMessage(msg, 'Connexion...');
  try {
    await api('/api/auth/login', 'POST', {
      username: qs('#username').value.trim(),
      password: qs('#password').value
    });
    setMessage(msg, 'Connexion réussie.', true);
    showDashboard(true);
    await loadEvents();
    await loadMembers();
  } catch (e) {
    setMessage(msg, 'Identifiants incorrects.');
  }
}

async function logout() {
  await api('/api/auth/logout', 'POST', {});
  showDashboard(false);
}

async function loadDocuments() {
  const docs = await api('/api/documents');
  const list = qs('#documentsList');
  if (!docs.length) {
    list.innerHTML = '<p class="empty-state">Aucun document pour le moment.</p>';
    return;
  }
  list.innerHTML = docs.map(d => `
    <article class="admin-row">
      <h3>${escapeHTML(d.title)}</h3>
      <div class="meta">${escapeHTML(d.filename)} — ${escapeHTML(d.mime || '')}</div>
      <div class="row-actions">
        <a class="btn ghost" href="${escapeHTML(d.url)}" target="_blank" rel="noopener" download="${escapeHTML(d.filename)}">Télécharger</a>
        <button class="btn dark" data-delete-doc="${d.id}">Supprimer</button>
      </div>
    </article>
  `).join('');
  qsa('[data-delete-doc]', list).forEach(btn => btn.addEventListener('click', async () => {
    if (!confirm('Supprimer ce document ?')) return;
    await api(`/api/documents/${btn.dataset.deleteDoc}`, 'DELETE');
    await loadDocuments();
  }));
}

async function saveDocument() {
  const msg = qs('#docMsg');
  const title = qs('#docTitle').value.trim();
  const file = qs('#docFile').files[0];
  if (!title || !file) {
    setMessage(msg, 'Titre et fichier obligatoires.');
    return;
  }
  setMessage(msg, 'Envoi...');
  try {
    const dataUrl = await fileToDataURL(file);
    await api('/api/documents', 'POST', {
      title,
      filename: file.name,
      mime: file.type || 'application/octet-stream',
      dataUrl
    });
    setMessage(msg, 'Document ajouté.', true);
    qs('#docTitle').value = '';
    qs('#docFile').value = '';
    await loadDocuments();
  } catch (e) {
    setMessage(msg, e.message || 'Erreur lors de l’envoi.');
  }
}

// ---------- Users ----------
async function loadUsers() {
  const list = qs('#usersList');
  try {
    const users = await api('/api/users');
    if (!users.length) {
      list.innerHTML = '<p class="empty-state">Aucun utilisateur.</p>';
      return;
    }
    list.innerHTML = users.map(u => `
      <article class="admin-row">
        <h3>${escapeHTML(u.username)}</h3>
        <div class="meta">Créé le ${escapeHTML((u.createdAt || '').slice(0,10))}${u.lastLoginAt ? ' — dernière connexion : ' + escapeHTML(u.lastLoginAt.slice(0,10)) : ''}</div>
        <div class="row-actions">
          <button class="btn secondary" data-edit-user="${u.id}" data-username="${escapeHTML(u.username)}">Modifier</button>
          <button class="btn dark" data-delete-user="${u.id}">Supprimer</button>
        </div>
      </article>
    `).join('');
    qsa('[data-edit-user]', list).forEach(btn => btn.addEventListener('click', () => {
      editingUserId = btn.dataset.editUser;
      qs('#userUsername').value = btn.dataset.username;
      qs('#userPassword').value = '';
      qs('#userPasswordHint').textContent = '(laisser vide pour conserver le mot de passe actuel)';
      qs('#userFormTitle').textContent = 'Modifier un utilisateur admin';
      qs('#userSaveBtn').textContent = 'Enregistrer les modifications';
      qs('#userCancelBtn').classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }));
    qsa('[data-delete-user]', list).forEach(btn => btn.addEventListener('click', async () => {
      if (!confirm('Supprimer cet utilisateur ?')) return;
      try {
        await api(`/api/users/${btn.dataset.deleteUser}`, 'DELETE');
        await loadUsers();
      } catch (e) { alert(e.message || 'Erreur'); }
    }));
  } catch (e) {
    list.innerHTML = `<p class="empty-state">${escapeHTML(e.message || 'Erreur')}</p>`;
  }
}

function resetUserForm() {
  editingUserId = null;
  qs('#userUsername').value = '';
  qs('#userPassword').value = '';
  qs('#userPasswordHint').textContent = '(4 caractères min.)';
  qs('#userFormTitle').textContent = 'Ajouter un utilisateur admin';
  qs('#userSaveBtn').textContent = 'Ajouter l’utilisateur';
  qs('#userCancelBtn').classList.add('hidden');
  setMessage(qs('#userMsg'), '');
}

async function saveUser() {
  const msg = qs('#userMsg');
  const username = qs('#userUsername').value.trim();
  const password = qs('#userPassword').value;
  if (!username) { setMessage(msg, 'Nom d’utilisateur requis.'); return; }
  if (!editingUserId && password.length < 4) { setMessage(msg, 'Mot de passe d’au moins 4 caractères.'); return; }
  setMessage(msg, 'Enregistrement...');
  try {
    if (editingUserId) {
      const payload = { username };
      if (password) payload.password = password;
      await api(`/api/users/${editingUserId}`, 'PUT', payload);
    } else {
      await api('/api/users', 'POST', { username, password });
    }
    setMessage(msg, 'Utilisateur enregistré.', true);
    resetUserForm();
    await loadUsers();
  } catch (e) {
    setMessage(msg, e.message || 'Erreur lors de l’enregistrement.');
  }
}

function bindEvents() {
  qs('#loginBtn').addEventListener('click', login);
  qs('#password').addEventListener('keydown', (e) => { if (e.key === 'Enter') login(); });
  qs('#eventSaveBtn').addEventListener('click', saveEvent);
  qs('#eventCancelBtn').addEventListener('click', resetEventForm);
  qs('#eventFiles').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const images = await fileInputToImages(files);
    currentEventImages.push(...images);
    e.target.value = '';
    renderEventImages();
  });
  qs('#memberSaveBtn').addEventListener('click', saveMember);
  qs('#memberCancelBtn').addEventListener('click', resetMemberForm);
  qs('#memberPhoto').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    currentMemberPhoto = await fileToDataURL(file);
    renderMemberPhoto();
  });
  qs('#docSaveBtn').addEventListener('click', saveDocument);
  qs('#userSaveBtn').addEventListener('click', saveUser);
  qs('#userCancelBtn').addEventListener('click', resetUserForm);
  qsa('.tab').forEach(tab => tab.addEventListener('click', () => tabTo(tab.dataset.tab)));
  qs('#logoutBtn').addEventListener('click', logout);
}

async function init() {
  bindEvents();
  renderEventImages();
  renderMemberPhoto();
  const authed = await checkAuth();
  showDashboard(authed);
  if (authed) {
    await loadEvents();
    await loadMembers();
    await loadDocuments();
  }
}
document.addEventListener('DOMContentLoaded', init);
