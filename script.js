'use strict';

const WA_NUMBER = '918951389729';
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Production backend URL (Google Apps Script Web App /exec).
// When empty (e.g. local preview before backend deployment), Owner Studio runs in browser-only Demo Mode
// so you can test login & uploads immediately right on this page without any external server.
const STUDIO_API_URL = '';
const ALLOWED_CATS = new Set(['3d', 'interior', 'wardrobe']);
const DRIVE_ID_RE = /^[a-zA-Z0-9_-]{10,60}$/;
const LOCAL_STORE_KEY = 'the_house_editor_demo_uploads_v1';
const SESSION_KEY = 'the_house_editor_owner_session_v1';

let uploadedProjects = [];
let uploadedTransformations = [];
let ownerToken = '';
let isDemoMode = !STUDIO_API_URL;

function openWhatsApp(message) {
  const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

function isValidPhone(raw) {
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 13;
}

function safeImageSrc(item, field = 'fileId') {
  const id = String(item[field] || '').trim();
  if (id && DRIVE_ID_RE.test(id)) {
    return `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w1200`;
  }
  const dataUrl = String(item[field === 'fileId' ? 'dataUrl' : field + 'DataUrl'] || '');
  if (dataUrl.startsWith('data:image/jpeg;base64,') || dataUrl.startsWith('data:image/webp;base64,') || dataUrl.startsWith('data:image/png;base64,')) {
    return dataUrl;
  }
  return '';
}

function readLocalDemo() {
  try {
    const raw = localStorage.getItem(LOCAL_STORE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.projects)) uploadedProjects = parsed.projects;
    if (Array.isArray(parsed.transformations)) uploadedTransformations = parsed.transformations;
  } catch { /* ignore storage errors */ }
}

function saveLocalDemo() {
  try {
    localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify({
      projects: uploadedProjects,
      transformations: uploadedTransformations,
    }));
  } catch { /* ignore quota errors */ }
}

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileDrawer();
  initReveal();
  initPortfolioFilter();
  initLightbox();
  initBeforeAfter();
  initEstimator();
  initFAQ();
  initContactForm();
  initOwnerStudio();
  loadPublishedContent();
});

function initHeader() {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initMobileDrawer() {
  const burger = document.getElementById('burgerBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (!burger || !drawer) return;
  const setOpen = (open) => {
    burger.classList.toggle('open', open);
    drawer.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setOpen(!drawer.classList.contains('open')));
  drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) setOpen(false);
  });
}

function initReveal() {
  const nodes = document.querySelectorAll('.reveal');
  if (!nodes.length || prefersReducedMotion || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js-reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
  nodes.forEach(el => observer.observe(el));
  window.addEventListener('load', () => {
    setTimeout(() => {
      nodes.forEach(el => {
        if (el.getBoundingClientRect().top < window.innerHeight * 1.15) el.classList.add('in-view');
      });
    }, 300);
  });
}

function initPortfolioFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  if (!buttons.length) return;
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      document.querySelectorAll('.project-card').forEach(card => {
        card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.cat !== filter);
      });
    });
  });
}

function initLightbox() {
  const modal = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  const cap = document.getElementById('lightboxCap');
  const closeBtn = document.getElementById('lightboxClose');
  if (!modal || !img || !closeBtn) return;

  let lastTrigger = null;
  const openModal = (src, title, trigger) => {
    lastTrigger = trigger || document.activeElement;
    img.src = src;
    img.alt = title;
    if (cap) cap.textContent = title;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };
  const closeModal = () => {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    img.removeAttribute('src');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  };

  window.bindProjectCardLightbox = () => {
    document.querySelectorAll('.project-card').forEach(card => {
      if (card.dataset.lbBound === '1') return;
      card.dataset.lbBound = '1';
      card.addEventListener('click', () => {
        const cardImg = card.querySelector('img');
        const src = cardImg ? cardImg.currentSrc || cardImg.src : '';
        const title = card.dataset.title || 'Project Preview';
        if (src) openModal(src, title, card);
      });
    });
  };
  window.bindProjectCardLightbox();

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') { e.preventDefault(); closeBtn.focus(); }
  });
}

