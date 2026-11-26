import {mountApexMotion} from './apex-motion.js';
import {mountPersonalChapters} from './personal-chapters.js';
import {archivePhotos} from './archive-photos.js';
import {mountTitleFight} from './title-fight.js';
import {features,mountEditorial} from './editorial.js';
import {mountHelmetGallery} from './helmet-gallery.js';
import {articles as baseArticles,categories,helmets,machines} from './data.js';
import {extraArticles,articleDetails} from './information.js';
import {startExperience} from './experience.js';
import {mountChapterMenu,createPhotoTransition} from './paddock-transitions.js';
import {mountHomeMotion} from './home-motion.js';
import {mountMobilePerformance} from './mobile-performance.js';
const articles=[...baseArticles,...extraArticles].sort((a,b)=>a.year-b.year);
for(const a of articles){if(articleDetails[a.id])Object.assign(a,articleDetails[a.id]);a.cover=archivePhotos[a.id];}
for(const f of features){const a=articles.find(a=>a.id===f.article);if(a)a.sections=[...(a.sections||[]),...f.paragraphs.map((text,i)=>({title:i===0?f.title.replaceAll('<br>',' '):'Продолжение истории',text}))];}

document.documentElement.classList.add('js');
mountMobilePerformance();
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asset=name=>`/assets/${name}.webp`;
let currentFilter='all',currentYear='all',limit=10,lastFocus=null;
const storyCount=n=>`${n} ${n%100>=11&&n%100<=14?'МАТЕРИАЛОВ':n%10===1?'МАТЕРИАЛ':n%10>=2&&n%10<=4?'МАТЕРИАЛА':'МАТЕРИАЛОВ'}`;
const reader=$('#reader');
const photoTransition=createPhotoTransition(reader,reduced);
const loader=$('.loader');
const revealLoader=()=>loader.classList.add('done');
window.addEventListener('portrait-ready',revealLoader,{once:true});
window.addEventListener('portrait-unavailable',revealLoader,{once:true});
// Never trap the information archive behind an unavailable GPU or slow request.
const startupFallback=setTimeout(revealLoader,8000);
window.addEventListener('portrait-ready',()=>clearTimeout(startupFallback),{once:true});
window.addEventListener('pageshow',event=>{if(event.persisted)revealLoader()});

// Content is kept separate from the animation layer: searching never waits for a scene.
$('#archive-total').textContent=`${storyCount(articles.length)} / 1999—2026`;
const years=[...new Set(articles.map(a=>a.year))].sort((a,b)=>a-b);
$('#year').insertAdjacentHTML('beforeend',years.map(y=>`<option value="${y}">${y}</option>`).join(''));
function renderArchive(){
 const query=$('#search').value.trim().toLocaleLowerCase('ru');
 let found=articles.filter(a=>(currentFilter==='all'||a.category===currentFilter)&&(currentYear==='all'||String(a.year)===currentYear)&&`${a.title} ${a.subtitle} ${a.year} ${a.body.join(' ')} ${(a.sections||[]).map(s=>s.title+' '+s.text).join(' ')}`.toLocaleLowerCase('ru').includes(query));
 if($('#sort-order').value==='new')found=found.toReversed();
 $('#archive-list').innerHTML=found.length?found.slice(0,limit).map((a,i)=>`<button class="archive-row archive-file" data-article="${a.id}" style="--file-index:${i%3}"><span class="file-top"><span>ДЕЛО / ${String(articles.indexOf(a)+1).padStart(3,'0')}</span><span>${categories[a.category]} ↗</span></span><span class="file-visual has-image"><img src="${a.cover.src}" alt="${escape(a.cover.caption)}" loading="lazy"><b>${a.year}</b></span><span class="file-photo-note">${escape(a.cover.caption)}</span><span class="file-copy"><span class="row-title">${escape(a.title)}<small>${escape(a.subtitle)}</small></span><span class="file-excerpt">${escape(a.body[0])}</span><span class="file-bottom"><span>${Math.max(1,Math.ceil((a.body.join(' ')+(a.sections||[]).map(s=>s.text).join(' ')).split(/\s+/).length/180))} МИН ЧТЕНИЯ</span><b>ОТКРЫТЬ ДЕЛО ↗</b></span></span></button>`).join(''):'<p class="empty">Таких историй пока нет. Попробуй другой запрос или выбери все годы.</p>';
 $('#show-more').hidden=found.length<=limit;
 $('#show-more').style.display=found.length<=limit?'none':'flex';
 $('#archive-total').textContent=`${storyCount(found.length)} / 1999—2026`;
}
renderArchive();
$('.archive-search').addEventListener('submit',e=>e.preventDefault());
$('#search').addEventListener('input',()=>{limit=8;renderArchive()});
$('#year').addEventListener('change',e=>{currentYear=e.target.value;limit=8;renderArchive()});
$$('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
 currentFilter=button.dataset.filter;limit=8;
 $$('[data-filter]').forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});renderArchive();
}));
$('#show-more').addEventListener('click',()=>{limit+=8;renderArchive()});

