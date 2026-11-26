import fs from 'node:fs/promises';
let js=await fs.readFile('dist/experience.js','utf8');
js=js.replace("chapterMode=-1,portraitScene=null;","chapterMode=-1,portraitScene=null,sceneReadyAt=Infinity;");
js=js.replace('portraitScene=scene}', 'portraitScene=scene;sceneReadyAt=performance.now()}');
js=js.replace("const distance=Math.max(0,rail.scrollWidth-$('.timeline-window').clientWidth);", "const barHeight=$('.chapter-bar').offsetHeight;\n  pin.style.height=Math.max(520,innerHeight-barHeight)+'px';\n  const distance=Math.max(0,rail.scrollWidth-$('.timeline-window').clientWidth);");
js=js.replace('timelineTop:y(timeline),distance,pinHeight:', 'timelineTop:y(timeline),barHeight,distance,pinHeight:');
js=js.replace("const scroll=scrollNow,total=", "const scroll=scrollNow;\n  const raw=scrollTarget;\n  hero.classList.toggle('is-pinned',raw<=layout.heroEnd);hero.classList.toggle('is-past',raw>layout.heroEnd);\n  const pinStart=layout.timelineTop-layout.barHeight,pinEnd=pinStart+layout.distance;\n  pin.classList.toggle('is-pinned',!reduced.matches&&raw>=pinStart&&raw<=pinEnd);\n  pin.classList.toggle('is-past',!reduced.matches&&raw>pinEnd);\n  pin.style.setProperty('--pin-top',layout.barHeight+'px');\n  const total=");
js=js.replace('const target=manual===null?ease(clamp((hp-.06)/.36)):manual;', 'const automatic=motion?ease(clamp((time-sceneReadyAt-200)/650)):0;\n   const target=manual===null?Math.max(automatic,ease(clamp(scroll/160))):manual;');
js=js.replace('mix(headBlend,target,.13)', 'mix(headBlend,target,.24)');
js=js.replace('const night=ease(clamp((hp-.38)/.28)),exit=motion?ease(clamp((hp-.78)/.22)):0;', 'const night=ease(clamp((hp-.08)/.55)),exit=0;');
js=js.replace('(scroll-layout.timelineTop)/Math.max(1,layout.distance)', '(scroll-pinStart)/Math.max(1,layout.distance)');
js=js.replace('top:layout.timelineTop+Math.min(layout.distance,cardX)', 'top:layout.timelineTop-layout.barHeight+Math.min(layout.distance,cardX)');
await fs.writeFile('dist/experience.js',js);
await fs.appendFile('dist/experience.css',`\n/* Desktop scene pinning is explicit: no ancestor overflow can unpin it. */
html{overflow-x:clip}body{overflow-x:clip;overflow-y:visible}
.hero-track{height:158vh;position:relative}.hero{position:relative;top:auto;height:100vh;min-height:0}
.hero.is-pinned{position:fixed;inset:0 0 auto;width:100%;height:100vh;z-index:2}
.hero.is-past{position:absolute;inset:auto 0 0;height:100vh}
.hero-type>span{position:absolute;left:0;bottom:150px;margin:0;font-size:9vw}
.hero-stage-label{top:25%;left:4%;background:#f3f3e9ba;padding:10px 12px;backdrop-filter:blur(8px)}
.hero.is-night .hero-stage-label{background:#1b2219c0}.helmet-toggle{top:auto;bottom:115px;left:4%}
.timeline-track{overflow:visible;position:relative}.timeline-pin{position:relative;top:auto;min-height:0;height:calc(100vh - 50px);padding:28px 5% 24px}
.timeline-pin.is-pinned{position:fixed;left:0;right:0;top:var(--pin-top,50px);z-index:24;background:#111a12}
.timeline-pin.is-past{position:absolute;top:auto;bottom:0;left:0;right:0}
.timeline-title{padding:20px 0}.timeline-title h2{font-size:clamp(37px,3.7vw,57px)}
.timeline-window{flex:1;min-height:0;overflow:hidden}.timeline-rail{height:100%}.timeline-card{height:100%;min-height:0}
.timeline-card h3{font-size:clamp(30px,2.65vw,42px);margin-top:95px}.timeline-line{margin-top:18px}
@media(prefers-reduced-motion:reduce){.hero-track{height:100vh}.hero.is-pinned{position:relative}.timeline-pin{position:relative!important;top:auto!important}.timeline-window{overflow:auto}}
`);
let html=await fs.readFile('dist/index.html','utf8');html=html.replace('ЛИСТАЙ — ШЛЕМ НАДЕНЕТСЯ.','ЛИСТАЙ — ИСТОРИЯ НАЧИНАЕТСЯ.');await fs.writeFile('dist/index.html',html);
console.log('Early helmet animation, explicit pinning, no empty scene exits');