function bindBeforeAfterStage(stage) {
  if (!stage || stage.dataset.baBound === '1') return;
  stage.dataset.baBound = '1';
  const beforeLayer = stage.querySelector('.ba-before-layer');
  const handle = stage.querySelector('.ba-handle');
  if (!beforeLayer || !handle) return;

  let pct = 50;
  let dragging = false;
  const apply = (val) => {
    pct = Math.max(8, Math.min(92, val));
    beforeLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    handle.style.left = `${pct}%`;
    stage.setAttribute('aria-valuenow', String(Math.round(pct)));
  };
  const setFromX = (clientX) => {
    const rect = stage.getBoundingClientRect();
    apply(((clientX - rect.left) / rect.width) * 100);
  };
  stage.addEventListener('mousedown', e => { dragging = true; setFromX(e.clientX); });
  window.addEventListener('mousemove', e => { if (dragging) setFromX(e.clientX); });
  window.addEventListener('mouseup', () => { dragging = false; });
  stage.addEventListener('touchstart', e => { dragging = true; setFromX(e.touches[0].clientX); }, { passive: true });
  window.addEventListener('touchmove', e => { if (dragging) setFromX(e.touches[0].clientX); }, { passive: true });
  window.addEventListener('touchend', () => { dragging = false; });
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); apply(pct - 5); }
    if (e.key === 'ArrowRight') { e.preventDefault(); apply(pct + 5); }
  });
}

function initBeforeAfter() {
  document.querySelectorAll('.ba-stage').forEach(bindBeforeAfterStage);
}

function renderDynamicItems() {
  const grid = document.getElementById('portfolioGrid');
  if (grid) {
    grid.querySelectorAll('[data-owner-uploaded="1"]').forEach(el => el.remove());
    const frag = document.createDocumentFragment();
    uploadedProjects.forEach(item => {
      const cat = String(item.category || '').toLowerCase();
      const title = String(item.title || '').trim();
      const sub = String(item.subtitle || '').trim();
      const src = safeImageSrc(item, 'fileId');
      if (!ALLOWED_CATS.has(cat) || !title || !src) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'project-card';
      btn.dataset.ownerUploaded = '1';
      btn.dataset.cat = cat;
      btn.dataset.title = sub ? `${title} — ${sub}` : title;

      const media = document.createElement('div');
      media.className = 'project-media';
      const img = document.createElement('img');
      img.src = src;
      img.alt = title;
      img.loading = 'lazy';
      img.decoding = 'async';
      media.appendChild(img);

      const info = document.createElement('div');
      info.className = 'project-info';
      const meta = document.createElement('div');
      const catEl = document.createElement('div');
      catEl.className = 'project-cat';
      catEl.textContent = sub || cat.toUpperCase();
      const titleEl = document.createElement('div');
      titleEl.className = 'project-title';
      titleEl.textContent = title;
      meta.append(catEl, titleEl);

      const arrow = document.createElement('span');
      arrow.className = 'project-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';

      info.append(meta, arrow);
      btn.append(media, info);
      frag.appendChild(btn);
    });
    if (frag.childNodes.length) {
      grid.prepend(frag);
      window.bindProjectCardLightbox?.();
      document.querySelector('.filter-btn.active')?.click();
    }
  }

  const baGrid = document.getElementById('baGrid');
  if (baGrid) {
    baGrid.querySelectorAll('[data-owner-uploaded="1"]').forEach(el => el.remove());
    const baFrag = document.createDocumentFragment();
    uploadedTransformations.forEach(item => {
      const title = String(item.title || '').trim();
      const beforeSrc = safeImageSrc(item, 'beforeFileId') || safeImageSrc(item, 'before');
      const afterSrc = safeImageSrc(item, 'afterFileId') || safeImageSrc(item, 'after');
      if (!title || !beforeSrc || !afterSrc) return;

      const wrap = document.createElement('div');
      wrap.className = 'ba-item';
      wrap.dataset.ownerUploaded = '1';

      const stage = document.createElement('div');
      stage.className = 'ba-stage';
      stage.setAttribute('role', 'slider');
      stage.setAttribute('tabindex', '0');
      stage.setAttribute('aria-label', `${title} comparison`);
      stage.setAttribute('aria-valuemin', '8');
      stage.setAttribute('aria-valuemax', '92');
      stage.setAttribute('aria-valuenow', '50');

      const afterImg = document.createElement('img');
      afterImg.src = afterSrc;
      afterImg.alt = `After — ${title}`;
      afterImg.loading = 'lazy';

      const beforeLayer = document.createElement('div');
      beforeLayer.className = 'ba-before-layer';
      const beforeImg = document.createElement('img');
      beforeImg.src = beforeSrc;
      beforeImg.alt = `Before — ${title}`;
      beforeImg.loading = 'lazy';
      beforeLayer.appendChild(beforeImg);

      const bBefore = document.createElement('span');
      bBefore.className = 'ba-badge ba-badge-before';
      bBefore.textContent = 'Before';
      const bAfter = document.createElement('span');
      bAfter.className = 'ba-badge ba-badge-after';
      bAfter.textContent = 'After';

      const handle = document.createElement('div');
      handle.className = 'ba-handle';
      const knob = document.createElement('div');
      knob.className = 'ba-knob';
      knob.textContent = '↔';
      handle.appendChild(knob);

      stage.append(afterImg, beforeLayer, bBefore, bAfter, handle);
      const caption = document.createElement('div');
      caption.className = 'ba-caption';
      caption.textContent = title;
      wrap.append(stage, caption);
      baFrag.appendChild(wrap);
      bindBeforeAfterStage(stage);
    });
    if (baFrag.childNodes.length) baGrid.prepend(baFrag);
  }
}

