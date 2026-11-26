import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root='dist/assets',index={};
const textureSize={'head-diffuse':1024,'head-alpha':1024,'head-depth':256,'helmet-color':1024,'helmet-normal':512,'helmet-roughness':512,'glass-color':512,'glass-normal':512,'glass-roughness':512};
async function walk(directory){
 for(const entry of await fs.readdir(directory,{withFileTypes:true})){
  if(entry.name==='mobile')continue;
  const file=path.join(directory,entry.name);
  if(entry.isDirectory()){await walk(file);continue;}
  if(!/\.(webp|png|jpe?g)$/i.test(file))continue;
  const relative=path.relative(root,file).replaceAll('\\','/'),name=path.parse(file).name;
  const size=textureSize[name]||(relative.startsWith('backgrounds/')?360:800);
  const output=path.join(root,'mobile',relative.replace(/\.(png|jpe?g)$/i,'.webp'));
  await fs.mkdir(path.dirname(output),{recursive:true});
  await sharp(file).resize({width:size,height:textureSize[name]?size:1000,fit:'inside',withoutEnlargement:true}).webp({quality:82,effort:4}).toFile(output);
  index['/assets/'+relative]='/assets/mobile/'+relative.replace(/\.(png|jpe?g)$/i,'.webp');
 }
}
await walk(root);
await fs.writeFile('dist/mobile-assets.js','export const mobileAssets='+JSON.stringify(index)+';\n');
console.log('Mobile image variants: '+Object.keys(index).length);
