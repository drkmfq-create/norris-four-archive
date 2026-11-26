import fs from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('dist'),missing=new Set();
async function walk(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())await walk(p);else if(/\.(html|js|css)$/.test(p)){
 const text=await fs.readFile(p,'utf8');
 for(const match of text.matchAll(/\/assets\/[a-zA-Z0-9_./-]+\.(?:webp|png|jpe?g|svg|glb|ttf|woff2)/g)){if(/https?:\/\/[^\s"'`]*$/.test(text.slice(Math.max(0,match.index-300),match.index)))continue;try{await fs.access(path.join(root,match[0]));}catch{missing.add(match[0]);}}
}}}
await walk(root);
for(let i=1;i<=6;i++){try{await fs.access(path.join(root,'assets/supplied-art-'+i+'.webp'));}catch{missing.add('supplied-art-'+i+'.webp');}}
if(missing.size){console.error([...missing].join('\n'));process.exitCode=1;}else console.log('All local image, model and font references resolve.');