function showReader(content,sourcePhoto){
 const snapshot=photoTransition.capture(sourcePhoto);
 if(!reader.open)lastFocus=document.activeElement;
 $('#reader-content').innerHTML=content;
 if(!reader.open)reader.showModal();
 reader.scrollTop=0;
 document.body.classList.add('locked');
 $('.reader-close').focus({preventScroll:true});
 photoTransition.play(snapshot);
}
function openArticle(id,sourcePhoto){
 const a=articles.find(a=>a.id===id);if(!a)return;
 const index=articles.indexOf(a),next=articles[(index+1)%articles.length];
 showReader(`<div class="reader-meta">${a.year} / ${categories[a.category]}</div><h2 id="reader-title" class="reader-title">${escape(a.title)}</h2>${a.cover?`<img class="reader-image" src="${a.cover.src}" alt="${escape(a.cover.caption)}"><p class="reader-photo-credit">${escape(a.cover.caption)} · <a href="${a.cover.source}" target="_blank" rel="noopener">Фото: ${escape(a.cover.credit)} ↗</a></p>`:''}${a.sections?.length?`<nav class="reader-toc" aria-label="В этой статье"><span>В ЭТОЙ СТАТЬЕ</span>${a.sections.map((s,i)=>`<a href="#article-part-${i}">${escape(s.title)} ↘</a>`).join('')}</nav>`:''}<div class="reader-body">${a.body.map(p=>`<p>${escape(p)}</p>`).join('')}${(a.sections||[]).map((s,i)=>`<section class="article-part" id="article-part-${i}"><h3>${escape(s.title)}</h3><p>${escape(s.text)}</p></section>`).join('')}</div><div class="reader-source">Источник: <a href="${a.source}" target="_blank" rel="noopener">${escape(a.sourceName)} ↗</a>${a.additionalSource?` · <a href="${a.additionalSource}" target="_blank" rel="noopener">Дополнительный источник ↗</a>`:''}${a.imageNote?`<br>${escape(a.imageNote)}`:''}</div><button class="reader-next" data-article="${next.id}">ДАЛЬШЕ: ${escape(next.title)} <span>→</span></button>`,sourcePhoto);
}
function closeReader(){reader.close()}
$('.reader-close').addEventListener('click',closeReader);
reader.addEventListener('close',()=>{document.body.classList.remove('locked');if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})});
reader.addEventListener('click',e=>{if(e.target===reader){const r=reader.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeReader()}});
document.addEventListener('click',e=>{
 const article=e.target.closest('[data-article]');if(article)openArticle(article.dataset.article,article.querySelector('img'));
 const machine=e.target.closest('[data-machine]');if(machine){const m=machines[machine.dataset.machine];showReader(`<div class="reader-meta">ИНЖЕНЕРИЯ СКОРОСТИ / McLAREN</div><h2 id="reader-title" class="reader-title">${m.title}</h2><div class="reader-body"><p>${m.body}</p></div><div class="reader-source">Источник: <a href="${m.source}" target="_blank" rel="noopener">McLaren / Formula 1 ↗</a></div>`)}
 const helmet=e.target.closest('[data-helmet]');if(helmet){const h=helmets[Number(helmet.dataset.helmet)];showReader(`<div class="reader-meta">КОЛЛЕКЦИЯ ШЛЕМОВ / ${h.year}</div><h2 id="reader-title" class="reader-title">${h.name}</h2><img class="reader-image reader-helmet" src="${asset(h.image)}" alt="Шлем ${h.name}, ${h.year}"><div class="reader-body"><p>${h.text}</p></div><div class="reader-source">Название, год и фотография: <a href="https://landonorris.com/" target="_blank" rel="noopener">LandoNorris.com ↗</a></div>`)}
});
mountHelmetGallery({showReader,escape});
$('#sources').addEventListener('click',()=>{
 const sourceMap=new Map(articles.map(a=>[a.source,a.sourceName]));
 showReader(`<div class="reader-meta">О ПРОЕКТЕ / РЕДАКЦИОННЫЕ ПРИНЦИПЫ</div><h2 id="reader-title" class="reader-title">За каждой историей — источник.</h2><div class="reader-body"><p>Это независимый фанатский архив, а не официальный сайт Ландо Норриса. Тексты подготовлены по публичным материалам McLaren, Formula 1 и FIA. В каждой статье есть ссылка на первоисточник.</p><p>Фотографии и изображения шлемов собраны из официальных галерей и Pinterest для частного дизайн-предпросмотра. Фан-арты в фоновых коллажах найдены в Pinterest; авторство не присваивается этому архиву. Ссылки на изображения сохранены в перечне источников проекта. Права принадлежат их владельцам; разрешение на публичное переиспользование не заявляется.</p><p>Фронтальный портрет и геометрия вступительного шлема: материалы официального сайта Ландо / OFF+BRAND. Собственная постановка сцены, света и анимаций; Three.js (MIT). 3D-модель MCL39: shunqi, просмотр через Sketchfab. Модель загружается только после нажатия кнопки. Шрифты: Oswald и Golos Text.</p><p>Архив содержит основные этапы биографии и карьеры. Он не претендует на полный перечень всех событий частной жизни. Данные сезона 2026 не представлены как обновляемая статистика.</p><ul class="sources-list">${[...sourceMap].map(([url,name])=>`<li><a href="${url}" target="_blank" rel="noopener">${escape(name)} ↗</a></li>`).join('')}</ul></div>`);
});

