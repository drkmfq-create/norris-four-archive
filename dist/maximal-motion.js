// Photographs have one entrance owner. Text never inherits a moving card.
const photoEntries=[
 [{opacity:.35,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0)'}],
 [{opacity:.35,clipPath:'inset(100% 0 0 0)'},{opacity:1,clipPath:'inset(0)'}],
 [{opacity:.2,clipPath:'inset(48% 0 48% 0)'},{opacity:1,clipPath:'inset(0)'}],
 [{opacity:.35,clipPath:'inset(0 0 0 100%)'},{opacity:1,clipPath:'inset(0)'}],
 [{opacity:.4,clipPath:'polygon(0 0,0 0,0 0,0 100%)'},{opacity:1,clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'}],
 [{opacity:.2,clipPath:'inset(15% 40% 15% 40%)'},{opacity:1,clipPath:'inset(0)'}]
];
export function mountMaximalMotion(reduced){
 const main=document.querySelector('main');
 const registered=new WeakSet(),entered=new WeakSet(),running=new Map();let serial=0;
 function animate(el,frames,options={}){
  if(reduced.matches||document.hidden)return;
  running.get(el)?.cancel();
  const animation=el.animate(frames,{duration:850,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards',...options});
  running.set(el,animation);
  animation.onfinish=animation.oncancel=()=>{if(running.get(el)===animation)running.delete(el)};
 }
 const observer=new IntersectionObserver(entries=>{for(const e of entries){
  if(!e.isIntersecting||entered.has(e.target))continue;
  const el=e.target;entered.add(el);observer.unobserve(el);
  if(el.dataset.motionKind==='photo')animate(el,photoEntries[Number(el.dataset.motionIndex)%photoEntries.length]);
  else animate(el,[{opacity:0},{opacity:1}],{duration:450});
 }},{threshold:0,rootMargin:'0px 0px 70px 0px'});
 function register(el,kind){
  if(registered.has(el)||el.closest('.hero,#reader'))return;
  registered.add(el);el.dataset.motionKind=kind;el.dataset.motionIndex=serial++;observer.observe(el);
  if(kind==='photo'){
   el.classList.add('motion-photograph');
   el.addEventListener('pointerenter',()=>{if(!reduced.matches)el.classList.add('photo-is-hovered')});
   el.addEventListener('pointerleave',()=>el.classList.remove('photo-is-hovered'));
  }
 }
 function scan(scope){
  const images=scope.matches('img')?[scope]:scope.querySelectorAll('img');
  const headings=scope.matches('h1,h2,h3')?[scope]:scope.querySelectorAll('h1,h2,h3');
  images.forEach(el=>{
   // These already have their own scroll, reveal or state animation.
   if(el.closest('.apex-scene,.home-cut,.feature-visual,.fight-intro,.race-atmosphere,.story-art,.timeline-card,.culture-photo,.episode-image,.identity-board,.evolution-photo,.evolution-helmet,.lap-finish,.file-visual,.helmet-photo,.fan-poster,.lens-print,.fun-visual,.model-stage'))return;
   register(el,'photo');
  });
  headings.forEach(el=>{
   if(el.closest('.apex-scene,.reveal,#profile,.timeline-card,[data-reveal-scene],[data-fight-card],.fight-verdict,.evolution-copy,#identity-panel,.longread-title,.art-heading'))return;
   register(el,'title');
  });
 }
 scan(main);
 const mutations=new MutationObserver(records=>{for(const r of records){
  for(const node of r.removedNodes){if(node.nodeType!==1)continue;for(const el of [node,...node.querySelectorAll('[data-motion-kind]')]){observer.unobserve(el);running.get(el)?.cancel()}}
  for(const node of r.addedNodes){if(node.nodeType===1&&node.isConnected)scan(node)}
 }});
 mutations.observe(main,{subtree:true,childList:true});
 reduced.addEventListener('change',()=>{if(reduced.matches){running.forEach(a=>a.cancel());main.querySelectorAll('.photo-is-hovered').forEach(el=>el.classList.remove('photo-is-hovered'))}});
 window.addEventListener('pagehide',event=>{if(event.persisted)return;observer.disconnect();mutations.disconnect();running.forEach(a=>a.cancel())});
}