async function loadPublishedContent() {
  if (isDemoMode) {
    readLocalDemo();
    renderDynamicItems();
    return;
  }
  let parsed;
  try { parsed = new URL(STUDIO_API_URL); } catch { return; }
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'script.google.com') return;

  try {
    const res = await fetch(STUDIO_API_URL, { method: 'GET', mode: 'cors', credentials: 'omit' });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.projects)) uploadedProjects = data.projects;
    if (Array.isArray(data.transformations)) uploadedTransformations = data.transformations;
    renderDynamicItems();
  } catch { /* fallback to built-in works */ }
}

// ---- IMAGE COMPRESSION (fast phone uploads) ----
function compressImage(file, maxWidth = 1400, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      reject(new Error('Please choose a JPG, PNG, or WebP image.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// ---- OWNER STUDIO LOGIN & UPLOAD WINDOW ----
function initOwnerStudio() {
  const modal = document.getElementById('ownerModal');
  const openBtn = document.getElementById('openOwnerBtn');
  const closeBtn = document.getElementById('closeOwnerBtn');
  const loginView = document.getElementById('ownerLoginView');
  const dashView = document.getElementById('ownerDashView');
  const loginForm = document.getElementById('ownerLoginForm');
  const loginStatus = document.getElementById('ownerLoginStatus');
  const securityNote = document.getElementById('ownerSecurityNote');
  const logoutBtn = document.getElementById('ownerLogoutBtn');
  const modeLabel = document.getElementById('ownerModeLabel');
  if (!modal || !openBtn || !closeBtn) return;

  if (isDemoMode && securityNote) {
    securityNote.textContent = 'Preview Mode: No backend URL is connected yet—enter any email & password to test uploading 3D/site photos and Before & After sliders right inside this browser.';
  }

  try { ownerToken = sessionStorage.getItem(SESSION_KEY) || ''; } catch { ownerToken = ''; }

  const showView = (loggedIn) => {
    loginView.hidden = loggedIn;
    dashView.hidden = !loggedIn;
    if (modeLabel) modeLabel.textContent = isDemoMode ? 'Preview Mode (saves in this browser)' : 'Connected to Google Drive';
    if (loggedIn) renderManageList();
  };

  const openModal = () => {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    showView(Boolean(ownerToken));
  };
  const closeModal = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  openBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });

  // Tabs
  document.querySelectorAll('.owner-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.ownerTab;
      document.querySelectorAll('.owner-tab').forEach(t => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.owner-pane').forEach(p => p.classList.toggle('active', p.id === `ownerPane-${target}`));
      if (target === 'manage') renderManageList();
    });
  });

  // Preview helpers
  const wirePreview = (inputId, previewId, labelId) => {
    const inp = document.getElementById(inputId);
    const prev = document.getElementById(previewId);
    const lbl = document.getElementById(labelId);
    if (!inp) return;
    inp.addEventListener('change', () => {
      const f = inp.files?.[0];
      if (!f) return;
      if (lbl) lbl.textContent = `${f.name} (${Math.round(f.size / 1024)} KB)`;
      if (prev) {
        const reader = new FileReader();
        reader.onload = () => { prev.src = reader.result; prev.classList.add('show'); };
        reader.readAsDataURL(f);
      }
    });
  };
  wirePreview('upPhoto', 'upPhotoPreview', 'upPhotoLabel');
  wirePreview('baBeforeFile', 'baBeforePreview', 'baBeforeLabel');
  wirePreview('baAfterFile', 'baAfterPreview', 'baAfterLabel');

  // Login
  loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    const email = document.getElementById('ownerEmail')?.value.trim() || '';
    const password = document.getElementById('ownerPass')?.value || '';
    if (!email || !password) {
      loginStatus.className = 'owner-status err';
      loginStatus.textContent = 'Please enter both email and password.';
      return;
    }

    if (isDemoMode) {
      ownerToken = 'demo-local-session';
      try { sessionStorage.setItem(SESSION_KEY, ownerToken); } catch {}
      loginStatus.textContent = '';
      showView(true);
      return;
    }

    loginStatus.className = 'owner-status';
    loginStatus.textContent = 'Verifying securely...';
    try {
      const res = await fetch(STUDIO_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'login', email, password }),
      });
      const data = await res.json();
      if (!data.ok || !data.token) {
        loginStatus.className = 'owner-status err';
        loginStatus.textContent = data.error || 'Incorrect email or password.';
        return;
      }
      ownerToken = data.token;
      try { sessionStorage.setItem(SESSION_KEY, ownerToken); } catch {}
      document.getElementById('ownerPass').value = '';
      loginStatus.textContent = '';
      showView(true);
    } catch {
      loginStatus.className = 'owner-status err';
      loginStatus.textContent = 'Could not reach the server. Please check your internet connection.';
    }
  });

  // Logout
  logoutBtn.addEventListener('click', () => {
    ownerToken = '';
    try { sessionStorage.removeItem(SESSION_KEY); } catch {}
    showView(false);
  });

  // Upload single 3D / Site / Wardrobe photo
  document.getElementById('uploadProjectForm').addEventListener('submit', async e => {
    e.preventDefault();
    const status = document.getElementById('upProjectStatus');
    const btn = document.getElementById('upProjectBtn');
    const title = document.getElementById('upTitle').value.trim();
    const category = document.getElementById('upCat').value;
    const subtitle = document.getElementById('upSub').value.trim();
    const file = document.getElementById('upPhoto').files?.[0];

    if (!title || !file) {
      status.className = 'owner-status err';
      status.textContent = 'Please add a project title and choose a photo.';
      return;
    }

    btn.disabled = true;
    status.className = 'owner-status';
    status.textContent = 'Compressing & uploading photo...';

    try {
      const dataUrl = await compressImage(file);
      if (isDemoMode) {
        uploadedProjects.unshift({ id: 'local_' + Date.now(), title, category, subtitle, dataUrl });
        saveLocalDemo();
        renderDynamicItems();
      } else {
        const res = await fetch(STUDIO_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'upload_project', token: ownerToken, title, category, subtitle, imageDataUrl: dataUrl }),
        });
        const out = await res.json();
        if (!out.ok) throw new Error(out.error || 'Upload failed.');
        uploadedProjects.unshift(out.item);
        renderDynamicItems();
      }
      e.target.reset();
      document.getElementById('upPhotoPreview').classList.remove('show');
      document.getElementById('upPhotoLabel').textContent = 'JPG, PNG, or WebP · auto-compressed for fast loading';
      status.className = 'owner-status ok';
      status.textContent = '✓ Published! Your new project is now live in the Portfolio section.';
    } catch (err) {
      status.className = 'owner-status err';
      status.textContent = err.message || 'Upload failed. Please try again.';
    } finally {
      btn.disabled = false;
    }
  });

  // Upload Before & After pair
  document.getElementById('uploadBaForm').addEventListener('submit', async e => {
    e.preventDefault();
    const status = document.getElementById('upBaStatus');
    const btn = document.getElementById('upBaBtn');
    const title = document.getElementById('baTitle').value.trim();
    const beforeFile = document.getElementById('baBeforeFile').files?.[0];
    const afterFile = document.getElementById('baAfterFile').files?.[0];

    if (!title || !beforeFile || !afterFile) {
      status.className = 'owner-status err';
      status.textContent = 'Please enter a title and select both Before and After photos.';
      return;
    }

    btn.disabled = true;
    status.className = 'owner-status';
    status.textContent = 'Compressing & uploading Before & After photos...';

    try {
      const [beforeDataUrl, afterDataUrl] = await Promise.all([
        compressImage(beforeFile),
        compressImage(afterFile),
      ]);
      if (isDemoMode) {
        uploadedTransformations.unshift({ id: 'ba_' + Date.now(), title, beforeDataUrl, afterDataUrl });
        saveLocalDemo();
        renderDynamicItems();
      } else {
        const res = await fetch(STUDIO_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'upload_ba', token: ownerToken, title, beforeDataUrl, afterDataUrl }),
        });
        const out = await res.json();
        if (!out.ok) throw new Error(out.error || 'Upload failed.');
        uploadedTransformations.unshift(out.item);
        renderDynamicItems();
      }
      e.target.reset();
      document.getElementById('baBeforePreview').classList.remove('show');
      document.getElementById('baAfterPreview').classList.remove('show');
      document.getElementById('baBeforeLabel').textContent = 'Bare site / old room';
      document.getElementById('baAfterLabel').textContent = 'Finished work';
      status.className = 'owner-status ok';
      status.textContent = '✓ Published! Your Before & After slider is now live on the site.';
    } catch (err) {
      status.className = 'owner-status err';
      status.textContent = err.message || 'Upload failed. Please try again.';
    } finally {
      btn.disabled = false;
    }
  });
}

