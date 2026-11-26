// A visual chapter system. Only the visible stage is updated, only on input.
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
const photo=(src,alt)=>`<img src="/assets/${src}" alt="${alt}" loading="lazy" decoding="async">`;
const scenes=[
 {id:'contact-sheet',before:'#profile',kind:'contact',index:'01',label:'ЛИЧНОЕ ДЕЛО / В ДВИЖЕНИИ',title:'ОДИН ЛАНДО.<br><em>ТЫСЯЧИ ГРАНЕЙ.</em>',foot:'НА ТРАССЕ. ЗА КАДРОМ. МЕЖДУ ГОНКАМИ.',images:[['paddock.webp','Ландо в паддоке'],['golf.webp','Ландо играет в гольф'],['miami-celebration.webp','Празднование первой победы'],['life.webp','Ландо с камерой'],['monster-poster.jpg','Ландо вне трассы'],['britain.webp','Гонка в Сильверстоуне'],['fan-collage.webp','Фанатский коллаж'],['austria.webp','Первый подиум'],['disco.webp','Зеркальный шлем Discoball']]},
 {id:'champion-cut',before:'#title-fight',kind:'champion',index:'02',label:'Путь к первому титулу',title:'ДО ПОСЛЕДНЕГО.<br><em>ДО СВОЕГО.</em>',foot:'2025 / 24 ЭТАПА / 2 ОЧКА РАЗНИЦЫ',images:[['title-2025/04.webp','Летняя часть сезона 2025'],['title-2025/12.webp','Финал сезона 2025 в Абу-Даби'],['title-contenders.webp','Три претендента на чемпионство']]},
 {id:'helmet-vault',before:'#helmets',kind:'vault',index:'03',label:'ЦВЕТ — ЕГО ВТОРОЙ ЯЗЫК',title:'ВЫЙТИ <br><em>ЗА РАМКИ.</em>',foot:'ШЛЕМЫ / ИДЕИ / ХАРАКТЕР',images:[['chrome.webp','Хромированный шлем'],['disco.webp','Шлем Discoball'],['japan.webp','Японский дизайн шлема'],['helmets/liberty-detail.webp','Шлем Liberty Walk'],['helmets/2025-british.webp','Union Jack / Сильверстоун']]}
];

