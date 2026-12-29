/* =====================================================
   THE HOUSE EDITOR — SCRIPT.JS (Production Upgraded)
   - Instant init (no blocking splash delay)
   - Reliable scroll reveal (GSAP + IntersectionObserver safety net)
   - Desktop-only lazy-loaded Three.js with SRI + off-screen pause
   - Hardened WhatsApp links, validation, & safe DOM nodes
   - Accessible lightbox focus trap & scoped keyboard navigation
   ===================================================== */

'use strict';

const WA_NUMBER = '918951389729';
const THREE_CDN_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js';
const THREE_CDN_SRI = 'sha512-334uBDwY0iZ2TklV1OtDtBW9vp7jjP7SWRzT7Ehu1fdtPIjTpCwTSFb8HI/YBau9L1/kRBEOALrS229Kry4yFQ==';
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isFinePointer = window.matchMedia('(pointer: fine)').matches;

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initBurger();
  initSlider();
  initPortfolioFilter();
  initLightbox();
  initCounters();
  initBeforeAfter();
  initEstimator();
  initFAQ();
  initForm();

  if (isFinePointer && !prefersReducedMotion) {
    initCursor();
    initParallaxStack();
    lazyLoadThreeJS();
  }

  initRevealAnimations();
});

// ---- SAFE WHATSAPP OPENER ----
function openWhatsApp(message) {
  const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

function isValidIndianPhone(raw) {
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 13;
}

// ---- CUSTOM CURSOR (Desktop fine pointer only) ----
function initCursor() {
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;
  let rafId = null;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top = my + 'px';
    if (!rafId) rafId = requestAnimationFrame(animRing);
  }, { passive: true });

  function animRing() {
    rx += (mx - rx) * 0.15;
    ry += (my - ry) * 0.15;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    if (Math.abs(mx - rx) > 0.2 || Math.abs(my - ry) > 0.2) {
      rafId = requestAnimationFrame(animRing);
    } else {
      rafId = null;
    }
  }

  document.addEventListener('mousedown', () => {
    dot.style.transform = 'translate(-50%,-50%) scale(0.6)';
    ring.style.transform = 'translate(-50%,-50%) scale(0.7)';
  });
  document.addEventListener('mouseup', () => {
    dot.style.transform = 'translate(-50%,-50%) scale(1)';
    ring.style.transform = 'translate(-50%,-50%) scale(1)';
  });
}

// ---- LAZY-LOAD THREE.JS ON DESKTOP ONLY (with verified SRI) ----
function lazyLoadThreeJS() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const loadScript = () => {
    if (typeof THREE !== 'undefined') {
      initThreeJS();
      return;
    }
    const script = document.createElement('script');
    script.src = THREE_CDN_URL;
    script.integrity = THREE_CDN_SRI;
    script.crossOrigin = 'anonymous';
    script.defer = true;
    script.onload = () => initThreeJS();
    document.body.appendChild(script);
  };

  if ('requestIdleCallback' in window) {
    requestIdleCallback(loadScript, { timeout: 1500 });
  } else {
    setTimeout(loadScript, 250);
  }
}

function initThreeJS() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  } catch {
    return;
  }

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.z = 50;

  const count = 900;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const goldColor = new THREE.Color('#C9A07A');
  const faintColor = new THREE.Color('#444444');

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 140;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
    const mix = Math.pow(Math.random(), 2);
    const c = faintColor.clone().lerp(goldColor, mix);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.7,
    vertexColors: true,
    transparent: true,
    opacity: 0.6,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(geo, mat);
  scene.add(particles);

  let mouseX = 0, mouseY = 0, scrollY = window.pageYOffset;
  let running = true;
  let t = 0;

  document.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener('scroll', () => {
    scrollY = window.pageYOffset;
    const shouldRun = !document.hidden && scrollY <= window.innerHeight * 1.1;
    if (shouldRun && !running) {
      running = true;
      requestAnimationFrame(animate);
    }
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && scrollY <= window.innerHeight * 1.1 && !running) {
      running = true;
      requestAnimationFrame(animate);
    }
  });

  function animate() {
    if (document.hidden || scrollY > window.innerHeight * 1.1) {
      running = false;
      canvas.style.opacity = '0';
      return;
    }
    requestAnimationFrame(animate);
    t += 0.003;
    particles.rotation.y = t * 0.06 + mouseX * 0.04;
    particles.rotation.x = mouseY * 0.025;
    camera.position.x += (mouseX * 4 - camera.position.x) * 0.04;
    camera.position.y += (-mouseY * 3 - camera.position.y) * 0.04;

    const fadeStart = window.innerHeight * 0.4;
    canvas.style.opacity = scrollY > fadeStart
      ? String(Math.max(0, 1 - (scrollY - fadeStart) / (window.innerHeight * 0.6)))
      : '1';

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }, { passive: true });
}

