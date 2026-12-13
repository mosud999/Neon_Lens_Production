for (const backLink of document.querySelectorAll('.photo-back')) {
  backLink.addEventListener('click', event => {
    const gallery = backLink.closest('.photo-gallery');
    const heading = gallery.querySelector('h2');
    event.preventDefault();
    backLink.closest('details').open = false;
    heading.focus({ preventScroll: true });
    gallery.scrollIntoView({ block: 'start' });
  });
}
