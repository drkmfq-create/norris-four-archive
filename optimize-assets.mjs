import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const root=path.resolve('dist');
async function files(dir){const out=[];for(const entry of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())out.push(...await files(p));else out.push(p);}return out;}
const all=await files(root),changes=[];
for(const file of all.filter(f=>/\.(png|jpe?g)$/i.test(f))){
 const rel=path.relative(path.join(root,'assets'),file).replaceAll('\\','/');
 if(rel.startsWith('..'))continue;
 const input=await fs.readFile(file),meta=await sharp(input).metadata();
 const limit=/pin-wall|supplied-art|fan-grid|fan-collage/.test(rel)?1200:1800;
 const output=await sharp(input).rotate().resize({width:limit,height:limit,fit:'inside',withoutEnlargement:true}).webp({quality:84,alphaQuality:95,effort:5}).toBuffer();
 const next=rel.replace(/\.(png|jpe?g)$/i,'.webp');
 if(output.length>=input.length&&meta.width<=limit&&meta.height<=limit)continue;
 await fs.writeFile(path.join(root,'assets',next),output);
 changes.push({before:rel,after:next,originalBytes:input.length,bytes:output.length,width:meta.width,height:meta.height});
}
for(const file of all.filter(f=>/\.(js|css|html)$/.test(f))){
 let text=await fs.readFile(file,'utf8');
 for(const c of changes){text=text.replaceAll('/assets/'+c.before,'/assets/'+c.after);if(!c.before.includes('/'))text=text.replaceAll(c.before,c.after);}
 if(file.endsWith('race-atmosphere.js'))text=text.replaceAll("+'.png'","+'.webp'");
 await fs.writeFile(file,text);
}
for(const c of changes)await fs.unlink(path.join(root,'assets',c.before));
await fs.writeFile('optimization-report.json',JSON.stringify({images:changes,before:changes.reduce((n,c)=>n+c.originalBytes,0),after:changes.reduce((n,c)=>n+c.bytes,0)},null,2));
console.log(JSON.stringify({images:changes.length,before:changes.reduce((n,c)=>n+c.originalBytes,0),after:changes.reduce((n,c)=>n+c.bytes,0)}));