function renderManageList() {
  const list = document.getElementById('ownerManageList');
  const status = document.getElementById('manageStatus');
  if (!list) return;

  const combined = [
    ...uploadedProjects.map(p => ({ kind: 'project', id: p.id || p.fileId, title: p.title, tag: p.category, img: safeImageSrc(p, 'fileId') })),
    ...uploadedTransformations.map(b => ({ kind: 'ba', id: b.id || b.afterFileId, title: b.title, tag: 'Before / After', img: safeImageSrc(b, 'afterFileId') || safeImageSrc(b, 'after') })),
  ];

  if (!combined.length) {
    const empty = document.createElement('p');
    empty.className = 'owner-note';
    empty.textContent = 'No custom uploads yet. Use the "3D / Site Photo" or "Before & After" tabs to add your first project.';
    list.replaceChildren(empty);
    return;
  }

  const rows = combined.map(entry => {
    const row = document.createElement('div');
    row.className = 'owner-manage-row';
    if (entry.img) {
      const im = document.createElement('img');
      im.src = entry.img;
      im.alt = entry.title;
      row.appendChild(im);
    }
    const meta = document.createElement('div');
    meta.className = 'owner-manage-meta';
    const strong = document.createElement('strong');
    strong.textContent = entry.title;
    const span = document.createElement('span');
    span.textContent = entry.tag;
    meta.append(strong, span);

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'owner-del-btn';
    del.textContent = 'Remove';
    del.addEventListener('click', async () => {
      if (isDemoMode) {
        if (entry.kind === 'project') uploadedProjects = uploadedProjects.filter(p => (p.id || p.fileId) !== entry.id);
        else uploadedTransformations = uploadedTransformations.filter(b => (b.id || b.afterFileId) !== entry.id);
        saveLocalDemo();
        renderDynamicItems();
        renderManageList();
        if (status) { status.className = 'owner-status ok'; status.textContent = 'Removed.'; }
      } else {
        del.disabled = true;
        try {
          const res = await fetch(STUDIO_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'delete', token: ownerToken, kind: entry.kind, id: entry.id }),
          });
          const out = await res.json();
          if (!out.ok) throw new Error(out.error || 'Could not remove.');
          if (entry.kind === 'project') uploadedProjects = uploadedProjects.filter(p => (p.id || p.fileId) !== entry.id);
          else uploadedTransformations = uploadedTransformations.filter(b => (b.id || b.afterFileId) !== entry.id);
          renderDynamicItems();
          renderManageList();
          if (status) { status.className = 'owner-status ok'; status.textContent = '✓ Removed from website.'; }
        } catch (err) {
          if (status) { status.className = 'owner-status err'; status.textContent = err.message; }
          del.disabled = false;
        }
      }
    });

    row.append(meta, del);
    return row;
  });

  list.replaceChildren(...rows);
}

