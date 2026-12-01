import './style.css';
import * as THREE from 'three';
import {createRenderer} from './render/renderer.js';
import {createMaterials} from './render/materials.js';
import {createLights} from './render/lights.js';
import {createPost} from './render/post.js';
import {createJourneyLook} from './render/journey-look.js';
import {createFoldInstance} from './world/fold.js';
import {CONFIG} from './core/config.js';
import {state} from './core/state.js';
import {indianCard} from './world/indian-cards.js';


const clamp=THREE.MathUtils.clamp,lerp=THREE.MathUtils.lerp,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const loader=new THREE.TextureLoader();
const [trip,baseArt,art]=await Promise.all(['./trip/journey.json','./textures/art/atlas.json','./trip/atlas.json'].map(x=>fetch(x).then(r=>{if(!r.ok)throw Error(`Missing ${x}`);return r.json()})));
const [baseTex,tripTex,pageTex]=await Promise.all(['./textures/art/atlas.webp','./trip/atlas.webp','./textures/paper/page_albedo.png'].map(x=>loader.loadAsync(x)));
for(const tex of [baseTex,tripTex]){tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8}
pageTex.wrapS=pageTex.wrapT=THREE.RepeatWrapping;pageTex.repeat.set(3,3);
document.querySelector('.title').textContent=trip.title;document.title=trip.title+' — a paper journey';
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,350);
const view=createRenderer({canvas:document.querySelector('canvas'),quality:'medium'}),renderer=view.renderer;
const materials=createMaterials({quality:'medium'});await materials.ready;
const lights=createLights({scene,quality:'medium'}),post=createPost({renderer,scene,camera,quality:'medium'});
const journeyLook=createJourneyLook();