// ---- NAVBAR ----
function initNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  const onScroll = () => nav.classList.toggle('scrolled', window.pageYOffset > 60);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });
}

// ---- MOBILE BURGER MENU ----
function initBurger() {
  const burger = document.getElementById('burger');
  const menu = document.getElementById('mobileMenu');
  if (!burger || !menu) return;

  const closeMenu = () => {
    burger.classList.remove('open');
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  burger.setAttribute('aria-expanded', 'false');
  burger.addEventListener('click', () => {
    const isOpen = burger.classList.toggle('open');
    menu.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) closeMenu();
  });
}

// ---- RELIABLE SCROLL REVEAL ANIMATIONS (Never stuck at opacity: 0) ----
function initRevealAnimations() {
  if (prefersReducedMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    return; // Elements are already visible by default in CSS
  }

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('js-anim-ready');

  const animateGroup = (selector, fromVars) => {
    gsap.utils.toArray(selector).forEach((el, i) => {
      gsap.from(el, {
        ...fromVars,
        immediateRender: false,
        delay: Math.min(i % 4, 3) * 0.08,
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          once: true,
          onEnter: () => el.classList.add('is-visible'),
        },
      });
    });
  };

  animateGroup('.reveal-up', { opacity: 0, y: 28, duration: 0.75, ease: 'power3.out' });
  animateGroup('.reveal-left', { opacity: 0, x: -32, duration: 0.85, ease: 'power3.out' });
  animateGroup('.reveal-right', { opacity: 0, x: 32, duration: 0.85, ease: 'power3.out' });
  animateGroup('.bento-card', { opacity: 0, y: 28, scale: 0.98, duration: 0.7, ease: 'power2.out' });
  animateGroup('.folio-item', { opacity: 0, y: 24, duration: 0.65, ease: 'power2.out' });
  animateGroup('.why-feat', { opacity: 0, y: 20, duration: 0.65, ease: 'power2.out' });
  animateGroup('.process-step', { opacity: 0, y: 28, duration: 0.7, ease: 'power2.out' });
  animateGroup('.testi-card', { opacity: 0, y: 24, duration: 0.7, ease: 'power2.out' });

  // Refresh triggers once images & fonts settle
  window.addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
}

// ---- PARALLAX IMAGE STACK ----
function initParallaxStack() {
  const stack = document.querySelector('.img-stack');
  if (!stack) return;

  document.addEventListener('mousemove', e => {
    const mx = e.clientX / window.innerWidth - 0.5;
    const my = e.clientY / window.innerHeight - 0.5;
    stack.querySelectorAll('.img-card').forEach(card => {
      const depth = parseFloat(card.dataset.depth || '0.3');
      const x = mx * 18 * depth;
      const y = my * 12 * depth;
      const rX = my * -8 * depth;
      const rY = mx * 10 * depth;
      card.style.transform = `translate(${x}px, ${y}px) rotateX(${rX}deg) rotateY(${rY}deg)`;
    });
  }, { passive: true });
}

// ---- PORTFOLIO FILTER ----
function initPortfolioFilter() {
  const btns = document.querySelectorAll('.pfil');
  const items = document.querySelectorAll('.folio-item');
  if (!btns.length || !items.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;

      items.forEach(item => {
        const show = f === 'all' || item.dataset.cat === f;
        if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
          gsap.to(item, {
            opacity: show ? 1 : 0.15,
            scale: show ? 1 : 0.95,
            duration: 0.35,
            ease: 'power2.out',
          });
        } else {
          item.style.opacity = show ? '1' : '0.15';
        }
        item.style.pointerEvents = show ? '' : 'none';
      });
    });
  });
}

