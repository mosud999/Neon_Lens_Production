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

// Detect the actual image orientation, including newly replaced gallery files.
for (const photo of document.querySelectorAll('.photo-gallery .photo-grid img')) {
  const updateOrientation = () => {
    const width = photo.naturalWidth || Number(photo.getAttribute('width'));
    const height = photo.naturalHeight || Number(photo.getAttribute('height'));
    photo.classList.toggle('photo-landscape', width > height);
  };

  updateOrientation();
  photo.addEventListener('load', updateOrientation);
}
