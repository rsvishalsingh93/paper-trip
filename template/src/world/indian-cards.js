import * as THREE from 'three';
// Thin, printed, flat-roofed paper pieces. The generic city sheet's gables and
// sculpted European arch are deliberately not used for Delhi.
export function indianCard(key,paper){
 if(!['india-gate','flat-roof-house'].includes(key))return null;
 const group=new THREE.Group();let layer=0;
 function add(g,color,z=0){const m=new THREE.Mesh(g,paper(color));m.position.z=z+layer++*.0003;m.castShadow=true;m.receiveShadow=true;group.add(m);return m}
 function rect(x,y,w,h,c,z=.025){const m=add(new THREE.PlaneGeometry(w,h),c,z);m.position.x=x+w/2;m.position.y=y+h/2;return m}
 function win(x,y,w=.14,h=.25){rect(x-.025,y-.025,w+.05,h+.05,'#a9794e');rect(x,y,w,h,'#536d70',.04);rect(x-.04,y+h,.22,.045,'#ead3ac',.05)}
 if(key==='india-gate'){
  const s=new THREE.Shape();s.moveTo(-.74,0);s.lineTo(-.74,1.85);s.lineTo(-.87,1.85);s.lineTo(-.87,2);s.lineTo(-.62,2);s.lineTo(-.62,2.25);s.lineTo(.62,2.25);s.lineTo(.62,2);s.lineTo(.87,2);s.lineTo(.87,1.85);s.lineTo(.74,1.85);s.lineTo(.74,0);s.lineTo(.35,0);s.lineTo(.35,1.06);s.absarc(0,1.06,.35,0,Math.PI,false);s.lineTo(-.35,0);s.closePath();
  add(new THREE.ExtrudeGeometry(s,{depth:.055,bevelEnabled:false}),'#d2b17e',-.025);
  rect(-.85,0,1.7,.09,'#b79765',.06);rect(-.8,.09,1.6,.05,'#ddc092',.065);
  for(const x of [-.66,.46]){rect(x,.15,.2,1.5,'#ddc192',.065);rect(x-.025,1.58,.25,.07,'#ad8b5c',.07)}
  rect(-.86,1.87,1.72,.045,'#a8875c',.08);rect(-.61,2.15,1.22,.045,'#ab8a60',.06);rect(-.56,1.72,1.12,.035,'#ae8d5e',.065);
  const c=document.createElement('canvas');c.width=256;c.height=64;const ctx=c.getContext('2d');ctx.fillStyle='#d2b17e';ctx.fillRect(0,0,256,64);ctx.fillStyle='#69573c';ctx.font='25px Georgia';ctx.textAlign='center';ctx.fillText('INDIA',128,42);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;const text=new THREE.Mesh(new THREE.PlaneGeometry(.62,.15),paper('#ffffff',{map,vary:false}));text.position.set(0,2.05,.09);group.add(text);
 }else{
  rect(-.9,0,.95,1.18,'#d9b28a');rect(.05,0,.85,1.58,'#e7ceb0');
  for(const [x,w,y] of [[-.94,1.03,1.18],[.01,.93,1.58]]){rect(x,y,w,.11,'#ead6b6');rect(x,y+.11,w,.055,'#a77954')}
  rect(.58,1.75,.24,.24,'#697f7a');rect(.55,1.98,.3,.04,'#435a58');
  for(const x of [-.72,-.38,.24,.61])for(const y of [.3,.8])win(x,y);
  win(.24,1.27,.14,.2);rect(-.14,0,.19,.48,'#806653');rect(-.96,0,1.92,.08,'#c19b75');
  for(let i=0;i<8;i++)rect(-.87+i*.23,.16,.08,.025,'#b59372');
 }
 return group;
}
