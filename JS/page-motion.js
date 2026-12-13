const motionPreference = window.matchMedia('(prefers-reduced-motion: no-preference)');

if (motionPreference.matches && 'IntersectionObserver' in window) {
  const homepageSelectors = [
    '.wedding-intro-photos img',
    '.wedding-intro-copy h2',
    '.wedding-intro-copy p',
    '.gallery-title',
    '.booking-inner h2',
    '.booking-steps > li',
    '.wedding-gallery img',
    '.our-best-copy h2',
    '.our-best-services > div',
    '.our-best-delivery',
    '.our-best-copy .button',
    '.our-best-image',
    '.social h2',
    '.social-link',
  ];

  const servicesSelectors = [
    '.service-feature:not(:first-child) h2',
    '.service-feature:not(:first-child) p',
    '.service-feature:not(:first-child) img',
    '.services-addons h2',
    '.addons-intro',
    '.addons-grid article',
    '.services-addons .button',
    '.social h2',
    '.social-link',
  ];

  const djSelectors = ['.dj-reels-heading > *', '.dj-reel', '.social h2', '.social-link'];
  const photoSelectors = [
    '#photo-index-title', '.photo-index a', '.photo-gallery h2', '.photo-gallery p',
    '.photo-grid img', '.photo-more summary', '.photo-back', '.social h2', '.social-link',
  ];
  const packageSelectors = [
    '.package-section > h2', '.package-section > p', '.package-card',
    '.services-addons h2', '.addons-intro', '.addons-grid article', '.services-addons .button',
  ];
  const pageSelectors = new Map([['home-page', homepageSelectors], ['services-page', servicesSelectors], ['dj-mc-page', djSelectors], ['photography-page', photoSelectors], ['packages-page', packageSelectors]]);
  const selectors = pageSelectors.get(document.body.className) || [];
  const targets = document.querySelectorAll(selectors.join(','));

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
