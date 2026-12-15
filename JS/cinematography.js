// YouTube allows more embedded films on localhost than on the numeric loopback address.
if (window.location.hostname === '127.0.0.1') {
  const previewUrl = new URL(window.location.href);
  previewUrl.hostname = 'localhost';
  window.location.replace(previewUrl.href);
} else {
  const filmFrames = document.querySelectorAll('.film-card iframe[data-video-id]');
  for (const frame of filmFrames) {
    const embedUrl = new URL(`https://www.youtube-nocookie.com/embed/${frame.dataset.videoId}`);
    embedUrl.searchParams.set('playsinline', '1');
    embedUrl.searchParams.set('enablejsapi', '1');
    embedUrl.searchParams.set('origin', window.location.origin);
    frame.src = embedUrl.href;
  }

  window.onYouTubeIframeAPIReady = () => {
    const players = new Set();
    for (const frame of filmFrames) {
      new YT.Player(frame, {
        events: {
          onReady({ target }) {
            players.add(target);
          },
          onStateChange({ target, data }) {
            if (data !== YT.PlayerState.PLAYING) return;
            for (const player of players) {
              if (player !== target) player.pauseVideo();
            }
          },
        },
      });
    }
  };

  const playerApi = document.createElement('script');
  playerApi.src = 'https://www.youtube.com/iframe_api';
  document.head.append(playerApi);
}
