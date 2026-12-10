/* ============================================================================
   E-Learning & Earning Ltd. — Rich Motion Engine (Zero Scroll Lag)
   - GPU-only scaleX progress bar (zero scroll reflow)
   - Staggered scroll reveals for headings, cards, grids & FAQs
   - Single delegated rAF cursor-spotlight for all cards (zero scroll overhead)
   ============================================================================ */
(function () {
  if (window.__ELAE_MOTION_INIT__) return;
  window.__ELAE_MOTION_INIT__ = true;

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1. GPU-Only Scroll Progress Bar */
  function initScrollProgress() {
    if (prefersReduced || document.getElementById('site-scroll-progress')) return;
    const bar = document.createElement('div');
    bar.id = 'site-scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);

    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let ticking = false;

    function refreshMax() {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    }

    function updateBar() {
      const ratio = Math.min(1, Math.max(0, (window.scrollY || 0) / maxScroll));
      bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateBar);
      }
    }, { passive: true });

    window.addEventListener('resize', refreshMax, { passive: true });
    window.addEventListener('load', refreshMax, { passive: true });
    updateBar();
  }

  function isSkipped(el) {
    return !el || !!el.closest('header, nav, #sticky-card-aside, #sticky-enroll-card, #sticky-buying-widget, #sticky-subnav-bar, #sec-hero, #sec-journey, #curriculum-accordion, [role="dialog"], .fixed');
  }

  /* 2. Staggered Scroll Reveals (One-Shot IntersectionObserver, Zero Scroll Jank) */
  function initScrollReveals() {
    if (prefersReduced || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(function (entries) {
      for (let i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          const el = entries[i].target;
          el.classList.add('is-visible');
          observer.unobserve(el);
        }
      }
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -10% 0px'
    });

    const vh = window.innerHeight;

    function bind(el, cls, delay) {
      if (!el || el.dataset.mRevealBound || isSkipped(el)) return;
      el.dataset.mRevealBound = '1';
      if (el.getBoundingClientRect().top < vh * 0.85) return;
      el.classList.add(cls);
      if (delay) el.style.setProperty('--m-delay', delay + 'ms');
      observer.observe(el);
    }

    // Section Headings + Subtitles
    document.querySelectorAll('section h2, [id^="sec-"] h2').forEach(function (h2) {
      bind(h2, 'm-reveal', 0);
      const next = h2.nextElementSibling;
      if (next && next.tagName === 'P') bind(next, 'm-reveal', 90);
    });

    // Staggered Card Grids
    document.querySelectorAll('.grid').forEach(function (grid) {
      if (isSkipped(grid) || grid.closest('footer')) return;
      const items = Array.from(grid.children).filter(function (c) {
        return c.tagName === 'DIV' || c.tagName === 'ARTICLE' || c.tagName === 'LI' || c.tagName === 'A';
      });
      if (items.length < 2 || items.length > 20) return;
      items.forEach(function (item, idx) {
        bind(item, 'm-reveal-scale', Math.min(idx % 4, 3) * 85);
      });
    });

    // Standalone Key Blocks & FAQs
    document.querySelectorAll('.glass-card-elevated, .faq-accordion-item, #sec-placement, #sec-demo > div > div').forEach(function (el, idx) {
      bind(el, 'm-reveal', Math.min(idx % 3, 2) * 75);
    });
  }

  /* 3. Rich Desktop Hover + Single Delegated Cursor Spotlight (Zero Scroll Overhead) */
  function initHoverEnhancements() {
    if (!canHover) return;

    const cardSelectors = [
      '.glass-card-elevated',
      '.course-card',
      '#sec-includes .rounded-2xl',
      '#sec-who-can-join .rounded-2xl',
      '#sec-for-whom li',
      '#sec-tools .rounded-2xl',
      '#job-holders-grid > div',
      '#projects-grid-container > div',
      '#projects-extra-container > div'
    ].join(', ');

    document.querySelectorAll(cardSelectors).forEach(function (card) {
      if (!isSkipped(card)) card.classList.add('m-hover-card');
    });

    document.querySelectorAll('a[class*="bg-gradient"], button[class*="bg-gradient"], a[class*="bg-emerald-600"], button[class*="bg-emerald-600"], a[class*="bg-brand-forest"], button[class*="bg-brand-forest"]').forEach(function (btn) {
      if (!(btn.classList.contains('w-10') && btn.classList.contains('h-10'))) {
        btn.classList.add('m-hover-btn');
      }
    });

    // Single lightweight delegated pointermove (only updates the hovered card, never runs during scroll)
    if (!prefersReduced) {
      let activeCard = null;
      let moveX = 0;
      let moveY = 0;
      let spotTicking = false;

      document.addEventListener('pointermove', function (e) {
        const card = e.target && e.target.closest ? e.target.closest('.m-hover-card') : null;
        if (!card) return;
        activeCard = card;
        moveX = e.clientX;
        moveY = e.clientY;
        if (!spotTicking) {
          spotTicking = true;
          window.requestAnimationFrame(function () {
            if (activeCard) {
              const r = activeCard.getBoundingClientRect();
              activeCard.style.setProperty('--mx', (moveX - r.left).toFixed(1) + 'px');
              activeCard.style.setProperty('--my', (moveY - r.top).toFixed(1) + 'px');
            }
            spotTicking = false;
          });
        }
      }, { passive: true });
    }
  }

  function boot() {
    initScrollProgress();
    requestAnimationFrame(function () {
      setTimeout(function () {
        initHoverEnhancements();
        initScrollReveals();
      }, 90);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
