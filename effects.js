(() => {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.documentElement.classList.contains('motion-paused')) return;
  gsap.registerPlugin(ScrollTrigger);

  // Experience project cards arrive one after another
  gsap.from('.exp-subcard', {
    y: 50, opacity: 0, duration: 0.8, stagger: 0.18, ease: 'power3.out',
    scrollTrigger: { trigger: '.exp-projects-grid', start: 'top 85%', once: true }
  });

  // Skill pills pop in card by card
  document.querySelectorAll('.skill-card').forEach((card) => {
    gsap.from(card.querySelectorAll('.pill-wrap span'), {
      scale: 0.6, opacity: 0, duration: 0.4, stagger: 0.05, ease: 'back.out(2)',
      scrollTrigger: { trigger: card, start: 'top 85%', once: true }
    });
  });

  // Count up the numeric highlights
  document.querySelectorAll('.metric-value').forEach((el) => {
    const match = el.textContent.trim().match(/^(\d+(?:\.\d+)?)(.*)$/);
    if (!match) return;
    const [, number, suffix] = match;
    const decimals = (number.split('.')[1] || '').length;
    const state = { value: 0 };
    gsap.to(state, {
      value: Number(number), duration: 1.6, delay: 0.4, ease: 'power2.out',
      onUpdate: () => { el.textContent = state.value.toFixed(decimals) + suffix; }
    });
  });

  // Gentle parallax on the hero background
  gsap.to('.aurora', {
    yPercent: 25, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
})();
