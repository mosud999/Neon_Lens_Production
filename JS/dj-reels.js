const djReels = document.querySelectorAll('#reels .dj-reel video');

djReels.forEach(reel => {
  reel.addEventListener('play', () => {
    if (reel.paused) return;

    djReels.forEach(otherReel => {
      if (otherReel !== reel && !otherReel.paused) {
        otherReel.pause();
      }
    });
  });
});
