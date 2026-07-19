
const state = {
  eventsFallback: [
    {
      id: 'event-1',
      badge: 'Juin 2026',
      date: '2026-06-06',
      title: 'Innovation et conformité — facture électronique',
      description: 'Conférence consacrée aux principaux enjeux de la facture électronique au Maroc, avec un focus sur le modèle Clearance et le respect des délais de paiement.',
      images: ['/assets/events/facturation-1.jpg', '/assets/events/facturation-2.jpg', '/assets/events/facturation-3.jpg']
    },
    {
      id: 'event-2',
      badge: 'Juin 2025',
      date: '2025-06-14',
      title: 'Workshop — Contrôle interne',
      description: 'Workshop à l’Hôtel Farah Tanger sur le contrôle interne, animé par Amine Bouyousfi et Loubna Ourtassi, avec des échanges sur les leviers et bonnes pratiques du contrôle interne.',
      images: []
    },
    {
      id: 'event-3',
      badge: 'Juillet 2024',
      date: '2024-07-06',
      title: 'Conférence — Transformation digitale',
      description: 'Conférence sur la transformation digitale au service des métiers de la finance, avec un regard sur les nouvelles dispositions fiscales et les enjeux d’adaptation des fonctions financières.',
      images: []
    },
    {
      id: 'event-4',
      badge: 'Avril 2024',
      date: '2024-04-22',
      title: 'Afterwork — Risques opérationnels & RH',
      description: 'Rencontre autour de la maîtrise des risques opérationnels et de la digitalisation des processus RH, en partenariat avec EPEGA Assurance.',
      images: []
    },
    {
      id: 'event-5',
      badge: 'Juin 2023',
      date: '2023-06-24',
      title: 'MAPF23 — Meeting Africain des Professionnels de la Finance',
      description: 'Troisième édition du MAPF23 à Tanger, organisée avec des partenaires institutionnels autour des défis majeurs de la fonction finance en période de crise.',
      images: []
    }
  ],
  membersFallback: [
    { order: 1, name: 'MME. KARIMA FKIHI', role: 'Présidente', description: 'Responsable de la direction générale et de la représentation officielle du bureau. Elle supervise l’ensemble des activités, coordonne les efforts des différents pôles et veille à l’atteinte des objectifs stratégiques fixés par l’assemblée.', photo: '/assets/members/karima-fkihi.png' },
    { order: 2, name: 'M. ALAMI YOUSSEF', role: '1er Vice-président', description: 'Assiste la Présidente dans ses fonctions et la remplace de plein droit en cas d’absence. Il coordonne des projets spécifiques et assure le suivi régulier des initiatives majeures portées par le bureau.', photo: '/assets/members/alami-youssef.png' },
    { order: 3, name: 'M. ASFOURI HICHAM', role: '2ème Vice-président', description: 'Apporte un soutien opérationnel et stratégique à la présidence. Il participe activement à la prise de décisions, à l’animation des commissions et représente le bureau lors d’événements officiels.', photo: '/assets/members/asfouri-hicham.png' },
    { order: 4, name: 'MME. RAHMANE SAMIRA', role: 'Secrétaire Générale', description: 'Gère l’administration courante, la correspondance officielle et les archives du bureau. Elle assure la préparation logistique des réunions et la rédaction minutieuse des procès-verbaux.', photo: '/assets/members/rahmane-samira.png' },
    { order: 5, name: 'M. BOURI RACHID', role: 'Secrétaire Général Adjoint', description: 'Seconde la Secrétaire Générale dans toutes ses missions administratives quotidiennes. Il veille à la fluidité de la communication interne entre les membres et garantit la bonne tenue des dossiers.', photo: '/assets/members/bouri-rachid.png' },
    { order: 6, name: 'M. SITALEB JALAL', role: 'Trésorier', description: 'Responsable exclusif de la gestion financière et comptable. Il élabore le budget annuel, suit rigoureusement les dépenses et recettes, et prépare les bilans financiers présentés aux instances dirigeantes.', photo: '/assets/members/sitaleb-jalal.png' },
    { order: 7, name: 'M. LKHARCHICHI YOUSSEF', role: 'Trésorier Adjoint', description: 'Assiste le Trésorier dans la tenue quotidienne des comptes et le recouvrement effectif des cotisations. Il garantit la transparence, la sécurité et la régularité de toutes les opérations financières.', photo: '/assets/members/lkharchichi-youssef.png' },
    { order: 8, name: 'M. JALOUANE ABDELLAH', role: 'Assesseur', description: 'En tant qu’assesseur, il participe activement aux délibérations du bureau et apporte son expertise technique sur les dossiers en cours. Il veille au strict respect des statuts et du règlement intérieur.', photo: '/assets/members/jalouane-abdellah.png' },
    { order: 9, name: 'M. LAZHAR HAMID', role: 'Assesseur', description: 'En tant qu’assesseur, il participe activement aux délibérations du bureau et apporte son expertise technique sur les dossiers en cours. Il veille au strict respect des statuts et du règlement intérieur.', photo: '/assets/members/lazhar-hamid.png' },
    { order: 10, name: 'M. DEBBAGH TAIB ABDELHANINE', role: 'Assesseur', description: 'En tant qu’assesseur, il participe activement aux délibérations du bureau et apporte son expertise technique sur les dossiers en cours. Il veille au strict respect des statuts et du règlement intérieur.', photo: '/assets/members/debbagh-taib-abdelhanine.png' },
    { order: 11, name: 'M. AKRI ADIL', role: 'Assesseur', description: 'En tant qu’assesseur, il participe activement aux délibérations du bureau et apporte son expertise technique sur les dossiers en cours. Il veille au strict respect des statuts et du règlement intérieur.', photo: '/assets/members/akri-adil.png' }
  ]
};

