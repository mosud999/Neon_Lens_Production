document.documentElement.classList.add('js');

const menu = document.querySelector('.menu');
const menuPanel = document.querySelector('.header-navigation');
const navigation = document.querySelector('#navigation');
const menuLinks = [...navigation.querySelectorAll('a')];
const outsideMenu = document.querySelectorAll('.skip, .site-header > .brand, main, .site-footer');
const mobileNavigation = window.matchMedia('(max-width: 1060px)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menuPanel.classList.toggle('is-open', open);
  navigation.classList.toggle('open', open);
  document.documentElement.classList.toggle('mobile-menu-open', open);
  for (const element of outsideMenu) element.inert = open;
  if (open) {
    menuPanel.setAttribute('role', 'dialog');
    menuPanel.setAttribute('aria-modal', 'true');
    menuPanel.setAttribute('aria-label', 'Mobile menu');
  } else {
    menuPanel.removeAttribute('role');
    menuPanel.removeAttribute('aria-modal');
    menuPanel.removeAttribute('aria-label');
  }
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
mobileNavigation.addEventListener('change', event => {
  if (!event.matches) setMenu(false);
});

for (const link of menuLinks) {
  link.addEventListener('click', () => {
    if (menu.getAttribute('aria-expanded') !== 'true') return;
    setMenu(false);
    const destination = document.getElementById(link.hash.slice(1));
    if (destination) {
      destination.tabIndex = -1;
      destination.focus({preventScroll: true});
    }
  });
}

document.addEventListener('keydown', event => {
  if (menu.getAttribute('aria-expanded') !== 'true') return;
  if (event.key === 'Escape') {
    setMenu(false);
    menu.focus();
  }
  if (event.key === 'Tab' && event.shiftKey && document.activeElement === menu) {
    event.preventDefault();
    menuLinks.at(-1).focus();
  } else if (event.key === 'Tab' && !event.shiftKey && document.activeElement === menuLinks.at(-1)) {
    event.preventDefault();
    menu.focus();
  }
});

const slides = [...document.querySelectorAll('.hero-image')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let currentSlide = 0;

function showNextSlide() {
  // Keep the current photo visible until another photo is ready.
  for (let offset = 1; offset < slides.length; offset++) {
    const nextSlide = (currentSlide + offset) % slides.length;
    if (slides[nextSlide].complete && slides[nextSlide].naturalWidth) {
      slides[currentSlide].classList.remove('is-current');
      slides[nextSlide].classList.add('is-current');
      currentSlide = nextSlide;
      return;
    }
  }
}

if (slides.length > 1) {
  window.setInterval(() => {
    if (!reducedMotion.matches && !document.hidden) showNextSlide();
  }, 6000);
}

const homepageMusic = document.querySelector('#homepage-music');
if (homepageMusic) {
  const musicToggle = document.querySelector('.hero-music-toggle');
  const musicStatus = document.querySelector('#homepage-music-status');

  function syncMusicButton() {
    const playing = !homepageMusic.paused;
    const label = playing ? 'Pause background music' : 'Play background music';
    musicToggle.classList.toggle('is-playing', playing);
    musicToggle.setAttribute('aria-label', label);
    musicToggle.title = label;
  }

  musicToggle.hidden = false;
  homepageMusic.addEventListener('play', syncMusicButton);
  homepageMusic.addEventListener('pause', syncMusicButton);
  syncMusicButton();
  musicToggle.addEventListener('click', async () => {
    musicStatus.textContent = '';
    if (!homepageMusic.paused) {
      homepageMusic.pause();
      return;
    }
    try {
      await homepageMusic.play();
    } catch {
      musicStatus.textContent = 'Music is unavailable.';
      syncMusicButton();
    }
  });
}

// Deter casual image saving while leaving menus and dragging elsewhere available.
function preventImageSaveGesture(event) {
  if (event.target instanceof HTMLImageElement) {
    event.preventDefault();
  }
}

document.addEventListener('contextmenu', preventImageSaveGesture);
document.addEventListener('dragstart', preventImageSaveGesture);