export function mountApexMotion(reduced){
 const root=document.documentElement;
 root.classList.add('apex-edition');
 const stages=[],active=new Set(),animations=new Set();let raf=0;
 const usable=()=>!reduced.matches;
 scenes.forEach(config=>{
  const section=document.createElement('section');section.className=`apex-scene apex-${config.kind}`;section.id=config.id;
  section.setAttribute('aria-labelledby',config.id+'-title');
  section.innerHTML=`<div class="apex-pin"><div class="apex-speedlines" aria-hidden="true"></div><div class="apex-scene-label"><span>${config.label}</span>${config.kind==='champion'?'':`<span>LN / ${config.index}</span>`}</div><div class="apex-giant" aria-hidden="true">${config.kind==='champion'?'2025':config.kind==='vault'?'LN⁴':'NORRIS'}</div><div class="apex-frames">${config.images.map(([src,alt],i)=>`<figure class="apex-frame" data-apex-frame="${i}">${photo(src,alt)}<figcaption>${String(i+1).padStart(2,'0')} / ${alt}</figcaption></figure>`).join('')}</div><div class="apex-caption"><span class="apex-overline">${config.kind==='champion'?'THE TITLE RUN':config.kind==='vault'?'THE HELMET LAB':'THE HUMAN SIDE'}</span><h2 id="${config.id}-title">${config.title}</h2></div><div class="apex-scene-footer"><span>${config.foot}</span><span class="apex-scroll-note">ПРОКРУТКА УПРАВЛЯЕТ СЦЕНОЙ ↓</span><span class="apex-progress"><i></i></span></div></div>`;
  document.querySelector(config.before).before(section);
  stages.push({el:section,kind:config.kind,pin:section.firstElementChild,frames:[...section.querySelectorAll('.apex-frame')],caption:section.querySelector('.apex-caption'),giant:section.querySelector('.apex-giant'),progress:section.querySelector('.apex-progress i')});
 });
 // All original copy remains available; the main page reads as a visual edit.
 document.querySelectorAll('.feature-copy').forEach(el=>{
  const paragraphs=[...el.querySelectorAll(':scope>p')];if(paragraphs.length<2)return;
  const details=document.createElement('details');details.className='apex-details';
  details.innerHTML='<summary>ПОЛНАЯ ИСТОРИЯ <span>+</span></summary><div class="apex-details-body"></div>';
  paragraphs[1].before(details);paragraphs.slice(1).forEach(p=>details.lastElementChild.append(p));
 });
 document.querySelectorAll('.fight-episode>div:last-child').forEach((el,i)=>{
  const p=el.querySelector(':scope>p');if(!p)return;
  const parts=p.textContent.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)||[p.textContent];
  if(parts.length<4)return;
  p.textContent=parts.slice(0,2).join('');
  const details=document.createElement('details');details.className='apex-details';
  details.innerHTML=`<summary>ЧТО ПРОИЗОШЛО <span>+</span></summary><div class="apex-details-body"><p></p></div>`;
  details.querySelector('p').textContent=parts.slice(2).join('');p.after(details);
  el.closest('.fight-episode').style.setProperty('--episode-n',i%3);
 });
 document.querySelectorAll('.culture-copy').forEach(el=>{
  const p=el.querySelectorAll(':scope>p');if(p.length<2)return;
  const details=document.createElement('details');details.className='apex-details';details.innerHTML='<summary>ЗА КАДРОМ <span>+</span></summary><div class="apex-details-body"></div>';p[1].before(details);details.lastElementChild.append(p[1]);
 });
 document.querySelectorAll('.apex-details').forEach(el=>el.addEventListener('toggle',()=>{
  if(el.open&&usable())play(el.lastElementChild,[{opacity:0,clipPath:'inset(0 0 100% 0)'},{opacity:1,clipPath:'inset(0)'}],420);
 }));
 // Typographic edit points for the remaining chapters.
 [['#timeline','FROM KART TO F1','ПУТЬ / 1999—2025',0],['#art-wall','OFF TRACK. ON PURPOSE.','ЗА ПРЕДЕЛАМИ ТРАССЫ',2],['#offtrack','STILL LANDO','ВСЕГДА СОБОЙ',3]].forEach(([selector,word,label,i])=>{
  const strip=document.createElement('div');strip.className='apex-strip apex-strip-'+i;strip.setAttribute('aria-hidden','true');
  strip.innerHTML=`<div>${Array.from({length:4},()=>`<span>${word} <b>✳</b> ${label} <b>↗</b> </span>`).join('')}</div>`;document.querySelector(selector).before(strip);
 });
 const sceneObserver=new IntersectionObserver(entries=>{for(const e of entries){const s=stages.find(s=>s.el===e.target);if(e.isIntersecting)active.add(s);else active.delete(s)}schedule()},{rootMargin:'150px'});
 stages.forEach(s=>sceneObserver.observe(s.el));
 const stripObserver=new IntersectionObserver(entries=>{for(const e of entries)e.target.classList.toggle('apex-running',e.isIntersecting&&!reduced.matches)});
 document.querySelectorAll('.apex-strip').forEach(el=>stripObserver.observe(el));
 function renderStage(s){
  const rect=s.el.getBoundingClientRect(),h=s.pin.clientHeight,p=usable()?clamp(-rect.top/Math.max(1,s.el.offsetHeight-h)):.52;
  s.progress.style.transform=`scaleX(${p})`;
  const open=smooth((p-.06)/.66);
  s.giant.style.transform=`translate3d(${(p-.5)*(s.kind==='contact'?-180:170)}px,0,0)`;
  s.caption.style.opacity=s.kind==='contact'?String(1-smooth((p-.55)/.23)):String(smooth(p/.15));
  if(s.kind==='contact'){
   s.frames.forEach((el,i)=>{
    const col=i%3-1,row=Math.floor(i/3)-1;
    const reveal=smooth((p-.06-Math.abs(i-4)*.024)/.55);
    const x=col*innerWidth*.32*reveal,y=row*h*(innerWidth<=900?.255:.34)*reveal;
    el.style.transform=`translate3d(${x}px,${y}px,0) rotate(${(1-reveal)*(i-4)*4}deg) scale(${i===4?3.3-2.3*open:.35+.65*reveal})`;
    el.style.opacity=i===4?'1':String(reveal);el.style.zIndex=i===4?'2':'1';
   });
  }else if(s.kind==='champion'){
   s.frames.forEach((el,i)=>{const side=i-1;el.style.transform=`translate3d(${side*(innerWidth*.31)*(1-open*.18)}px,${Math.abs(side)*(75-open*115)}px,0) rotate(${side*(13-open*8)}deg) scale(${.78+open*.22})`;const reveal=smooth((p-.04-i*.075)/.36);
    const edge=usable()?(1-reveal)*116:0;
    el.style.clipPath=`polygon(0 ${Math.max(0,edge-16)}%,100% ${edge}%,100% 100%,0 100%)`;
    el.style.opacity=usable()?String(smooth(reveal*2.7)):'1';});
   s.giant.style.opacity=String(1-.78*smooth((p-.08)/.53));
   s.caption.style.opacity=String(smooth((p-.21)/.3));
  }else{
   s.frames.forEach((el,i)=>{const side=i-2,angle=side*.64+(p-.5)*.44;el.style.transform=`translate3d(${Math.sin(angle)*innerWidth*.38}px,${Math.abs(side)*-36+Math.cos(angle)*h*.05}px,0) rotate(${side*10+(p-.5)*15}deg) scale(${1-Math.abs(side)*.13})`;el.style.opacity=String(.75+open*.25);});
  }
 }
 function frame(){raf=0;if(document.hidden)return;for(const s of active)renderStage(s)}
 function schedule(){if(!raf)raf=requestAnimationFrame(frame)}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});document.addEventListener('visibilitychange',schedule);
 function play(el,frames,duration=850){if(!usable())return;const a=el.animate(frames,{duration,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});animations.add(a);a.onfinish=a.oncancel=()=>animations.delete(a);}
 // A graphic shutter crosses the image, while text remains in document coordinates.
 const revealObserver=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;revealObserver.unobserve(e.target);const el=e.target;el.classList.add('apex-revealed');
  if(el.matches('.episode-image'))play(el,[{clipPath:'polygon(0 0,0 0,0 100%,0 100%)'},{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'}],1000);
  else if(el.matches('.culture-photo'))play(el,[{clipPath:'inset(45% 0 45% 0)'},{clipPath:'inset(0)'}],1000);
  else if(el.matches('.section-label'))play(el,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],750);
  else play(el,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],900);
 }},{threshold:.05,rootMargin:'0px 0px -20px 0px'});
 document.querySelectorAll('.episode-image,.culture-photo,.section-label,.helmets-heading h2,.art-heading h2').forEach(el=>revealObserver.observe(el));
 // Pointer motion stays on the artwork layer. No moving paragraphs or cards.
 document.querySelectorAll('.apex-pin').forEach(pin=>{
  pin.addEventListener('pointermove',e=>{if(!usable())return;const r=pin.getBoundingClientRect();pin.style.setProperty('--look-x',`${(e.clientX-r.left-r.width/2)*.018}px`);pin.style.setProperty('--look-y',`${(e.clientY-r.top-r.height/2)*.018}px`);},{passive:true});
  pin.addEventListener('pointerleave',()=>{pin.style.setProperty('--look-x','0px');pin.style.setProperty('--look-y','0px')});
 });
 const reader=document.querySelector('#reader');
 const dialogObserver=new MutationObserver(()=>{if(reader.open)play(reader,[{opacity:.4,clipPath:'inset(0 0 100% 0)'},{opacity:1,clipPath:'inset(0)'}],450)});
 dialogObserver.observe(reader,{attributes:true,attributeFilter:['open']});
 reduced.addEventListener('change',()=>{animations.forEach(a=>a.cancel());document.querySelectorAll('.apex-strip').forEach(el=>el.classList.toggle('apex-running',!reduced.matches));stages.forEach(renderStage);window.dispatchEvent(new Event('resize'))});
 stages.forEach(renderStage);schedule();
 window.addEventListener('pagehide',e=>{if(e.persisted)return;cancelAnimationFrame(raf);animations.forEach(a=>a.cancel());sceneObserver.disconnect();stripObserver.disconnect();revealObserver.disconnect();dialogObserver.disconnect()});
}
