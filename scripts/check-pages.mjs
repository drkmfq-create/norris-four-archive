import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const baseIndex=process.argv.indexOf('--base');
let base=(baseIndex>=0?process.argv[baseIndex+1]:process.env.PAGES_BASE_PATH)||'/';
base=base.replace(/\/+$/,'')+'/';
const root=path.resolve('_site'),errors=[];let checked=0;
async function walk(directory){
 for(const entry of await fs.readdir(directory,{withFileTypes:true})){
  const file=path.join(directory,entry.name);
  if(entry.isDirectory()){await walk(file);continue;}
  if(!/\.(js|css|html|json)$/i.test(file))continue;
  const text=await fs.readFile(file,'utf8');
  if(file.endsWith('.js'))execFileSync(process.execPath,['--check',file],{stdio:'pipe'});
  if(base!=='/'&&/(["'`(=])\/(?:assets|vendor)\//.test(text))errors.push(path.relative(root,file)+': unprefixed asset URL');
  const escaped=base.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const pattern=new RegExp('["\'`(=]('+escaped+'[^"\'`\\s()<>]+)','g');
  for(const match of text.matchAll(pattern)){
   const url=match[1];
   if(url.includes('${')||/[{}*\\]/.test(url))continue;
   const relative=url.slice(base.length).split(/[?#]/)[0];
   if(!/\.[a-z0-9]{2,6}$/i.test(relative)&&!relative.endsWith('/'))continue;
   try{await fs.access(path.join(root,relative));}catch{errors.push(path.relative(root,file)+': missing '+relative);}
  }
  checked++;
 }
}
await walk(root);
if(errors.length){console.error([...new Set(errors)].join('\n'));process.exitCode=1;}
else console.log('Pages checks passed: '+checked+' text files; scripts parse and local resources resolve.');
