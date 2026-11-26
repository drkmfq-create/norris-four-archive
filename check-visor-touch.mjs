import assert from 'node:assert/strict';
import {bindVisorTouch} from './dist/visor-touch.js';

const surface=new EventTarget(),view=new EventTarget(),captured=new Set(),strokes=[];
let endings=0,enabled=true;
surface.ownerDocument={defaultView:view};
surface.setPointerCapture=id=>captured.add(id);
surface.hasPointerCapture=id=>captured.has(id);
surface.releasePointerCapture=id=>captured.delete(id);
const dispose=bindVisorTouch(surface,{isEnabled:()=>enabled,onPaint:(event,start)=>strokes.push({start,y:event.clientY}),onEnd:()=>endings++});
function send(target,type,options={}){
 const event=new Event(type,{cancelable:true});
 Object.assign(event,{pointerId:7,pointerType:'touch',isPrimary:true,clientX:120,clientY:100,...options});
 target.dispatchEvent(event);return event;
}

assert.equal(send(surface,'pointerdown').defaultPrevented,true);
assert(captured.has(7));
assert.equal(send(surface,'pointermove',{clientY:350}).defaultPrevented,true,'Vertical painting must consume the gesture too');
assert.deepEqual(strokes,[{start:true,y:100},{start:false,y:350}]);
send(view,'pointerup');
assert.equal(endings,1);assert.equal(captured.size,0);
send(surface,'pointermove');assert.equal(strokes.length,2,'A released finger must stop painting');
send(surface,'pointerdown',{pointerType:'mouse'});
send(surface,'pointerdown',{isPrimary:false});
assert.equal(strokes.length,2,'Mouse and secondary touches must not start a stroke');
send(surface,'pointerdown');send(view,'pointercancel');
assert.equal(endings,2);assert.equal(captured.size,0);
send(surface,'pointerdown');send(view,'blur');
assert.equal(endings,3);assert.equal(captured.size,0,'Losing focus must release the stroke');
enabled=false;
assert.equal(send(surface,'pointerdown').defaultPrevented,false);
enabled=true;dispose();
send(surface,'pointerdown');assert.equal(captured.size,0,'Disposed handlers must not capture touches');
console.log('Visor gestures: vertical painting, capture/release, cancellation, mouse, multitouch and cleanup passed.');