const all=new THREE.Group();scene.add(all);
const folds=[],cards=[],waves=[],mists=[],windows=[],life=[];
let seed=453;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const world=trip.world;
// The elevation field shares its control stations with the authored route.
const profile=world.profile;
function rawHeight(x,z){let i=0;while(i<profile.length-2&&profile[i+1][0]<x)i++;const [a,h]=profile[i],[b,k]=profile[i+1];let y=lerp(h,k,smooth(a,b,x));const slope=world.hillSlope;if(slope){const mask=smooth(slope.start,slope.start+4,x)*(1-smooth(slope.end-3,slope.end,x));y=lerp(y,slope.height*smooth(slope.front,slope.back,z),mask);}return y}
function roadDistance(x,z){
 let nearest=Infinity;
 for(const points of Object.values(trip.paths||{}))for(let i=1;i<points.length;i++){
  const [ax,az]=points[i-1],[bx,bz]=points[i],dx=bx-ax,dz=bz-az;
  const t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
  nearest=Math.min(nearest,Math.hypot(x-ax-dx*t,z-az-dz*t));
 }
 return nearest;
}
function height(x,z){
 const y=rawHeight(x,z),s=world.hillSlope;
 if(!s||x<s.start+2||x>s.end+2||z>s.front||z<s.back-7)return y;
 const terrace=Math.floor(y/.65)*.65;
 return lerp(y,terrace,smooth(.65,1.15,roadDistance(x,z)));
}
function paper(color,extra={}){return materials.paper({color,...extra})}
function mesh(g,m,parent=all){const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function ribbon(points,width,color,parent=all){const positions=[],uv=[];for(let i=0;i<points.length;i++){const p=points[i],t=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(i-1,0)]).normalize();const n=new THREE.Vector3(-t.z,0,t.x).multiplyScalar(width/2);positions.push(p.x+n.x,p.y,p.z+n.z,p.x-n.x,p.y,p.z-n.z);uv.push(0,i/5,1,i/5)}const idx=[];for(let i=0;i<points.length-1;i++){const j=i*2;idx.push(j,j+2,j+1,j+1,j+2,j+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return mesh(g,paper(color),parent)}
function card(key,x,z,h=2.2,options={}){
 let entry=art.entries[key],tex=tripTex,aw=art.width,ah=art.height;
 if(!entry&&key==='forest-3'){entry=art.entries['hills-2']}
 if(!entry&&key==='coast-9')key='cow_0';
 const native=indianCard(key,paper);
 let g;
 if(!native){
  if(!entry){entry=baseArt.sprites[key]||baseArt.sprites[options.fallback||'bushes_0'];tex=baseTex;[aw,ah]=baseArt.size}
  const [u,v,w,hp]=entry.rect;g=new THREE.PlaneGeometry(h*entry.aspect,h);const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(u+uv.getX(i)*w)/aw,1-(v+(1-uv.getY(i))*hp)/ah);
  g.translate(0,h/2,0);
 }
 const group=new THREE.Group();group.userData.paperHeight=h;group.userData.key=key;group.userData.arrivalAt=-99;group.position.set(x,options.y??height(x,z)+.025,z);group.rotation.y=options.yaw??.24;
 if(['hills-4','hills-5'].includes(key)){
  const width=h*(entry?.aspect||1)*.82,levels=[height(x-width/2,z),height(x,z),height(x+width/2,z)],top=Math.max(...levels),bottom=Math.min(...levels);
  group.position.y=top+.05;const foundation=mesh(new THREE.BoxGeometry(width,top-bottom+.14,.8),paper('#bacdb2'));foundation.position.set(x,(top+bottom)/2,z);
 }
 const flap=new THREE.Group();flap.name=key;flap.userData={hinge:true,size:h/4,foldAngle:-Math.PI/2};group.add(flap);
 if(native){const box=new THREE.Box3().setFromObject(native),scale=h/(box.max.y-box.min.y);native.scale.setScalar(scale);native.position.y=-box.min.y*scale;flap.add(native)}else{const m=paper('#ffffff',{map:tex,alphaTest:.42,vary:false});mesh(g,m,flap)}
 const tab=mesh(new THREE.PlaneGeometry(Math.min(.65,h*.4),.22).rotateX(-Math.PI/2),paper('#dac99e'),flap);tab.position.z=-.09;tab.position.y=.008;
 all.add(group);const fold=createFoldInstance(group,{tileId:`${key}-${x}-${z}`});folds.push({fold,group});cards.push(group);return group;
}
function label(text,x,z,y=height(x,z),scale=1){
 const c=document.createElement('canvas');c.width=1024;c.height=200;const ctx=c.getContext('2d');ctx.fillStyle='#f4e9cf';ctx.fillRect(0,0,1024,200);ctx.strokeStyle='#ad9775';ctx.strokeRect(10,10,1004,180);ctx.fillStyle='#59462f';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic 78px Georgia';ctx.fillText(text,512,103);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const m=paper('#ffffff',{map:tex,vary:false});const o=mesh(new THREE.PlaneGeometry(4.5*scale,.88*scale),m);o.position.set(x,y+.035,z);o.rotation.x=-Math.PI/2;return o;
}
// A single stitched sheet, with visible layered paper at its perimeter.
const terrain=new THREE.PlaneGeometry(world.bounds.width,world.bounds.depth,480,160).rotateX(-Math.PI/2);terrain.translate(world.bounds.center,0,0);const p=terrain.attributes.position,colors=[];
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,height(x,z));const zone=world.zones.find(q=>x>=q.from&&x<q.to);const color=new THREE.Color(zone?.color||'#d7c79e');color.multiplyScalar(.97+.04*Math.sin(x*2+z*4));colors.push(color.r,color.g,color.b)}terrain.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();mesh(terrain,paper('#ffffff',{fibre:'world'}));
// Exposed cream paper cores reveal the elevation of each contour shelf.
for(let level=1.3;level<world.hillSlope.height;level+=1.3){
 const pts=[];
 for(let x=world.hillSlope.start+2;x<=world.hillSlope.end+1;x+=.22){
  let lo=world.hillSlope.back-7,hi=world.hillSlope.front;
  if(rawHeight(x,lo)<level||rawHeight(x,hi)>level)continue;
  for(let k=0;k<18;k++){const mid=(lo+hi)/2;if(rawHeight(x,mid)>level)lo=mid;else hi=mid}
  pts.push(new THREE.Vector3(x,level+.035,(lo+hi)/2));
 }
 if(pts.length>1){ribbon(pts,.13,'#d7e1ba');const lower=pts.map(p=>p.clone().add(new THREE.Vector3(0,-.11,.035)));ribbon(lower,.16,'#537b5b')}
}
for(let i=0;i<6;i++){const edge=mesh(new THREE.BoxGeometry(world.bounds.width,.035,world.bounds.depth),paper(i%2?'#ba9f73':'#eee0be'));edge.position.set(world.bounds.center,-.07-i*.04,0)}
const sea=mesh(new THREE.PlaneGeometry(world.sea.width,world.sea.depth,90,20).rotateX(-Math.PI/2),paper('#278dba'));sea.position.set(world.sea.x,.09,world.sea.z);
sea.material=paper('#ffffff');
const seaPositions=sea.geometry.attributes.position,seaColors=[];
for(let i=0;i<seaPositions.count;i++){const z=seaPositions.getZ(i),depth=clamp((12-z)/24,0,1),c=new THREE.Color('#28b4b2').lerp(new THREE.Color('#2164a4'),depth);seaColors.push(c.r,c.g,c.b)}
sea.geometry.setAttribute('color',new THREE.Float32BufferAttribute(seaColors,3));
for(let j=0;j<8;j++){const pts=[];for(let i=0;i<=180;i++){const x=world.sea.shoreStart+i*world.sea.width/180;pts.push(new THREE.Vector3(x,.11+j*.004,-5.5-j*2+Math.sin(i*.13+j)*.55))}const w=ribbon(pts,j%2?.045:.085,j%2?'#8ed6dc':'#f3faf0');w.userData.base=w.geometry.attributes.position.array.slice();waves.push(w)}
// Every road, including the switchbacks, is actual traversable geometry.
const routes=new Map();
function makeRoute(step){const id=`${step.from}-${step.to}`;if(routes.has(id))return routes.get(id);const a=trip.stops[step.from].position,b=trip.stops[step.to].position;let control;const routeGroup=new THREE.Group();all.add(routeGroup);
 if(step.mode==='Flight'){
  const dx=b[0]-a[0],dz=b[2]-a[2];control=[0,.08,.3,.7,.92,1].map(t=>new THREE.Vector3(lerp(a[0],b[0],t),Math.max(lerp(a[1],b[1],t)+Math.sin(Math.PI*t)*18+.65,height(lerp(a[0],b[0],t),lerp(a[2],b[2],t)+Math.sin(Math.PI*t)*-4)+Math.sin(Math.PI*t)*6+.65),lerp(a[2],b[2],t)+Math.sin(Math.PI*t)*-4));
 }else if(trip.paths?.[id])control=trip.paths[id].map(([x,z])=>new THREE.Vector3(x,height(x,z)+.055,z));
 else{control=[0,.25,.5,.75,1].map(t=>{const x=lerp(a[0],b[0],t),z=lerp(a[2],b[2],t)+Math.sin(Math.PI*t)*3;return new THREE.Vector3(x,height(x,z)+.055,z)})}
 const curve=new THREE.CatmullRomCurve3(control,false,'centripetal');const route={curve,step,group:routeGroup,points:curve.getSpacedPoints(300)};
 route.travel=[0];let cost=0;for(let k=1;k<=300;k++){const prev=route.points[k-1],p=route.points[k],d=p.distanceTo(prev),slope=(p.y-prev.y)/Math.max(d,.001);cost+=d*(1+Math.max(0,slope)*2.2-Math.max(0,-slope)*.25);route.travel.push(cost)}route.travel=route.travel.map(c=>c/cost);
 if(step.mode==='Flight'){
  const tube=mesh(new THREE.TubeGeometry(curve,220,.018,5,false),paper('#ad4438'),routeGroup);tube.castShadow=false;
  for(const q of [control[0],control.at(-1)]){const pin=mesh(new THREE.SphereGeometry(.11,10,8),paper('#ad4438'),routeGroup);pin.position.copy(q);const line=mesh(new THREE.CylinderGeometry(.012,.012,.75,5),paper('#866f51'),routeGroup);line.position.copy(q).add(new THREE.Vector3(0,-.36,0))}
 }else{ribbon(route.points,.75,'#efe1bd',routeGroup);ribbon(route.points.map(p=>p.clone().add(new THREE.Vector3(0,.008,0))),.022,'#b89d72',routeGroup)}
 routes.set(id,route);return route;
}
for(const steps of Object.values(trip.plans))for(const s of steps)if(s.type==='leg')makeRoute(s);
// Printed scenery is seeded once. It rises from its own hinge as the traveller comes close.
for(const zone of world.zones)for(let x=zone.from;x<zone.to;x+=2.2){
 for(let j=0;j<4;j++){
  const back=j<2;let z=(back?-1:1)*(3+rand()*10);
  if(zone.zRange)z=lerp(zone.zRange[0],zone.zRange[1],rand());
  if(x>world.sea.shoreStart)z=back?rand()*3:3+rand()*10;
  const close=[...routes.values()].some(r=>r.step.mode!=='Flight'&&r.points.some((p,i)=>i%8===0&&Math.hypot(p.x-x,p.z-z)<1.3));if(close)continue;
  const pool=back?zone.back:zone.front,key=pool[Math.floor(rand()*pool.length)],h=zone.heights[back?1:0]*(.85+rand()*.3);
  card(key,x+(rand()-.5),z,h,{fallback:zone.fallback});
 }
}
// Grouped little cut-outs keep the page richly printed without one draw per tuft.
function fillerPatch(x,z,count=7){
 const group=new THREE.Group();group.position.set(x,height(x,z)+.03,z);group.userData={key:'filler',paperHeight:.6};
 const flap=new THREE.Group();flap.userData={hinge:true,size:.16,foldAngle:-Math.PI/2};group.add(flap);
 const positions=[],uvs=[],indices=[];
 const pool=['bushes_0','bushes_3','fern_0','flower_bed_0','mossy_boulder_0','mountains_rocks_2'];
 for(let j=0;j<count;j++){
  const dx=(rand()-.5)*2.8,dz=(rand()-.5)*2.8;
  if(roadDistance(x+dx,z+dz)<.85)continue;
  const e=baseArt.sprites[pool[Math.floor(rand()*pool.length)]],h=.22+rand()*.36,w=h*e.aspect,y=height(x+dx,z+dz)-group.position.y+.025;
  const [a,b,c,d]=e.rect,n=positions.length/3;
  positions.push(dx-w/2,y,dz,dx+w/2,y,dz,dx+w/2,y+h,dz,dx-w/2,y+h,dz);
  uvs.push(a/4096,1-(b+d)/4096,(a+c)/4096,1-(b+d)/4096,(a+c)/4096,1-b/4096,a/4096,1-b/4096);indices.push(n,n+1,n+2,n,n+2,n+3);
 }
 if(!positions.length)return;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();mesh(g,paper('#ffffff',{map:baseTex,alphaTest:.42,vary:false}),flap);
 all.add(group);cards.push(group);folds.push({group,fold:createFoldInstance(group,{tileId:'understory-'+x+'-'+z})});
}
for(const area of [[-9,12,-14,14],[35,56,-15,12],[55,70,-25,6]])for(let x=area[0];x<area[1];x+=3.1)for(let z=area[2];z<area[3];z+=3.1)fillerPatch(x,z);
for(const [x,z] of [[38,7],[56,7],[38,1],[57,0],[38,-5],[57,-7],[61,-13],[65,-14],[53,-20],[58,-22],[64,-21]])for(let j=0;j<3;j++){
 const dx=(j-1)*.85,dz=j%2*.7;
 if(roadDistance(x+dx,z+dz)>1.1)card(j%2?'hills-2':'hills-3',x+dx,z+dz,2.2+rand()*.9);
}
for(let x=37;x<66;x+=2.7)for(let z=-13;z<10;z+=4.8)if(roadDistance(x,z)>1.15&&rand()<.45)card('hills-11',x,z,.4+rand()*.4);
// Fields under the southbound plane: scored patchwork and printed crop rows.
const fields=world.fields;
for(let x=fields.from;x<fields.to;x+=3.6)for(let z=fields.back;z<fields.front;z+=4){
 const pts=[];for(let i=0;i<=10;i++){const xx=x+i*.34;pts.push(new THREE.Vector3(xx,height(xx,z)+.035,z))}
 ribbon(pts,3.7,(Math.round(x+z)%3)?'#b2bf73':'#86ab78');
 for(let row=0;row<4;row++){const zz=z-1.3+row*.8;card('hills-1',x+1.5,zz,.25,{yaw:0})}
}
// Landmarks, placed rather than scattered.
const landmarks=world.landmarks;
for(const [key,x,z,h,fallback] of landmarks)card(key,x,z,h,{fallback});
const wallSpec=world.wall;
if(wallSpec){
 const {x,z,width,height:h}=wallSpec,y=height(x,z);
 const wall=mesh(new THREE.BoxGeometry(width,h,.25),paper('#99a89b'));wall.position.set(x,y+h/2,z);
 for(let i=0;i<7;i++){const seam=mesh(new THREE.BoxGeometry(.015,h,.26),paper('#62776a'));seam.position.set(x-width/2+i*width/6,y+h/2,z)}
 for(const g of cards)if(g.userData.key==='hills-9')g.position.y+=h;
}
// Tea terraces and a separate narrow-gauge railway follow the slope.
const terraces=world.terraces;
if(terraces)for(let row=0;row<terraces.rows;row++)for(let i=0;i<terraces.columns;i++){const x=lerp(terraces.start,terraces.end,i/(terraces.columns-1)),z=terraces.back+row*terraces.spacing;if(![...routes.values()].some(r=>r.step.mode!=='Flight'&&r.points.some((p,i)=>i%6===0&&Math.hypot(p.x-x,p.z-z)<.9)))card(terraces.key,x,z,.52,{yaw:.08})}
const railpts=Array.from({length:151},(_,i)=>{const t=i/150,x=lerp(world.rail.start,world.rail.end,t),z=world.rail.z+Math.sin(t*5)*1.2;return new THREE.Vector3(x,height(x,z)+.065,z)});
for(const dz of [-.2,.2])ribbon(railpts.map(p=>p.clone().add(new THREE.Vector3(0,0,dz))),.035,'#7e7461');
for(let i=0;i<railpts.length;i+=3){const p=railpts[i];const tie=mesh(new THREE.BoxGeometry(.1,.035,.7),paper('#9c7851'));tie.position.copy(p)}
const train=card(world.rail.engine,world.rail.end-5,world.rail.z,1.35,{yaw:0}),coach=card(world.rail.coach,world.rail.end-7.2,world.rail.z,1.1,{yaw:0});
for(const [id,stop] of Object.entries(trip.stops)){if(stop.label===false)continue;const [x,,z]=stop.position;label(stop.name.toUpperCase()+(stop.elevation>=2000?' · '+stop.elevation.toLocaleString()+' m':''),x+1,z+2.2)}
for(let i=0;i<12;i++){const x=lerp(world.mist.start,world.mist.end,rand()),z=world.mist.back+rand()*world.mist.depth;const o=card(world.mist.key,x,z,1.2,{y:height(x,z)+1+rand()*2,fallback:'cloud_0'});o.traverse(child=>{if(!child.isMesh)return;child.castShadow=false;if(child.geometry.attributes.uv&&child.material.map){child.material=new THREE.MeshLambertMaterial({map:tripTex,transparent:true,opacity:.24,depthWrite:false,side:THREE.DoubleSide})}else child.visible=false});mists.push({o,x,z,phase:rand()*6})}
for(const route of routes.values())if(route.step.mode==='Flight')for(let i=1;i<13;i++){
 const p=route.curve.getPointAt(i/14);
 for(let lane=0;lane<3;lane++){
  const cloud=card('cloud_'+((i+lane)%3),p.x+(lane-1)*3,p.z-5-lane*3,2.4+(i%3)*.45,{y:Math.max(1,p.y-4-lane*.5),yaw:.1});
  cloud.userData.flightCloud=true;cloud.traverse(o=>{if(o.isMesh)o.castShadow=false});
 }
}
// Each region has a few independent, seek-safe paper performances.
for(const g of cards){
 const key=g.userData.key;
 if(['forest-4','forest-5','coast-1','coast-2','coast-5','coast-12'].includes(key))life.push({g,key,base:g.position.clone(),phase:rand()*6});
}
for(const [x,z] of [[144,-8],[166,-8],[172,-10]]){
 const g=card('coast-8',x,z,1.0,{y:3.4,yaw:0});life.push({g,key:'gull',base:g.position.clone(),phase:rand()*6});
}
function translucent(g,opacity){
 g.traverse(o=>{if(!o.isMesh)return;o.castShadow=false;if(o.material.map)o.material=new THREE.MeshLambertMaterial({map:o.material.map,transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide});else o.visible=false});
}
const steam=[];
for(let i=0;i<5;i++){const g=card('smoke_0',world.rail.end-5,world.rail.z,.5,{y:9});translucent(g,.6);steam.push(g)}
const spray=[];
for(let i=0;i<7;i++){const g=card('smoke_1',103,-7,.22,{y:height(103,-7)+.2});translucent(g,.5);spray.push(g)}
function animateLife(t,fly){
 for(const {g,key,base,phase} of life){
  g.position.copy(base);g.rotation.z=0;
  if(key==='forest-4'){g.position.x+=Math.sin(t*.36+phase)*2.2;g.position.y=height(g.position.x,g.position.z)+.04+Math.abs(Math.sin(t*3))* .045;g.rotation.z=Math.sin(t*2.5)*.017}
  if(key==='forest-5'||key==='gull'){g.position.x+=Math.sin(t*.7+phase)*4;g.position.z+=Math.cos(t*.7+phase)*1.4;g.position.y+=2+Math.sin(t*1.4+phase)*.6;g.rotation.z=Math.cos(t*.7+phase)*.22}
  if(key==='coast-1'||key==='coast-2')g.rotation.z=Math.sin(t*.8+phase)*.035;
  if(key==='coast-5'){g.position.y+=.09+Math.sin(t*1.6+phase)*.1;g.rotation.z=Math.sin(t*1.3+phase)*.055}
  if(key==='coast-12'){g.position.z+=Math.sin(t*1.1+phase)*.35;g.scale.y=.8+Math.sin(t*1.1+phase)*.2}
 }
 const railT=.5+Math.sin(t*.16)*.29;
 for(const [g,lag] of [[train,0],[coach,.09]]){const q=railpts[Math.round(clamp(railT-lag,0,1)*150)];g.position.copy(q)}
 for(let i=0;i<steam.length;i++){const f=(t*.8+i/steam.length)%1,g=steam[i];g.position.copy(train.position).add(new THREE.Vector3(.6-f*.9,1+f*1.8,0));g.scale.setScalar(.65+f);g.visible=!fly&&f<.94}
 for(let i=0;i<spray.length;i++){const f=(t*1.8+i/spray.length)%1,g=spray[i];g.position.set(103+(i-3)*.12, height(103,-7)+.2+Math.sin(f*Math.PI)*.55,-6.7+f*.5);g.scale.setScalar(.7+f*.6)}
 for(let i=0;i<seaPositions.count;i++){const x=seaPositions.getX(i),z=seaPositions.getZ(i);seaPositions.setY(i,Math.sin(x*.65+z*.75-t*1.4)*.028)}seaPositions.needsUpdate=true;sea.geometry.computeVertexNormals();
 for(let j=0;j<waves.length;j++){
  const g=waves[j].geometry,p=g.attributes.position,base=waves[j].userData.base;
  for(let i=0;i<p.count;i++){const x=base[i*3],z=base[i*3+2];p.setXYZ(i,x,.14+Math.sin(x*.7+t*1.7+j)*.035,z+Math.sin(t*.85+j)*.24)}p.needsUpdate=true;
 }
}
// A small thick paper taxi: side print, roof fold, wheels and illuminated windows.
const taxi=new THREE.Group();all.add(taxi);
const silhouette=new THREE.Shape();silhouette.moveTo(-.65,.22);silhouette.lineTo(-.65,.45);silhouette.quadraticCurveTo(-.65,.53,-.47,.53);silhouette.lineTo(-.29,.8);silhouette.quadraticCurveTo(.02,.9,.25,.78);silhouette.lineTo(.4,.54);silhouette.lineTo(.65,.49);silhouette.lineTo(.68,.22);silhouette.closePath();
const body=mesh(new THREE.ExtrudeGeometry(silhouette,{depth:.48,bevelEnabled:false}),paper('#d7a33f'),taxi);body.position.z=-.24;
const bonnet=mesh(new THREE.BoxGeometry(.26,.02,.49),paper('#ebc979'),taxi);bonnet.position.set(.5,.5,0);
for(const z of [-.255,.255]){const trim=mesh(new THREE.BoxGeometry(1.25,.035,.014),paper('#e8d7b3'),taxi);trim.position.set(0,.33,z)}
for(const z of [-.247,.247])for(const x of [-.2,.13]){const w=mesh(new THREE.PlaneGeometry(.25,.21),paper('#81a5a0',{emissive:'#f3c978',emissiveIntensity:.2}),taxi);w.position.set(x,.66,z);if(z<0)w.rotation.y=Math.PI;windows.push(w.material)}
for(const x of [-.36,.36])for(const z of [-.27,.27]){const wheel=mesh(new THREE.CylinderGeometry(.15,.15,.075,14).rotateX(Math.PI/2),paper('#514436'),taxi);wheel.position.set(x,.18,z)}
const taxsign=mesh(new THREE.BoxGeometry(.27,.09,.19),paper('#f5e8bc'),taxi);taxsign.position.y=.87;
const airplane=new THREE.Group();airplane.scale.setScalar(.76);all.add(airplane);
const vertices=[-1,0,.55,1.15,0,0,-.55,.12,0, -1,0,-.55,-.55,.12,0,1.15,0,0, -.55,.12,0,-.25,-.22,0,1.15,0,0];
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));pg.computeVertexNormals();const foldedCore=mesh(pg,paper('#f5e9d0'),airplane);
for(let i=0;i<6;i++){const dot=mesh(new THREE.CircleGeometry(.028,10).rotateX(-Math.PI/2),paper('#8eaaa1',{emissive:'#f4c66b',emissiveIntensity:.2}),airplane);dot.position.set(-.32+i*.16,.065,.035);windows.push(dot.material)}
const crease=mesh(new THREE.BoxGeometry(1.3,.018,.018),paper('#bdac8b'),airplane);crease.position.set(.1,.005,0);
function vehiclePrint(key,h,parent){
 const e=art.entries[key];if(!e)return false;
 for(const child of parent.children)child.visible=false;
 const [u,v,w,hp]=e.rect;
 for(const side of [-1,1]){
  const g=new THREE.PlaneGeometry(h*e.aspect,h);g.translate(0,h/2+.025,side*.025);const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(u+uv.getX(i)*w)/art.width,1-(v+(1-uv.getY(i))*hp)/art.height);
  const face=mesh(g,paper('#ffffff',{map:tripTex,alphaTest:.42,vary:false,variant:'traveller'}),parent);face.userData.vehiclePrint=true;
 }
 return true;
}
vehiclePrint('transport-3',.95,taxi);
// Keep the folded 3D core and layer the supplied printed plane across its wings.
if(art.entries['transport-2']){
 foldedCore.visible=false;crease.visible=false;
 const e=art.entries['transport-2'],[u,v,w,hp]=e.rect,g=new THREE.PlaneGeometry(2.1*e.aspect,2.1),uv=g.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,(u+uv.getX(i)*w)/art.width,1-(v+(1-uv.getY(i))*hp)/art.height);
 g.rotateX(-Math.PI/2);const wing=mesh(g,paper('#ffffff',{map:tripTex,alphaTest:.42,vary:false,variant:'traveller'}),airplane);wing.position.y=.025;
}
const clock=s=>{const[h,m]=s.split(':').map(Number);return h*60+m};
const format=s=>{const [h,m]=s.split(':').map(Number);return `${h%12||12}:${String(m).padStart(2,'0')} <span style="font-size:13px">${h<12?'AM':'PM'}</span>`};
const date=s=>new Date(s+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
let plan=location.hash==='#without-gokarna'?'without-gokarna':'with-gokarna',steps=[],total=0,time=0,paused=false,index=-1,ended=false,ready=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const focus=new THREE.Vector3(),cameraTarget=new THREE.Vector3(),look=new THREE.Vector3();let initial=true;let arrival=null;
function selectPlan(id,replace=true){plan=id;steps=trip.plans[id];total=steps.reduce((n,s)=>n+s.seconds,0)+3;time=0;index=-1;ended=false;paused=false;initial=true;
 for(const b of document.querySelectorAll('[data-plan]'))b.setAttribute('aria-pressed',b.dataset.plan===id);
 if(replace)history.replaceState(null,'','#'+id);
 // Hide the branch that does not belong to the selected plan.
 for(const g of cards)g.userData.planVisible=g.visible=!(world.hideByPlan?.[id]||[]).some(r=>g.position.x>=r.x[0]&&g.position.x<=r.x[1]&&g.position.z>=r.z[0]&&g.position.z<=r.z[1]);
 const used=new Set(steps.filter(s=>s.type==='leg').map(s=>s.from+'-'+s.to));for(const [id,r] of routes)r.group.visible=r.step.mode!=='Flight'&&used.has(id);
}
function showCard(s,home=false){const card=document.querySelector('#card');if(home){card.innerHTML=`<div class="meta"><span>Home</span><span>${date(s.date)}</span></div><h1>${trip.stops[s.to].name}, ${clock(s.reach)>1200?'under the stars.':'by evening.'}</h1><div class="stay">${s.reach} · ${trip.title}</div>`;return}
 if(s.type==='stay')card.innerHTML=`<div class="meta"><span>${s.nights} nights</span><span>${Number(s.date.slice(-2))}–${Number(s.until.slice(-2))} December</span></div><h1>${trip.stops[s.stop].name}</h1><div class="stay">${date(s.date)} – ${date(s.until)}</div>`;
 else card.innerHTML=`<div class="meta"><span>${s.mode} · ${date(s.date)}</span><span>${s.km?`${s.km} km`:s.duration}</span></div><div class="times"><div><b>${format(s.leave)}</b><small>${trip.stops[s.from].name}</small></div><div class="arrow">→</div><div><b>${format(s.reach)}</b><small>${trip.stops[s.to].name}</small></div></div>`;
}
function renderAt(t,dt=0,snap=false){
 let accum=0,i=0;while(i<steps.length-1&&t>=accum+steps[i].seconds)accum+=steps[i++].seconds;
 const s=steps[i],u=clamp((t-accum)/s.seconds,0,1),home=i===steps.length-1&&u>=1;
 if(index!==i||home&&!ended){index=i;showCard(s,home);if(s.type==='stay'){const center=trip.stops[s.stop].position;arrival={at:accum,x:center[0],z:center[2]}}else arrival=null}ended=home;let pos,tangent=new THREE.Vector3(1,0,0),lean=0,minute=800;
 if(s.type==='leg'){
  // Sine acceleration and braking; distance parameterization gives climbs more time.
  let e=u*u*(3-2*u);if(trip.paths?.[s.from+'-'+s.to])e=Math.pow(e,1.04);
  const route=makeRoute(s);
  if(s.mode!=='Flight'){let k=1;while(k<300&&route.travel[k]<e)k++;e=((k-1)+(e-route.travel[k-1])/Math.max(.00001,route.travel[k]-route.travel[k-1]))/300}
  pos=route.curve.getPointAt(e);tangent=route.curve.getTangentAt(e);
  const prev=route.curve.getTangentAt(clamp(e-.015,0,1)),next=route.curve.getTangentAt(clamp(e+.015,0,1));lean=clamp(prev.x*next.z-prev.z*next.x,-.3,.3);
  minute=lerp(clock(s.leave),clock(s.reach),e);
 }else{const p=trip.stops[s.stop].position;pos=new THREE.Vector3(p[0],height(p[0],p[2])+.055,p[2]);minute=lerp(600,1010,u)}
 const fly=s.mode==='Flight'&&!home;for(const r of routes.values())if(r.step.mode==='Flight')r.group.visible=fly&&r===makeRoute(s);
 taxi.visible=!fly;airplane.visible=fly;const vehicle=fly?airplane:taxi;
 const previousRotation=vehicle.rotation.clone();
 vehicle.position.copy(pos);const moving=s.type==='leg'&&!home;
 vehicle.rotation.set(0,-Math.atan2(tangent.z,tangent.x),0);
 if(fly){vehicle.rotation.z=Math.asin(clamp(tangent.y,-.6,.6))*.7;vehicle.rotation.x=-lean*1.4+Math.sin(t*2)*.035}
 else{const speed=moving?Math.sin(Math.PI*u):0;vehicle.position.y+=speed*(Math.sin(t*24)*.015+Math.sin(t*11)*.009);vehicle.rotation.x=-lean*.5;vehicle.rotation.z=tangent.y*.22+speed*Math.sin(t*11)*.014}
 if(!snap&&!reduce){const k=1-Math.exp(-dt*9);for(const axis of ['x','y','z']){const target=vehicle.rotation[axis],old=previousRotation[axis];vehicle.rotation[axis]=old+Math.atan2(Math.sin(target-old),Math.cos(target-old))*k}}
 state.time=t;Object.assign(state.traveller,{x:pos.x,y:pos.y,z:pos.z});
 document.body.dataset.night=journeyLook.update(pos.x,minute,dt,snap)?'true':'false';
 focus.copy(pos).add(new THREE.Vector3(0,.65,0));
 const portrait=innerWidth<650,isHill=s.type==='leg'&&!!trip.paths?.[s.from+'-'+s.to];
 let offset=new THREE.Vector3(portrait?7:8,portrait?9:8,portrait?14:12);
 let aimOffset=new THREE.Vector3(1.1,.2,-1.3);
 if(isHill){offset.set(6,8,15);aimOffset.set(.4,.45,-2)}
 if(s.type==='stay'&&trip.stops[s.stop].elevation>=2000){offset.set(6,10,16);aimOffset.set(1.7,.6,-2)}
 if(s.type==='leg'&&s.from==='coorg'){offset.set(5,10,13);aimOffset.set(2,-1,-3)}
 if(fly){const direction=Math.sign(trip.stops[s.to].position[0]-trip.stops[s.from].position[0]),phase=smooth(.15,.4,u);offset.set(7,9,14).lerp(new THREE.Vector3(-10*direction,17,20),phase);aimOffset.set(1,.2,-1.3).lerp(new THREE.Vector3(0,-4,0),phase);airplane.scale.setScalar(lerp(.5,1,phase))}
 cameraTarget.copy(pos).add(offset);
 const aim=pos.clone().add(aimOffset);
 if(isHill){
  const w=smooth(.015,.16,u)*(1-smooth(.83,1,u)),h=world.hillCamera;
  const center=new THREE.Vector3(...h.look),overview=center.clone().add(new THREE.Vector3(...h.offset));
  cameraTarget.lerp(overview,w);aim.lerp(center,w);
 }
 taxi.scale.setScalar(isHill?1.65:1);
 if(initial||snap){camera.position.copy(cameraTarget);look.copy(aim);initial=false}else{const k=1-Math.exp(-dt*3.4);camera.position.lerp(cameraTarget,k);look.lerp(aim,k)}camera.lookAt(look);
 // A thin paper taxi must remain legible while its chassis turns through a hairpin.
 const viewYaw=Math.atan2(camera.position.x-taxi.position.x,camera.position.z-taxi.position.z),delta=viewYaw-taxi.rotation.y;
 const faceAngle=Math.atan2(Math.sin(delta*2),Math.cos(delta*2))/2;
 for(const child of taxi.children)if(child.userData.vehiclePrint)child.rotation.y=Math.sign(faceAngle)*Math.max(0,Math.abs(faceAngle)-.65);
 for(const {fold,group} of folds){const dx=group.position.x-pos.x,dz=group.position.z-pos.z,d=Math.hypot(dx,dz);const along=(dx*7+dz*14)/15.65,across=Math.abs(dx*14-dz*7)/15.65;const protectedLandmark=['hills-5','forest-6','forest-7','coast-3','coast-4','coast-6','india-gate','landmarks-2','landmarks-9'].includes(group.userData.key);const blocking=!protectedLandmark&&group.position.y+(group.userData.paperHeight||1)>pos.y+.4&&along>.25&&along<14&&across<.8+(group.userData.paperHeight||1)*.32+((s.type==='stay'||u>.7)?.85:0);const cascade=arrival&&Math.hypot(group.position.x-arrival.x,group.position.z-arrival.z)<12;const delay=cascade?Math.hypot(group.position.x-arrival.x,group.position.z-arrival.z)*.065:0;const hillScenery=isHill&&group.position.x>35&&group.position.x<66&&group.position.z<12;const up=(d<18||hillScenery)&&(!blocking||hillScenery)&&(!group.userData.flightCloud||fly)&&(!cascade||t-arrival.at>=delay);group.visible=group.userData.planVisible!==false&&(!group.userData.flightCloud||fly)&&(hillScenery||!blocking||fold.progress>.08);if(group.userData.flightCloud)group.visible=fly&&pos.y>3;if(cascade&&t-arrival.at<.06&&!snap)fold.snap(0);fold.setTarget(up);if(snap||reduce)fold.snap(up?1:0);else fold.update(dt)}
 for(const {o,x,z,phase} of mists){o.position.x=x+Math.sin(t*.32+phase)*1.5;o.position.z=z+Math.sin(t*.2+phase)*.3}
 animateLife(t,fly);
 for(const m of windows)m.emissiveIntensity=minute>1130||minute<345?2:.15;
 if(fly){CONFIG.lights.fade.start=35;CONFIG.lights.fade.end=75;CONFIG.dof.farGain=.3;CONFIG.dof.focusBand=.5}else if(isHill){CONFIG.lights.fade.start=38;CONFIG.lights.fade.end=72;CONFIG.dof.farGain=.28;CONFIG.dof.focusBand=.58}else{CONFIG.lights.fade.start=16;CONFIG.lights.fade.end=42;CONFIG.dof.farGain=1;CONFIG.dof.focusBand=.36}
 lights.update(dt,{position:pos},camera);materials.update(dt);post.setFocus(focus);post.render(dt);
 document.querySelector('#hint').textContent=paused?'Ⅱ':'';
}
selectPlan(plan);const requested=Number(new URLSearchParams(location.search).get('t'));if(requested>0){time=clamp(requested,0,total);paused=true}
view.setSize(innerWidth,innerHeight);post.setSize(innerWidth,innerHeight);renderAt(time,0,true);ready=true;document.querySelector('#loading').classList.add('ready');
let last=performance.now(),reducedIndex=-1;
function frame(now){
 const dt=Math.min((now-last)/1000,.06);last=now;
 if(!paused&&(!ended||time<total)){
  time=Math.min(total,time+dt);
  if(reduce){let a=0,k=0;while(k<steps.length-1&&time>=a+steps[k].seconds)a+=steps[k++].seconds;
   if(time>=total-3){if(!ended)renderAt(total,0,true)}else if(k!==reducedIndex){reducedIndex=k;renderAt(a+steps[k].seconds*.5,0,true)}
  }else renderAt(time,dt);
 }
 requestAnimationFrame(frame);
}requestAnimationFrame(frame);
function toggle(){if(ended){time=0;index=-1;ended=false;paused=false;initial=true}else paused=!paused;if(reduce)renderAt(time,0,true);document.querySelector('#hint').textContent=paused?'Ⅱ':''}
document.body.addEventListener('click',e=>{if(!e.target.closest('button,a'))toggle()});document.addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();toggle()}});
for(const b of document.querySelectorAll('[data-plan]'))b.addEventListener('click',()=>{selectPlan(b.dataset.plan);renderAt(0,0,true)});
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(trip.plans[id]&&id!==plan){selectPlan(id,false);renderAt(0,0,true)}});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();view.setSize(innerWidth,innerHeight);post.setSize(innerWidth,innerHeight);renderAt(time,0,true)});
// Deterministic preview controls used by the contact-sheet command.
window.__journey={trip,get time(){return time},get total(){return total},get paused(){return paused},get plan(){return plan},get index(){return index},seek(t){time=clamp(t,0,total);paused=true;renderAt(time,0,true);document.querySelector('#hint').textContent=''},select(id){selectPlan(id);renderAt(0,0,true)},inspect(){const project=p=>{const q=p.clone().project(camera);return {x:(q.x+1)*innerWidth/2,y:(1-q.y)*innerHeight/2}};return {hairpins:(world.hairpins||[]).map(([x,z])=>project(new THREE.Vector3(x,height(x,z),z))),taxi:project(taxi.position),yaw:taxi.rotation.y,planeWidth:(()=>{const pts=[[-1.63,-1.05],[-1.63,1.05],[1.63,-1.05],[1.63,1.05]].map(([x,z])=>project(new THREE.Vector3(x,0,z).applyMatrix4(airplane.matrixWorld)).x);return Math.max(...pts)-Math.min(...pts)})()}},ready};
