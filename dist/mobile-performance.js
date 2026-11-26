import {mobileAssets} from './mobile-assets.js';

export function mountMobilePerformance(){
 if(!document.documentElement.classList.contains('compact-device'))return;
 const placeholder='data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/%3E';
 const watched=new WeakSet();
 const boundedPhotos='.apex-frame img,.timeline-card img,.episode-image img,.file-visual img,.helmet-photo img,.fan-poster img,.culture-photo img,.offtrack-visual img,.fun-visual img,.lap-finish-photos img,.evolution-photo>img,.lens-print img';
 const nearby=new IntersectionObserver(entries=>{
  for(const entry of entries){
   const image=entry.target;
   if(entry.isIntersecting){
    if(image.dataset.parkedSource){const source=image.dataset.parkedSource;delete image.dataset.parkedSource;image.src=source;}
   }else if(image.isConnected&&image.getAttribute('src')!==placeholder){
    image.dataset.parkedSource=image.getAttribute('src');image.src=placeholder;
   }
  }
 },{rootMargin:'1000px 160px'});
 function optimize(image){
  if(!image.isConnected)return;
  const source=image.getAttribute('src'),variant=mobileAssets[source];
  if(!variant)return;
  image.dataset.fullSource=source;
  image.decoding='async';
  if(image.dataset.parkedSource){image.dataset.parkedSource=variant;image.src=placeholder;}
  else image.src=variant;
  if(image.matches(boundedPhotos)&&!watched.has(image)){watched.add(image);nearby.observe(image);}
 }
 document.querySelectorAll('img').forEach(optimize);
 const observer=new MutationObserver(records=>{
  for(const record of records){
   if(record.type==='attributes'){optimize(record.target);continue;}
   for(const node of record.addedNodes){
    if(node.nodeType!==1)continue;
    if(node.tagName==='IMG')optimize(node);
    node.querySelectorAll('img').forEach(optimize);
   }
  }
 });
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});
 window.addEventListener('pagehide',event=>{if(!event.persisted){observer.disconnect();nearby.disconnect()}});
}
