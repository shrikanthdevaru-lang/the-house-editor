/* =====================================================
   THE HOUSE EDITOR — SCRIPT.JS
   Three.js WebGL Hero + GSAP ScrollTrigger Animations
   Skills: antigravity-design-expert + 3d-web-experience
   ===================================================== */

// ---- PRELOADER ----
(function () {
  const fill = document.getElementById('preloaderFill');
  const loader = document.getElementById('preloader');
  let w = 0;
  const iv = setInterval(() => {
    w += Math.random() * 18 + 4;
    if (w >= 100) { w = 100; clearInterval(iv); }
    if (fill) fill.style.width = w + '%';
    if (w >= 100) {
      setTimeout(() => {
        if (loader) {
          loader.style.opacity = '0';
          loader.style.transition = 'opacity 0.8s ease';
          setTimeout(() => { loader.style.display = 'none'; initAll(); }, 800);
        } else { initAll(); }
      }, 300);
    }
  }, 60);
})();

function initAll() {
  initCursor();
  initThreeJS();
  initNavbar();
  initBurger();
  initGSAP();
  initParallaxStack();
  initPortfolioFilter();
  initCounters();
  initForm();
}

// ---- CUSTOM CURSOR ----
function initCursor() {
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top = my + 'px';
  });

  function animRing() {
    rx += (mx - rx) * 0.15;
    ry += (my - ry) * 0.15;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    requestAnimationFrame(animRing);
  }
  animRing();

  document.addEventListener('mousedown', () => {
    dot.style.transform = 'translate(-50%,-50%) scale(0.6)';
    ring.style.transform = 'translate(-50%,-50%) scale(0.7)';
  });
  document.addEventListener('mouseup', () => {
    dot.style.transform = 'translate(-50%,-50%) scale(1)';
    ring.style.transform = 'translate(-50%,-50%) scale(1)';
  });
}

// ---- THREE.JS PARTICLE FIELD ----
function initThreeJS() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.z = 50;

  // Gold particle field
  const count = 1200;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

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
    sizes[i] = Math.random() * 1.6 + 0.4;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.PointsMaterial({
    size: 0.7,
    vertexColors: true,
    transparent: true,
    opacity: 0.65,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(geo, mat);
  scene.add(particles);

  // Grid lines
  const lineMat = new THREE.LineBasicMaterial({ color: 0x2a1f10, transparent: true, opacity: 0.25 });
  for (let i = -8; i <= 8; i++) {
    const g1 = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-70, i * 8, -20),
      new THREE.Vector3(70, i * 8, -20)
    ]);
    const g2 = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(i * 9, -60, -20),
      new THREE.Vector3(i * 9, 60, -20)
    ]);
    scene.add(new THREE.Line(g1, lineMat));
    scene.add(new THREE.Line(g2, lineMat));
  }

  // Mouse parallax
  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // Scroll fade
  let scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.pageYOffset; }, { passive: true });

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.003;

    // Rotate particles slowly
    particles.rotation.y = t * 0.06 + mouseX * 0.04;
    particles.rotation.x = mouseY * 0.025;

    // Drift camera
    camera.position.x += (mouseX * 4 - camera.position.x) * 0.04;
    camera.position.y += (-mouseY * 3 - camera.position.y) * 0.04;

    // Fade out canvas on scroll
    const fadeStart = window.innerHeight * 0.4;
    if (scrollY > fadeStart) {
      canvas.style.opacity = Math.max(0, 1 - (scrollY - fadeStart) / (window.innerHeight * 0.6));
    } else {
      canvas.style.opacity = '1';
    }

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });
}

// ---- NAVBAR ----
function initNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.pageYOffset > 60);
  }, { passive: true });

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ---- BURGER ----
function initBurger() {
  const burger = document.getElementById('burger');
  const menu = document.getElementById('mobileMenu');
  if (!burger || !menu) return;

  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    menu.classList.toggle('open');
    document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
  });

  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      burger.classList.remove('open');
      menu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// ---- GSAP SCROLL ANIMATIONS ----
