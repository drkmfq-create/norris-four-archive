import fs from 'node:fs/promises';
const sources=['fonts.css','style.css','experience.css','editorial.css','kinetic.css','revision-six.css','race-atmosphere.css','expressive-fonts.css','electric-edition.css','art-collage.css','full-collage.css','performance.css','personal-chapters.css','cinematic-transitions.css','maximal-motion.css','apex-motion.css','lap-motion.css','paddock-transitions.css','home-motion.css','mobile.css'];
async function read(file){let text=await fs.readFile('dist/'+file,'utf8');const imports=[...text.matchAll(/@import url\(['"]?\/([^'"\)]+)['"]?\);/g)];for(const m of imports)text=text.replace(m[0],await read(m[1]));return text;}
await fs.writeFile('dist/site.css',(await Promise.all(sources.map(read))).join('\n'));
let html=await fs.readFile('dist/index.html','utf8');
html=html.replace(/<link rel="stylesheet" href="\/[^"]+">/g,'');
html=html.replace(/<link rel="(?:preload|modulepreload)"[^>]+>/g,'');
const desktopMedia='(min-width: 901px) and (pointer: fine)',mobileMedia='(max-width: 900px), (pointer: coarse)';
const imagePreloads=['head-diffuse','helmet-color'].map(name=>`<link rel="preload" href="/assets/${name}.webp" as="image" media="${desktopMedia}" fetchpriority="high"><link rel="preload" href="/assets/mobile/${name}.webp" as="image" media="${mobileMedia}" fetchpriority="high">`).join('');
html=html.replace('</head>','<link rel="stylesheet" href="/site.css">'+imagePreloads+'<link rel="preload" href="/assets/helmet.glb" as="fetch" crossorigin fetchpriority="high"><link rel="modulepreload" href="/portrait.js"><link rel="modulepreload" href="/ink-field.js"><link rel="modulepreload" href="/vendor/three.module.js"></head>');
await fs.writeFile('dist/index.html',html);
console.log('Bundled styles: '+sources.length+' → 1');
