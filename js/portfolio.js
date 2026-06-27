/* =====================================================
   PORTFOLIO.JS — Nexus Studio
   Filter system + Modal lightbox
   ===================================================== */

'use strict';

const Portfolio = (() => {

  /* ── State ──────────────────────────────────────────── */
  let currentFilter = 'all';

  /* ── Filter ─────────────────────────────────────────── */

  function initFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const items = document.querySelectorAll('.portfolio-item');

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Update active button
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        currentFilter = btn.dataset.filter;
        filterItems(items, currentFilter);
      });
    });
  }

  function filterItems(items, filter) {
    items.forEach((item, index) => {
      const category = item.dataset.category;
      const matches = filter === 'all' || category === filter;

      if (matches) {
        item.style.animation = 'none';
        item.style.opacity = '0';
        item.style.transform = 'scale(0.9) translateY(20px)';
        item.style.display = '';

        setTimeout(() => {
          item.style.transition = `opacity 0.4s ease ${index * 0.06}s, transform 0.4s cubic-bezier(0.16,1,0.3,1) ${index * 0.06}s`;
          item.style.opacity = '1';
          item.style.transform = 'scale(1) translateY(0)';
        }, 20);
      } else {
        item.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
        item.style.opacity = '0';
        item.style.transform = 'scale(0.9)';
        setTimeout(() => {
          item.style.display = 'none';
        }, 260);
      }
    });
  }

  /* ── Modal ──────────────────────────────────────────── */

  const modalData = {
    'dashboard': {
      title: 'Analytics Dashboard',
      category: 'Web App',
      year: '2024',
      client: 'DataFlow Inc.',
      description: 'A comprehensive SaaS analytics platform featuring real-time data visualization, customizable dashboards, and advanced reporting tools. Built with performance and scalability in mind.',
      tags: ['React', 'D3.js', 'Node.js', 'PostgreSQL'],
      image: 'assets/images/portfolio_dashboard.png',
      link: '#'
    },
    'ecommerce': {
      title: 'Luxe Fashion Store',
      category: 'E-Commerce',
      year: '2024',
      client: 'Luxe Brands Co.',
      description: 'A premium e-commerce experience for a luxury fashion brand. Featuring editorial-style product pages, AR try-on integration, and a seamless checkout flow optimized for conversion.',
      tags: ['Next.js', 'Shopify', 'Framer Motion', 'Stripe'],
      image: 'assets/images/portfolio_ecommerce.png',
      link: '#'
    },
    'mobile': {
      title: 'FitTrack Mobile App',
      category: 'Mobile App',
      year: '2023',
      client: 'FitLife Studios',
      description: 'A health and fitness tracking application with AI-powered workout recommendations, nutrition logging, and social challenges. Designed for iOS and Android with a unified design system.',
      tags: ['React Native', 'TypeScript', 'Firebase', 'ML Kit'],
      image: 'assets/images/portfolio_mobile.png',
      link: '#'
    },
    'branding': {
      title: 'Nomad Brand Identity',
      category: 'Branding',
      year: '2023',
      client: 'Nomad Travel Co.',
      description: 'Complete brand identity redesign for a travel lifestyle company. Includes logo system, typography selection, color palette, brand guidelines, and application across all touchpoints.',
      tags: ['Brand Strategy', 'Logo Design', 'Print', 'Guidelines'],
      image: 'assets/images/portfolio_branding.png',
      link: '#'
    },
    'saas': {
      title: 'CloudOps Platform',
      category: 'Web App',
      year: '2023',
      client: 'CloudOps Ltd.',
      description: 'B2B SaaS platform for cloud infrastructure management. Features an intuitive DevOps dashboard, automated deployment pipelines, cost analytics, and team collaboration tools.',
      tags: ['Vue.js', 'AWS', 'Kubernetes', 'Terraform'],
      image: 'assets/images/portfolio_dashboard.png',
      link: '#'
    },
    'fintech': {
      title: 'Crypto Trading Hub',
      category: 'Fintech',
      year: '2022',
      client: 'CryptoEdge',
      description: 'A professional-grade cryptocurrency trading platform with live price feeds, advanced charting tools, portfolio tracking, and algorithmic trading features.',
      tags: ['Angular', 'WebSocket', 'Chart.js', 'REST APIs'],
      image: 'assets/images/portfolio_ecommerce.png',
      link: '#'
    },
  };

  function openModal(id) {
    const data = modalData[id];
    if (!data) return;

    const modal = document.getElementById('portfolio-modal');
    if (!modal) return;

    // Populate modal
    modal.querySelector('.modal-title').textContent = data.title;
    modal.querySelector('.modal-category').textContent = data.category;
    modal.querySelector('.modal-year').textContent = data.year;
    modal.querySelector('.modal-client').textContent = data.client;
    modal.querySelector('.modal-description').textContent = data.description;
    modal.querySelector('.modal-image').src = data.image;
    modal.querySelector('.modal-image').alt = data.title;
    modal.querySelector('.modal-link').href = data.link;

    const tagsEl = modal.querySelector('.modal-tags');
    tagsEl.innerHTML = data.tags.map(t => `<span class="tag">${t}</span>`).join('');

    // Show
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => modal.querySelector('.modal-inner').classList.add('is-visible'), 10);
  }

  function closeModal() {
    const modal = document.getElementById('portfolio-modal');
    if (!modal) return;
    modal.querySelector('.modal-inner').classList.remove('is-visible');
    setTimeout(() => {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
    }, 350);
  }

  function initModal() {
    // Open triggers
    document.querySelectorAll('.portfolio-item').forEach(item => {
      item.addEventListener('click', () => {
        openModal(item.dataset.id);
      });
    });

    // Close triggers
    const modal = document.getElementById('portfolio-modal');
    if (!modal) return;

    modal.querySelector('.modal-close')?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  /* ── Init ───────────────────────────────────────────── */

  function init() {
    initFilter();
    initModal();
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', Portfolio.init);
