import {mountAtmosphere} from './race-atmosphere.js';
import {animateStatistics} from './statistics-motion.js';
import {mountMaximalMotion} from './maximal-motion.js';
import {mountLapMotion} from './lap-motion.js';
export function mountMotion(reduced,showReader){
 animateStatistics(reduced);
 mountAtmosphere(reduced);
 mountLapMotion(reduced,showReader);
 mountMaximalMotion(reduced);
 const activity=new IntersectionObserver(entries=>{for(const e of entries)e.target.classList.toggle('motion-active',e.isIntersecting)},{rootMargin:'120px'});
 document.querySelectorAll('.has-atmosphere').forEach(section=>activity.observe(section));
 const artworkActivity=new IntersectionObserver(entries=>{for(const e of entries)e.target.classList.toggle('decor-in-view',e.isIntersecting)},{rootMargin:'80px'});
 document.querySelectorAll('.full-art-wall img,.supplied-art').forEach(img=>artworkActivity.observe(img));
 const scenes=[...document.querySelectorAll('[data-reveal-scene]')];
 const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('scene-visible');observer.unobserve(e.target)}},{threshold:.12});
 scenes.forEach(s=>observer.observe(s));
 // Native ScrollTimeline: compositor-driven photography, no competing scroll library.
 if(!document.documentElement.classList.contains('compact-device')&&!reduced.matches&&typeof ViewTimeline!=='undefined'){
  document.querySelectorAll('.feature-visual>img').forEach(img=>{
   img.animate([{transform:'scale(1.14) translateY(-3%)'},{transform:'scale(1.05) translateY(3%)'}],{timeline:new ViewTimeline({subject:img.parentElement,axis:'block'}),fill:'both'});
  });
  document.querySelector('.culture-symbol').animate([{transform:'rotate(-60deg)'},{transform:'rotate(120deg)'}],{timeline:new ViewTimeline({subject:document.querySelector('#culture-notes'),axis:'block'}),fill:'both'});
  document.querySelectorAll('.story-art>img').forEach((img,i)=>img.animate([{transform:`translateY(${80+i*20}px) rotate(${i%2?12:-12}deg)`},{transform:`translateY(${-90-i*25}px) rotate(${i%2?-4:6}deg)`}],{timeline:new ViewTimeline({subject:document.querySelector('#story'),axis:'block'}),fill:'both'}));
 }
 document.querySelectorAll('.fan-poster').forEach((poster,index)=>{
  const resting=[-5,3,-2,4][index];let rx=0,ry=0,tx=0,ty=0,raf=0,inside=false;
  function frame(){rx+=(tx-rx)*.12;ry+=(ty-ry)*.12;poster.style.transform=`rotate(${resting*(1-Math.min(1,Math.abs(rx+ry)*.15))}deg) rotateX(${rx}deg) rotateY(${ry}deg) translateY(${inside?-12:0}px)`;if(Math.abs(rx-tx)+Math.abs(ry-ty)>.02)raf=requestAnimationFrame(frame);else raf=0;}
  const update=()=>{if(!raf&&!reduced.matches)raf=requestAnimationFrame(frame)};
  poster.addEventListener('pointermove',e=>{if(reduced.matches)return;const r=poster.getBoundingClientRect();tx=-(e.clientY-r.top-r.height/2)/r.height*15;ty=(e.clientX-r.left-r.width/2)/r.width*17;inside=true;update()});
  poster.addEventListener('pointerleave',()=>{tx=ty=0;inside=false;update()});
  poster.addEventListener('focus',()=>{inside=true;ty=5;update()});poster.addEventListener('blur',()=>{inside=false;tx=ty=0;update()});
 });
}
