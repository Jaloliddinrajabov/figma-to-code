/* =====================================================
   MAIN.JS — Nexus Studio
   Theme toggle, navbar, particles, marquee, counters
   ===================================================== */

'use strict';

/* ══════════════════════════════════════════════════════
   1. PRELOADER
   ══════════════════════════════════════════════════════ */

function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('is-hidden');
      setTimeout(() => preloader.remove(), 600);
    }, 800);
  });
}

/* ══════════════════════════════════════════════════════
   2. THEME TOGGLE (Dark / Light)
   ══════════════════════════════════════════════════════ */

function initTheme() {
  const btn = document.getElementById('theme-toggle');
  const html = document.documentElement;

  const saved = localStorage.getItem('nexus-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = saved || (prefersDark ? 'dark' : 'light');
  html.setAttribute('data-theme', initial);
  updateThemeIcon(btn, initial);

  btn?.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('nexus-theme', next);
    updateThemeIcon(btn, next);
  });
}

function updateThemeIcon(btn, theme) {
  if (!btn) return;
  btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  btn.innerHTML = theme === 'dark'
    ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`
    : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
}

/* ══════════════════════════════════════════════════════
   3. NAVBAR
   ══════════════════════════════════════════════════════ */

function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!navbar) return;

  // Scroll: shrink + glassy
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const scroll = window.scrollY;

    if (scroll > 80) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }

    // Hide on scroll down, show on scroll up
    if (scroll > lastScroll && scroll > 300) {
      navbar.classList.add('is-hidden-nav');
    } else {
      navbar.classList.remove('is-hidden-nav');
    }
    lastScroll = scroll;
  }, { passive: true });

  // Hamburger
  hamburger?.addEventListener('click', () => {
    const open = hamburger.classList.toggle('is-active');
    navMenu?.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    hamburger.setAttribute('aria-expanded', String(open));
  });

  // Close menu on link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburger?.classList.remove('is-active');
      navMenu?.classList.remove('is-open');
      document.body.style.overflow = '';
    });
  });

  // Active link highlight based on current page
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('is-active');
    }
  });
}

/* ══════════════════════════════════════════════════════
   4. PARTICLE CANVAS HERO
   ══════════════════════════════════════════════════════ */

function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles, animId;

  const isDark = () => document.documentElement.getAttribute('data-theme') !== 'light';

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(true); }

    reset(init = false) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : H + 10;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = -(Math.random() * 0.8 + 0.2);
      this.r  = Math.random() * 1.8 + 0.4;
      this.alpha = 0;
      this.maxAlpha = Math.random() * 0.6 + 0.2;
      this.life = 0;
      this.maxLife = Math.random() * 300 + 200;
      this.hue = Math.random() < 0.5 ? 265 : 190; // violet or cyan
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life++;

      const half = this.maxLife / 2;
      if (this.life < half) {
        this.alpha = (this.life / half) * this.maxAlpha;
      } else {
        this.alpha = ((this.maxLife - this.life) / half) * this.maxAlpha;
      }

      if (this.life >= this.maxLife) this.reset();
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${this.hue}, 80%, 70%, ${this.alpha})`;
      ctx.fill();
    }
  }

  function createParticles(count) {
    particles = Array.from({ length: count }, () => new Particle());
  }

  function drawConnections() {
    const maxDist = 120;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          const opacity = (1 - dist / maxDist) * 0.15;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(124, 58, 237, ${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    animId = requestAnimationFrame(loop);
  }

  function start() {
    resize();
    createParticles(window.innerWidth < 768 ? 60 : 120);
    loop();
  }

  window.addEventListener('resize', () => {
    resize();
    createParticles(window.innerWidth < 768 ? 60 : 120);
  });

  // Pause when tab is not visible
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(animId); }
    else { loop(); }
  });

  start();
}

/* ══════════════════════════════════════════════════════
   5. MARQUEE (infinite scroll ticker)
   ══════════════════════════════════════════════════════ */

function initMarquee() {
  const tracks = document.querySelectorAll('.marquee-track');
  tracks.forEach(track => {
    // Duplicate content for seamless loop
    track.innerHTML += track.innerHTML;
  });
}

/* ══════════════════════════════════════════════════════
   6. TESTIMONIAL CAROUSEL
   ══════════════════════════════════════════════════════ */

