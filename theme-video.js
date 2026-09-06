// The same system preferences drive the page palette and its demo videos.
const videoTheme = matchMedia('(prefers-color-scheme: dark)');
const videoMotion = matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('video').forEach(video => {
  let position = 0;
  let resume = false;
  let rate = 1;
  let visible = false;
  let userPaused = false;
  let automaticPause = false;
  let changingSource = false;

  function pauseAutomatically() {
    if (video.paused) return;
    automaticPause = true;
    video.pause();
  }

  function updatePlayback() {
    if (!visible || document.hidden) {
      pauseAutomatically();
    } else if (!videoMotion.matches && !userPaused && !video.ended && !changingSource) {
      video.muted = true;
      video.play().catch(() => {}); // Browser may block autoplay; native controls still work.
    }
  }

  video.addEventListener('play', () => { userPaused = false; });
  video.addEventListener('pause', () => {
    if (!automaticPause && !changingSource && visible && !document.hidden && !video.ended) userPaused = true;
    automaticPause = false;
  });

  function updateVideo() {
    const theme = videoTheme.matches ? 'dark' : 'light';
    const source = video.dataset[theme];
    if (!source || video.getAttribute('src') === source) return;
    // Preserve state even if the theme changes again before metadata arrives.
    if (video.readyState > 0) {
      position = video.currentTime;
      resume = !video.paused && !video.ended;
      rate = video.playbackRate;
    }
    changingSource = true;
    video.poster = video.dataset[`${theme}Poster`];
    video.onloadedmetadata = () => {
      if (position > 0) video.currentTime = Math.min(position, video.duration);
      video.playbackRate = rate;
      changingSource = false;
      if (resume && visible && !document.hidden && !videoMotion.matches && !userPaused) video.play().catch(() => {});
      else updatePlayback();
    };
    video.src = source;
    video.load();
  }

  updateVideo();
  videoTheme.addEventListener('change', updateVideo);
  videoMotion.addEventListener('change', () => {
    if (videoMotion.matches) pauseAutomatically();
    else updatePlayback();
  });
  document.addEventListener('visibilitychange', updatePlayback);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
      updatePlayback();
    }, { threshold: [0, 0.35] });
    observer.observe(video);
  }
});
