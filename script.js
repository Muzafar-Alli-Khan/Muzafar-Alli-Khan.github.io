(() => {
  'use strict';

  const html = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let motionPaused = reducedMotion;

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // --- Theme toggle (persisted) ---
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('mak-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    html.setAttribute('data-theme', savedTheme);
  }
  const syncThemeLabel = () => {
    const isDark = html.getAttribute('data-theme') !== 'light';
    themeToggle?.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  };
  syncThemeLabel();
  themeToggle?.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', next);
    localStorage.setItem('mak-theme', next);
    syncThemeLabel();
  });

  // --- Motion Pause/Play control (WCAG 2.2.2) ---
  const motionToggle = document.getElementById('motionToggle');
  const applyMotionState = () => {
    html.classList.toggle('motion-paused', motionPaused);
    if (motionToggle) {
      motionToggle.setAttribute('aria-label', motionPaused ? 'Play background animations' : 'Pause background animations');
      motionToggle.title = motionPaused ? 'Play animations' : 'Pause animations';
    }
  };
  applyMotionState();
  motionToggle?.addEventListener('click', () => {
    motionPaused = !motionPaused;
    applyMotionState();
    if (!motionPaused) startCanvasLoop();
  });

  // --- Mobile menu ---
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!open));
    if (mobileNav) mobileNav.hidden = open;
  });
  mobileNav?.querySelectorAll('a, button').forEach((el) => {
    el.addEventListener('click', () => {
      menuToggle?.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    });
  });

  // --- Scroll Progress fallback for browsers without animation-timeline: scroll() ---
  if (!CSS.supports('animation-timeline', 'scroll()') && !reducedMotion) {
    const progress = document.getElementById('scrollProgress');
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      if (progress) progress.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // --- Scroll Reveal fallback for browsers without view() timeline ---
  if (!CSS.supports('(animation-timeline: view()) and (animation-range: entry)') && !reducedMotion) {
    html.classList.add('js-reveal-fallback');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  }

  // --- Role Rotator (smooth typewriter in hero) ---
  const roleEl = document.getElementById('roleRotator');
  const roles = [
    'Java Backend Developer',
    'Spring Boot 3 & Microservices',
    'FinTech API & Payment Engineer',
    'NISM Certified · Immediate Joiner'
  ];
  let roleIndex = 0;
  let charIndex = roles[0].length;
  let deleting = false;

  const tickRole = () => {
    if (!roleEl) return;
    if (motionPaused) {
      roleEl.textContent = roles[0];
      setTimeout(tickRole, 600);
      return;
    }
    const current = roles[roleIndex];
    if (!deleting) {
      charIndex++;
      roleEl.textContent = current.slice(0, charIndex);
      if (charIndex >= current.length) {
        deleting = true;
        setTimeout(tickRole, 2000);
        return;
      }
      setTimeout(tickRole, 48);
    } else {
      charIndex--;
      roleEl.textContent = current.slice(0, charIndex);
      if (charIndex <= 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(tickRole, 260);
        return;
      }
      setTimeout(tickRole, 28);
    }
  };
  if (!reducedMotion) {
    setTimeout(() => {
      deleting = true;
      tickRole();
    }, 2200);
  }

  // --- Subtle Ambient Hero Grid Canvas (lightweight, reacts softly to pointer) ---
  const canvas = document.getElementById('heroCanvas');
  const ctx = canvas?.getContext('2d');
  let rafId = null;
  let width = 0;
  let height = 0;
  let pointer = { x: -999, y: -999 };
  let dots = [];

  const initCanvas = () => {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const spacing = 46;
    dots = [];
    for (let x = spacing / 2; x < width; x += spacing) {
      for (let y = spacing / 2; y < height; y += spacing) {
        dots.push({ x, y, phase: (x * 0.014 + y * 0.018) });
      }
    }
    drawFrame(0);
  };

  const drawFrame = (time) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const isLight = html.getAttribute('data-theme') === 'light';
    const baseRgb = isLight ? '15, 23, 42' : '148, 163, 184';
    const accentRgb = isLight ? '5, 150, 105' : '16, 185, 129';

    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      const wave = 0.5 + 0.5 * Math.sin(time * 0.0012 + d.phase);
      const dx = d.x - pointer.x;
      const dy = d.y - pointer.y;
      const dist = Math.hypot(dx, dy);
      const boost = dist < 140 ? 1 - dist / 140 : 0;

      const r = 1.2 + boost * 1.9 + wave * 0.35;
      if (boost > 0.1) {
        ctx.fillStyle = `rgba(${accentRgb}, ${0.22 + boost * 0.55})`;
      } else {
        ctx.fillStyle = `rgba(${baseRgb}, ${0.07 + wave * 0.08})`;
      }
      ctx.beginPath();
      ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const startCanvasLoop = () => {
    if (rafId || motionPaused || document.hidden || !canvas) return;
    const step = (ts) => {
      if (motionPaused || document.hidden) {
        rafId = null;
        return;
      }
      drawFrame(ts);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
  };

  if (canvas) {
    initCanvas();
    window.addEventListener('resize', initCanvas, { passive: true });
    const heroEl = canvas.parentElement;
    heroEl?.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    }, { passive: true });
    heroEl?.addEventListener('pointerleave', () => {
      pointer.x = -999;
      pointer.y = -999;
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !motionPaused) startCanvasLoop();
    });
    startCanvasLoop();
  }

  // --- Interactive Architecture Node Details ---
  const archData = {
    clients: {
      badge: 'Layer 01 · Entry & Coordination',
      title: 'Trading, Broker & Standalone Algo Platforms',
      desc: 'Supported retail and institutional trading flows across front office, back office, and middleware on the live Alice Blue ANT platform — validating order routing, margin, position data, and payment webhook callbacks.',
      tags: ['REST APIs', 'Postman Contracts', 'Webhooks', 'JIRA / Agile']
    },
    gateway: {
      badge: 'Layer 02 · Security & Routing',
      title: 'API Gateway, Auth & VAPT Remediation',
      desc: 'Enforced JWT and OAuth 2.0 authentication, session management, rate limiting, and strict input validation across service boundaries; partnered on VAPT security remediation fixes and secrets management.',
      tags: ['Spring Security', 'JWT / OAuth 2.0', 'Rate Limiting', 'VAPT Fixes']
    },
    services: {
      badge: 'Layer 03 · Core Microservices',
      title: 'Spring Boot 3 Domain Services & Payments',
      desc: 'Built and supported Java 17 & Spring Boot microservices handling order routing, margin/position logic, and payment gateway initiation/status reconciliation — tested with JUnit 5 & Mockito (STAR Performer Award).',
      tags: ['Java 17', 'Spring Boot 3', 'OpenFeign', 'Resilience4j']
    },
    messaging: {
      badge: 'Layer 04 · Async & Low Latency',
      title: 'Event Streaming & In-Memory Caching',
      desc: 'Used Apache Kafka and RabbitMQ concepts for decoupled event workflows and Redis caching strategies to reduce database load and accelerate data retrieval on high-read endpoints.',
      tags: ['Apache Kafka', 'RabbitMQ', 'Redis', 'Cache Strategies']
    },
    storage: {
      badge: 'Layer 05 · Persistence & Delivery',
      title: 'MySQL, Oracle & AWS Cloud Delivery',
      desc: 'Optimized SQL queries and schemas across MySQL and Oracle, with MongoDB & PostgreSQL (basic) experience. Containerized and delivered via Docker, Jenkins CI/CD, SonarQube, and AWS (EC2, RDS, Secrets Manager).',
      tags: ['MySQL / Oracle', 'MongoDB', 'AWS EC2 / RDS', 'Docker & CI/CD']
    }
  };

  const archNodes = document.querySelectorAll('.arch-node');
  const archBadge = document.getElementById('archBadge');
  const archTitle = document.getElementById('archTitle');
  const archDesc = document.getElementById('archDesc');
  const archTags = document.getElementById('archTags');

  archNodes.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.node;
      const info = archData[key];
      if (!info) return;
      archNodes.forEach((n) => {
        n.classList.remove('is-active');
        n.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      if (archBadge) archBadge.textContent = info.badge;
      if (archTitle) archTitle.textContent = info.title;
      if (archDesc) archDesc.textContent = info.desc;
      if (archTags) {
        archTags.innerHTML = info.tags.map((t) => `<span>${t}</span>`).join('');
      }
    });
  });

  // --- Project Filter ---
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      projectCards.forEach((card) => {
        const show = f === 'all' || card.dataset.category === f;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // --- Pointer Spotlight Tracking (modern-web-guidance pattern) ---
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty('--spot-x', `${x}%`);
      card.style.setProperty('--spot-y', `${y}%`);
    }, { passive: true });
  });

  // --- Native Resume Preview Modal ---
  const dialog = document.getElementById('resumeDialog');
  const frame = document.getElementById('resumeFrame');
  const closeBtn = document.getElementById('closeResume');

  document.querySelectorAll('[data-open-resume]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (frame && !frame.src && frame.dataset.src) {
        frame.src = frame.dataset.src;
      }
      dialog?.showModal();
    });
  });
  closeBtn?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  // --- Copy buttons + Toast ---
  const toast = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-show'), 2200);
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';
      const label = btn.dataset.copyLabel || 'Copied!';
      try {
        await navigator.clipboard.writeText(text);
        showToast(label);
      } catch {
        showToast(text);
      }
    });
  });
})();
