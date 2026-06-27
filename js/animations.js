/* =====================================================
   ANIMATIONS.JS — Nexus Studio
   IntersectionObserver scroll reveals + parallax
   ===================================================== */

'use strict';

const Animations = (() => {

  /* ── Scroll Reveal ──────────────────────────────────── */

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        // Keep observing for scroll-out if needed, else unobserve
        if (!entry.target.dataset.revealRepeat) {
          revealObserver.unobserve(entry.target);
        }
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  function initReveal() {
    document.querySelectorAll('.reveal, .reveal-stagger').forEach(el => {
      revealObserver.observe(el);
    });
  }

  /* ── Progress Lines ─────────────────────────────────── */

  const lineObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        lineObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  function initLines() {
    document.querySelectorAll('.progress-line').forEach(el => {
      lineObserver.observe(el);
    });
  }

  /* ── Parallax on Scroll ─────────────────────────────── */

  let ticking = false;

  function handleParallax() {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;

        // Parallax orbs
        document.querySelectorAll('[data-parallax]').forEach(el => {
          const speed = parseFloat(el.dataset.parallax) || 0.3;
          const rect = el.closest('section')?.getBoundingClientRect();
          if (rect) {
            const offset = (rect.top + rect.height / 2) * speed;
            el.style.transform = `translateY(${offset * -1}px)`;
          }
        });

        // Hero visual parallax
        const heroVisual = document.querySelector('.hero-visual');
        if (heroVisual) {
          heroVisual.style.transform = `translateY(${scrollY * 0.12}px)`;
        }

        ticking = false;
      });
      ticking = true;
    }
  }

  function initParallax() {
    window.addEventListener('scroll', handleParallax, { passive: true });
  }

  /* ── Tilt effect on cards ───────────────────────────── */

  function initTilt() {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);
        const maxTilt = parseFloat(card.dataset.tiltMax) || 10;
        card.style.transform = `
          perspective(800px)
          rotateX(${-dy * maxTilt}deg)
          rotateY(${dx * maxTilt}deg)
          scale(1.02)
        `;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale(1)';
        card.style.transition = 'transform 0.5s ease';
        setTimeout(() => { card.style.transition = ''; }, 500);
      });

      card.addEventListener('mouseenter', () => {
        card.style.transition = 'none';
      });
    });
  }

  /* ── Magnetic buttons ───────────────────────────────── */

  function initMagnetic() {
    document.querySelectorAll('[data-magnetic]').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) * 0.25;
        const dy = (e.clientY - cy) * 0.25;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
        btn.style.transition = 'transform 0.4s ease';
        setTimeout(() => { btn.style.transition = ''; }, 400);
      });
    });
  }

  /* ── Cursor follower ────────────────────────────────── */

  function initCursor() {
    // Only on non-touch devices
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    const dot = document.createElement('div');
    dot.className = 'custom-cursor__dot';
    document.body.append(cursor, dot);

    let cx = 0, cy = 0, dx = 0, dy = 0;

    document.addEventListener('mousemove', (e) => {
      dx = e.clientX;
      dy = e.clientY;
      dot.style.left = dx + 'px';
      dot.style.top  = dy + 'px';
    });

    function animateCursor() {
      cx += (dx - cx) * 0.1;
      cy += (dy - cy) * 0.1;
      cursor.style.left = cx + 'px';
      cursor.style.top  = cy + 'px';
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Scale on hover of interactive elements
    const hoverEls = document.querySelectorAll('a, button, [data-tilt], .portfolio-item');
    hoverEls.forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hovered'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hovered'));
    });
  }

  /* ── Number ticker (for stats) ──────────────────────── */

  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const duration = parseInt(el.dataset.duration) || 2000;
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const decimals = el.dataset.decimals ? parseInt(el.dataset.decimals) : 0;
    let start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4); // ease-out-quart
      const val = eased * target;
      el.textContent = prefix + val.toFixed(decimals) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  function initCounters() {
    document.querySelectorAll('[data-counter]').forEach(el => {
      counterObserver.observe(el);
    });
  }

  /* ── Smooth section scroll progress bar ─────────────── */

  function initScrollProgress() {
    const bar = document.createElement('div');
    bar.className = 'scroll-progress-bar';
    document.body.prepend(bar);

    window.addEventListener('scroll', () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = (window.scrollY / maxScroll) * 100;
      bar.style.width = pct + '%';
    }, { passive: true });
  }

  /* ── Text scramble effect ────────────────────────────── */

  class TextScramble {
    constructor(el) {
      this.el = el;
      this.chars = '!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      this.update = this.update.bind(this);
    }

    setText(newText) {
      const oldText = this.el.innerText;
      const length = Math.max(oldText.length, newText.length);
      const promise = new Promise((resolve) => this.resolve = resolve);
      this.queue = [];
      for (let i = 0; i < length; i++) {
        const from = oldText[i] || '';
        const to = newText[i] || '';
        const start = Math.floor(Math.random() * 20);
        const end = start + Math.floor(Math.random() * 20);
        this.queue.push({ from, to, start, end });
      }
      cancelAnimationFrame(this.frameRequest);
      this.frame = 0;
      this.update();
      return promise;
    }

    update() {
      let output = '';
      let complete = 0;
      for (let i = 0; i < this.queue.length; i++) {
        let { from, to, start, end, char } = this.queue[i];
        if (this.frame >= end) {
          complete++;
          output += to;
        } else if (this.frame >= start) {
          if (!char || Math.random() < 0.28) {
            char = this.chars[Math.floor(Math.random() * this.chars.length)];
            this.queue[i].char = char;
          }
          output += `<span class="scramble-char">${char}</span>`;
        } else {
          output += from;
        }
      }
      this.el.innerHTML = output;
      if (complete === this.queue.length) {
        this.resolve();
      } else {
        this.frameRequest = requestAnimationFrame(this.update);
        this.frame++;
      }
    }
  }

  function initTextScramble() {
    document.querySelectorAll('[data-scramble]').forEach(el => {
      const texts = el.dataset.scramble.split('|');
      const fx = new TextScramble(el);
      let i = 0;

      const cycle = () => {
        fx.setText(texts[i]).then(() => {
          setTimeout(cycle, 3500);
        });
        i = (i + 1) % texts.length;
      };

      // Start after a short delay
      setTimeout(cycle, 1000);
    });
  }

  /* ── Init all ───────────────────────────────────────── */

  function init() {
    initReveal();
    initLines();
    initParallax();
    initTilt();
    initMagnetic();
    initCursor();
    initCounters();
    initScrollProgress();
    initTextScramble();
  }

  return { init, animateCounter };
})();

// Auto-init on DOM ready
document.addEventListener('DOMContentLoaded', Animations.init);
