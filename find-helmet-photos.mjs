import fs from 'node:fs/promises';
const records=JSON.parse(await fs.readFile('helmet-research/records.json','utf8'));
const clean=s=>s.replace(/&amp;/g,'&');
const missing=records.filter(r=>typeof r.schemas[0].image==='string');
const results=[];let cursor=0;
await Promise.all(Array.from({length:4},async()=>{while(cursor<missing.length){const r=missing[cursor++],w=r.schemas[0],candidates=[];for(const url of w.citation||[]){try{const html=await(await fetch(url)).text();for(const m of html.matchAll(/<img\b[^>]+>/g)){const tag=m[0];const alt=tag.match(/alt=["']([^"']*)/)?.[1]||'';const src=tag.match(/(?:data-src|src)=["']([^"']*)/)?.[1];if(src&&/norris|lando/i.test(alt+' '+src)&&!/(avatar|logo|icon)/i.test(src))candidates.push({alt,url:clean(new URL(src,url).href),source:url});}}catch{}}results.push({path:r.path,candidates});console.log(r.path,JSON.stringify(candidates.slice(0,5)));}}));
await fs.writeFile('helmet-research/photo-candidates.json',JSON.stringify(results,null,2));
