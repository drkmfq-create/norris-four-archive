import fs from 'node:fs/promises';
import {helmetCatalog} from './dist/helmet-catalog.js';
const errors=[];
for(const h of helmetCatalog){const b=await fs.readFile('dist'+h.image);const jpeg=b[0]===255&&b[1]===216;const png=b[0]===137&&b[1]===80;const webp=b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP';if(!(jpeg||png||webp)||b.length<1000)errors.push(h.id);}
if(new Set(helmetCatalog.map(h=>h.id)).size!==50)errors.push('Duplicate IDs');
if(errors.length)throw Error(errors.join(', '));
console.log('50 unique records; all local photos have valid image headers.');
