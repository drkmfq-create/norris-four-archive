// A touch stroke stays on the portrait until release, including outside the surface.
export function bindVisorTouch(surface,{onPaint,onEnd,isEnabled}){
 let pointerId=null;
 const view=surface.ownerDocument.defaultView;
 function down(event){
  if(event.pointerType!=='touch'||event.isPrimary===false||pointerId!==null||!isEnabled())return;
  if(event.cancelable)event.preventDefault();
  pointerId=event.pointerId;
  surface.setPointerCapture(pointerId);
  onPaint(event,true);
 }
 function move(event){
  if(event.pointerId!==pointerId||event.pointerType!=='touch')return;
  if(event.cancelable)event.preventDefault();
  onPaint(event,false);
 }
 function end(event){
  if(pointerId===null||(event.type!=='blur'&&event.pointerId!==pointerId))return;
  const released=pointerId;pointerId=null;
  if(surface.hasPointerCapture(released))surface.releasePointerCapture(released);
  onEnd();
 }
 surface.addEventListener('pointerdown',down,{passive:false});
 surface.addEventListener('pointermove',move,{passive:false});
 surface.addEventListener('lostpointercapture',end);
 view.addEventListener('pointerup',end,{passive:true});
 view.addEventListener('pointercancel',end,{passive:true});
 view.addEventListener('blur',end);
 return ()=>{
  end({type:'blur'});
  surface.removeEventListener('pointerdown',down);
  surface.removeEventListener('pointermove',move);
  surface.removeEventListener('lostpointercapture',end);
  view.removeEventListener('pointerup',end);
  view.removeEventListener('pointercancel',end);
  view.removeEventListener('blur',end);
 };
}