function initTestimonials() {
  const carousel = document.querySelector('.testimonials-carousel');
  if (!carousel) return;

  const slides = carousel.querySelectorAll('.testimonial-card');
  const dots   = carousel.querySelectorAll('.carousel-dot');
  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');

  let current = 0;
  let autoTimer;

  function goTo(n) {
    slides[current].classList.remove('is-active');
    dots[current]?.classList.remove('is-active');
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('is-active');
    dots[current]?.classList.add('is-active');
  }

  function startAuto() {
    autoTimer = setInterval(() => goTo(current + 1), 5000);
  }

  function stopAuto() {
    clearInterval(autoTimer);
  }

  prevBtn?.addEventListener('click', () => { stopAuto(); goTo(current - 1); startAuto(); });
  nextBtn?.addEventListener('click', () => { stopAuto(); goTo(current + 1); startAuto(); });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { stopAuto(); goTo(i); startAuto(); });
  });

  // Touch/swipe
  let touchStartX = 0;
  carousel.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  carousel.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) { stopAuto(); goTo(dx < 0 ? current + 1 : current - 1); startAuto(); }
  });

  goTo(0);
  startAuto();
}

/* ══════════════════════════════════════════════════════
   7. FAQ ACCORDION
   ══════════════════════════════════════════════════════ */

function initAccordion() {
  const items = document.querySelectorAll('.faq-item');
  items.forEach(item => {
    const btn = item.querySelector('.faq-question');
    const body = item.querySelector('.faq-answer');
    if (!btn || !body) return;

    btn.addEventListener('click', () => {
      const open = item.classList.contains('is-open');
      // Close all
      items.forEach(i => {
        i.classList.remove('is-open');
        i.querySelector('.faq-answer').style.maxHeight = '0';
      });
      // Toggle clicked
      if (!open) {
        item.classList.add('is-open');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });
}

/* ══════════════════════════════════════════════════════
   8. CONTACT FORM
   ══════════════════════════════════════════════════════ */

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const fields = form.querySelectorAll('.form-input, .form-textarea, .form-select');

  // Floating label effect
  fields.forEach(field => {
    // Trigger on load for autofilled fields
    if (field.value) field.parentElement.classList.add('has-value');

    field.addEventListener('focus',  () => field.parentElement.classList.add('is-focused'));
    field.addEventListener('blur',   () => {
      field.parentElement.classList.remove('is-focused');
      field.parentElement.classList.toggle('has-value', !!field.value);
    });
    field.addEventListener('input',  () => {
      field.parentElement.classList.toggle('has-value', !!field.value);
    });
  });

  // Validation
  function validateField(field) {
    const parent = field.parentElement;
    const errorEl = parent.querySelector('.form-error');
    let error = '';

    if (field.required && !field.value.trim()) {
      error = 'This field is required.';
    } else if (field.type === 'email' && field.value) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
        error = 'Please enter a valid email address.';
      }
    }

    if (error) {
      parent.classList.add('has-error');
      if (errorEl) errorEl.textContent = error;
      return false;
    } else {
      parent.classList.remove('has-error');
      if (errorEl) errorEl.textContent = '';
      return true;
    }
  }

  fields.forEach(field => {
    field.addEventListener('blur', () => validateField(field));
  });

  // Submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    fields.forEach(f => { if (!validateField(f)) valid = false; });

    if (valid) {
      const btn = form.querySelector('.form-submit');
      btn.classList.add('is-loading');
      btn.textContent = 'Sending…';

      // Simulate async
      setTimeout(() => {
        btn.classList.remove('is-loading');
        showFormSuccess();
        form.reset();
        fields.forEach(f => f.parentElement.classList.remove('has-value', 'is-focused'));
      }, 2000);
    }
  });

  function showFormSuccess() {
    const success = document.getElementById('form-success');
    if (!success) return;
    success.classList.add('is-visible');
    setTimeout(() => success.classList.remove('is-visible'), 5000);
  }
}

/* ══════════════════════════════════════════════════════
   9. SMOOTH SCROLL for anchor links
   ══════════════════════════════════════════════════════ */

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = document.getElementById('navbar')?.offsetHeight || 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}

/* ══════════════════════════════════════════════════════
   10. BACK TO TOP
   ══════════════════════════════════════════════════════ */

function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('is-visible', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ══════════════════════════════════════════════════════
   11. MOUSE TRAIL on Hero
   ══════════════════════════════════════════════════════ */

function initHeroGlow() {
  const hero = document.getElementById('hero');
  if (!hero) return;

  const glow = document.createElement('div');
  glow.className = 'hero-mouse-glow';
  hero.appendChild(glow);

  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    glow.style.left = x + 'px';
    glow.style.top  = y + 'px';
  });
}

/* ══════════════════════════════════════════════════════
   INIT ALL
   ══════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initTheme();
  initNavbar();
  initParticles();
  initMarquee();
  initTestimonials();
  initAccordion();
  initContactForm();
  initSmoothScroll();
  initBackToTop();
  initHeroGlow();
});