function initGSAP() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    // Fallback: just show everything
    document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.transition = 'none';
    });
    initHeroAnim();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Hero animations
  initHeroAnim();

  // REVEAL UP elements
  document.querySelectorAll('.reveal-up').forEach(el => {
    const delay = parseFloat(el.dataset.delay || 0);
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      delay,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none none',
      }
    });
  });

  // REVEAL LEFT
  document.querySelectorAll('.reveal-left').forEach(el => {
    gsap.to(el, {
      opacity: 1,
      x: 0,
      duration: 1.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      }
    });
  });

  // REVEAL RIGHT
  document.querySelectorAll('.reveal-right').forEach(el => {
    gsap.to(el, {
      opacity: 1,
      x: 0,
      duration: 1.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      }
    });
  });

  // Bento cards stagger
  gsap.utils.toArray('.bento-card').forEach((card, i) => {
    gsap.from(card, {
      opacity: 0,
      y: 40,
      scale: 0.97,
      duration: 0.8,
      delay: i * 0.08,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 90%',
        toggleActions: 'play none none none',
      }
    });
  });

  // Folio items stagger
  gsap.utils.toArray('.folio-item').forEach((item, i) => {
    gsap.from(item, {
      opacity: 0,
      y: 30,
      duration: 0.7,
      delay: i * 0.1,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: item,
        start: 'top 90%',
        toggleActions: 'play none none none',
      }
    });
  });

  // Why features stagger
  gsap.utils.toArray('.why-feat').forEach((feat, i) => {
    gsap.from(feat, {
      opacity: 0,
      y: 24,
      duration: 0.7,
      delay: i * 0.12,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: feat,
        start: 'top 90%',
        toggleActions: 'play none none none',
      }
    });
  });

  // Process steps stagger
  gsap.utils.toArray('.process-step').forEach((step, i) => {
    gsap.from(step, {
      opacity: 0,
      y: 40,
      duration: 0.8,
      delay: i * 0.15,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: step,
        start: 'top 88%',
        toggleActions: 'play none none none',
      }
    });
  });

  // Testimonial cards stagger
  gsap.utils.toArray('.testi-card').forEach((card, i) => {
    gsap.from(card, {
      opacity: 0,
      y: 30,
      duration: 0.8,
      delay: i * 0.15,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 88%',
        toggleActions: 'play none none none',
      }
    });
  });

  // Marquee parallax speed boost on scroll
  ScrollTrigger.create({
    trigger: '.marquee-strip',
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: self => {
      const track = document.querySelector('.marquee-track');
      if (track) {
        const speed = 22 - self.getVelocity() / 200;
        track.style.animationDuration = Math.max(6, speed) + 's';
      }
    }
  });
}

