async function boot(T) {
 const $=id=>document.getElementById(id), stage=$('stage');
 const probe=document.createElement('canvas');let context=null;try{context=probe.getContext('webgl2',{antialias:true,alpha:true});}catch{}
 const software=!context;
 const renderer=software?createSoftwareRenderer(T):new T.WebGLRenderer({canvas:probe,context,antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.outputColorSpace=T.SRGBColorSpace;
 stage.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','Interactive 3D key and projected shadow');
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(40,1,.1,80);camera.position.set(0,0,10);camera.lookAt(0,0,0);
 const lightPos=new T.Vector3(-2.2,-4.2,7);
 const spot=new T.SpotLight(0xffe1a9,145,25,Math.PI/5,.55,2);spot.position.copy(lightPos);spot.target.position.set(0,.4,0);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.camera.near=.4;spot.shadow.camera.far=15;spot.shadow.bias=-.00004;spot.shadow.normalBias=.008;scene.add(spot,spot.target);
 scene.add(new T.HemisphereLight(0xc6d7ce,0x2c2018,.48));
 const fill=new T.PointLight(0xbfd8ed,12,8);fill.position.set(2,1.2,4);scene.add(fill);
 const envScene=new T.Scene();envScene.background=new T.Color(.13,.14,.12);
 function envPanel(x,y,z,w,h,intensity){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(intensity,intensity*.96,intensity*.87),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);envScene.add(m);}
 envPanel(-3,2,2,2,5,5);envPanel(2,3,-1,3,2,3);envPanel(1,-2,3,2,1,1.3);
 if(!software){const pmrem=new T.PMREMGenerator(renderer);const environment=pmrem.fromScene(envScene,.05);scene.environment=environment.texture;pmrem.dispose();}
 const loader=new T.TextureLoader();let loaded=0;const total=9;
 async function tex(name,srgb,repeat=1){const t=await loader.loadAsync(TEXTURES[name]);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);loaded++;$('loadtext').textContent=`Preparing materials · ${Math.round(loaded/total*100)}%`;return t;}
 const [metalMap,metalNormal,metalRough,woodMap,woodNormal,woodRough,plasterMap,plasterNormal,plasterRough]=await Promise.all([
 tex('metalColor',true,2),tex('metalNormal',false,2),tex('metalRough',false,2),tex('woodColor',true),tex('woodNormal',false),tex('woodRough',false),tex('plasterColor',true),tex('plasterNormal',false),tex('plasterRough',false)]);
 const brass=new T.MeshStandardMaterial({color:0xc99538,map:metalMap,normalMap:metalNormal,normalScale:new T.Vector2(.3,.3),roughnessMap:metalRough,roughness:.62,metalness:1,envMapIntensity:1.8});
 const wood=new T.MeshStandardMaterial({map:woodMap,normalMap:woodNormal,normalScale:new T.Vector2(.22,.22),roughnessMap:woodRough,roughness:.9,color:0x80664a});
 const plaster=new T.MeshStandardMaterial({map:plasterMap,normalMap:plasterNormal,normalScale:new T.Vector2(.22,.22),roughnessMap:plasterRough,color:0xc1b8a2,roughness:1});
 const wall=new T.MeshStandardMaterial({map:plasterMap,normalMap:plasterNormal,normalScale:new T.Vector2(.3,.3),color:0x303a34,roughness:1,side:T.DoubleSide});
 const dark=new T.MeshStandardMaterial({color:0x222a24,roughness:.75,metalness:.25});
 function box(w,h,d,x,y,z,mat,shadow=false){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=shadow;scene.add(m);return m;}
 box(8,8,.2,0,0,-.23,wall);box(3.85,3.85,.10,0,.55,-.075,dark);const receiver=box(3.65,3.65,.055,0,.55,-.03,plaster);
 // A sealed studio shell; openings are unnecessary for the fixed camera.
 box(.15,9.5,12,-4,-.35,5.7,wall);box(.15,9.5,12,4,-.35,5.7,wall);box(8,.15,12,0,4,5.7,wall);box(8,.15,12,0,-4.61,5.7,wall);box(8,9.5,.15,0,-.35,11.7,wall);
 box(5,.16,2.4,0,-3.60,.8,wood);box(.85,.15,.55,-.5,-3.43,1.1,dark,true);
 const ceramic=new T.MeshStandardMaterial({color:0xe0ddd0,map:plasterMap,normalMap:plasterNormal,normalScale:new T.Vector2(.075,.075),roughness:.3,metalness:0});
 const copper=brass.clone();copper.color.setHex(0xa87954);copper.roughness=.7;
 const models=makePuzzleModels(T,{brass,wood,ceramic,copper},lightPos);
 runShadowGame(T,{scene,camera,renderer,software,lightPos,woodMap,plasterMap,models});
}
function createSoftwareRenderer(T){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=192;const sc=shadowCanvas.getContext('2d');let inputs=null,width=0,height=0,last='';const displayScale=Math.max(1.5,Math.min(devicePixelRatio||1,2));
 function project(v,camera){const p=v.clone().project(camera);return {x:(p.x*.5+.5)*width,y:(.5-p.y*.5)*height,z:p.z};}
 function point(x,y,z,camera){return project(new T.Vector3(x,y,z),camera);}
 function drawTextureTriangle(image,s,uv){const u0=uv[0][0]*image.width,v0=uv[0][1]*image.height,u1=uv[1][0]*image.width,v1=uv[1][1]*image.height,u2=uv[2][0]*image.width,v2=uv[2][1]*image.height;const den=u0*(v1-v2)+u1*(v2-v0)+u2*(v0-v1);if(Math.abs(den)<.00001)return;
  const a=(s[0].x*(v1-v2)+s[1].x*(v2-v0)+s[2].x*(v0-v1))/den,b=(s[0].y*(v1-v2)+s[1].y*(v2-v0)+s[2].y*(v0-v1))/den,c=(s[0].x*(u2-u1)+s[1].x*(u0-u2)+s[2].x*(u1-u0))/den,d=(s[0].y*(u2-u1)+s[1].y*(u0-u2)+s[2].y*(u1-u0))/den,e=(s[0].x*(u1*v2-u2*v1)+s[1].x*(u2*v0-u0*v2)+s[2].x*(u0*v1-u1*v0))/den,f=(s[0].y*(u1*v2-u2*v1)+s[1].y*(u2*v0-u0*v2)+s[2].y*(u0*v1-u1*v0))/den;
  ctx.transform(a,b,c,d,e,f);ctx.drawImage(image,0,0);
 }
 const api={domElement:canvas,shadowMap:{},capabilities:{getMaxAnisotropy:()=>1},info:{render:{triangles:0},memory:{textures:9}},setPixelRatio:()=>{},setSize(w,h){width=w;height=h;canvas.width=w*displayScale;canvas.height=h*displayScale;last='';},setInputs(v){inputs=v;last='';},render(scene,camera){
  if(!inputs)return;scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);const signature=inputs.key.children.map(g=>g.matrixWorld.elements.join(',')).join(';')+camera.fov;if(last===signature)return;last=signature;ctx.setTransform(displayScale,0,0,displayScale,0,0);ctx.clearRect(0,0,width,height);
  const bg=ctx.createRadialGradient(width*.4,height*.48,10,width*.5,height*.4,width);bg.addColorStop(0,'#44473b');bg.addColorStop(1,'#171d18');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);ctx.globalAlpha=.09;ctx.drawImage(inputs.plaster,0,0,width,height);ctx.globalAlpha=1;
  const a=point(-1.825,2.375,0,camera),b=point(1.825,-1.275,0,camera),pw=b.x-a.x,ph=b.y-a.y;
  ctx.shadowColor='#0009';ctx.shadowBlur=14;ctx.shadowOffsetY=8;ctx.fillStyle='#69685a';ctx.fillRect(a.x-4,a.y-4,pw+8,ph+8);ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.drawImage(inputs.plaster,a.x,a.y,pw,ph);ctx.fillStyle='#a99e7f44';ctx.fillRect(a.x,a.y,pw,ph);
  const light=ctx.createRadialGradient(a.x+pw*.28,a.y+ph*.78,0,a.x+pw*.4,a.y+ph*.6,pw);light.addColorStop(0,'#e6c59122');light.addColorStop(1,'#1a251b99');ctx.fillStyle=light;ctx.fillRect(a.x,a.y,pw,ph);
  // Same projected triangle union as the score. Source-in supplies the
  // occlusion color; a small blur approximates the spotlight's finite edge.
  sc.clearRect(0,0,192,192);sc.drawImage(inputs.shadow,0,0);sc.globalCompositeOperation='source-in';sc.fillStyle='#0c100e';sc.fillRect(0,0,192,192);sc.globalCompositeOperation='source-over';ctx.save();ctx.beginPath();ctx.rect(a.x,a.y,pw,ph);ctx.clip();ctx.globalAlpha=.83;ctx.filter='blur(1.1px)';ctx.drawImage(shadowCanvas,a.x,a.y,pw,ph);ctx.filter='none';ctx.globalAlpha=1;ctx.drawImage(inputs.outline,a.x,a.y,pw,ph);ctx.restore();
  const ty=point(0,-3.52,1,camera).y;ctx.drawImage(inputs.wood,0,ty,width,height-ty);ctx.fillStyle='#191c13aa';ctx.fillRect(0,ty,width,height-ty);
  const pl=point(-.9,-3.35,1.1,camera),pr=point(-.1,-3.5,1.4,camera);ctx.fillStyle='#292e26';ctx.fillRect(pl.x,pl.y,pr.x-pl.x,pr.y-pl.y);
  const faces=[];inputs.key.traverse(m=>{if(!m.isMesh)return;const g=m.geometry,ps=g.attributes.position,ns=g.attributes.normal,uv=g.attributes.uv,ix=g.index,nm=new T.Matrix3().getNormalMatrix(m.matrixWorld);for(let i=0;i<(ix?ix.count:ps.count);i+=3){const ids=[0,1,2].map(j=>ix?ix.getX(i+j):i+j),ws=ids.map(j=>new T.Vector3().fromBufferAttribute(ps,j).applyMatrix4(m.matrixWorld));const center=ws[0].clone().add(ws[1]).add(ws[2]).divideScalar(3),normal=ids.map(j=>new T.Vector3().fromBufferAttribute(ns,j).applyMatrix3(nm)).reduce((a,b)=>a.add(b),new T.Vector3()).normalize();const view=camera.position.clone().sub(center).normalize();if(normal.dot(view)<0)continue;const light=inputs.light.clone().sub(center).normalize(),nd=Math.max(0,normal.dot(light)),half=view.add(light).normalize(),spec=Math.pow(Math.max(0,normal.dot(half)),32);faces.push({s:ws.map(w=>project(w,camera)),uv:ids.map(j=>[uv.getX(j),1-uv.getY(j)]),color:m.material.color.clone().convertLinearToSRGB(),image:m.material.map.image,shade:.38+nd*.48,spec});}});
  faces.sort((a,b)=>b.s.reduce((v,p)=>v+p.z,0)-a.s.reduce((v,p)=>v+p.z,0));api.info.render.triangles=faces.length;
  for(const f of faces){ctx.save();ctx.beginPath();ctx.moveTo(f.s[0].x,f.s[0].y);ctx.lineTo(f.s[1].x,f.s[1].y);ctx.lineTo(f.s[2].x,f.s[2].y);ctx.closePath();ctx.clip();ctx.fillStyle=`rgb(${Math.round(f.color.r*255*f.shade)},${Math.round(f.color.g*255*f.shade)},${Math.round(f.color.b*255*f.shade)})`;ctx.fillRect(0,0,width,height);ctx.save();ctx.globalCompositeOperation='multiply';drawTextureTriangle(f.image,f.s,f.uv);ctx.restore();if(f.spec>.02){ctx.fillStyle=`rgba(255,236,187,${f.spec*.65})`;ctx.fillRect(0,0,width,height);}ctx.restore();}
 }};return api;
}
boot(SHADOW_THREE).catch(e=>{console.error(e);document.getElementById('loading').hidden=false;document.getElementById('loadtext').textContent='Unable to start the 3D scene. Please reload in Safari. '+e.message;});