// ---- BUDGET ESTIMATOR ----
function initEstimator() {
  const choices = {};
  let step = 1;
  const total = 4;
  const fill = document.getElementById('estBarFill');
  const stepLabel = document.getElementById('estStepLabel');
  const backBtn = document.getElementById('estBackBtn');
  const summaryEl = document.getElementById('estSummary');
  const submitBtn = document.getElementById('estSubmit');
  const errEl = document.getElementById('estError');

  const renderStep = (n) => {
    step = Math.max(1, Math.min(total + 1, n));
    document.querySelectorAll('.est-step').forEach(s => s.classList.remove('active'));
    document.getElementById(step <= total ? `estStep${step}` : 'estResult')?.classList.add('active');
    if (fill) fill.style.width = `${Math.min((step / total) * 100, 100)}%`;
    if (stepLabel) stepLabel.textContent = step <= total ? `Step ${step} of ${total}` : 'Ready for your quote';
    if (backBtn) backBtn.style.visibility = step > 1 ? 'visible' : 'hidden';

    if (step > total && summaryEl) {
      const labels = { '1': 'Property', '2': 'Scope', '3': 'Style', '4': 'Budget' };
      const chips = Object.entries(choices).map(([k, v]) => {
        const span = document.createElement('span');
        span.className = 'est-chip';
        span.textContent = `${labels[k] || 'Step ' + k}: ${v}`;
        return span;
      });
      summaryEl.replaceChildren(...chips);
    }
  };

  document.querySelectorAll('.est-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      const s = btn.dataset.step;
      if (!s) return;
      choices[s] = btn.dataset.val || '';
      document.querySelectorAll(`.est-opt[data-step="${s}"]`).forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      setTimeout(() => renderStep(parseInt(s, 10) + 1), 220);
    });
  });

  if (backBtn) backBtn.addEventListener('click', () => renderStep(step - 1));
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const name = document.getElementById('estName')?.value.trim() || '';
      const phone = document.getElementById('estPhone')?.value.trim() || '';
      if (!name) { errEl.textContent = 'Please enter your name.'; return; }
      if (!isValidPhone(phone)) { errEl.textContent = 'Please enter a valid 10-digit WhatsApp number.'; return; }
      errEl.textContent = '';
      const summary = Object.entries(choices).map(([k, v]) => `Step ${k}: ${v}`).join('\n');
      openWhatsApp(`Hi The House Editor!\n\nI'd like a *Budget Estimate*.\n\n*Name:* ${name}\n*Phone:* ${phone}\n\n*My Requirements:*\n${summary}\n\nPlease share a personalised quote.`);
    });
  }
  renderStep(1);
}

