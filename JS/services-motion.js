const motionPreference = window.matchMedia('(prefers-reduced-motion: no-preference)');

if (motionPreference.matches && 'IntersectionObserver' in window) {
  const targets = document.querySelectorAll([
    '.service-feature:not(:first-child) h2',
    '.service-feature:not(:first-child) p',
    '.service-feature:not(:first-child) img',
    '.services-addons h2',
    '.addons-intro',
    '.addons-grid article',
    '.services-addons .button',
    '.social h2',
    '.social-link',
  ].join(','));

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.remove('reveal-pending');
      target.classList.add('reveal-visible');
      observer.unobserve(target);
    }
  }, { threshold: 0.04 });

  for (const target of targets) {
    target.classList.add('reveal-pending');
    observer.observe(target);
  }
}