// Hero text animation
function initHeroAnim() {
  const lines = document.querySelectorAll('.h1-line');
  const sub = document.querySelector('.hero-sub');
  const ctas = document.querySelector('.hero-ctas');
  const trust = document.querySelector('.hero-trust');
  const visual = document.getElementById('heroVisual');

  if (typeof gsap !== 'undefined') {
    const tl = gsap.timeline({ delay: 0.2 });
    tl.to(lines, { opacity: 1, y: 0, duration: 1, stagger: 0.15, ease: 'power4.out' })
      .to(sub, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.5')
      .to(ctas, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.4')
      .to(trust, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.4')
      .to(visual, { opacity: 1, x: 0, duration: 1.2, ease: 'power3.out' }, '-=1');
  } else {
    // CSS fallback
    [lines, sub, ctas, trust, visual].forEach(el => {
      const items = el instanceof NodeList ? [...el] : [el];
      items.forEach((item, i) => {
        if (!item) return;
        item.style.transition = `opacity 0.8s ease ${i * 0.15}s, transform 0.8s ease ${i * 0.15}s`;
        item.style.opacity = '1';
        item.style.transform = 'none';
      });
    });
  }
}

// ---- PARALLAX IMAGE STACK ----
function initParallaxStack() {
  const stack = document.querySelector('.img-stack');
  if (!stack) return;

  document.addEventListener('mousemove', e => {
    const mx = (e.clientX / window.innerWidth - 0.5);
    const my = (e.clientY / window.innerHeight - 0.5);

    stack.querySelectorAll('.img-card').forEach(card => {
      const depth = parseFloat(card.dataset.depth || 0.3);
      const x = mx * 18 * depth;
      const y = my * 12 * depth;
      const rX = my * -8 * depth;
      const rY = mx * 10 * depth;
      card.style.transform = `translate(${x}px, ${y}px) rotateX(${rX}deg) rotateY(${rY}deg)`;
    });
  });
}

// ---- PORTFOLIO FILTER ----
function initPortfolioFilter() {
  const btns = document.querySelectorAll('.pfil');
  const items = document.querySelectorAll('.folio-item');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;

      items.forEach(item => {
        const show = f === 'all' || item.dataset.cat === f;
        if (typeof gsap !== 'undefined') {
          gsap.to(item, {
            opacity: show ? 1 : 0.15,
            scale: show ? 1 : 0.95,
            duration: 0.4,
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

// ---- LIGHTBOX ----
function openLightbox(src, caption) {
  const lb = document.getElementById('lb');
  const img = document.getElementById('lbImg');
  const cap = document.getElementById('lbCaption');
  if (!lb || !img) return;
  img.src = src;
  img.alt = caption;
  if (cap) cap.textContent = caption;
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

document.addEventListener('DOMContentLoaded', () => {
  const lbClose = document.getElementById('lbClose');
  const lb = document.getElementById('lb');
  function closeLb() {
    if (!lb) return;
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }
  if (lbClose) lbClose.addEventListener('click', closeLb);
  if (lb) lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });
});

// ---- COUNTERS ----
function initCounters() {
  // No dedicated counter section in new design, but keep for future use
}

// ---- CONTACT FORM ----
function initForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('fn')?.value.trim() || '';
    const phone = document.getElementById('fp')?.value.trim() || '';
    const service = document.getElementById('fs')?.value || '';
    const msg = document.getElementById('fm')?.value.trim() || '';
    const text = `Hi The House Editor! 👋\n\nI'm *${name}* and I'm interested in your *${service}* service.\n${msg ? `\nMessage: ${msg}` : ''}\n\nMy contact: ${phone}`;
    window.open('https://wa.me/918951389729?text=' + encodeURIComponent(text), '_blank');
  });
}

/* =============================================
   HERO SLIDER — 2 Slides with Auto-Play
   ============================================= */
(function initSlider() {
  const slides   = document.querySelectorAll('.hero-slide');
  const dots     = document.querySelectorAll('.sdot');
  const prevBtn  = document.getElementById('sliderPrev');
  const nextBtn  = document.getElementById('sliderNext');
  const goSlide2 = document.getElementById('goSlide2');
  const slideNum = document.getElementById('slideNum');

  if (!slides.length) return;

  let current    = 0;
  let autoTimer  = null;
  const DURATION = 6000; // 6 seconds per slide

  // Add progress bar element
  const prog = document.createElement('div');
  prog.className = 'slide-progress';
  document.getElementById('hero')?.appendChild(prog);

  function goTo(idx) {
    slides[current].classList.remove('active');
    dots[current]?.classList.remove('active');

    current = (idx + slides.length) % slides.length;

    slides[current].classList.add('active');
    dots[current]?.classList.add('active');
    if (slideNum) slideNum.textContent = String(current + 1).padStart(2, '0');

    // Reset + animate progress bar
    prog.style.transition = 'none';
    prog.style.width = '0%';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        prog.style.transition = `width ${DURATION}ms linear`;
        prog.style.width = '100%';
      });
    });

    resetAuto();
  }

  function resetAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), DURATION);
  }

  // Controls
  if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));
  if (goSlide2) goSlide2.addEventListener('click', () => goTo(1));

  dots.forEach(dot => {
    dot.addEventListener('click', () => goTo(parseInt(dot.dataset.slide)));
  });

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goTo(current + 1);
    if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   goTo(current - 1);
  });

  // Touch/swipe
  let touchStartX = 0;
  const slider = document.getElementById('heroSlider');
  if (slider) {
    slider.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
    }, { passive: true });
  }

  // Start
  goTo(0);
})();

/* ====================================================
   WORLD-CLASS UPGRADE JS
   Stats Counters · Before/After · Estimator · FAQ · Sticky CTA
   ==================================================== */

