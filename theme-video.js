// Match the same system preference as the portfolio stylesheet.
const videoTheme = matchMedia('(prefers-color-scheme: dark)');

document.querySelectorAll('video[data-theme-video]').forEach(video => {
  let position = 0;
  let resume = false;
  let rate = 1;

  function updateVideo() {
    const theme = videoTheme.matches ? 'dark' : 'light';
    const source = video.dataset[theme];
    if (video.getAttribute('src') === source) return;

    // Keep the saved position during rapid theme changes while a file loads.
    if (video.readyState > 0) {
      position = video.currentTime;
      resume = !video.paused && !video.ended;
      rate = video.playbackRate;
    }
    video.poster = video.dataset[`${theme}Poster`];
    video.onloadedmetadata = () => {
      if (position > 0) video.currentTime = Math.min(position, video.duration);
      video.playbackRate = rate;
      if (resume) video.play().catch(() => {}); // Native controls remain available if autoplay is blocked.
    };
    video.src = source;
    video.load();
  }

  updateVideo();
  videoTheme.addEventListener('change', updateVideo);
});