const qs = (sel, root = document) => root.querySelector(sel);
const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const escapeHTML = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const fmtDate = (date) => {
  try {
    const d = new Date(`${date}T00:00:00`);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  } catch {
    return date;
  }
};

function sectionTo(id) {
  qsa('.panel').forEach(panel => panel.classList.toggle('active', panel.id === id));
  qsa('[data-section]').forEach(btn => btn.classList.toggle('active', btn.dataset.section === id));
  const hash = `#${id}`;
  if (location.hash !== hash) history.replaceState(null, '', hash);
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

function bindNavigation() {
  qsa('[data-section]').forEach(el => {
    el.addEventListener('click', () => {
      const id = el.dataset.section;
      if (id && document.getElementById(id)) sectionTo(id);
    });
  });
}

let galleryImages = [];
let galleryIndex = 0;
const lightbox = qs('#lightbox');
const lightboxImg = qs('#lightboxImg');

function openLightbox(images, index = 0) {
  if (!images.length) return;
  galleryImages = images;
  galleryIndex = index;
  lightboxImg.src = galleryImages[galleryIndex];
  lightbox.classList.remove('hidden');
  lightbox.setAttribute('aria-hidden', 'false');
}

function closeLightbox() {
  lightbox.classList.add('hidden');
  lightbox.setAttribute('aria-hidden', 'true');
}

function shiftLightbox(delta) {
  if (!galleryImages.length) return;
  galleryIndex = (galleryIndex + delta + galleryImages.length) % galleryImages.length;
  lightboxImg.src = galleryImages[galleryIndex];
}

function bindLightbox() {
  if (!lightbox) return;
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    if (e.changedTouches && e.changedTouches.length) touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener('touchend', (e) => {
    if (!e.changedTouches || !e.changedTouches.length) return;
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 40) shiftLightbox(delta < 0 ? 1 : -1);
  }, { passive: true });
  qs('#lightboxClose').addEventListener('click', closeLightbox);
  qs('#lightboxPrev').addEventListener('click', () => shiftLightbox(-1));
  qs('#lightboxNext').addEventListener('click', () => shiftLightbox(1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') shiftLightbox(-1);
    if (e.key === 'ArrowRight') shiftLightbox(1);
  });
}

function renderEvents(events) {
  const list = [...events].sort((a,b) => (b.date || '').localeCompare(a.date || ''));
  const grid = qs('#eventsGrid');
  if (!grid) return;
  grid.innerHTML = list.map(ev => {
    const images = Array.isArray(ev.images) ? ev.images.filter(Boolean) : [];
    const media = images.length ? `
      <button type="button" class="event-media" data-images="${encodeURIComponent(JSON.stringify(images))}" aria-label="Ouvrir la galerie de ${escapeHTML(ev.title)}">
        <img src="${escapeHTML(images[0])}" alt="${escapeHTML(ev.title)}">
        ${images.length > 1 ? `<span class="photo-count">${images.length} photos</span>` : ''}
      </button>` : '';
    return `
      <article class="info-card event-card${images.length ? '' : ' event-card--textonly'}">
        ${media}
        <span class="badge badge-red">${escapeHTML(ev.badge || fmtDate(ev.date))}</span>
        <h3>${escapeHTML(ev.title)}</h3>
        <p>${escapeHTML(ev.description)}</p>
      </article>
    `;
  }).join('');
  qsa('.event-media', grid).forEach(btn => {
    btn.addEventListener('click', () => {
      const images = JSON.parse(decodeURIComponent(btn.dataset.images));
      openLightbox(images, 0);
    });
  });
}

function renderMembers(members) {
  const grid = qs('#membersGrid');
  if (!grid) return;
  const list = [...members].sort((a,b) => (Number(a.order)||0) - (Number(b.order)||0) || String(a.name).localeCompare(String(b.name)));
  grid.innerHTML = list.map(m => `
    <article class="member-card">
      <div class="member-portrait">
        <img src="${escapeHTML(m.photo || '/logo.jpg')}" alt="${escapeHTML(m.name)}">
      </div>
      <div class="member-copy">
        <h3>${escapeHTML(m.name)}</h3>
        <p class="member-role">${escapeHTML(m.role)}</p>
        <p class="member-desc">${escapeHTML(m.description)}</p>
      </div>
    </article>
  `).join('');
}

async function fetchJSON(path) {
  const res = await fetch(path, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

async function loadContent() {
  try {
    const [events, members] = await Promise.all([
      fetchJSON('/api/events'),
      fetchJSON('/api/members')
    ]);
    renderEvents(Array.isArray(events) && events.length ? events : state.eventsFallback);
    renderMembers(Array.isArray(members) && members.length ? members : state.membersFallback);
  } catch (e) {
    renderEvents(state.eventsFallback);
    renderMembers(state.membersFallback);
  }
}

function init() {
  bindNavigation();
  bindLightbox();
  const initial = (location.hash || '#home').slice(1);
  sectionTo(document.getElementById(initial) ? initial : 'home');
  loadContent();
}
document.addEventListener('DOMContentLoaded', init);