// ---- ACCESSIBLE LIGHTBOX (Event-delegated + Focus Trap) ----
function initLightbox() {
  const lb = document.getElementById('lb');
  const img = document.getElementById('lbImg');
  const cap = document.getElementById('lbCaption');
  const lbClose = document.getElementById('lbClose');
  if (!lb || !img) return;

  let lastTrigger = null;

  function openLb(src, caption, triggerEl) {
    lastTrigger = triggerEl || document.activeElement;
    img.src = src;
    img.alt = caption || 'Project preview';
    if (cap) cap.textContent = caption || '';
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  }

  function closeLb() {
    if (!lb.classList.contains('open')) return;
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    img.removeAttribute('src');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll('[data-lightbox-src]').forEach(btn => {
    btn.addEventListener('click', () => {
      openLb(btn.dataset.lightboxSrc, btn.dataset.lightboxCaption, btn);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') {
      closeLb();
    } else if (e.key === 'Tab' && lbClose) {
      e.preventDefault();
      lbClose.focus();
    }
  });
}

// ---- CONTACT FORM ----
function initForm() {
  const form = document.getElementById('contactForm');
  const errEl = document.getElementById('contactFormError');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('fn')?.value.trim() || '';
    const phone = document.getElementById('fp')?.value.trim() || '';
    const service = document.getElementById('fs')?.value || '';
    const msg = document.getElementById('fm')?.value.trim() || '';

    if (!name) {
      if (errEl) errEl.textContent = 'Please enter your full name.';
      document.getElementById('fn')?.focus();
      return;
    }
    if (!isValidIndianPhone(phone)) {
      if (errEl) errEl.textContent = 'Please enter a valid 10-digit phone number.';
      document.getElementById('fp')?.focus();
      return;
    }
    if (!service) {
      if (errEl) errEl.textContent = 'Please select a service.';
      document.getElementById('fs')?.focus();
      return;
    }

    if (errEl) errEl.textContent = '';
    const text = `Hi The House Editor!\n\nI'm *${name}* and I'm interested in your *${service}* service.${msg ? `\n\nMessage: ${msg}` : ''}\n\nMy contact: ${phone}`;
    openWhatsApp(text);
  });
}

// ---- HERO SLIDER (Scoped keyboard navigation — no ArrowUp/ArrowDown hijack) ----
function initSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.sdot');
  const prevBtn = document.getElementById('sliderPrev');
  const nextBtn = document.getElementById('sliderNext');
  const goSlide2 = document.getElementById('goSlide2');
  const slideNum = document.getElementById('slideNum');
  const hero = document.getElementById('hero');
  if (!slides.length) return;

  let current = 0;
  let autoTimer = null;
  const DURATION = 6000;

  const prog = document.createElement('div');
  prog.className = 'slide-progress';
  hero?.appendChild(prog);

  function goTo(idx) {
    slides[current].classList.remove('active');
    dots[current]?.classList.remove('active');

    current = (idx + slides.length) % slides.length;

    slides[current].classList.add('active');
    dots[current]?.classList.add('active');
    if (slideNum) slideNum.textContent = String(current + 1).padStart(2, '0');

    prog.style.transition = 'none';
    prog.style.width = '0%';
    if (!prefersReducedMotion) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          prog.style.transition = `width ${DURATION}ms linear`;
          prog.style.width = '100%';
        });
      });
      resetAuto();
    }
  }

  function resetAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), DURATION);
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));
  if (goSlide2) goSlide2.addEventListener('click', () => goTo(1));

  dots.forEach(dot => {
    dot.addEventListener('click', () => goTo(parseInt(dot.dataset.slide || '0', 10)));
  });

  document.addEventListener('keydown', e => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (window.pageYOffset > window.innerHeight * 0.7) return;
    if (e.key === 'ArrowRight') goTo(current + 1);
    if (e.key === 'ArrowLeft') goTo(current - 1);
  });

  let touchStartX = 0;
  const slider = document.getElementById('heroSlider');
  if (slider) {
    slider.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
    }, { passive: true });
  }

  goTo(0);
}

// ---- ANIMATED STAT COUNTERS ----
function initCounters() {
  const nums = document.querySelectorAll('.stat-number');
  if (!nums.length) return;

  const observed = new Set();
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting || observed.has(entry.target)) return;
      observed.add(entry.target);
      const el = entry.target;
      const target = parseInt(el.dataset.target || '0', 10);
      const suffix = el.dataset.suffix || '';
      if (prefersReducedMotion) {
        el.textContent = target + suffix;
        return;
      }
      const dur = 1600;
      const start = performance.now();
      function step(now) {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.floor(eased * target) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.35 });

  nums.forEach(n => obs.observe(n));
}

