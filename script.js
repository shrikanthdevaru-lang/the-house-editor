/* ==========================================================================
   Kalluru Interiors — Dark Showcase Interactive Engine
   Pure DOM APIs · Strict CSP Compatible · Zero Unverified Claims
   ========================================================================== */
(function () {
  'use strict';

  // Paste your deployed Google Apps Script /exec URL here for live Google Drive uploads.
  const STUDIO_API_URL = '';
  const WHATSAPP_NUMBER = '918951389729';

  const BASE_SPACES = [
    {
      id: 'ki_1',
      title: 'Courtyard Residence Living',
      category: 'living',
      subtitle: 'Fluted walnut wall · Travertine monolith · Slim steel glazing',
      src: 'assets/hero-living.webp',
      w: 1344,
      h: 756,
      layout: 'span-wide',
      live: false
    },
    {
      id: 'ki_2',
      title: 'Obsidian & Calacatta Kitchen',
      category: 'kitchen',
      subtitle: 'Matte handleless cabinetry · Waterfall marble island · Smoked glass',
      src: 'assets/space-kitchen.webp',
      w: 1152,
      h: 864,
      layout: 'span-narrow',
      live: false
    },
    {
      id: 'ki_3',
      title: 'Ribbed Oak Master Suite',
      category: 'suite',
      subtitle: 'Indirect warm perimeter glow · Floating stone nightstands · Glass wardrobe',
      src: 'assets/space-bedroom.webp',
      w: 1152,
      h: 864,
      layout: 'span-narrow',
      live: false
    },
    {
      id: 'ki_4',
      title: 'Monolith Basalt Dining',
      category: 'living',
      subtitle: 'Slatted timber ceiling · Linear bronze pendant · Backlit travertine niche',
      src: 'assets/space-dining.webp',
      w: 1152,
      h: 864,
      layout: 'span-wide',
      live: false
    },
    {
      id: 'ki_5',
      title: 'Cantilevered Twilight Villa',
      category: 'villa',
      subtitle: 'Architectural concrete · Teak soffits · Reflecting water court',
      src: 'assets/space-villa.webp',
      w: 1152,
      h: 864,
      layout: 'span-wide',
      live: false
    }
  ];

  const MOOD_PALETTES = {
    walnut: {
      name: 'Obsidian & Fluted Walnut',
      img: 'assets/hero-living.webp',
      flooring: 'Honed Beige Travertine',
      millwork: 'Vertical Fluted American Walnut',
      hardware: 'Brushed Champagne Bronze',
      lighting: '2700K Warm Recessed Linear Coves'
    },
    marble: {
      name: 'Charcoal & Veined Marble',
      img: 'assets/space-kitchen.webp',
      flooring: 'Smoked Wide-Plank Oak',
      millwork: 'Anti-Fingerprint Matte Obsidian PU',
      hardware: 'Satin Brass & Fluted Smoked Glass',
      lighting: '3000K Magnetic Track & Task Strips'
    },
    basalt: {
      name: 'Basalt & Warm Timber',
      img: 'assets/space-dining.webp',
      flooring: 'Large-Format Charcoal Basalt Stone',
      millwork: 'Slatted Acoustic Teak Ceiling',
      hardware: 'Anodized Matte Black Steel',
      lighting: '2700K Sculptural Linear Pendants'
    }
  };

  const CAT_LABELS = {
    living: 'Living & Dining',
    kitchen: 'Kitchen',
    suite: 'Suite & Wardrobe',
    villa: 'Villa Architecture',
    '3d': '3D Render',
    interior: 'Interior'
  };

  const state = {
    spaces: BASE_SPACES.slice(),
    filter: 'all',
    mood: 'walnut',
    lightboxList: [],
    lightboxIndex: 0,
    lastFocus: null,
    ownerToken: null,
    cfg: {
      prop: 'apartment',
      scope: 'interiors',
      addons: {
        kitchen: true,
        wardrobe: true,
        lighting: false,
        facade: false
      }
    }
  };

  function $(id) { return document.getElementById(id); }

  function toast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    window.clearTimeout(toast._t);
    toast._t = window.setTimeout(function () { el.classList.remove('show'); }, 3000);
  }

  function openWhatsApp(text) {
    const url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
    const w = window.open(url, '_blank', 'noopener,noreferrer');
    if (w) w.opener = null;
  }

  function driveThumb(fileId) {
    return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(fileId) + '&sz=w1400';
  }

  // ---- Mobile Navigation ----
  function initNav() {
    const btn = $('menuToggle');
    const drawer = $('mobileDrawer');
    if (!btn || !drawer) return;

    function toggle(open) {
      drawer.classList.toggle('open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      btn.setAttribute('aria-expanded', String(open));
    }

    btn.addEventListener('click', function () { toggle(!drawer.classList.contains('open')); });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { toggle(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        toggle(false);
        btn.focus();
      }
    });
  }

  // ---- Showcase Grid ----
  function getVisibleSpaces() {
    if (state.filter === 'all') return state.spaces;
    return state.spaces.filter(function (s) {
      if (state.filter === 'suite') return s.category === 'suite' || s.category === 'bedroom' || s.category === 'wardrobe';
      if (state.filter === 'living') return s.category === 'living' || s.category === 'interior';
      if (state.filter === 'villa') return s.category === 'villa' || s.category === '3d';
      return s.category === state.filter;
    });
  }

  function renderShowcase() {
    const grid = $('showcaseGrid');
    if (!grid) return;
    grid.textContent = '';

    const items = getVisibleSpaces();
    items.forEach(function (item, idx) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'space-card ' + (item.layout || (idx % 2 === 0 ? 'span-wide' : 'span-narrow'));
      card.setAttribute('aria-label', 'Inspect space: ' + item.title);

      const media = document.createElement('div');
      media.className = 'space-media';

      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.title;
      img.loading = 'lazy';
      img.decoding = 'async';
      if (item.w && item.h) { img.width = item.w; img.height = item.h; }

      const tag = document.createElement('span');
      tag.className = 'space-tag';
      tag.textContent = CAT_LABELS[item.category] || item.category;

      media.appendChild(img);
      media.appendChild(tag);

      const meta = document.createElement('div');
      meta.className = 'space-meta';

      const txt = document.createElement('div');
      const h3 = document.createElement('h3');
      h3.textContent = item.title;
      const p = document.createElement('p');
      p.textContent = item.subtitle || 'Kalluru Interiors · Bagalkot';
      txt.appendChild(h3);
      txt.appendChild(p);

      const arr = document.createElement('span');
      arr.className = 'space-arrow';
      arr.setAttribute('aria-hidden', 'true');
      arr.textContent = '↗';

      meta.appendChild(txt);
      meta.appendChild(arr);

      card.appendChild(media);
      card.appendChild(meta);

      card.addEventListener('click', function () { openLightbox(items, idx, card); });
      grid.appendChild(card);
    });
  }

  function initFilters() {
    const bar = $('filterBar');
    if (!bar) return;
    bar.querySelectorAll('.filter-pill').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.filter = btn.getAttribute('data-filter') || 'all';
        bar.querySelectorAll('.filter-pill').forEach(function (b) {
          const act = b === btn;
          b.classList.toggle('active', act);
          b.setAttribute('aria-pressed', String(act));
        });
        renderShowcase();
      });
    });
  }

  // ---- Material & Lighting Mood Lab ----
  function renderMoodLab() {
    const m = MOOD_PALETTES[state.mood] || MOOD_PALETTES.walnut;
    const img = $('labImg');
    if (img) { img.src = m.img; img.alt = m.name + ' interior mood preview'; }
    $('specFloor').textContent = m.flooring;
    $('specMill').textContent = m.millwork;
    $('specHard').textContent = m.hardware;
    $('specLight').textContent = m.lighting;
  }

  function initMoodLab() {
    document.querySelectorAll('[data-mood]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.mood = btn.getAttribute('data-mood');
        document.querySelectorAll('[data-mood]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });
        renderMoodLab();
      });
    });
    renderMoodLab();
  }

  // ---- Studio Scope Configurator ----
  const PROP_BASE = {
    single: { label: 'Single Room Makeover', min: 2.0, max: 3.5, days: '20–30 days' },
    apartment: { label: '2–3 BHK Residence', min: 5.5, max: 9.0, days: '45–65 days' },
    duplex: { label: 'Duplex Residence', min: 9.5, max: 14.5, days: '65–85 days' },
    villa: { label: 'Independent Villa', min: 14.0, max: 24.0, days: '80–110 days' }
  };

  const SCOPE_MULT = {
    design: { label: 'Design & 3D Visualization', mult: 0.25 },
    interiors: { label: 'Full Bespoke Interiors', mult: 1.0 },
    turnkey: { label: 'Turnkey Architectural Build', mult: 1.45 }
  };

  const ADDON_SPEC = {
    kitchen: { label: 'Modular Kitchen System', min: 1.5, max: 2.6 },
    wardrobe: { label: 'Walk-in & Sliding Wardrobes', min: 1.2, max: 2.2 },
    lighting: { label: 'Architectural Lighting & Coves', min: 0.8, max: 1.5 },
    facade: { label: 'Courtyard & Facade Detailing', min: 1.4, max: 2.5 }
  };

  function fmtL(n) { return '₹' + n.toFixed(1) + 'L'; }

  function renderConfigurator() {
    const prop = PROP_BASE[state.cfg.prop];
    const scope = SCOPE_MULT[state.cfg.scope];
    let low = prop.min * scope.mult;
    let high = prop.max * scope.mult;

    const ul = $('cfgList');
    if (ul) ul.textContent = '';

    function addLine(k, v) {
      if (!ul) return;
      const li = document.createElement('li');
      const s = document.createElement('span');
      s.textContent = k;
      const b = document.createElement('strong');
      b.textContent = v;
      li.appendChild(s);
      li.appendChild(b);
      ul.appendChild(li);
    }

    addLine(prop.label + ' · ' + scope.label, fmtL(low) + ' – ' + fmtL(high));

    Object.keys(ADDON_SPEC).forEach(function (k) {
      if (state.cfg.addons[k]) {
        const a = ADDON_SPEC[k];
        low += a.min;
        high += a.max;
        addLine(a.label, '+' + fmtL(a.min) + ' – ' + fmtL(a.max));
      }
    });

    $('cfgPrice').textContent = fmtL(low) + ' – ' + fmtL(high);
    $('cfgTime').textContent = 'Indicative Schedule: ' + prop.days + ' · Transparent Stage Billing';
  }

  function initConfigurator() {
    document.querySelectorAll('[data-prop]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.cfg.prop = btn.getAttribute('data-prop');
        document.querySelectorAll('[data-prop]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderConfigurator();
      });
    });

    document.querySelectorAll('[data-scope]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.cfg.scope = btn.getAttribute('data-scope');
        document.querySelectorAll('[data-scope]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderConfigurator();
      });
    });

    document.querySelectorAll('[data-addon]').forEach(function (chk) {
      chk.addEventListener('change', function () {
        state.cfg.addons[chk.getAttribute('data-addon')] = chk.checked;
        renderConfigurator();
      });
    });

    const waBtn = $('cfgSendWa');
    if (waBtn) {
      waBtn.addEventListener('click', function () {
        const p = PROP_BASE[state.cfg.prop].label;
        const s = SCOPE_MULT[state.cfg.scope].label;
        const extras = Object.keys(ADDON_SPEC)
          .filter(function (k) { return state.cfg.addons[k]; })
          .map(function (k) { return ADDON_SPEC[k].label; });
        const range = $('cfgPrice').textContent;
        const msg = [
          'Hello Kalluru Interiors, I configured a project brief on kalluruinteriors.com:',
          'Property: ' + p,
          'Scope: ' + s,
          extras.length ? 'Modules: ' + extras.join(', ') : '',
          'Indicative Range: ' + range,
          'I would like to schedule a consultation in Bagalkot.'
        ].filter(Boolean).join('\n');
        openWhatsApp(msg);
      });
    }

    renderConfigurator();
  }

  // ---- Keyboard-Trapped Lightbox ----
  function renderLightbox() {
    const item = state.lightboxList[state.lightboxIndex];
    if (!item) return;
    const img = $('lightboxImg');
    img.src = item.src;
    img.alt = item.title;
    $('lightboxTitle').textContent = item.title;
    $('lightboxSub').textContent = item.subtitle || '';
  }

  function openLightbox(list, idx, trigger) {
    const modal = $('lightboxModal');
    if (!modal) return;
    state.lightboxList = list;
    state.lightboxIndex = idx;
    state.lastFocus = trigger || document.activeElement;
    renderLightbox();
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('lightboxClose').focus();
  }

  function closeLightbox() {
    const modal = $('lightboxModal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    $('lightboxImg').removeAttribute('src');
    if (state.lastFocus && typeof state.lastFocus.focus === 'function') state.lastFocus.focus();
  }

  function initLightbox() {
    const modal = $('lightboxModal');
    const prev = $('lightboxPrev');
    const next = $('lightboxNext');
    const closeBtn = $('lightboxClose');
    if (!modal) return;

    function move(d) {
      const n = state.lightboxList.length;
      if (!n) return;
      state.lightboxIndex = (state.lightboxIndex + d + n) % n;
      renderLightbox();
    }

    prev.addEventListener('click', function () { move(-1); });
    next.addEventListener('click', function () { move(1); });
    closeBtn.addEventListener('click', closeLightbox);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeLightbox(); });

    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') move(-1);
      else if (e.key === 'ArrowRight') move(1);
      else if (e.key === 'Tab') {
        const list = [prev, next, closeBtn];
        if (e.shiftKey && document.activeElement === list[0]) { e.preventDefault(); list[2].focus(); }
        else if (!e.shiftKey && document.activeElement === list[2]) { e.preventDefault(); list[0].focus(); }
      }
    });
  }

  // ---- Validated Contact Brief Form ----
  function initContactForm() {
    const form = $('contactForm');
    const status = $('formStatus');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = ($('cfName').value || '').trim();
      const phone = ($('cfPhone').value || '').trim();
      const type = ($('cfType').value || '').trim();
      const note = ($('cfNote').value || '').trim();

      if (name.length < 2) {
        status.textContent = 'Please enter your full name.';
        status.className = 'form-status error';
        $('cfName').focus();
        return;
      }
      if (phone.replace(/\D/g, '').length < 10) {
        status.textContent = 'Please enter a valid 10-digit phone number.';
        status.className = 'form-status error';
        $('cfPhone').focus();
        return;
      }

      status.textContent = 'Opening WhatsApp with your project brief...';
      status.className = 'form-status ok';
      const msg = [
        'Hello Kalluru Interiors,',
        'Name: ' + name,
        'Phone: ' + phone,
        'Project Type: ' + type,
        note ? 'Brief: ' + note : ''
      ].filter(Boolean).join('\n');
      openWhatsApp(msg);
      form.reset();
    });
  }

  // ---- Image Compression & Owner Studio Portal ----
  function compressImage(file, maxDim) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) {
        reject(new Error('Choose a JPG, PNG, or WebP image.'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = function () { reject(new Error('Could not read file.')); };
      reader.onload = function () {
        const img = new Image();
        img.onerror = function () { reject(new Error('Invalid image file.')); };
        img.onload = function () {
          let w = img.naturalWidth;
          let h = img.naturalHeight;
          if (w > maxDim || h > maxDim) {
            if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
            else { w = Math.round((w * maxDim) / h); h = maxDim; }
          }
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve({ dataUrl: c.toDataURL('image/jpeg', 0.84), w: w, h: h });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function fetchLiveProjects() {
    if (!STUDIO_API_URL) return;
    try {
      const res = await fetch(STUDIO_API_URL);
      const data = await res.json();
      if (data && data.ok && Array.isArray(data.projects) && data.projects.length) {
        const live = data.projects.map(function (p) {
          return {
            id: p.id,
            title: p.title,
            category: p.category,
            subtitle: p.subtitle || 'Kalluru Interiors · Bagalkot',
            src: driveThumb(p.fileId),
            live: true
          };
        });
        state.spaces = live.concat(BASE_SPACES);
        renderShowcase();
      }
    } catch (err) {}
  }

  function renderOwnerList() {
    const list = $('ownerManageList');
    if (!list) return;
    list.textContent = '';

    const liveItems = state.spaces.filter(function (s) { return s.live; });
    if (!liveItems.length) {
      const p = document.createElement('p');
      p.className = 'form-note';
      p.textContent = 'No uploaded projects yet. Add a new space in the Upload tab.';
      list.appendChild(p);
      return;
    }

    liveItems.forEach(function (item) {
      const row = document.createElement('div');
      row.className = 'manage-row';

      const info = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = item.title;
      const span = document.createElement('span');
      span.textContent = CAT_LABELS[item.category] || item.category;
      info.appendChild(strong);
      info.appendChild(span);

      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'btn btn-ghost btn-sm';
      rm.textContent = 'Remove';
      rm.addEventListener('click', async function () {
        rm.disabled = true;
        if (STUDIO_API_URL && state.ownerToken && state.ownerToken !== 'preview') {
          try {
            const res = await fetch(STUDIO_API_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: JSON.stringify({ action: 'delete', token: state.ownerToken, kind: 'project', id: item.id })
            });
            const data = await res.json();
            if (!data.ok) { toast(data.error || 'Could not remove item.'); rm.disabled = false; return; }
          } catch (err) { toast('Network error.'); rm.disabled = false; return; }
        }
        state.spaces = state.spaces.filter(function (x) { return x.id !== item.id; });
        renderShowcase();
        renderOwnerList();
        toast('Project removed.');
      });

      row.appendChild(info);
      row.appendChild(rm);
      list.appendChild(row);
    });
  }

  function initOwnerPortal() {
    const trigger = $('ownerLoginBtn');
    const modal = $('ownerModal');
    const closeBtn = $('ownerCloseBtn');
    const loginView = $('ownerLoginView');
    const dashView = $('ownerDashView');
    const banner = $('ownerBanner');
    const loginForm = $('ownerLoginForm');
    const loginMsg = $('ownerLoginMsg');
    const logoutBtn = $('ownerLogoutBtn');
    const upForm = $('ownerUploadForm');

    if (!trigger || !modal) return;

    try {
      const saved = window.sessionStorage.getItem('ki_showcase_token');
      if (saved) state.ownerToken = saved;
    } catch (e) {}

    function syncViews() {
      const signedIn = Boolean(state.ownerToken);
      loginView.hidden = signedIn;
      dashView.hidden = !signedIn;
      banner.textContent = STUDIO_API_URL
        ? 'Connected to Kalluru Interiors Google Drive backend. Uploads publish live.'
        : 'Preview Mode: sign in with any email & password to test adding projects live on this page. Paste your Apps Script URL in script.js for permanent Google Drive uploads.';
      if (signedIn) renderOwnerList();
    }

    function open() {
      state.lastFocus = trigger;
      syncViews();
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function close() {
      modal.hidden = true;
      document.body.style.overflow = '';
      if (state.lastFocus && typeof state.lastFocus.focus === 'function') state.lastFocus.focus();
    }

    trigger.addEventListener('click', open);
    closeBtn.addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });

    document.querySelectorAll('[data-owner-tab]').forEach(function (tabBtn) {
      tabBtn.addEventListener('click', function () {
        const t = tabBtn.getAttribute('data-owner-tab');
        document.querySelectorAll('[data-owner-tab]').forEach(function (b) {
          b.classList.toggle('active', b === tabBtn);
        });
        $('pane-upload').hidden = t !== 'upload';
        $('pane-manage').hidden = t !== 'manage';
        if (t === 'manage') renderOwnerList();
      });
    });

    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const email = ($('ownerEmail').value || '').trim();
      const pass = $('ownerPass').value || '';
      if (!email || !pass) {
        loginMsg.textContent = 'Enter email and password.';
        loginMsg.className = 'form-status error';
        return;
      }
      if (!STUDIO_API_URL) {
        state.ownerToken = 'preview';
        loginMsg.textContent = '';
        loginForm.reset();
        syncViews();
        toast('Signed in (Preview Mode)');
        return;
      }
      loginMsg.textContent = 'Verifying...';
      loginMsg.className = 'form-status';
      try {
        const res = await fetch(STUDIO_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'login', email: email, password: pass })
        });
        const data = await res.json();
        if (data && data.ok && data.token) {
          state.ownerToken = data.token;
          try { window.sessionStorage.setItem('ki_showcase_token', data.token); } catch (err) {}
          loginMsg.textContent = '';
          loginForm.reset();
          syncViews();
          toast('Signed in to Kalluru Studio');
        } else {
          loginMsg.textContent = (data && data.error) || 'Invalid credentials.';
          loginMsg.className = 'form-status error';
        }
      } catch (err) {
        loginMsg.textContent = 'Could not reach backend.';
        loginMsg.className = 'form-status error';
      }
    });

    logoutBtn.addEventListener('click', function () {
      state.ownerToken = null;
      try { window.sessionStorage.removeItem('ki_showcase_token'); } catch (err) {}
      syncViews();
      toast('Signed out.');
    });

    upForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const msg = $('upStatus');
      const title = ($('upTitle').value || '').trim();
      const category = $('upCat').value;
      const subtitle = ($('upSub').value || '').trim();
      const file = $('upFile').files[0];

      if (!title || !file) {
        msg.textContent = 'Add a title and select an image.';
        msg.className = 'form-status error';
        return;
      }

      msg.textContent = 'Optimizing and publishing...';
      msg.className = 'form-status';
      try {
        const comp = await compressImage(file, 1400);
        let entry;
        if (STUDIO_API_URL && state.ownerToken !== 'preview') {
          const res = await fetch(STUDIO_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              action: 'upload_project',
              token: state.ownerToken,
              title: title,
              category: category,
              subtitle: subtitle,
              imageDataUrl: comp.dataUrl
            })
          });
          const data = await res.json();
          if (!data.ok) throw new Error(data.error || 'Upload failed.');
          entry = {
            id: data.item.id,
            title: data.item.title,
            category: data.item.category,
            subtitle: data.item.subtitle || 'Kalluru Interiors · Bagalkot',
            src: driveThumb(data.item.fileId),
            live: true
          };
        } else {
          entry = {
            id: 'prev_' + Date.now(),
            title: title,
            category: category,
            subtitle: subtitle || 'Kalluru Interiors · Bagalkot',
            src: comp.dataUrl,
            w: comp.w,
            h: comp.h,
            live: true
          };
        }

        state.spaces.unshift(entry);
        renderShowcase();
        renderOwnerList();
        upForm.reset();
        msg.textContent = 'Published to Showcase!';
        msg.className = 'form-status ok';
        toast('New project added.');
      } catch (err) {
        msg.textContent = err.message || 'Upload failed.';
        msg.className = 'form-status error';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNav();
    initFilters();
    renderShowcase();
    initMoodLab();
    initConfigurator();
    initLightbox();
    initContactForm();
    initOwnerPortal();
    fetchLiveProjects();
  });
})();
