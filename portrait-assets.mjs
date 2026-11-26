import fs from 'node:fs/promises';
const base='https://assets.itsoffbrand.io/lando/gl';
const cdn='https://cdn.jsdelivr.net/npm/three@0.170.0';
const assets={
 'assets/head-diffuse.webp':base+'/textures/head/webp/diffuse.webp',
 'assets/head-alpha.webp':base+'/textures/head/webp/alpha.webp',
 'assets/head-depth.webp':base+'/textures/head/webp/depth.webp',
 'assets/helmet.glb':base+'/models/helmet-21.glb',
 'assets/helmet-color.webp':base+'/textures/helmet/webp/lime/Norris_Helmet_mat_BaseColor.webp',
 'assets/helmet-normal.webp':base+'/textures/helmet/webp/Norris_Helmet_mat_Normal.webp',
 'assets/helmet-roughness.webp':base+'/textures/helmet/webp/Norris_Helmet_mat_Roughness.webp',
 'vendor/three.module.js':cdn+'/build/three.module.js',
 'vendor/GLTFLoader.js':cdn+'/examples/jsm/loaders/GLTFLoader.js',
 'vendor/DRACOLoader.js':cdn+'/examples/jsm/loaders/DRACOLoader.js',
 'utils/BufferGeometryUtils.js':cdn+'/examples/jsm/utils/BufferGeometryUtils.js',
 'vendor/draco/draco_wasm_wrapper.js':cdn+'/examples/jsm/libs/draco/gltf/draco_wasm_wrapper.js',
 'vendor/draco/draco_decoder.wasm':cdn+'/examples/jsm/libs/draco/gltf/draco_decoder.wasm',
 'vendor/THREE-LICENSE.txt':cdn+'/LICENSE'
};
await Promise.all(Object.entries(assets).map(async([file,url])=>{const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);const bytes=Buffer.from(await r.arrayBuffer());await fs.mkdir('dist/'+file.split('/').slice(0,-1).join('/'),{recursive:true});await fs.writeFile('dist/'+file,bytes);console.log(file,bytes.length)}));
