import * as THREE from 'three';

// The reveal follows fluid velocity, rather than a painted opacity stamp.
export function createInkField(renderer){
 const targets=[];
 function target(type=THREE.HalfFloatType){const t=new THREE.WebGLRenderTarget(160,90,{type,depthBuffer:false,stencilBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});targets.push(t);return t;}
 let velocity=target(),nextVelocity=target(),pressure=target(),nextPressure=target();
 const divergence=target(),mask=target(THREE.UnsignedByteType);
 const scene=new THREE.Scene(),camera=new THREE.Camera(),geometry=new THREE.PlaneGeometry(2,2);
 const uniforms={field:{value:null},pressure:{value:null},divergence:{value:null},texel:{value:new THREE.Vector2(1/160,1/90)},aspect:{value:1},dt:{value:1/60},clock:{value:0},pointer:{value:new THREE.Vector2(.5,.5)},from:{value:new THREE.Vector2(.5,.5)},force:{value:new THREE.Vector2()},pace:{value:0}};
 const common=`precision highp float; varying vec2 uvField;
 uniform sampler2D field,pressure,divergence;uniform vec2 texel,pointer,from,force;
 uniform float aspect,dt,clock,pace;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 vec2 velocityAt(vec2 p){return texture2D(field,clamp(p,texel,1.-texel)).xy;}
 `;
 const make=fragment=>new THREE.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:'varying vec2 uvField;void main(){uvField=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:common+fragment});
 const advect=make(`void main(){
  vec2 v=velocityAt(uvField),back=uvField-v*dt*.22;
  vec2 transported=velocityAt(back);
  vec2 corrected=transported+.5*(v-velocityAt(back+transported*dt*.22));
  vec2 lo=min(v,transported)-.03,hi=max(v,transported)+.03;
  v=clamp(corrected,lo,hi)*pow(.87,dt*60.);
  vec2 scale=vec2(aspect,1.),a=from*scale,b=pointer*scale,p=uvField*scale,ab=b-a;
  float along=clamp(dot(p-a,ab)/max(dot(ab,ab),.000001),0.,1.);
  float radius=mix(.04,.075,smoothstep(.05,2.5,pace));
  float wobble=(noise(p*18.+clock*.4)-.5)*radius*.35;
  float d=max(0.,length(p-mix(a,b,along))+wobble);
  float influence=exp(-d*d/(radius*radius));
  vec2 swirl=vec2(noise(p*12.+clock*.2),noise(p*12.+17.-clock*.2))-.5;
  v+=(force+swirl*min(pace,.8)*.3)*influence;
  gl_FragColor=vec4(clamp(v,vec2(-4.),vec2(4.)),0.,1.);
 }`);
 const calculateDivergence=make(`void main(){
  float l=velocityAt(uvField-vec2(texel.x,0)).x,r=velocityAt(uvField+vec2(texel.x,0)).x;
  float b=velocityAt(uvField-vec2(0,texel.y)).y,t=velocityAt(uvField+vec2(0,texel.y)).y;
  gl_FragColor=vec4(.5*(r-l+t-b),0.,0.,1.);
 }`);
 const solvePressure=make(`void main(){
  float l=texture2D(pressure,uvField-vec2(texel.x,0)).r,r=texture2D(pressure,uvField+vec2(texel.x,0)).r;
  float b=texture2D(pressure,uvField-vec2(0,texel.y)).r,t=texture2D(pressure,uvField+vec2(0,texel.y)).r;
  gl_FragColor=vec4((l+r+b+t-texture2D(divergence,uvField).r)*.25,0.,0.,1.);
 }`);
 const project=make(`void main(){
  float l=texture2D(pressure,uvField-vec2(texel.x,0)).r,r=texture2D(pressure,uvField+vec2(texel.x,0)).r;
  float b=texture2D(pressure,uvField-vec2(0,texel.y)).r,t=texture2D(pressure,uvField+vec2(0,texel.y)).r;
  gl_FragColor=vec4(velocityAt(uvField)-.5*vec2(r-l,t-b),0.,1.);
 }`);
 const contour=make(`void main(){
  float energy=length(velocityAt(uvField)*vec2(aspect,1.));
  float edge=noise(uvField*vec2(aspect,1.)*25.+clock*.13)*.025;
  float threshold=.0675+edge;
  float aa=max(fwidth(energy)*1.2,.0025);
  float reveal=smoothstep(threshold-aa,threshold+aa,energy);
  gl_FragColor=vec4(vec3(reveal),1.);
 }`);
 const materials=[advect,calculateDivergence,solvePressure,project,contour];
 const plane=new THREE.Mesh(geometry,advect);plane.frustumCulled=false;scene.add(plane);
 let lastTime=0,lastX=.5,lastY=.5,lastInput=-10000,sleeping=true;
 function pass(material,destination){plane.material=material;renderer.setRenderTarget(destination);renderer.render(scene,camera);}
 function clear(){const saved=renderer.getRenderTarget();for(const t of targets){renderer.setRenderTarget(t);renderer.clear();}renderer.setRenderTarget(saved);sleeping=true;}
 clear();
 return {
  resize(w,h){
   const height=Math.max(96,Math.round(h*.16)),width=Math.max(160,Math.round(w*.16));
   for(const t of targets)if(t!==mask)t.setSize(width,height);
   const scale=Math.min(devicePixelRatio,1.25,1920/w,1080/h);
   mask.setSize(Math.round(w*scale),Math.round(h*scale));
   uniforms.texel.value.set(1/width,1/height);uniforms.aspect.value=w/h;clear();
  },
  update(x,y,active,time){
   const dt=Math.max(1/240,Math.min(.04,(time-lastTime)/1000));lastTime=time;
   const dx=x-lastX,dy=y-lastY,speed=Math.hypot(dx*uniforms.aspect.value,dy)/dt;
   const moving=active>0&&speed>.015;
   uniforms.from.value.set(lastX,lastY);uniforms.pointer.value.set(x,y);lastX=x;lastY=y;
   if(moving){lastInput=time;sleeping=false;}
   if(sleeping)return mask.texture;
   if(time-lastInput>650){clear();return mask.texture;}
   uniforms.dt.value=dt;uniforms.clock.value=time/1000;uniforms.pace.value=moving?speed:0;
   const impulse=moving?Math.max(.85,Math.min(1.8,speed*.65))/Math.max(speed,.001):0;
   uniforms.force.value.set(dx/dt*impulse,dy/dt*impulse);
   const saved=renderer.getRenderTarget();
   uniforms.field.value=velocity.texture;pass(advect,nextVelocity);[velocity,nextVelocity]=[nextVelocity,velocity];
   uniforms.field.value=velocity.texture;pass(calculateDivergence,divergence);uniforms.divergence.value=divergence.texture;
   renderer.setRenderTarget(pressure);renderer.clear();
   for(let i=0;i<4;i++){uniforms.pressure.value=pressure.texture;pass(solvePressure,nextPressure);[pressure,nextPressure]=[nextPressure,pressure];}
   uniforms.pressure.value=pressure.texture;pass(project,nextVelocity);[velocity,nextVelocity]=[nextVelocity,velocity];
   uniforms.field.value=velocity.texture;pass(contour,mask);renderer.setRenderTarget(saved);
   return mask.texture;
  },
  clear,
  beginStroke(x,y){lastX=x;lastY=y;lastTime=performance.now();},
  dispose(){for(const t of targets)t.dispose();for(const m of materials)m.dispose();geometry.dispose();}
 };
}
