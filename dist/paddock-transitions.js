const chapterPictures = {
  '#profile': ['paddock.webp', 'Ландо в паддоке', 'ЛИЧНОЕ ДЕЛО'],
  '#timeline': ['archive/karting.webp', 'Первые занятия картингом', 'ОТ КАРТИНГА ДО F1'],
  '#longread': ['lap-austria.webp', 'Гран-при Австрии', 'ГОНКИ КРУПНЫМ ПЛАНОМ'],
  '#title-fight': ['title-2025/12.webp', 'Финал сезона в Абу-Даби', 'ЧЕМПИОНСКИЙ СЕЗОН'],
  '#seasons': ['title-contenders.webp', 'Три претендента на титул', 'РЕЗУЛЬТАТЫ ПО ГОДАМ'],
  '#archive': ['miami-celebration.webp', 'Победа в Майами', 'ИСТОРИИ С ТРАССЫ'],
  '#art-wall': ['pinterest-poster.webp', 'Фанатский постер', 'ПОСТЕРЫ И КОЛЛАЖИ'],
  '#lando-world': ['golf.webp', 'Ландо играет в гольф', 'ПО ТУ СТОРОНУ ВИЗОРА'],
  '#garage': ['britain.webp', 'McLaren на Гран-при Великобритании', 'MCL39 / MCLAREN'],
  '#helmets': ['japan.webp', 'Японский дизайн шлема', 'КОЛЛЕКЦИЯ ШЛЕМОВ'],
  '#offtrack': ['life.webp', 'Ландо с камерой', 'МЕЖДУ ГОНКАМИ']
};

export function mountChapterMenu(nav, reduced) {
  const links = [...nav.querySelectorAll('a')];
  const list = document.createElement('div');
  list.className = 'chapter-menu-links';
  links.forEach((link, index) => {
    link.style.setProperty('--menu-order', index);
    list.append(link);
  });

  const preview = document.createElement('div');
  preview.className = 'chapter-menu-preview';
  preview.setAttribute('aria-hidden', 'true');
  preview.innerHTML = '<div class="chapter-menu-mat"></div><div class="chapter-menu-credit"><span></span><b></b></div>';
  nav.append(list, preview);
  nav.classList.add('chapter-menu');

  const wide = matchMedia('(min-width: 760px)');
  const mat = preview.querySelector('.chapter-menu-mat');
  const caption = preview.querySelector('.chapter-menu-credit span');
  const section = preview.querySelector('.chapter-menu-credit b');
  let selected;
  let shown;
  let request = 0;
  let reveal;

  async function select(link) {
    if (!link || !nav.classList.contains('open')) return;
    const picture = chapterPictures[link.hash];
    if (!picture || link === selected) return;
    selected?.classList.remove('chapter-menu-current');
    link.classList.add('chapter-menu-current');
    selected = link;
    if (!wide.matches) return;

    const [src, name, label] = picture;
    const index = ++request;
    const image = new Image();
    image.src = '/assets/' + src;
    image.alt = '';
    try { await image.decode(); } catch { return; }
    if (request !== index || !nav.classList.contains('open')) return;

    reveal?.cancel();
    if (shown) mat.replaceChildren(shown);
    const previous = shown;
    shown = image;
    mat.append(image);
    caption.textContent = label;
    section.textContent = name;
    if (reduced.matches) {
      previous?.remove();
      return;
    }
    reveal = image.animate([
      { clipPath: 'polygon(0 0, 6% 0, 0 100%, 0 100%)', transform: 'scale(1.16) translateX(-5%)' },
      { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', transform: 'scale(1)' }
    ], {duration: 500, easing: 'cubic-bezier(.19, 1, .27, 1)'});
    reveal.onfinish = () => previous?.remove();
  }

  nav.addEventListener('pointerover', event => {
    if (event.pointerType !== 'touch') select(event.target.closest('a'));
  }, {passive: true});
  nav.addEventListener('focusin', event => select(event.target.closest('a')));
  wide.addEventListener('change', () => {
    const current = selected;
    selected = null;
    select(current);
  });
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    reveal?.cancel();
    if (shown) mat.replaceChildren(shown);
  });
  return {
    open() {
      select(links[0]);
      links[0].focus({preventScroll: true});
    },
    close() {
      request++;
      reveal?.cancel();
      if (shown) mat.replaceChildren(shown);
      selected?.classList.remove('chapter-menu-current');
      selected = null;
    }
  };
}

export function createPhotoTransition(reader, reduced) {
  let flight;
  let revision = 0;

  function cancel() {
    revision++;
    if (!flight) return;
    flight.animation.cancel();
    flight.layer.remove();
    flight.destination.classList.remove('picture-in-transit');
    flight = null;
  }

  function capture(source) {
    if (reader.open || reduced.matches || !source?.complete || !source.naturalWidth || !HTMLElement.prototype.showPopover) return;
    const rect = source.getBoundingClientRect();
    if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= innerHeight) return;
    return {rect, url: source.currentSrc, position: getComputedStyle(source).objectPosition};
  }

  async function play(snapshot) {
    cancel();
    if (!snapshot) return;
    const destination = reader.querySelector('.reader-image,.helmet-detail-photo img,.personal-reader-photo');
    if (!destination) return;
    const id = revision;
    try { await destination.decode(); } catch { return; }
    if (id !== revision || !reader.open || reduced.matches || !destination.isConnected) return;

    const end = destination.getBoundingClientRect();
    if (!end.width || !end.height || end.top >= innerHeight || end.bottom <= 0) return;
    const {rect: start} = snapshot;
    const layer = document.createElement('div');
    layer.className = 'picture-flight';
    layer.popover = 'manual';
    layer.setAttribute('aria-hidden', 'true');
    layer.inert = true;
    const image = new Image();
    image.src = snapshot.url;
    image.alt = '';
    image.style.objectPosition = snapshot.position;
    if (getComputedStyle(destination).objectFit === 'contain') image.style.objectFit = 'contain';
    layer.append(image);
    Object.assign(layer.style, {left: end.left+'px', top: end.top+'px', width: end.width+'px', height: end.height+'px'});
    reader.append(layer);
    layer.showPopover();
    destination.classList.add('picture-in-transit');
    const animation = layer.animate([
      {transform: `translate(${start.left-end.left}px,${start.top-end.top}px) scale(${start.width/end.width},${start.height/end.height})`, borderRadius:'5px'},
      {transform: 'translate(0,0) scale(1,1)', borderRadius:'0px'}
    ], {duration: 540, easing: 'cubic-bezier(.2,.85,.25,1)', fill: 'both'});
    flight = {layer, destination, animation};
    animation.onfinish = cancel;
  }

  reader.addEventListener('close', cancel);
  window.addEventListener('resize', cancel, {passive: true});
  window.addEventListener('pagehide', cancel);
  reduced.addEventListener('change', cancel);
  return {capture, play};
}
