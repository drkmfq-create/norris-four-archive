import {wallArt} from './pin-wall-data.js';
export function mountAtmosphere(reduced){
 const compact=document.documentElement.classList.contains('compact-device');
 const sections=['title-fight','seasons','longread','culture-notes','garage','helmets','profile','archive','art-wall'];
 for(const [i,id]of sections.entries()){
  const section=document.getElementById(id);if(!section)continue;
  section.classList.add('has-atmosphere');
  const decor=document.createElement('div');decor.className='race-atmosphere';decor.setAttribute('aria-hidden','true');
  decor.innerHTML=`<img class="atmos-art art-a" src="/assets/${i%2?'fan-grid.webp':'fan-collage.webp'}" alt="" loading="lazy"><img class="atmos-art art-b" src="/assets/${i%2?'pinterest-poster.webp':'monster-art.webp'}" alt="" loading="lazy"><img class="atmos-track" src="/assets/race-blueprint.svg" alt="" loading="lazy"><span class="atmos-number">${id==='title-fight'?'2025':'04'}</span><span class="atmos-stripe"></span>`;
  section.prepend(decor);
  if(!compact&&(id==='longread'||id==='title-fight')){
   const art=[...wallArt.map(a=>a.src),...Array.from({length:6},(_,i)=>'/assets/supplied-art-'+(i+1)+'.webp'),'/assets/fan-grid.webp','/assets/fan-collage.webp','/assets/pinterest-poster.webp'];
   const wall=document.createElement('div');wall.className='full-art-wall';wall.setAttribute('aria-hidden','true');
   const sequence=id==='title-fight'?[...art.slice(5),...art.slice(0,5)].reverse():art;
   sequence.forEach((src,j)=>{const img=document.createElement('img');img.src=src;img.alt='';img.loading='lazy';img.style.cssText='--col:'+(j%4)+';--row:'+Math.floor(j/4)+';--tilt:'+((j*13)%29-14)+'deg';wall.append(img);});decor.append(wall);
  }
  const artFiles=[1,3,4,5,2,6];
  if(id!=='longread'&&id!=='title-fight'){
   decor.querySelector('.art-a').src=wallArt[i%wallArt.length].src;
   decor.querySelector('.art-b').src=wallArt[(i+3)%wallArt.length].src;
  }
  for(let k=0;k<3;k++){const number=artFiles[(i+k*2)%6];const artwork=document.createElement('img');artwork.className='supplied-art supplied-'+number+' collage-slot-'+k;artwork.src='/assets/supplied-art-'+number+'.webp';artwork.alt='';artwork.loading='lazy';decor.append(artwork);}
  if(id==='title-fight'){for(let j=0;j<6;j++){const img=document.createElement('img');img.className='supplied-art chapter-art supplied-'+(j+1);img.src='/assets/supplied-art-'+(j+1)+'.webp';img.alt='';img.loading='lazy';img.style.top=(12+j*15)+'%';img.style.setProperty('--art-tilt',(j%2?12:-12)+'deg');decor.append(img);}}
  decor.insertAdjacentHTML('beforeend',`<img class="race-sticker sticker-badge" src="/assets/sticker-ln4.svg" alt="" loading="lazy"><img class="race-sticker sticker-ticket" src="/assets/sticker-ticket.svg" alt="" loading="lazy"><img class="race-sticker sticker-smile" src="/assets/sticker-smile.svg" alt="" loading="lazy">`);
  if(id==='title-fight'){
   for(let j=0;j<4;j++){const art=document.createElement('img');art.className='atmos-art art-echo';art.src='/assets/'+(j%2?'fan-grid.webp':'fan-collage.webp');art.alt='';art.loading='lazy';art.style.top=(22+j*21)+'%';art.style.setProperty('--art-angle',(j%2?9:-8)+'deg');decor.append(art);}
  }
  if(!compact&&!reduced.matches&&typeof ViewTimeline!=='undefined'){
   decor.querySelectorAll('.atmos-art').forEach((img,j)=>img.animate([{transform:`translateY(${j?45:-45}px) rotate(${j?10:-9}deg)`},{transform:`translateY(${j?-45:45}px) rotate(${j?4:-3}deg)`}],{timeline:new ViewTimeline({subject:section,axis:'block'}),fill:'both'}));
  }
 }
  // Backgrounds are never opened as editorial photos: use smaller decoded images.
  document.querySelectorAll('.race-atmosphere img').forEach(img=>{
   const path=img.getAttribute('src');
   if(/^\/assets\/(pin-wall-|supplied-art-|fan-|pinterest-poster|monster-art)/.test(path))img.src=path.replace('/assets/','/assets/backgrounds/').replace(/\.png$/,'.webp');
  });
  if(compact){
   document.querySelectorAll('.race-atmosphere').forEach(decor=>{
    // Keep a few bounded decals. Section-height filtered collages exhaust mobile raster memory.
    decor.classList.add('compact-atmosphere');
    const art=[...decor.querySelectorAll('.supplied-art')].slice(0,3);
    [...decor.children].forEach(child=>{if(!art.includes(child))child.remove()});
   });
  }
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('photo-arrived');io.unobserve(e.target)}}),{threshold:.15});
 document.querySelectorAll('.episode-image').forEach(p=>io.observe(p));
}
