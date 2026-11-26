import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {archivePhotos} from './dist/archive-photos.js';
import {articles} from './dist/data.js';
import {extraArticles} from './dist/information.js';
const hashes=new Set();
for(const a of [...articles,...extraArticles]){const photo=archivePhotos[a.id];assert(photo,`Missing cover: ${a.id}`);assert(photo.caption&&photo.source&&photo.credit);const bytes=fs.readFileSync('dist'+photo.src);assert(bytes.length>1000,`Invalid photo: ${a.id}`);const hash=crypto.createHash('sha256').update(bytes).digest('hex');assert(!hashes.has(hash),`Repeated photo: ${a.id}`);hashes.add(hash);}
assert.equal(hashes.size,27);console.log('27 articles: distinct local photographs, captions and source links verified.');
