// Folded cardstock supplements for sheets that have not arrived yet.
// An arriving atlas entry always takes priority over these editable paper shapes.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export function printedProp(key,paper){
 const root=new THREE.Group();let n=0;
 const ink='#65513b',cream='#e5d6b4',ochre='#c9a35c',green='#486c4b',red='#b96745',blue='#648e94';
 function shape(points,color,z=0){const s=new THREE.Shape();s.moveTo(...points[0]);for(const p of points.slice(1))s.lineTo(...p);s.closePath();return add(new THREE.ShapeGeometry(s),color,z)}
 function add(g,color,z=0){const m=paper(color);const o=new THREE.Mesh(g,m);o.position.z=z+n++*.0002;o.castShadow=true;o.receiveShadow=true;root.add(o);return o}
 function rect(x,y,w,h,color,z=.018){const o=add(new THREE.PlaneGeometry(w,h),color,z);o.position.x=x+w/2;o.position.y=y+h/2;return o}
 function ellipse(x,y,rx,ry,color,z=.025){const o=add(new THREE.CircleGeometry(1,24),color,z);o.position.x=x;o.position.y=y;o.scale.set(rx,ry,1);return o}
 function path(draw,color,z=.01){const s=new THREE.Shape();draw(s);return add(new THREE.ShapeGeometry(s,24),color,z)}
 function window(x,y,w=.12,h=.18){rect(x-.012,y-.012,w+.024,h+.024,ink,.03);const o=rect(x,y,w,h,'#c9d8bd',.035);o.material=paper('#bad1b9',{emissive:'#e1ab52',emissiveIntensity:.3});rect(x+w/2-.007,y,.014,h,cream,.04)}
 function leaf(x,y,angle,scale=1,color=green){const o=shape([[0,0],[-.1,.18],[-.07,.4],[0,.6],[.08,.37],[.09,.16]],color,.04);o.position.x=x;o.position.y=y;o.rotation.z=angle;o.scale.setScalar(scale)}
 if(key==='city-12'){
  shape([[-.72,0],[-.72,1.58],[-.85,1.58],[-.85,1.76],[-.6,1.76],[-.6,1.9],[.6,1.9],[.6,1.76],[.85,1.76],[.85,1.58],[.72,1.58],[.72,0],[.35,0],[.35,.92],[.3,1.08],[.16,1.18],[0,1.22],[-.16,1.18],[-.3,1.08],[-.35,.92],[-.35,0]],'#cbb588');
  rect(-.84,0,1.68,.12,ochre);rect(-.73,1.52,1.46,.07,ochre);rect(-.53,1.77,1.06,.045,ink);rect(-.58,1.31,1.16,.055,ochre);
  for(const x of [-.61,.51]){rect(x,.15,.1,1.15,'#dbc79f');rect(x-.025,1.35,.15,.075,ochre)}
 }else if(key==='city-2'){
  rect(-1.45,0,2.9,.68,cream);rect(-1.6,.65,3.2,.12,'#8d978d');rect(.75,.65,.18,1.08,cream);shape([[.55,1.5],[.62,1.85],[1.11,1.85],[1.18,1.5]],blue);rect(.53,1.85,.68,.06,ink);
  for(let i=0;i<12;i++)window(-1.35+i*.23,.22,.13,.23);rect(-1.3,.07,2.6,.04,red);rect(.81,1.85,.03,.4,ink);
 }else if(key==='city-4'){
  for(let i=0;i<3;i++){const x=-1.1+i*.78;rect(x,0,.73,1.12,[cream,'#b98164','#a9b49a'][i]);shape([[x-.05,1.1],[x+.36,1.55],[x+.8,1.1]],i%2?ink:red);for(const dy of [.25,.72])for(const dx of [.12,.43])window(x+dx,dy,.16,.22);rect(x+.31,0,.18,.43,ink)}
 }else if(key==='coast-3'){
  rect(-.65,0,1.3,.22,ochre);rect(-.48,.15,.96,.28,'#b87a50');
  for(let j=0;j<6;j++){const w=1.24-j*.14,y=.4+j*.22;shape([[-w/2,y],[-w/2+.06,y+.2],[w/2-.06,y+.2],[w/2,y]],j%2?'#b2b9a1':'#c69c69');rect(-w/2-.04,y,w+.08,.035,ink);for(let i=0;i<Math.max(1,5-j);i++){const x=-w/2+.13+i*(w-.15)/Math.max(1,5-j);ellipse(x,y+.13,.035,.07,i%2?red:blue)}}
  for(const x of [-.15,0,.15]){rect(x-.015,1.72,.03,.14,ochre);ellipse(x,1.87,.045,.055,ochre)}
  path(s=>{s.moveTo(-.17,0);s.lineTo(-.17,.3);s.quadraticCurveTo(0,.58,.17,.3);s.lineTo(.17,0)},ink,.045);
 }else if(key==='coast-4'){
  shape([[-.32,0],[-.2,1.8],[.2,1.8],[.32,0]],cream);for(const y of [.25,.75,1.25])shape([[-.31+y*.06,y],[-.29+y*.06,y+.22],[.29-y*.06,y+.22],[.31-y*.06,y]],red,.02);
  rect(-.31,1.75,.62,.08,ink);rect(-.2,1.83,.4,.28,blue);shape([[-.32,2.09],[0,2.35],[.32,2.09]],red);for(const x of [-.12,.07])window(x,1.86,.07,.18);
 }else if(key==='coast-5'){
  shape([[-1.1,.5],[-.78,.02],[.76,.02],[1.08,.5]],blue);shape([[-1.1,.5],[-.95,.37],[.96,.37],[1.08,.5]],red,.025);rect(-.9,.12,1.8,.045,cream);rect(-.1,.5,.04,.95,ink);shape([[-.06,1.43],[-.06,.63],[.67,.63]],cream);rect(-.56,.5,.45,.28,ochre);window(-.49,.56,.26,.12);
 }else if(key==='coast-6'||key==='forest-7'){
  rect(-.9,0,1.8,.8,key==='coast-6'?cream:'#b4895d');shape([[-1.12,.75],[-.75,1.2],[.8,1.2],[1.14,.75]],key==='coast-6'?'#b89b63':red);for(let i=0;i<18;i++)rect(-1+i*.12,.8,.025,.22,ochre,.03);
  for(const x of [-.7,.53])rect(x,0,.07,.78,ink);window(-.48,.27,.29,.3);window(.2,.27,.29,.3);rect(-.09,0,.19,.51,ink);rect(-1,-.03,2,.08,ink);
 }else if(key==='coast-7'){
  rect(-.018,0,.035,1.1,ink);path(s=>{s.moveTo(-.8,.95);s.quadraticCurveTo(0,1.85,.8,.95);s.closePath()},red);shape([[0,1.45],[-.22,.95],[.22,.95]],cream,.025);for(const x of [-.7,.35]){shape([[x,0],[x+.11,0],[x+.34,.48],[x+.23,.48]],ochre);rect(x,.08,.43,.07,cream);rect(x+.3,0,.05,.26,ink)}
 }else if(key==='forest-4'){
  path(s=>{s.moveTo(-.65,.22);s.lineTo(-.62,.04);s.lineTo(-.41,.04);s.lineTo(-.37,.42);s.lineTo(.22,.42);s.lineTo(.26,.04);s.lineTo(.46,.04);s.lineTo(.5,.5);s.quadraticCurveTo(.9,.45,.9,.13);s.quadraticCurveTo(1.14,.06,1.13,.31);s.lineTo(1.03,.94);s.quadraticCurveTo(.95,1.35,.46,1.26);s.quadraticCurveTo(-.3,1.5,-.7,1.07);s.quadraticCurveTo(-.95,.8,-.65,.22)},'#88918a');
  ellipse(.5,.9,.27,.32,'#a2aaa0');ellipse(.94,.98,.025,.026,ink,.04);shape([[.93,.65],[1.18,.58],[.95,.76]],cream,.05);path(s=>{s.moveTo(-.72,.85);s.quadraticCurveTo(-1.12,.6,-.93,.28);s.lineTo(-.89,.29);s.quadraticCurveTo(-1.01,.65,-.68,.8)},ink);
 }else if(key==='forest-5'){
  path(s=>{s.moveTo(-.1,.36);s.quadraticCurveTo(-.7,1.3,-1.28,.83);s.quadraticCurveTo(-.72,.85,-.26,.07);s.lineTo(.18,.09);s.quadraticCurveTo(.7,.75,1.22,.62);s.quadraticCurveTo(.65,1.05,.07,.39)},ink);shape([[-.04,.37],[.16,.44],[.44,.29],[.12,.24]],ochre,.025);shape([[.18,.43],[.3,.55],[.43,.4]],red,.03);ellipse(.12,.38,.018,.018,cream,.04);
 }else if(key==='forest-6'){
  shape([[-.9,0],[-1,.7],[-.5,1.1],[-.33,1.65],[.55,1.7],[.91,1.22],[.79,.31],[1,0]],'#839181');
  shape([[-.25,1.6],[.38,1.6],[.24,.5],[.63,.18],[.13,.02],[-.4,.19],[-.14,.53]],'#94c1b9',.025);
  for(let i=0;i<7;i++){const x=-.2+i*.07;rect(x,.45,.014,.92,'#d8e3cd',.04)}ellipse(.06,.11,.74,.14,blue,.03);ellipse(.06,.16,.52,.07,'#c9dccc',.04);
 }else if(key==='forest-11'){
  for(const [x,y] of [[-.49,0],[.15,0],[-.2,.58]]){path(s=>{s.moveTo(x, y);s.quadraticCurveTo(x-.18,y+.3,x-.02,y+.69);s.lineTo(x+.4,y+.69);s.quadraticCurveTo(x+.58,y+.29,x+.42,y);s.closePath()},'#b99a6a');rect(x-.02,y+.6,.45,.045,ink,.04);ellipse(x+.19,y+.32,.1,.14,'#7f7652',.04)}
 }else if(key==='forest-1'){
  for(const x of [-.6,-.3,0,.3,.6]){rect(x-.015,.02,.03,.64,ink);for(let i=0;i<4;i++){leaf(x,.1+i*.15,.9,.48);leaf(x,.1+i*.15,-.9,.48)}for(let i=0;i<3;i++)ellipse(x+.05,.2+i*.16,.035,.045,red,.06)}
 }else if(key==='forest-2'||key==='forest-8'||key==='forest-12'){
  const bamboo=key==='forest-8',tall=key==='forest-2';for(const x of bamboo?[-.4,-.15,.1,.35]:[0]){const h=tall?2.8:2.1;shape([[x-.03,0],[x-.07,h],[x+.06,h],[x+.06,0]],'#929063');for(let y=.2;y<h;y+=.3){rect(x-.07,y,.14,.025,cream,.025);if(bamboo){leaf(x,y,.9,.75);leaf(x,y,-.9,.75)}}if(!bamboo)for(let i=0;i<11;i++){const a=-1.6+i*.32;leaf(x,h,a,1.25,tall?'#68865b':green)}}
 }else if(key==='coast-9'){
  return null; // Papertrails already has a printed cow.
 }else return null;
 // Bake the printed layers by ink colour: a few draws per prop instead of one per leaf.
 root.updateMatrixWorld(true);const batches=new Map();
 root.traverse(o=>{if(!o.isMesh)return;const list=batches.get(o.material)||[];list.push(o.geometry.clone().applyMatrix4(o.matrixWorld));batches.set(o.material,list)});
 const packed=new THREE.Group();for(const [material,geometries] of batches){const g=mergeGeometries(geometries,false);const o=new THREE.Mesh(g,material);o.castShadow=true;o.receiveShadow=true;packed.add(o);for(const geo of geometries)geo.dispose()}
 return packed;
}