// ---- FAQ ----
function initFAQ() {
  document.querySelectorAll('.faq-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('.faq-btn').forEach(b => {
        b.setAttribute('aria-expanded', 'false');
        b.nextElementSibling?.classList.remove('open');
      });
      if (!expanded) {
        btn.setAttribute('aria-expanded', 'true');
        btn.nextElementSibling?.classList.add('open');
      }
    });
  });
}

// ---- CONTACT FORM ----
function initContactForm() {
  const form = document.getElementById('contactForm');
  const errEl = document.getElementById('contactError');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('fn')?.value.trim() || '';
    const phone = document.getElementById('fp')?.value.trim() || '';
    const service = document.getElementById('fs')?.value || '';
    const msg = document.getElementById('fm')?.value.trim() || '';
    if (!name) { errEl.textContent = 'Please enter your full name.'; return; }
    if (!isValidPhone(phone)) { errEl.textContent = 'Please enter a valid 10-digit phone number.'; return; }
    if (!service) { errEl.textContent = 'Please select a service.'; return; }
    errEl.textContent = '';
    openWhatsApp(`Hi The House Editor!\n\nI'm *${name}* and I'm interested in *${service}*.${msg ? `\n\nProject details: ${msg}` : ''}\n\nContact: ${phone}`);
  });
}
