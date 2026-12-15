// YouTube allows more embedded films on localhost than on the numeric loopback address.
if (window.location.hostname === '127.0.0.1') {
  const previewUrl = new URL(window.location.href);
  previewUrl.hostname = 'localhost';
  window.location.replace(previewUrl.href);
} else {
  let activeFilm;

  document.querySelectorAll('.film-cover').forEach(cover => {
    cover.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      if (activeFilm) {
        activeFilm.player.replaceWith(activeFilm.cover);
      }

      const player = document.createElement('iframe');
      const embedUrl = new URL(`https://www.youtube-nocookie.com/embed/${cover.dataset.videoId}`);
      embedUrl.searchParams.set('autoplay', '1');
      embedUrl.searchParams.set('playsinline', '1');
      if (event.pointerType === 'touch' || window.matchMedia('(pointer: coarse)').matches) {
        // Mobile browsers can block autoplay with sound while the iframe loads.
        embedUrl.searchParams.set('mute', '1');
      }
      embedUrl.searchParams.set('origin', window.location.origin);
      player.src = embedUrl.href;
      player.title = cover.getAttribute('aria-label').replace(/^Play /, '');
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      cover.replaceWith(player);
      activeFilm = { player, cover };
      player.focus();
    });
  });
}
