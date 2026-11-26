import fs from 'node:fs/promises';
let h=await fs.readFile('dist/index.html','utf8');
h=h.replace('<script type="module" src="/app.js"></script>','<script type="importmap">{"imports":{"three":"/vendor/three.module.js"}}</script><script type="module" src="/app.js"></script>');
h=h.replace('class="hero-portrait" src="/assets/hero.webp" alt="Портрет Ландо Норриса в профиль"','class="hero-portrait front-portrait" src="/assets/head-diffuse.webp" alt="Фронтальный портрет Ландо Норриса"');
h=h.replace('width="900" height="1984"','width="2048" height="2048"');
await fs.writeFile('dist/index.html',h);
let js=await fs.readFile('dist/experience.js','utf8');
js=js.replace("let layout={},sections=[],heroMode='',timelineMode=0,chapterMode=-1;", "let layout={},sections=[],heroMode='',timelineMode=0,chapterMode=-1,portraitScene=null;\n import('./portrait.js').then(m=>m.createPortrait(hero)).then(scene=>{portraitScene=scene}).catch(error=>console.warn('3D portrait unavailable:',error.message));");
js=js.replace('const anchor=width<600?-43:width<900?-40:-35;', 'const anchor=-50;');
js=js.replace("if(motion){\n    portrait.style", "if(portraitScene)portraitScene.render({blend:headBlend,exit,px,py,progress:hp});\n   if(motion){\n    portrait.style");
js=js.replace('if(motion){\n    portrait.style', 'if(motion){\n    portrait.style');
// Reduced-motion users can still switch the static portrait and helmet.
js=js.replace("toggle.setAttribute('aria-pressed',String(!!manual))", "toggle.setAttribute('aria-pressed',String(!!manual));portraitScene?.render({blend:headBlend,exit:0,px:0,py:0,progress:0})");
await fs.writeFile('dist/experience.js',js);
await fs.appendFile('dist/experience.css','\n.front-portrait{height:148%;bottom:-26%;left:50%;mask-image:url(/assets/head-alpha.webp);mask-mode:luminance;mask-size:100% 100%;filter:none}.portrait-canvas{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}.has-portrait-3d .hero-portrait,.has-portrait-3d .hero-helmet{display:none!important}.has-portrait-3d .hero-type{z-index:1}.hero-bottom{z-index:5}.has-portrait-3d .helmet-scan{z-index:3}.hero-stage-label,.helmet-toggle{z-index:5}\n@media(max-width:600px){.front-portrait{height:130%;bottom:-12%;left:50%}.hero-type>span{display:none}.hero-type>strong{bottom:50px}}\n');
await fs.appendFile('ASSETS.md','\n\n## Intro portrait update\nFront portrait diffuse, alpha and depth textures and helmet-21.glb geometry: https://assets.itsoffbrand.io/lando/gl/ (assets used by landonorris.com, OFF+BRAND). Used in this owner-private design preview; rights remain with the original owners. No reference-site application code is reused. The scene, lighting, vertex depth treatment, responsive layout and scroll choreography are implemented in portrait.js and experience.js.\nThree.js r170, MIT; license bundled in dist/vendor/THREE-LICENSE.txt.\n');
console.log('Front portrait and 3D scene connected');