const menu=$('.menu-toggle'),nav=$('#navigation');
const chapterMenu=mountChapterMenu(nav,reduced);
function toggleMenu(open,restoreFocus=true){
 menu.setAttribute('aria-expanded',String(open));
 menu.querySelector('span').textContent=open?'ЗАКРЫТЬ':'МЕНЮ';
 nav.classList.toggle('open',open);nav.inert=!open;
 document.body.classList.toggle('locked',open);
 if(open)chapterMenu.open();
 else{
  chapterMenu.close();
  if(restoreFocus)menu.focus({preventScroll:true});
 }
}
menu.addEventListener('click',()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true'));
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',event=>{
 if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 const chapter=document.getElementById(link.hash.slice(1));
 if(!chapter)return;
 event.preventDefault();
 toggleMenu(false,false);
 if(location.hash!==link.hash)history.pushState(null,'',link.hash);
 // Long jumps should not render every intervening scroll scene.
 chapter.scrollIntoView({behavior:'instant',block:'start'});
 if(!chapter.hasAttribute('tabindex'))chapter.tabIndex=-1;
 chapter.focus({preventScroll:true});
}));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open'))toggleMenu(false);
 if(e.key==='Tab'&&nav.classList.contains('open')){const nodes=[menu,...nav.querySelectorAll('a')],i=nodes.indexOf(document.activeElement);if(e.shiftKey&&i===0){e.preventDefault();nodes.at(-1).focus()}else if(!e.shiftKey&&i===nodes.length-1){e.preventDefault();menu.focus()}}
});
$('.search-toggle').addEventListener('click',()=>{if(nav.classList.contains('open'))toggleMenu(false);$('#archive').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});$('#search').focus({preventScroll:true})});

$('#load-model').addEventListener('click',()=>{
 const stage=$('#model-stage'),status=$('.model-status');
 const frame=document.createElement('iframe');
 frame.title='McLaren MCL39 — интерактивная 3D-модель от shunqi';
 frame.allow='fullscreen; xr-spatial-tracking';frame.allowFullscreen=true;
 frame.src='https://sketchfab.com/models/c6194270002b401bb25be7e35ab56e34/embed?autostart=1&ui_theme=dark&dnt=1';
 status.textContent='Загружается внешний 3D-просмотрщик. Если модель не появилась, открой исходную модель по ссылке выше.';
 frame.addEventListener('load',()=>{status.textContent='3D-просмотрщик загружен. Для вращения перетаскивай мышью; для приближения используй колесо. Если сервис недоступен, открой исходную модель.'});
 stage.append(frame);$('#load-model').remove();
});

const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});
$$('.reveal').forEach(e=>observer.observe(e));

mountEditorial();
mountPersonalChapters({showReader});
mountTitleFight(reduced);
mountApexMotion(reduced);
mountHomeMotion(reduced);
startExperience({articles,reduced,openArticle});
import('./motion.js').then(m=>m.mountMotion(reduced,showReader));

$('#sort-order').addEventListener('change',()=>{limit=10;renderArchive()});
$('#reset-filters').addEventListener('click',()=>{currentFilter='all';currentYear='all';limit=10;$('#search').value='';$('#year').value='all';$('#sort-order').value='old';$$('[data-filter]').forEach(b=>{const on=b.dataset.filter==='all';b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});renderArchive()});
$$('[data-query]').forEach(b=>b.addEventListener('click',()=>{$('#reset-filters').click();$('#search').value=b.dataset.query;renderArchive()}));
reader.addEventListener('click',e=>{const a=e.target.closest('.reader-toc a');if(a){e.preventDefault();reader.querySelector(a.getAttribute('href')).scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'})}});
