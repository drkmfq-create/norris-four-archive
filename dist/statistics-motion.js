import {seasons} from './information.js';
export function animateStatistics(reduced){
 const chart=document.querySelector('#season-chart');
 chart.insertAdjacentHTML('afterend','<div class="season-focus" aria-label="Выбранный сезон"><div><small>НАВЕДИ НА ГОД / СЕЗОН</small><strong id="focus-year">2025</strong></div><div><small>ОЧКИ</small><strong id="focus-points">423</strong></div><div><small>ПОДИУМЫ</small><strong id="focus-podiums">18</strong></div><div><small>ПОБЕДЫ</small><strong id="focus-wins">7</strong></div></div>');
 let selected=2025;const numberAnimations=new Map();
 function show(s){if(selected===s.year)return;selected=s.year;for(const k of ['year','points','podiums','wins']){const el=document.querySelector('#focus-'+k);numberAnimations.get(el)?.cancel();el.textContent=s[k];if(!reduced.matches)numberAnimations.set(el,el.animate([{opacity:.35},{opacity:1}],{duration:220,easing:'ease-out'}));}}
 [...chart.children].forEach((button,i)=>{button.addEventListener('pointerenter',()=>show(seasons[i]));button.addEventListener('focus',()=>show(seasons[i]));});
 if(reduced.matches)return;
 const values=[...chart.querySelectorAll('strong')].map(el=>({el,value:Number(el.textContent)}));
 let animation=0;
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);const start=performance.now();values.forEach((v,i)=>{v.el.textContent='0';const bar=v.el.parentElement.querySelector('.season-bar');bar.animate([{transform:'scaleY(0)',opacity:.2},{transform:'scaleY(1)',opacity:1}],{duration:1500,delay:i*100,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'});});function frame(now){let running=false;values.forEach((v,i)=>{const t=Math.max(0,Math.min(1,(now-start-i*100)/1800));v.el.textContent=String(Math.round(v.value*(1-Math.pow(1-t,4))));if(t<1)running=true;});if(running)animation=requestAnimationFrame(frame)}animation=requestAnimationFrame(frame);}}, {threshold:.28});observer.observe(chart);
 const rows=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){rows.unobserve(e.target);const row=e.target;row.animate([{opacity:0},{opacity:1}],{duration:750,delay:Number(row.dataset.row)*65,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});}}, {threshold:.25});
 document.querySelectorAll('#season-rows tr').forEach((row,i)=>{row.dataset.row=i;rows.observe(row)});
 window.addEventListener('pagehide',()=>cancelAnimationFrame(animation));
}
