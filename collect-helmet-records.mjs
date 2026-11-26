import fs from 'node:fs/promises';
const index=await fs.readFile('archive-reference.html','utf8');
const paths=[...new Set([...index.matchAll(/href="(\/f1\/20\d\d\/lando-norris-[^"]+\/)"/g)].map(m=>m[1]))];
await fs.mkdir('helmet-research',{recursive:true});
const rows=[];let cursor=0;
await Promise.all(Array.from({length:4},async()=>{while(cursor<paths.length){const p=paths[cursor++];const html=await(await fetch('https://helmetarchive.com'+p)).text();await fs.writeFile('helmet-research/'+p.split('/').filter(Boolean).slice(-2).join('-')+'.html',html);const schemas=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));rows.push({path:p,schemas});}}));
rows.sort((a,b)=>a.path.localeCompare(b.path));
await fs.writeFile('helmet-research/records.json',JSON.stringify(rows,null,2));
console.log('records',rows.length);console.log(JSON.stringify(rows.find(r=>r.path.includes('2024/lando-norris-hungarian')),null,2));
const mdm=await fs.readFile('mdm-reference.html','utf8');console.log('MDM IMAGES');for(const tag of mdm.matchAll(/<img\b[^>]+>/g)){const t=tag[0];console.log(t.slice(0,380));}
