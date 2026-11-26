const entrance = {
  fold: [
    { rotate: 'y -52deg', scale: '.72', translate: '10% 0', opacity: .4 },
    { rotate: 'y 0deg', scale: '1', translate: '0 0', opacity: 1 }
  ],
  aperture: [
    { clipPath: 'circle(7% at 50% 48%)', scale: '1.18' },
    { clipPath: 'circle(75% at 50% 48%)', scale: '1' }
  ],
  gate: [
    { clipPath: 'inset(46% 0 46%)', scale: '1.16' },
    { clipPath: 'inset(0)', scale: '1' }
  ],
  stamp: [
    { scale: '1.24', rotate: '-17deg', opacity: .25 },
    { scale: '.95', rotate: '4deg', opacity: 1, offset: .72 },
    { scale: '1', rotate: '0deg', opacity: 1 }
  ]
};

const finishPhotos = [
  ['lap-austria.webp', 'Норрис на трассе в Австрии'],
  ['title-2025/08.webp', 'Гран-при Мехико'],
  ['miami-celebration.webp', 'Первая победа Норриса в Майами'],
  ['title-2025/12.webp', 'Финал чемпионского сезона в Абу-Даби'],
  ['britain.webp', 'Гран-при Великобритании'],
  ['title-2025/01.webp', 'Норрис на Гран-при Австралии']
];

export function mountLapMotion(reduced, showReader) {
  const finish = document.createElement('section');
  finish.className = 'lap-finish';
  finish.setAttribute('aria-labelledby', 'lap-finish-title');
  finish.innerHTML = `
    <div class="lap-finish-board">
      <div class="lap-finish-checkers" aria-hidden="true"></div>
      <div class="lap-finish-photos">${finishPhotos.map(([src, alt], index) => `
        <button type="button" data-finish-photo="${index}" aria-label="Увеличить фото: ${alt}">
          <img src="/assets/${src}" alt="" loading="lazy" decoding="async">
        </button>`).join('')}</div>
      <h2 id="lap-finish-title">ДО НОВОГО<br><em>КРУГА.</em></h2>
    </div>`;
  document.querySelector('.archive-end').before(finish);
  finish.addEventListener('click', event => {
    const button = event.target.closest('[data-finish-photo]');
    if (!button) return;
    const [src, caption] = finishPhotos[Number(button.dataset.finishPhoto)];
    showReader(`<h2 id="reader-title" class="reader-title finish-photo-title">${caption}</h2>
      <img class="reader-image finish-reader-photo" src="/assets/${src}" alt="${caption}">`, button.querySelector('img'));
  });

  const chart = document.querySelector('#season-chart');
  const lights = document.createElement('div');
  lights.className = 'lap-lights';
  lights.setAttribute('aria-hidden', 'true');
  lights.innerHTML = '<i></i>'.repeat(5);
  chart.before(lights);

  const entrances = [
    ['.fan-poster > img', 'fold'],
    ['.lens-print img', 'aperture'],
    ['.fun-visual > img,.model-stage > img', 'gate'],
    ['.fun-smile,.end-mark', 'stamp']
  ];
  const animations = new Set();
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || reduced.matches || document.hidden) continue;
      const element = entry.target;
      reveal.unobserve(element);
      const animation = element.animate(entrance[element.dataset.lapEntrance], {
        duration: 920,
        easing: 'cubic-bezier(.16, 1, .3, 1)',
        fill: 'backwards'
      });
      animations.add(animation);
      animation.onfinish = animation.oncancel = () => animations.delete(animation);
    }
  }, { threshold: 0 });
  for (const [selector, name] of entrances) {
    document.querySelectorAll(selector).forEach(element => {
      element.dataset.lapEntrance = name;
      reveal.observe(element);
    });
  }

  // The ambient loops are confined to the actual visible card or stage.
  const activity = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle('lap-visible', isIntersecting);
    }
  }, { threshold: .12 });
  document.querySelectorAll('.lap-lights,.season-chart,.model-stage,.identity-board,.fun-visual,.lap-finish').forEach(element => activity.observe(element));

  const evolutionPhoto = document.querySelector('#evolution-photo');
  let photoSequence = 0;
  let photoAnimation;
  const photoChanges = new MutationObserver(async () => {
    const sequence = ++photoSequence;
    photoAnimation?.cancel();
    if (reduced.matches || document.hidden || evolutionPhoto.dataset.parkedSource) return;
    try { await evolutionPhoto.decode(); } catch { return; }
    if (sequence !== photoSequence || reduced.matches || document.hidden || evolutionPhoto.dataset.parkedSource) return;
    photoAnimation = evolutionPhoto.animate([
      { clipPath: 'polygon(0 0, 0 0, 28% 100%, 0 100%)', scale: '1.12' },
      { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', scale: '1' }
    ], { duration: 540, easing: 'cubic-bezier(.2, .7, .22, 1)' });
  });
  photoChanges.observe(evolutionPhoto, { attributes: true, attributeFilter: ['src'] });

  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    animations.forEach(animation => animation.cancel());
    photoAnimation?.cancel();
  });
  window.addEventListener('pagehide', event => {
    photoSequence++;
    photoAnimation?.cancel();
    animations.forEach(animation => animation.cancel());
    if (event.persisted) return;
    reveal.disconnect();
    activity.disconnect();
    photoChanges.disconnect();
  });
}
