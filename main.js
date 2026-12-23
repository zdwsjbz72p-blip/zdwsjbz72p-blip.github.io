(() => {
  // Where the visitor came from: ?c=tiktok_ad1 (or utm_source). Letters, numbers and _ only.
  const q = new URLSearchParams(location.search);
  const c = (q.get('c') || q.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 30) || 'website';
  const ios = 'https://apps.apple.com/us/app/as-advertised/id6842966786?pt=129335336&ct=' + c + '&mt=8';
  const play = 'https://play.google.com/store/apps/details?id=com.asadvertised.games&referrer=' +
    encodeURIComponent('utm_source=' + c + '&utm_medium=landing&utm_campaign=launch');

  const ua = navigator.userAgent;
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const framed = window.self !== window.top;

  const badge = (href, src, alt, w, h) => {
    const a = document.createElement('a');
    a.href = href;
    if (framed) { a.target = '_blank'; a.rel = 'noopener'; }
    const i = new Image(w, h);
    i.src = src; i.alt = alt;
    a.append(i);
    return a;
  };
  document.querySelectorAll('[data-stores]').forEach(el => {
    const both = [
      badge(ios, 'img/app-store.svg', 'Download on the App Store', 120, 40),
      badge(play, 'img/google-play.png', 'Get it on Google Play', 135, 40)
    ];
    if (isAndroid) both.reverse();
    el.append(...both);
  });
  const get = document.querySelector('[data-get]');
  if (isIOS || isAndroid) {
    get.href = isIOS ? ios : play;
    if (framed) { get.target = '_blank'; get.rel = 'noopener'; }
  }

  // Clips play only while on screen.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ad = document.getElementById('ad');
  const sound = document.getElementById('sound');
  const go = v => { const p = v.play(); if (p) p.catch(() => {}); };
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) e.target.pause();
    else if (!still || (e.target === ad && !ad.muted)) go(e.target);
  }), { threshold: 0.25 });
  document.querySelectorAll('video').forEach(v => {
    seen.observe(v);
    if (still && v !== ad) v.controls = true;
  });

  sound.addEventListener('click', () => {
    if (ad.muted) { ad.muted = false; ad.currentTime = 0; go(ad); sound.textContent = 'Mute'; }
    else { ad.muted = true; sound.textContent = 'Play with sound'; if (still) ad.pause(); }
  });

  // Phone download bar shows only when no store badge is in view.
  const bar = document.getElementById('bar');
  const vis = new Set();
  const w = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target));
    bar.hidden = vis.size > 0;
  });
  document.querySelectorAll('.hero-copy .stores, .end').forEach(e => w.observe(e));
})();
