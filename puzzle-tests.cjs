const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const source=fs.readFileSync(__dirname+'/assets/three.module.js','utf8');
const exportMatch=source.match(/export\s*\{([^}]+)\};?\s*$/);
const names=exportMatch[1].split(',').map(s=>{const a=s.trim().split(' as ');return a[a.length-1]+':'+a[0];}).join(',');
const T=vm.runInNewContext(source.slice(0,exportMatch.index)+';({'+names+'})',{console,Float32Array,Uint8Array,Uint16Array,Uint32Array,Int32Array,ArrayBuffer,DataView,Math,Number,Map,Set,WeakMap,WeakSet,Promise,performance});
const factory=vm.runInNewContext(fs.readFileSync(__dirname+'/models.js','utf8')+';makePuzzleModels',{Math}),mat=new T.MeshStandardMaterial(),light=new T.Vector3(-2.2,-4.2,7),models=factory(T,{brass:mat,wood:mat,ceramic:mat,copper:mat},light);
const game=fs.readFileSync(__dirname+'/gameplay.js','utf8');const a=game.indexOf(' function raster('),b=game.indexOf('\n function overlap',a),rasterCode=game.slice(a,b);
const results=[];
for(const entry of models.catalog){
 const pieces=models.create(entry.id);for(const p of pieces){assert([...p.verts].every(Number.isFinite));p.projected=new Float32Array(p.verts.length/3*2);p.pose=JSON.parse(JSON.stringify(p.target));p.group.traverse(m=>{if(m.isMesh)assert([...m.geometry.attributes.normal.array].every(Number.isFinite));});}
 const context={T,N:192,worldW:3.65,worldH:3.65,cy:.55,lightPos:light,pieces,poses:()=>pieces.map(p=>p.pose),work:createCanvas(192,192),Uint8Array,Math};vm.createContext(context);vm.runInContext(rasterCode,context);
 const target=pieces.map(p=>p.target),r=context.raster(target);assert(r.area>600,entry.id+' target area');assert(r.bounds[0]>0&&r.bounds[1]>0&&r.bounds[2]<192&&r.bounds[3]<192,entry.id+' target clipped');
 if(pieces.length===2){const singles=[];for(const p of pieces){context.pieces=[p];singles.push(context.raster([p.target]).mask);}context.pieces=pieces;let differences=0;for(let i=0;i<r.mask.length;i++)if(r.mask[i]!==Math.max(singles[0][i],singles[1][i]))differences++;assert(differences<25,entry.id+' union differs');for(let k=0;k<2;k++){const changed=JSON.parse(JSON.stringify(target));changed[k].r[2]+=.55;const rr=context.raster(changed);let d=0;for(let i=0;i<rr.mask.length;i++)d+=rr.mask[i]!==r.mask[i];assert(d>100,entry.id+' piece '+k+' does not affect combined shadow');}
 // Solids are closed: every indexed triangle edge has two uses.
 for(const p of pieces)p.group.traverse(m=>{if(!m.isMesh)return;const counts=new Map(),ix=m.geometry.index;for(let i=0;i<ix.count;i+=3){const t=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];for(let j=0;j<3;j++){const x=t[j],y=t[(j+1)%3],key=Math.min(x,y)+':'+Math.max(x,y);counts.set(key,(counts.get(key)||0)+1);}}assert([...counts.values()].every(n=>n===2),entry.id+' open mesh');});}
 results.push({study:entry.id,pieces:pieces.length,triangles:pieces.reduce((s,p)=>s+p.verts.length/9,0),shadowPixels:r.area});
}
console.log(JSON.stringify({passed:true,checks:'finite meshes and normals; unclipped recognizable targets; independent pieces change the shadow; combined projection equals union; abstract solids closed',results},null,2));
