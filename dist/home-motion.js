// Motion for the editorial page. Each shot owns its image only.
const shotMasks = [
  'inset(46% 0 46% 0)',
  'polygon(0 0, 10% 0, 0 22%, 0 100%)',
  'polygon(90% 0, 100% 0, 100% 100%, 72% 100%)',
];
const fullFrame = 'polygon(0 0, 100% 0, 100% 100%, 0 100%)';
const easing = 'cubic-bezier(.2,.74,.24,1)';

export function mountHomeMotion(reduced) {
  const archive = document.querySelector('main > #archive');
  if (!archive) return;
  const cut = document.createElement('div');
  cut.className = 'home-cut';
  cut.setAttribute('aria-hidden', 'true');
  cut.innerHTML = `
    <img src="/assets/title-2025/02.webp" alt="" width="1200" height="800" loading="lazy" decoding="async">
    <div class="home-cut-shade"></div>
    <div class="home-cut-shutters">${Array.from({length: 8}, (_, i) =>
      `<i style="--entry-start:${4 + i * 5}%;--entry-end:${39 + i * 5}%"></i>`).join('')}</div>
    <div class="home-cut-ink">
      <span>LN / 04</span>
      <svg viewBox="0 0 940 300" preserveAspectRatio="none" fill="none" width="940" height="300">
        <path pathLength="1" d="M-4 326 198 228Q218 218 239 224L351 251Q373 257 390 241L513 122Q537 99 567 105L691 127Q720 132 743 113L947-30"/>
      </svg>
    </div>`;
  archive.before(cut);

  const story = document.querySelector('main > #story');
  story.insertAdjacentHTML('afterbegin', `<div class="story-handoff" aria-hidden="true">
    <svg viewBox="0 0 1200 360" preserveAspectRatio="none" fill="none">
      <path pathLength="1" d="M-30 20H292Q325 20 347 43L493 169Q515 190 548 190H829Q857 190 877 210L1020 347H1230"/>
      <path pathLength="1" d="M-30 41H292Q317 41 333 60L479 186Q508 212 548 212H829Q848 212 862 226L1008 365H1230"/>
    </svg>
  </div>`);

  const dossier = document.querySelector('main > #profile');
  dossier.insertAdjacentHTML('afterbegin', '<div class="dossier-ribbon" aria-hidden="true"><i></i><i></i><i></i></div>');

  const animations = new Set();
  const supported = typeof Element.prototype.animate === 'function';
  function play(el, frames, duration, delay = 0) {
    if (!supported || reduced.matches || document.hidden) return;
    const animation = el.animate(frames, {duration, delay, easing, fill: 'backwards'});
    animations.add(animation);
    animation.onfinish = animation.oncancel = () => animations.delete(animation);
  }

  const loader = document.querySelector('.loader');
  function openingShot() {
    if (!loader.classList.contains('done')) return;
    opening.disconnect();
    if (scrollY > 80) return;
    const title = document.querySelector('.hero-type');
    play(title.querySelector('strong'), [
      {clipPath: 'polygon(-12% -20%, -10% -20%, -15% 120%, -20% 120%)'},
      {clipPath: 'polygon(-12% -20%, 122% -20%, 112% 120%, -20% 120%)'},
    ], 760, 120);
    play(title.querySelector('span'), [{opacity: 0}, {opacity: 1}], 380, 250);
  }
  const opening = new MutationObserver(openingShot);
  opening.observe(loader, {attributes: true, attributeFilter: ['class']});
  openingShot();

  const shots = [...document.querySelectorAll('#longread .feature-visual'), document.querySelector('#title-fight .fight-intro figure')].filter(Boolean);
  const shotIndex = new Map(shots.map((shot, index) => [shot, index]));
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const shot = entry.target;
      observer.unobserve(shot);
      const art = shot.querySelector(':scope > img, :scope > .test-art');
      if (!art) continue;
      const index = shotIndex.get(shot) % shotMasks.length;
      play(art, [
        {opacity: .72, clipPath: shotMasks[index]},
        {opacity: 1, clipPath: index ? fullFrame : 'inset(0% 0% 0% 0%)'},
      ], index ? 780 : 680);
    }
  }, {threshold: .08});
  shots.forEach(shot => observer.observe(shot));

  // Older mobile browsers keep the same scroll cuts without view timelines.
  let fallbackFrame = 0;
  const fallbackActive = new Set();
  const nativeTimeline = CSS.supports('animation-timeline: view()') && CSS.supports('animation-range: entry 0% entry 100%');
  const fallbackObserver = nativeTimeline ? null : new IntersectionObserver(entries => {
    for (const entry of entries) entry.isIntersecting ? fallbackActive.add(entry.target) : fallbackActive.delete(entry.target);
    scheduleFallback();
  }, {rootMargin: '80px'});
  const clamp = n => Math.max(0, Math.min(1, n));
  function drawFallback() {
    fallbackFrame = 0;
    if (document.hidden) return;
    for (const element of fallbackActive) {
      const rect = element.getBoundingClientRect();
      const p = reduced.matches ? 1 : clamp((innerHeight - rect.top) / Math.min(innerHeight, rect.height));
      if (element === cut) {
        element.querySelectorAll('.home-cut-shutters i').forEach((shutter, i) => {
          const open = clamp((p - .04 - i * .05) / .35);
          shutter.style.transform = `scaleY(${1 - open})`;
          shutter.style.opacity = String(1 - open);
        });
        element.querySelector('path').style.strokeDashoffset = String(1 - clamp((p - .3) / .7));
      } else if (element === story) {
        const open = clamp((p - .03) / .61);
        story.querySelector('.story-art').style.clipPath = `inset(0 0 ${(1 - open) * 100}% 0)`;
        story.querySelectorAll('.story-handoff path').forEach(path => path.style.strokeDashoffset = String(1 - open));
      } else {
        element.querySelectorAll('.dossier-ribbon i').forEach((ribbon, i) => ribbon.style.transform = `scaleX(${clamp((p - i * .15) / .43)})`);
      }
    }
  }
  function scheduleFallback() {
    if (fallbackObserver && !fallbackFrame && !document.hidden) fallbackFrame = requestAnimationFrame(drawFallback);
  }
  if (fallbackObserver) {
    document.documentElement.classList.add('scroll-cut-fallback');
    [cut, story, dossier].forEach(element => fallbackObserver.observe(element));
    window.addEventListener('scroll', scheduleFallback, {passive: true});
    window.addEventListener('resize', scheduleFallback, {passive: true});
    document.addEventListener('visibilitychange', scheduleFallback);
    reduced.addEventListener('change', scheduleFallback);
  }

  reduced.addEventListener('change', () => {
    if (reduced.matches) animations.forEach(animation => animation.cancel());
  });
  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    observer.disconnect();
    fallbackObserver?.disconnect();
    cancelAnimationFrame(fallbackFrame);
    window.removeEventListener('scroll', scheduleFallback);
    window.removeEventListener('resize', scheduleFallback);
    document.removeEventListener('visibilitychange', scheduleFallback);
    opening.disconnect();
    animations.forEach(animation => animation.cancel());
  });
}
