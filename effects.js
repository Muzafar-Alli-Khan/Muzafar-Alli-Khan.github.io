(() => {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.documentElement.classList.contains('motion-paused')) return;
  gsap.registerPlugin(ScrollTrigger);

  // Subtle parallax on the hero aurora background (never hides content)
  gsap.to('.aurora', {
    yPercent: 18,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  // Gentle depth settle on the code card on scroll
  gsap.to('.code-wrap', {
    y: -18,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
})();
