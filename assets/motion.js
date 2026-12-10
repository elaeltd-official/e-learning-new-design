/* ============================================================================
   E-Learning & Earning Ltd. — Refined Scroll-Aligned Motion Engine
   - Triggers right in natural eye-line (-14% bottom margin) so scroll & motion align
   - Smooth 0.95s pacing + 110ms deliberate stagger (never rushed)
   - True scroll-linked subtle parallax on showcase visual blocks
   - Refined tactile hover & cursor spotlight on cards and primary CTAs
   ============================================================================ */
(function () {
  if (window.__ELAE_MOTION_INIT__) return;
  window.__ELAE_MOTION_INIT__ = true;

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1. Top Scroll Progress Bar + True Scroll-Linked Parallax Loop */
  const parallaxTargets = [];

  function initScrollEngine() {
    if (prefersReduced) return;

    let bar = document.getElementById('site-scroll-progress');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'site-scroll-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.prepend(bar);
    }

    let rafId = null;

    function onScrollFrame() {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
      bar.style.width = pct.toFixed(2) + '%';

      // Smooth scroll-linked parallax on desktop only (keeps mobile rock-solid)
      if (window.innerWidth >= 1024 && parallaxTargets.length) {
        const vh = window.innerHeight;
        for (let i = 0; i < parallaxTargets.length; i++) {
          const item = parallaxTargets[i];
          const r = item.el.getBoundingClientRect();
          if (r.bottom < -80 || r.top > vh + 80) continue;
          // Normalized progress (-1 at bottom of viewport, 0 at center, +1 at top)
          const centerOffset = ((r.top + r.height * 0.5) - vh * 0.5) / vh;
          const shift = Math.max(-item.range, Math.min(item.range, centerOffset * item.range * 1.4));
          item.el.style.setProperty('--m-py', shift.toFixed(1) + 'px');
        }
      }

      rafId = null;
    }

    window.addEventListener('scroll', function () {
      if (!rafId) rafId = window.requestAnimationFrame(onScrollFrame);
    }, { passive: true });

    window.addEventListener('resize', function () {
      if (!rafId) rafId = window.requestAnimationFrame(onScrollFrame);
    }, { passive: true });

    onScrollFrame();
  }

  /* Helper: never animate sticky/fixed/nav/hero/modals so layout & sticky never break */
  function isUnsafeTarget(el) {
    if (!el || el.nodeType !== 1) return true;
    if (el.closest('header, nav, #sticky-card-aside, #sticky-enroll-card, #sticky-buying-widget, #sticky-subnav-bar, #sec-hero, [role="dialog"], .fixed')) {
      return true;
    }
    const style = window.getComputedStyle(el);
    if (style.position === 'sticky' || style.position === 'fixed') return true;
    return false;
  }

  /* 2. Scroll-Aligned IntersectionObserver (Triggers at natural viewing line, not prematurely) */
  let revealObserver = null;
  if (!prefersReduced && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.14,
      rootMargin: '0px 0px -14% 0px'
    });
  }

  function registerReveal(el, variant, delayMs) {
    if (prefersReduced || !el || el.dataset.mRevealBound || isUnsafeTarget(el)) return;
    if (el.offsetParent === null && !el.closest('.expandable-panel')) return;

    el.dataset.mRevealBound = '1';
    el.classList.add(variant === 'scale' ? 'm-reveal-scale' : 'm-reveal');
    if (delayMs) el.style.setProperty('--m-delay', delayMs + 'ms');

    const rect = el.getBoundingClientRect();
    // Only immediately show elements already clearly inside the initial top viewport
    if (rect.top < window.innerHeight * 0.78) {
      requestAnimationFrame(function () {
        el.classList.add('is-visible');
      });
    } else if (revealObserver) {
      revealObserver.observe(el);
    } else {
      el.classList.add('is-visible');
    }
  }

  /* 3. Refined Card Hover + Cursor Spotlight */
  function enhanceCardHover(card) {
    if (!card || card.dataset.mHoverBound || isUnsafeTarget(card)) return;
    if (card.closest('#sec-journey, #curriculum-accordion')) return;
    card.dataset.mHoverBound = '1';
    card.classList.add('m-hover-card');

    if (canHover && !prefersReduced) {
      card.addEventListener('pointermove', function (e) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
      }, { passive: true });
    }
  }

  function enhanceButtons(root) {
    const btns = root.querySelectorAll('a[class*="bg-gradient"], button[class*="bg-gradient"], a[class*="bg-emerald-600"], button[class*="bg-emerald-600"], a[class*="bg-brand-forest"], button[class*="bg-brand-forest"]');
    btns.forEach(function (btn) {
      if (btn.dataset.mBtnBound) return;
      if (btn.classList.contains('w-10') && btn.classList.contains('h-10')) return;
      btn.dataset.mBtnBound = '1';
      btn.classList.add('m-hover-btn');
    });
  }

  /* 4. Selective, High-Impact Element Discovery (No Clutter, Perfect Scroll Alignment) */
  function scanAndEnhance(root) {
    if (!root || !root.querySelectorAll) return;

    // A. Section titles + subtitles (clean 120ms follow)
    root.querySelectorAll('section h2, [id^="sec-"] h2').forEach(function (h2) {
      registerReveal(h2, 'up', 0);
      const sub = h2.nextElementSibling;
      if (sub && sub.tagName === 'P') {
        registerReveal(sub, 'up', 120);
      }
    });

    // B. Card grids with deliberate 110ms stagger per card
    root.querySelectorAll('.grid').forEach(function (grid) {
      if (isUnsafeTarget(grid) || grid.closest('#curriculum-accordion, #sec-journey, footer')) return;
      const children = Array.from(grid.children).filter(function (c) {
        return c.tagName === 'DIV' || c.tagName === 'ARTICLE' || c.tagName === 'LI' || c.tagName === 'A';
      });
      if (children.length < 2 || children.length > 20) return;

      children.forEach(function (child, idx) {
        const stagger = Math.min(idx % 4, 3) * 110;
        registerReveal(child, 'scale', stagger);
        if (child.className && (child.className.includes('rounded-2xl') || child.className.includes('rounded-3xl'))) {
          enhanceCardHover(child);
        }
      });
    });

    // C. Key showcase containers & FAQ accordions
    root.querySelectorAll('.glass-card-elevated, .faq-accordion-item, #sec-placement, #sec-demo > div > div').forEach(function (el, idx) {
      if (!el.dataset.mRevealBound) {
        registerReveal(el, 'up', Math.min(idx % 3, 2) * 90);
      }
      if (el.classList.contains('glass-card-elevated')) {
        enhanceCardHover(el);
      }
    });

    // D. Bind subtle scroll-linked parallax to major visual showcase blocks
    if (root === document && !prefersReduced) {
      const pSelectors = [
        { sel: '#sec-demo .aspect-video', range: 14 },
        { sel: '#journey-stage-shell', range: 14 },
        { sel: '#sec-certificate .lg\\:col-span-7', range: 12 }
      ];
      pSelectors.forEach(function (cfg) {
        const el = document.querySelector(cfg.sel);
        if (el && !el.dataset.mParallaxBound) {
          el.dataset.mParallaxBound = '1';
          el.classList.add('m-scroll-parallax');
          parallaxTargets.push({ el: el, range: cfg.range });
        }
      });
    }

    enhanceButtons(root);
  }

  function boot() {
    scanAndEnhance(document);
    initScrollEngine();

    if ('MutationObserver' in window) {
      const mo = new MutationObserver(function (mutations) {
        mutations.forEach(function (m) {
          if (m.addedNodes && m.addedNodes.length) {
            m.addedNodes.forEach(function (node) {
              if (node.nodeType === 1) scanAndEnhance(node.parentElement || node);
            });
          }
        });
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
