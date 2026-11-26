import fs from 'node:fs/promises';
import path from 'node:path';

const baseArgument=process.argv.indexOf('--base');
let base=(baseArgument>=0?process.argv[baseArgument+1]:process.env.PAGES_BASE_PATH)||'/';
if(!base.startsWith('/')||base.includes('..')||/[?#\s\\]/.test(base))throw new Error('Invalid Pages base path');
base=base.replace(/\/+$/,'')+'/';
const input=path.resolve('dist'),output=path.resolve('_site');
await fs.mkdir(output,{recursive:true});
let count=0;
async function copy(directory){
 for(const entry of await fs.readdir(directory,{withFileTypes:true})){
  const source=path.join(directory,entry.name),relative=path.relative(input,source),target=path.join(output,relative);
  if(entry.isSymbolicLink())throw new Error('Symlinks are not published');
  if(entry.isDirectory()){await fs.mkdir(target,{recursive:true});await copy(source);continue;}
  let body=await fs.readFile(source);
  if(base!=='/'&&/\.(?:js|css|html|json|svg)$/i.test(source)){
   let text=body.toString('utf8');
   // Rewrite local root URLs only; leave external links, relative imports and regexes intact.
   text=text.replace(/(["'`(=])\/(?=(?:assets|vendor|utils)\/|[a-z0-9][a-z0-9_.-]*\.(?:js|css|svg|json|html|webmanifest)(?:["'`)?#]|$))/gi,(_,before)=>before+base);
   text=text.replaceAll('\\/assets\\/',base.replaceAll('/','\\/')+'assets\\/');
   if(/\.html$/i.test(source))text=text.replace(/href="\/"/g,'href="'+base+'"');
   body=Buffer.from(text);
  }
  await fs.writeFile(target,body);count++;
 }
}
await copy(input);
await fs.writeFile(path.join(output,'.nojekyll'),'');
console.log('GitHub Pages: '+count+' files, base '+base);
