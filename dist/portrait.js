import * as THREE from 'three';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {DRACOLoader} from './vendor/DRACOLoader.js';
import {createInkField} from './ink-field.js';

// Our own scene and choreography, using the portrait textures and helmet geometry
// credited in ASSETS.md. No reference-site application code is loaded or executed.
export async function createPortrait(host){
 const touchDevice=document.documentElement.classList.contains('compact-device');
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:!touchDevice,powerPreference:touchDevice?'low-power':'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,touchDevice?1:1.5));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.setClearColor(0x000000,0);
 renderer.domElement.className='portrait-canvas';
 renderer.domElement.setAttribute('aria-label','Интерактивный портрет Ландо с объёмным гоночным шлемом');
 renderer.domElement.setAttribute('role','img');
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-3,3,2.1,-2.1,.1,30);
 camera.position.set(0,0,8);camera.lookAt(0,0,0);
 const textureLoader=new THREE.TextureLoader();
 const draco=new DRACOLoader();draco.setDecoderPath('/vendor/draco/');draco.preload();
 const loader=new GLTFLoader();loader.setDRACOLoader(draco);
 let gltf,maps;
 try{
  [gltf,...maps]=await Promise.all([loader.loadAsync('/assets/helmet.glb'),...['head-diffuse','head-alpha','head-depth','helmet-color','helmet-normal','helmet-roughness','glass-color','glass-normal','glass-roughness'].map(name=>textureLoader.loadAsync('/assets/'+(touchDevice?'mobile/':'')+name+'.webp'))]);
 }catch(error){draco.dispose();renderer.dispose();throw error;}
 draco.dispose();
 const [diffuse,alpha,depth,color,normal,roughness,glassColor,glassNormal,glassRoughness]=maps;
 diffuse.colorSpace=color.colorSpace=glassColor.colorSpace=THREE.SRGBColorSpace;
 for(const map of [color,normal,roughness,glassColor,glassNormal,glassRoughness])map.flipY=false;
 const ink=createInkField(renderer);
 const reveal={value:0},resolution={value:new THREE.Vector2(1,1)},inkMask={value:null};
 const washMaterial=new THREE.MeshBasicMaterial({color:0xe1ef81,transparent:true,opacity:.2,depthWrite:false});
 washMaterial.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{resolution,inkMask});
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform vec2 resolution;uniform sampler2D inkMask;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat fluid=texture2D(inkMask,gl_FragCoord.xy/resolution).r;gl_FragColor.a*=fluid;if(gl_FragColor.a<.002)discard;');
 };
 const wash=new THREE.Mesh(new THREE.PlaneGeometry(40,40),washMaterial);wash.position.z=-2;scene.add(wash);
 const faceMaterial=new THREE.MeshBasicMaterial({map:diffuse,alphaMap:alpha,transparent:true,depthWrite:false,side:THREE.DoubleSide});
 faceMaterial.onBeforeCompile=()=>{};
 const geo=new THREE.PlaneGeometry(6.2,6.2,touchDevice?32:90,touchDevice?32:90);
 // Sampling a depth texture in the vertex shader gives the flat photograph spatial relief.
 faceMaterial.onBeforeCompile=((original)=>shader=>{original(shader);shader.uniforms.headDepth={value:depth};shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nuniform sampler2D headDepth;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.z += texture2D(headDepth, uv).r * 0.25;')})(faceMaterial.onBeforeCompile);
 const face=new THREE.Mesh(geo,faceMaterial);face.position.set(0,-.4,0);scene.add(face);
 const rig=new THREE.Group();scene.add(rig);
 const shell=new THREE.MeshStandardMaterial({map:color,normalMap:normal,roughnessMap:roughness,roughness:.6,metalness:.18});
 const glass=touchDevice?new THREE.MeshStandardMaterial({map:glassColor,normalMap:glassNormal,roughnessMap:glassRoughness,metalness:.45,roughness:.3}):new THREE.MeshPhysicalMaterial({map:glassColor,normalMap:glassNormal,roughnessMap:glassRoughness,metalness:.45,roughness:.3,clearcoat:1,clearcoatRoughness:.08});
 const plastic=new THREE.MeshStandardMaterial({color:0x111611,roughness:.9,metalness:.08});
 // Screen-space reveal follows the reference's curved vertical wipe. Geometry stays
 // registered with the portrait throughout: no translation from above the frame.
 for(const mat of [shell,glass,plastic]){
  mat.transparent=true;mat.depthWrite=true;
  mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{reveal,resolution,inkMask});
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
    uniform float reveal; uniform vec2 resolution; uniform sampler2D inkMask;`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
    vec2 screenUV=gl_FragCoord.xy/resolution;
    float curved=screenUV.y+sin(screenUV.x*3.14159265)*sin(reveal*3.14159265)*.2;
    float wipe=smoothstep(1.0-curved-.012,1.0-curved+.012,reveal);
    float spot=texture2D(inkMask,screenUV).r;
    float visibility=max(wipe,spot);
    if(visibility<.005)discard;
    gl_FragColor.a*=visibility;`);
  };
 }
 const outline=new THREE.LineBasicMaterial({color:0x596143,transparent:true,opacity:.035,depthWrite:false});
 gltf.scene.traverse(o=>{if(o.isMesh){o.material=o.name==='glass'?glass:o.name==='plastic'?plastic:shell;o.renderOrder=2;const edges=new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,30),outline);edges.renderOrder=1;o.add(edges);}});
 gltf.scene.scale.set(42.78,42.78,44.02);rig.add(gltf.scene);
 scene.add(new THREE.HemisphereLight(0xffffff,0x536337,3));
 const key=new THREE.DirectionalLight(0xffffff,3.4);key.position.set(-4,5,7);scene.add(key);
 const rim=new THREE.DirectionalLight(0xd4ff77,2.2);rim.position.set(4,2,-2);scene.add(rim);
 const fill=new THREE.DirectionalLight(0xddeaff,2);fill.position.set(5,1,7);scene.add(fill);
 let viewportWidth=0,viewportHeight=0,contextLost=false,disposed=false,lastState=null;
 function resize(){
  const w=host.clientWidth,h=host.clientHeight;
  if(!w||!h||(w===viewportWidth&&h===viewportHeight))return;
  viewportWidth=w;viewportHeight=h;
  renderer.setSize(w,h,false);
  renderer.getDrawingBufferSize(resolution.value);
  ink.resize(w,h);
  const half=2.3;
  camera.left=-half*w/h;camera.right=half*w/h;camera.top=half;camera.bottom=-half;
  camera.updateProjectionMatrix();
 }
 resize();window.addEventListener('resize',resize,{passive:true});
 function render({blend,exit,px,py,progress,cursorActivity=0,cursorX=px,cursorY=py,time=performance.now()}){
  if(disposed||contextLost)return;
  lastState={blend,exit,px,py,progress,cursorActivity:0,cursorX,cursorY};
  const mobile=viewportWidth<600;
  const scale=mobile?.86:1;
  face.scale.setScalar(scale*(1+progress*.06));
  face.rotation.y=px*.16;face.rotation.x=py*.045;face.position.y=-.4-exit*.7;
  faceMaterial.opacity=1-exit;reveal.value=blend;
  inkMask.value=ink.update((cursorX+1)/2,(1-cursorY)/2,cursorActivity,time);
  rig.visible=true;outline.opacity=.035*(1-blend);
  rig.scale.setScalar(scale*(1+progress*.06));
  rig.position.set(0,-.09-exit*.7,.1);
  rig.rotation.set(Math.PI*.06+py*.03,px*.107,0);
  for(const mat of [shell,glass,plastic])mat.opacity=1-exit;
  renderer.render(scene,camera);
 }
 // Compile the fluid passes before the first real pointer stroke. Otherwise these
 // shaders only compile once the face is visible and the visitor moves the mouse.
 inkMask.value=ink.update(.52,.5,1,performance.now());ink.clear();
 try{
  await renderer.compileAsync(scene,camera);
  if(renderer.getContext().isContextLost())throw new Error('Graphics context unavailable');
 }catch(error){dispose();throw error;}
 render({blend:0,exit:0,px:0,py:0,progress:0});
 host.append(renderer.domElement);host.classList.add('has-portrait-3d');
 host.dataset.portraitState='ready';window.dispatchEvent(new Event('portrait-ready'));
 renderer.domElement.addEventListener('webglcontextlost',event=>{
  event.preventDefault();contextLost=true;host.classList.remove('has-portrait-3d');
  host.dataset.portraitState='recovering';window.dispatchEvent(new Event('portrait-unavailable'));
 });
 renderer.domElement.addEventListener('webglcontextrestored',()=>{
  if(disposed)return;
  contextLost=false;ink.clear();
  render(lastState||{blend:0,exit:0,px:0,py:0,progress:0});
  host.classList.add('has-portrait-3d');host.dataset.portraitState='ready';
  window.dispatchEvent(new Event('portrait-ready'));
 });
 function dispose(){
  if(disposed)return;disposed=true;window.removeEventListener('resize',resize);
  const geometries=new Set(),materials=new Set();
  scene.traverse(object=>{if(object.geometry)geometries.add(object.geometry);if(object.material)materials.add(object.material)});
  geometries.forEach(geometry=>geometry.dispose());materials.forEach(material=>material.dispose());
  maps.forEach(map=>map.dispose());ink.dispose();renderer.dispose();
 }
 window.addEventListener('pagehide',event=>{if(!event.persisted)dispose()});
 return {render,beginStroke(x,y){if(!disposed&&!contextLost)ink.beginStroke((x+1)/2,(1-y)/2)}};
}
