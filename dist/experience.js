import {chapters,seasons} from './information.js';
import {createCinematicTransitions} from './cinematic-transitions.js';
import {bindVisorTouch} from './visor-touch.js';

const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const ease=n=>n*n*(3-2*n);
const mix=(a,b,t)=>a+(b-a)*t;

export function startExperience({reduced,openArticle}){
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const hero=$('.hero'),track=$('.hero-track'),portrait=$('.hero-portrait'),helmet=$('.hero-helmet');
 const cinematic=createCinematicTransitions(reduced);
 const type=$('.hero-type'),stamp=$('.hero-stamp'),scan=$('.helmet-scan'),toggle=$('.helmet-toggle');
 const phase=$$('.hero-phase>span'),timeline=$('#timeline'),rail=$('#timeline-rail'),pin=$('.timeline-pin');
 const chapterLinks=$$('.chapter-bar>a'),progress=$('.reading-progress'),back=$('.back-top');
 const chapterProgress=$('.chapter-progress'),canvas=$('#contours'),ctx=canvas.getContext('2d');
 let width=innerWidth,height=innerHeight,dpr=1,scrollTarget=scrollY,scrollNow=scrollY;
 let px=0,py=0,mx=0,my=0,inkX=0,inkY=0,lastDraw=0,headBlend=0,manual=0,raf=0;
 const narrow=()=>innerWidth<=900;
 let lastPointerAt=-9999,lastFrame=-1000,hasPainted=false;
 let needsMeasure=false,pointer=null,cursorDirty=false;
 let layout={},sections=[],heroMode='',timelineMode=0,chapterMode=-1,portraitScene=null;
 let previousRailPosition=-1,previousRailEntry=-1;
 hero.dataset.portraitState='loading';
 import('./portrait.js').then(m=>m.createPortrait(hero)).then(scene=>{portraitScene=scene;hasPainted=false;schedule()}).catch(error=>{hero.dataset.portraitState='unavailable';window.dispatchEvent(new Event('portrait-unavailable'));console.warn('3D portrait unavailable:',error.message)});
 rail.innerHTML=chapters.map((c,i)=>`<article class="timeline-card"><img src="/assets/${c.image}.webp" alt="${c.caption}" loading="lazy" decoding="async"><i class="timeline-photo-flare" aria-hidden="true"></i><span>${String(i+1).padStart(2,'0')} / ${c.label}</span><strong>${c.year}</strong><h3>${c.title}</h3><p>${c.text}</p><button data-article="${c.article}">ЧИТАТЬ ЭТУ ГЛАВУ <b>↗</b></button><small>${c.caption}</small></article>`).join('');
 $('#season-chart').innerHTML=seasons.map((s,i)=>`<button data-article="${s.article}" aria-label="Сезон ${s.year}: ${s.points} очков, место ${s.place}"><strong>${s.points}</strong><span class="season-bar" style="--bar-height:${s.points/423*76};--bar-delay:${i*55}ms"></span><small>${s.year}</small></button>`).join('');
 $('#season-rows').innerHTML=seasons.map(s=>`<tr><td><button data-article="${s.article}" aria-label="История сезона ${s.year}">${s.year} ↗</button></td><td>${s.car}</td><td>P${s.place}</td><td>${s.points}</td><td>${s.podiums}</td><td>${s.wins}</td><td><a href="https://www.formula1.com/en/results/${s.year}/drivers" target="_blank" rel="noopener" aria-label="Итоговый зачёт ${s.year} на Formula 1">F1 ↗</a></td></tr>`).join('');
 const chartObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('visible');chartObserver.unobserve(e.target)}},{threshold:.25});chartObserver.observe($('#season-chart'));
 const timelineLine=$('.timeline-line i'),timelineCounter=$('.timeline-counter'),monsters=$('.hero-monsters');
 function measure(){
  cinematic.measure();
  hasPainted=false;
  previousRailPosition=previousRailEntry=-1;
  width=canvas.clientWidth;height=canvas.clientHeight;dpr=Math.min(devicePixelRatio,document.documentElement.classList.contains('compact-device')?1:1.5);
  const canvasWidth=Math.round(width*dpr),canvasHeight=Math.round(height*dpr);
  if(canvas.width!==canvasWidth||canvas.height!==canvasHeight){
   canvas.width=canvasWidth;canvas.height=canvasHeight;lastDraw=0;
  }
  ctx?.setTransform(dpr,0,0,dpr,0,0);
  const barHeight=$('.chapter-bar').offsetHeight;
  pin.style.setProperty('--pin-top',barHeight+'px');
  pin.style.height=narrow()?'auto':Math.max(520,innerHeight-barHeight)+'px';
  const distance=Math.max(0,rail.scrollWidth-$('.timeline-window').clientWidth);
  timeline.style.height=(!narrow()&&!reduced.matches?pin.offsetHeight+distance:pin.offsetHeight)+'px';
  const y=e=>{let top=0;for(let node=e;node;node=node.offsetParent)top+=node.offsetTop;return top};
  layout={heroTrack:track.offsetHeight,heroEnd:Math.max(1,track.offsetHeight-height),timelineTop:y(timeline),barHeight,distance,cards:[...rail.children].map(el=>({el,x:el.offsetLeft-rail.offsetLeft,w:el.offsetWidth})),windowWidth:$('.timeline-window').clientWidth};
  layout.total=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  sections=chapterLinks.map(a=>({a,top:y($(a.getAttribute('href')))}));
 }
 function schedule(){
  if(!raf&&!document.hidden)raf=requestAnimationFrame(frame);
 }
 function refresh(){
  needsMeasure=true;
  schedule();
 }
 measure();
 window.addEventListener('resize',refresh,{passive:true});document.fonts.ready.then(refresh);
 const sizeObserver=new ResizeObserver(refresh);
 sizeObserver.observe($('main'));
 window.addEventListener('scroll',()=>{scrollTarget=scrollY;schedule()},{passive:true});
 const cursor=$('.cursor-dot');
 function paintPointer(event,start=false){
  const rect=hero.getBoundingClientRect();
  inkX=clamp((event.clientX-rect.left)/rect.width)*2-1;
  inkY=clamp((event.clientY-rect.top)/rect.height)*2-1;
  if(start)portraitScene?.beginStroke(inkX,inkY);
  mx=inkX;my=inkY;lastPointerAt=performance.now();hasPainted=false;schedule();
 }
 const touchSurface=document.createElement('div');
 touchSurface.className='visor-touch-surface';touchSurface.setAttribute('aria-hidden','true');hero.append(touchSurface);
 const unbindTouch=bindVisorTouch(touchSurface,{onPaint:paintPointer,isEnabled:()=>!reduced.matches,onEnd:()=>{mx=my=0;schedule()}});
 window.addEventListener('pagehide',event=>{if(!event.persisted)unbindTouch()});
 const hint=$('.hero-stage-label>span:last-child');
 const touchInput=matchMedia('(pointer:coarse)');
 function updateHint(){hint.textContent=touchInput.matches?'ВОДИ ПО ПОРТРЕТУ · ЛИСТАЙ ПО КРАЯМ':'ЖИДКИЙ ВИЗОР / ПРОВЕДИ МЫШЬЮ';}
 updateHint();touchInput.addEventListener('change',updateHint);
 window.addEventListener('pointermove',event=>{
  if(event.pointerType==='touch'||reduced.matches)return;
  const {clientX:x,clientY:y}=event;
  pointer={x,y,interactive:Boolean(event.target.closest('a,button'))};
  cursorDirty=true;
  if(hero.contains(event.target))paintPointer(event);
  else{mx=my=0;schedule();}
 },{passive:true});
 toggle.addEventListener('click',()=>{manual=headBlend>.5?0:1;if(reduced.matches){headBlend=manual;hero.classList.toggle('is-night',!!manual);toggle.setAttribute('aria-pressed',String(!!manual));hero.style.setProperty('--night',manual?'.85':'0');portraitScene?.render({blend:headBlend,exit:0,px:0,py:0,progress:0})}hasPainted=false;schedule()});
 back.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced.matches||document.documentElement.classList.contains('compact-device')?'instant':'smooth'}));
 $('.finish-restart').addEventListener('click',()=>{manual=0;headBlend=0;hasPainted=false;schedule()});
 reduced.addEventListener('change',refresh);
 const timelineReveal=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('touch-photo-ready');timelineReveal.unobserve(entry.target)}},{root:$('.timeline-window'),threshold:.15});
 [...rail.children].forEach(card=>timelineReveal.observe(card));
 $('.timeline-window').addEventListener('scroll',e=>{if(narrow()||reduced.matches){const el=e.target;const p=clamp(el.scrollLeft/Math.max(1,el.scrollWidth-el.clientWidth));$('.timeline-line i').style.width=p*100+'%';$('.timeline-counter').textContent=`${String(Math.min(6,Math.round(p*5)+1)).padStart(2,'0')} / 06`}}, {passive:true});
 // Moving focus to a chapter also moves the pinned rail. This keeps every chapter reachable by keyboard.
 rail.addEventListener('focusin',e=>{if(narrow()||reduced.matches)return;const card=e.target.closest('.timeline-card');if(!card||!e.target.matches(':focus-visible'))return;const cardX=card.offsetLeft-rail.offsetLeft;window.scrollTo({top:layout.timelineTop-layout.barHeight+Math.min(layout.distance,cardX),behavior:'instant'})});
 function drawContours(time,night){
  if(!ctx)return;
  ctx.clearRect(0,0,width,height);ctx.lineWidth=.7;ctx.strokeStyle=night>.5?'#d4ff00':'#566748';
  const t=reduced.matches?0:time*.00006,cx=width*.51+px*25,cy=height*.50+py*18;
  for(let ring=0;ring<30;ring++){
   ctx.beginPath();const r=70+ring*37;
   for(let i=0;i<=150;i++){const a=i/150*Math.PI*2;const warp=1+.13*Math.sin(a*3+t)+.065*Math.cos(a*5-t*1.7+ring*.08);const x=cx+Math.cos(a)*r*warp*(1.3+night*.1),y=cy+Math.sin(a)*r*warp*.86;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.globalAlpha=night>.5?.10:.15;ctx.stroke();
  }ctx.globalAlpha=1;
 }
 function frame(time){
  raf=0;
  if(document.hidden)return;
  const elapsed=time-lastFrame;
  const frameTime=1000/(document.documentElement.classList.contains('compact-device')?30:60);
  if(elapsed<frameTime-.5){schedule();return}
  lastFrame=time-elapsed%frameTime;
  if(needsMeasure){needsMeasure=false;scrollTarget=scrollY;measure()}
  if(cursorDirty){
   cursor.style.transform=`translate3d(${pointer.x-5}px,${pointer.y-5}px,0)`;
   cursor.classList.toggle('hover',pointer.interactive);
   cursorDirty=false;
  }
  const heroInView=scrollTarget<layout.heroTrack+100;
  const pointerActive=heroInView&&!reduced.matches&&time-lastPointerAt<780;
  const settling=heroInView&&!reduced.matches&&(Math.abs(headBlend-manual)>.001||Math.abs(px-mx)+Math.abs(py-my)>.002);
  if(pointerActive||settling)schedule();
  if(hasPainted&&scrollNow===scrollTarget&&!settling&&!pointerActive)return;
  hasPainted=true;
  const motion=!reduced.matches;
  // Native document scrolling must not compete with a second smoothing pass.
  scrollNow=scrollTarget;
  const scroll=scrollNow;
  const raw=scrollTarget;
  hero.classList.toggle('is-pinned',raw<=layout.heroEnd);hero.classList.toggle('is-past',raw>layout.heroEnd);
  const pinStart=layout.timelineTop-layout.barHeight,pinEnd=pinStart+layout.distance;
  pin.classList.toggle('is-pinned',!narrow()&&!reduced.matches&&raw>=pinStart&&raw<=pinEnd);
  pin.classList.toggle('is-past',!narrow()&&!reduced.matches&&raw>pinEnd);
  const page=clamp(scroll/layout.total);
  progress.style.width=chapterProgress.style.width=page*100+'%';back.classList.toggle('visible',scroll>innerHeight*1.5);
  let active=-1;sections.forEach((s,i)=>{if(scroll+innerHeight*.35>=s.top)active=i});
  if(active!==chapterMode){chapterMode=active;chapterLinks.forEach((a,i)=>{a.classList.toggle('active',i===active);if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
  if(heroInView){
   px=mix(px,mx,.055);py=mix(py,my,.055);
   const hp=motion?clamp(scroll/layout.heroEnd):0;
   headBlend=motion?mix(headBlend,manual,.24):headBlend;
   const night=ease(clamp((hp-.08)/.55)),exit=0;
   const helmetLift=(1-headBlend)*height*.7;
   const anchor=-50;
   if(portraitScene)portraitScene.render({blend:headBlend,exit,px,py,progress:hp,cursorX:inkX,cursorY:inkY,time,cursorActivity:manual===0&&time-lastPointerAt<650?1:0});
   if(motion){
    portrait.style.transform=`translateX(${anchor}%) translate(${px*16}px,${py*8+exit*130}px) rotate(${px*.8-exit*5}deg) scale(${1+hp*.11})`;
    portrait.style.opacity=String((1-ease(clamp((headBlend-.3)/.7)))*(1-exit));
    helmet.style.transform=`translateX(${anchor}%) translate(${px*16}px,${py*8-helmetLift+exit*130}px) rotate(${(1-headBlend)*-13+px*.8+exit*5}deg) scaleX(-1) scale(${1+hp*.11})`;
    helmet.style.opacity=String(ease(clamp(headBlend/.38))*(1-exit));
    type.style.transform=`translate(${px*-8}px,${-hp*65}px) scale(${1+hp*.045})`;type.style.opacity=String(1-exit);
    stamp.style.transform=`translate(${px*-7}px,${py*-5-hp*20}px)`;stamp.style.opacity=String(1-exit);
    hero.style.setProperty('--night',night);hero.style.setProperty('--exit',exit);
    scan.style.top=(18+headBlend*58)+'%';scan.style.opacity='0';
    hero.classList.toggle('is-night',night>.52);
   }
   const mode=hp>.78?'03 / ЕГО ИСТОРИЯ':headBlend>.65?'02 / ГОНЩИК':'01 / ЧЕЛОВЕК';
   if(mode!==heroMode){heroMode=mode;$('#hero-state').textContent=mode;phase.forEach((p,i)=>p.classList.toggle('active',i===(hp>.78?2:headBlend>.65?1:0)))}
   const wearing=headBlend>.5;toggle.setAttribute('aria-pressed',String(wearing));$('#helmet-button-label').textContent=wearing?'СНЯТЬ ШЛЕМ':'НАДЕТЬ ШЛЕМ';
   if(time-lastDraw>45&&(!reduced.matches||lastDraw===0)){drawContours(time,night);lastDraw=time}
  }
  cinematic.update(scroll,raw);
  if(!motion)return;
  if(heroInView){
   monsters?.style.setProperty('--mx',px);
   monsters?.style.setProperty('--my',py);
  }
  if(!narrow()){
   const timelineP=clamp((scroll-pinStart)/Math.max(1,layout.distance));
   const sectionEnter=clamp((scroll-layout.timelineTop+height*.85)/(height*.45));
   const position=timelineP*layout.distance;
   if(position!==previousRailPosition||sectionEnter!==previousRailEntry){
    previousRailPosition=position;previousRailEntry=sectionEnter;
    for(const card of layout.cards){
     const entry=clamp((layout.windowWidth-card.x+position)/Math.min(340,card.w));
     const center=card.x+card.w/2-position;
     const bank=clamp(Math.abs(center-layout.windowWidth/2)/(layout.windowWidth/2));
     card.el.style.setProperty('--card-reveal',ease(entry*sectionEnter));
     card.el.style.setProperty('--camera-bank',bank.toFixed(3));
    }
    rail.style.transform=`translate3d(${-position}px,0,0)`;
    timelineLine.style.width=timelineP*100+'%';
    const mode=Math.min(6,Math.round(timelineP*5)+1);
    if(mode!==timelineMode){
     timelineMode=mode;
     timelineCounter.textContent=String(mode).padStart(2,'0')+' / 06';
    }
   }
  }
 }
 schedule();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){hasPainted=false;schedule()}});
 window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);raf=0});
 window.addEventListener('pageshow',event=>{if(event.persisted)refresh()});
}