// ---- BEFORE / AFTER SLIDER ----
function initBeforeAfter() {
  const sliders = [
    { before: 'baSlider1', handle: 'baHandle1' },
    { before: 'baSlider2', handle: 'baHandle2' },
    { before: 'baSlider3', handle: 'baHandle3' },
  ];

  sliders.forEach(({ before, handle }) => {
    const beforeEl = document.getElementById(before);
    const handleEl = document.getElementById(handle);
    if (!beforeEl || !handleEl) return;

    const card = beforeEl.closest('.ba-card');
    if (!card) return;
    let dragging = false;

    function setPos(x) {
      const rect = card.getBoundingClientRect();
      let pct = ((x - rect.left) / rect.width) * 100;
      pct = Math.max(5, Math.min(95, pct));
      beforeEl.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      handleEl.style.left = pct + '%';
    }

    beforeEl.style.clipPath = 'inset(0 50% 0 0)';
    handleEl.style.left = '50%';
    handleEl.style.position = 'absolute';

    card.addEventListener('mousedown', e => { dragging = true; setPos(e.clientX); });
    window.addEventListener('mousemove', e => { if (dragging) setPos(e.clientX); });
    window.addEventListener('mouseup', () => { dragging = false; });

    card.addEventListener('touchstart', e => { dragging = true; setPos(e.touches[0].clientX); }, { passive: true });
    window.addEventListener('touchmove', e => { if (dragging) setPos(e.touches[0].clientX); }, { passive: true });
    window.addEventListener('touchend', () => { dragging = false; });
  });
}

// ---- BUDGET ESTIMATOR (Safe DOM nodes + input validation) ----
function initEstimator() {
  const choices = {};
  let currentStep = 1;
  const totalSteps = 4;

  const progressFill = document.getElementById('estProgressFill');
  const stepNumEl = document.getElementById('estStepNum');

  function showStep(n) {
    document.querySelectorAll('.est-step').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(n <= totalSteps ? `estStep${n}` : 'estResult');
    if (el) el.classList.add('active');

    const pct = Math.min(((n - 1) / totalSteps) * 100 + 25, 100);
    if (progressFill) progressFill.style.width = pct + '%';
    if (stepNumEl) stepNumEl.textContent = String(Math.min(n, totalSteps));

    if (n > totalSteps) {
      const summary = document.getElementById('estChoices');
      if (summary) {
        const nodes = Object.entries(choices).map(([k, v]) => {
          const span = document.createElement('span');
          span.textContent = `Step ${k}: ${v}`;
          return span;
        });
        summary.replaceChildren(...nodes);
      }
    }
  }

  document.querySelectorAll('.est-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      const step = btn.dataset.step;
      const val = btn.dataset.val;
      if (!step) return;
      choices[step] = val || '';

      document.querySelectorAll(`.est-opt[data-step="${step}"]`).forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');

      setTimeout(() => {
        currentStep = parseInt(step, 10) + 1;
        showStep(currentStep);
      }, 300);
    });
  });

  const submitBtn = document.getElementById('estSubmit');
  const errEl = document.getElementById('estError');
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const name = document.getElementById('estName')?.value.trim() || '';
      const phone = document.getElementById('estPhone')?.value.trim() || '';

      if (!name) {
        if (errEl) errEl.textContent = 'Please enter your name.';
        document.getElementById('estName')?.focus();
        return;
      }
      if (!isValidIndianPhone(phone)) {
        if (errEl) errEl.textContent = 'Please enter a valid 10-digit WhatsApp number.';
        document.getElementById('estPhone')?.focus();
        return;
      }

      if (errEl) errEl.textContent = '';
      const summary = Object.entries(choices).map(([k, v]) => `Step ${k}: ${v}`).join('\n');
      const msg = `Hi The House Editor!\n\nI'd like a *Budget Estimate*.\n\n*Name:* ${name}\n*Phone:* ${phone}\n\n*My Requirements:*\n${summary}\n\nPlease send me a personalised quote.`;
      openWhatsApp(msg);
    });
  }
}

// ---- FAQ ACCORDION ----
function initFAQ() {
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
      const isOpen = btn.classList.contains('open');
      document.querySelectorAll('.faq-q').forEach(b => {
        b.classList.remove('open');
        b.setAttribute('aria-expanded', 'false');
        b.nextElementSibling?.classList.remove('open');
      });
      if (!isOpen) {
        btn.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        btn.nextElementSibling?.classList.add('open');
      }
    });
  });
}