// ─── ANIMATED STAT COUNTERS ───
(function initCounters() {
  const nums = document.querySelectorAll('.stat-number');
  if (!nums.length) return;

  const observed = new Set();
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting || observed.has(entry.target)) return;
      observed.add(entry.target);
      const el = entry.target;
      const target = parseInt(el.dataset.target || 0);
      const suffix = el.dataset.suffix || '';
      const dur = 1800;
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
  }, { threshold: 0.4 });

  nums.forEach(n => obs.observe(n));
})();

// ─── BEFORE / AFTER SLIDER ───
(function initBeforeAfter() {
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
    let dragging = false;

    function setPos(x) {
      const rect = card.getBoundingClientRect();
      let pct = ((x - rect.left) / rect.width) * 100;
      pct = Math.max(5, Math.min(95, pct));
      beforeEl.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      handleEl.style.left = pct + '%';
    }

    // Init at 50%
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
})();

// ─── BUDGET ESTIMATOR ───
(function initEstimator() {
  const choices = {};
  let currentStep = 1;
  const totalSteps = 4;

  const progressFill = document.getElementById('estProgressFill');
  const stepNumEl = document.getElementById('estStepNum');

  function showStep(n) {
    document.querySelectorAll('.est-step').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(n <= totalSteps ? `estStep${n}` : 'estResult');
    if (el) el.classList.add('active');

    const pct = Math.min((n - 1) / totalSteps * 100 + 25, 100);
    if (progressFill) progressFill.style.width = pct + '%';
    if (stepNumEl) stepNumEl.textContent = Math.min(n, totalSteps);

    if (n > totalSteps) {
      // Show choices summary
      const summary = document.getElementById('estChoices');
      if (summary) {
        summary.innerHTML = Object.entries(choices)
          .map(([k, v]) => `<span>Step ${k}: ${v}</span>`)
          .join('');
      }
    }
  }

  document.querySelectorAll('.est-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      const step = btn.dataset.step;
      const val = btn.dataset.val;
      choices[step] = val;

      // Highlight selected
      document.querySelectorAll(`.est-opt[data-step="${step}"]`).forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');

      // Auto advance after short delay
      setTimeout(() => {
        currentStep = parseInt(step) + 1;
        showStep(currentStep);
      }, 350);
    });
  });

  // Submit
  const submitBtn = document.getElementById('estSubmit');
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const name = document.getElementById('estName')?.value.trim() || 'Customer';
      const phone = document.getElementById('estPhone')?.value.trim() || '';
      const summary = Object.entries(choices).map(([k, v]) => `Step ${k}: ${v}`).join('\n');
      const msg = `Hi The House Editor! 👋\n\nI'd like a *Budget Estimate*.\n\n*Name:* ${name}\n*Phone:* ${phone}\n\n*My Requirements:*\n${summary}\n\nPlease send me a personalised quote. 🙏`;
      window.open('https://wa.me/918951389729?text=' + encodeURIComponent(msg), '_blank');
    });
  }
})();

// ─── FAQ ACCORDION ───
(function initFAQ() {
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const isOpen = btn.classList.contains('open');
      // Close all
      document.querySelectorAll('.faq-q').forEach(b => {
        b.classList.remove('open');
        const ans = b.nextElementSibling;
        if (ans) ans.classList.remove('open');
      });
      // Open clicked if was closed
      if (!isOpen) {
        btn.classList.add('open');
        const ans = btn.nextElementSibling;
        if (ans) ans.classList.add('open');
      }
    });
  });
})();

// ─── STICKY SIDE CTA ───
(function initSideCTA() {
  // Inject sticky side buttons
  const el = document.createElement('div');
  el.className = 'sticky-side-cta';
  el.id = 'sideCta';
  el.innerHTML = `
    <a href="tel:+918951389729" class="side-cta-btn side-cta-call" title="Call Us">📞 Call</a>
    <a href="https://wa.me/918951389729" target="_blank" class="side-cta-btn side-cta-wa" title="WhatsApp">💬 Chat</a>
    <a href="https://www.instagram.com/the_house_editor__" target="_blank" class="side-cta-btn side-cta-ig" title="Instagram">📷 Follow</a>
  `;
  document.body.appendChild(el);

  window.addEventListener('scroll', () => {
    const visible = window.pageYOffset > window.innerHeight * 0.6;
    el.classList.toggle('visible', visible);
  }, { passive: true });
})();
