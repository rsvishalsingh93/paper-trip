import * as THREE from 'three';
import { CONFIG } from '../core/config.js';
const palettes = [
 {x:0,sky:'#f5d0ce',fog:'#ead9cd',key:'#ffe2d4',fill:'#c1d9ef',ground:'#c4a6a0'},
 {x:30,sky:'#d5eaf0',fog:'#d3e5db',key:'#f7fcf3',fill:'#b6dfef',ground:'#82a798'},
 {x:70,sky:'#c1dcd5',fog:'#c0d9c9',key:'#effbd8',fill:'#94c8d3',ground:'#496e51'},
 {x:116,sky:'#ccebf1',fog:'#dae8d9',key:'#fff0d3',fill:'#b9e3ee',ground:'#d0bb90'}
];
const mix=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t).getStyle();
export function createJourneyLook(){
 let current=null;
 Object.assign(CONFIG.post,{exposure:1.04,closeExposure:1,contrast:1.03,saturation:1.08,greenDesat:0,tint:[1,1,1],shadowTint:'#314c4e',shadowLift:.012,vignette:.035,grain:.004,bloom:.17,ao:.9,aoTint:'#526b60',split:0,chroma:.18});
 Object.assign(CONFIG.lights.paper,{translucency:.16,translucencyTint:'#e8f0d6',fibreCloud:.045,assetFibreNormal:.7,assetFibreTooth:.23});
 Object.assign(CONFIG.lights.gobo,{key:.035,tint:0});
 Object.assign(CONFIG.lights.fade,{start:16,end:42,amount:.38});
 Object.assign(CONFIG.lights.shadow,{leak:'#9cbaa7',lightSize:.32});
 CONFIG.dof.maxBlurPx=9;
 return {update(x,minute,dt,snap=false){
  let i=0;while(i<palettes.length-2&&x>palettes[i+1].x)i++;
  const a=palettes[i],b=palettes[Math.min(i+1,palettes.length-1)],t=THREE.MathUtils.smoothstep(x,a.x,b.x);
  let target=Object.fromEntries(['sky','fog','key','fill','ground'].map(k=>[k,mix(a[k],b[k],t)]));
  let exposure=1.04,keyIntensity=2.6,hemi=.8;
  if(x>72&&x<116){exposure=.96;keyIntensity=2.35;hemi=.75}
  const night=minute>=1190;
  if(minute<480)target={sky:'#f5d0ce',fog:'#f2d9ce',key:'#ffe4ce',fill:'#c6dbf4',ground:'#c9aaa8'};
  if(minute>=1000&&minute<1190){target={sky:'#f0bdad',fog:'#f0cdb1',key:'#ffd0a1',fill:'#d2c5e5',ground:'#b69a8b'};exposure=1.06}
  if(night){target={sky:'#1d3459',fog:'#29465e',key:'#b6d8ff',fill:'#799cd4',ground:'#375363'};keyIntensity=1.6;hemi=.95;exposure=1.12}
  if(!current||snap)current={...target};else for(const k of Object.keys(target))current[k]=mix(current[k],target[k],1-Math.exp(-dt*2));
  const L=CONFIG.lights;L.background=current.sky;L.fade.color=current.fog;L.fade.colorRight=current.fog;
  L.key.color=current.key;L.key.intensity=keyIntensity;L.fill.color=current.fill;L.fill.intensity=1.15;
  L.hemi.sky=current.sky;L.hemi.ground=current.ground;L.hemi.intensity=hemi;
  L.shadow.leak=night?'#344f79':current.ground;L.lantern.intensity=night?2.5:.1;
  CONFIG.post.exposure=exposure;CONFIG.post.tint=[1,1,1];
  return night;
 }};
}
