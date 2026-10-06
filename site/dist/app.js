async function initialize() {
  const hero = document.querySelector('.hero');
  const music = document.querySelector('.music');
  if (location.pathname.replace(/\/$/, '') === '/musica') {
    hero.hidden = true;
    music.hidden = false;
    document.title = 'Música · LEYMAR';
    return;
  }
  try {
    const response = await fetch('/hero.json');
    if (!response.ok) throw new Error('Configuration unavailable');
    const config = await response.json();
    hero.hidden = !config.enabled;
    if (!config.enabled) return;
    const { content, styles } = config;
    document.querySelector('#hero-title').textContent = content.title;
    document.querySelector('.subtitle').textContent = content.subtitle;
    document.querySelector('.cta span').textContent = content.cta.label;
    document.querySelector('.cta').href = content.cta.url;
    hero.style.minHeight = styles.height === '100vh' ? '100svh' : styles.height;
    hero.style.setProperty('--overlay', styles.overlay);
    hero.style.setProperty('--align', styles.alignment);
    const video = document.querySelector('video');
    const toggle = document.querySelector('.video-toggle');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    video.muted = true;
    video.autoplay = !reduced.matches;
    video.src = content.video;
    video.addEventListener('loadeddata', () => {
      video.classList.add('ready');
      toggle.hidden = false;
      updateLabel();
    });
    video.addEventListener('error', () => {
      video.classList.remove('ready');
      toggle.hidden = true;
    });
    function updateLabel() { toggle.textContent = video.paused ? 'Reproducir video' : 'Pausar video'; }
    video.addEventListener('play', updateLabel);
    video.addEventListener('pause', updateLabel);
    toggle.addEventListener('click', async () => {
      if (video.paused) { try { await video.play(); } catch { updateLabel(); } }
      else video.pause();
    });
    reduced.addEventListener('change', () => { if (reduced.matches) video.pause(); });
  } catch {
    document.querySelector('.load-error').hidden = false;
  }
}
initialize();
