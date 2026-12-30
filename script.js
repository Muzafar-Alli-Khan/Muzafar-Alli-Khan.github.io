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
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('mak-theme'); } catch {}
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
    try { localStorage.setItem('mak-theme', next); } catch {}
    syncThemeLabel();
    drawFrame();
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

  // --- Scroll reveal with stagger ---
  if (!reducedMotion && 'IntersectionObserver' in window) {
    html.classList.add('js-motion');
    const observer = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((entry, i) => {
        const el = entry.target;
        el.style.transitionDelay = `${i * 90}ms`;
        el.classList.add('is-visible');
        setTimeout(() => { el.style.transitionDelay = ''; }, 900 + i * 90);
        observer.unobserve(el);
      });
    }, { threshold: 0.08 });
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

    const count = Math.min(90, Math.floor((width * height) / 13000));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35
    }));
    drawFrame();
  };

  const drawFrame = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const isLight = html.getAttribute('data-theme') === 'light';
    const base = isLight ? '15, 23, 42' : '148, 163, 184';
    const accent = isLight ? '5, 150, 105' : '16, 185, 129';
    const link = (a, b, max, rgb, strength) => {
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d >= max) return;
      ctx.strokeStyle = `rgba(${rgb}, ${(1 - d / max) * strength})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    };
    dots.forEach((p, i) => {
      if (!motionPaused) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }
      for (let j = i + 1; j < dots.length; j++) link(p, dots[j], 120, base, 0.18);
      link(p, pointer, 170, accent, 0.7);
      ctx.fillStyle = `rgba(${accent}, 0.55)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.7, 0, Math.PI * 2);
      ctx.fill();
    });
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

  // --- 3D tilt on cards (mouse only) ---
  if (!reducedMotion && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.project-card, .code-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (motionPaused) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  // --- Architecture auto tour (stops once the visitor takes over) ---
  const archCard = document.querySelector('.arch-card');
  if (archCard && !reducedMotion) {
    let tour = null;
    let taken = false;
    archCard.addEventListener('pointerdown', () => { taken = true; });
    archCard.addEventListener('keydown', () => { taken = true; });
    new IntersectionObserver(([entry]) => {
      clearInterval(tour);
      if (!entry.isIntersecting) return;
      tour = setInterval(() => {
        if (taken || motionPaused || archCard.matches(':hover')) return;
        const nodes = [...archNodes];
        const current = nodes.findIndex((n) => n.classList.contains('is-active'));
        nodes[(current + 1) % nodes.length].click();
      }, 3500);
    }, { threshold: 0.4 }).observe(archCard);
  }

  // --- Current section in nav + back to top ---
  const navAnchors = document.querySelectorAll('.nav-links a');
  const spySections = [...document.querySelectorAll('main section[id]')];
  const updateNavSpy = () => {
    const pos = window.scrollY + 180;
    let activeId = '';
    for (const sec of spySections) {
      if (sec.offsetTop <= pos) activeId = sec.id;
    }
    if (activeId === 'top' || window.scrollY < 160) activeId = '';
    navAnchors.forEach((a) => a.classList.toggle('is-current', activeId && a.hash === `#${activeId}`));
  };
  const toTop = document.getElementById('toTop');
  window.addEventListener('scroll', () => {
    updateNavSpy();
    toTop?.classList.toggle('is-show', window.scrollY > 520);
  }, { passive: true });
  updateNavSpy();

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
