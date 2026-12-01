import sharp from 'sharp';
import fs from 'node:fs/promises';
const dir = new URL('../../art/', import.meta.url);
const out = new URL('../public/trip/', import.meta.url);
await fs.mkdir(out,{recursive:true});
const files=(await fs.readdir(dir)).filter(x=>/^sheet-.*\.png$/.test(x)).sort();
const selected=new Map();
for(const file of files){const base=file.replace(/-v\d+(?=\.png)/,'');const prev=selected.get(base);if(!prev||(await fs.stat(new URL(file,dir))).mtimeMs>=(await fs.stat(new URL(prev,dir))).mtimeMs)selected.set(base,file)}
const parts=[], entries={}, descriptions={};
for(const [base,file] of selected){
 const family=base.slice(6,-4); const text=await fs.readFile(new URL(`sheet-${family}.txt`,dir),'utf8');
 const names=[...text.matchAll(/^\d+\.\s+(.+)$/gm)].map(x=>x[1]);
 const {width,height}=await sharp(new URL(file,dir).pathname).metadata();
 for(let i=0;i<12;i++){
  const left=Math.round((i%4)*width/4),top=Math.round(Math.floor(i/4)*height/3);
  const w=Math.round((i%4+1)*width/4)-left,h=Math.round((Math.floor(i/4)+1)*height/3)-top;
  const {data,info}=await sharp(new URL(file,dir).pathname).extract({left,top,width:w,height:h}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  // Flood only connected exterior whites; white windows and pale paper detail remain opaque.
  const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let a=0,b=0;
  const add=p=>{if(seen[p])return;const j=p*4;if(Math.min(data[j],data[j+1],data[j+2])<240)return;seen[p]=1;queue[b++]=p;};
  for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
  while(a<b){const p=queue[a++];if(p%w)add(p-1);if(p%w<w-1)add(p+1);if(p>=w)add(p-w);if(p<w*(h-1))add(p+w)}
  let x0=w,y0=h,x1=0,y1=0;
  for(let p=0;p<w*h;p++){
   const j=p*4;if(seen[p])data[j+3]=0;
   else {const x=p%w,y=Math.floor(p/w);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  }
  if(x1<=x0)continue;
  const cut=await sharp(data,{raw:info}).extract({left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}).resize({width:300,height:300,fit:'inside'}).png().toBuffer();
  const meta=await sharp(cut).metadata(),index=parts.length,x=(index%8)*304+2,y=Math.floor(index/8)*304+2;
  parts.push({input:cut,left:x,top:y});
  const key=`${family}-${i+1}`;entries[key]={name:(names[i]||key).replace(/^(a|an|the) /,'').toLowerCase().replace(/[^a-z0-9]+/g,'-'),rect:[x,y,meta.width,meta.height],aspect:meta.width/meta.height,description:names[i]}; entries[entries[key].name]=entries[key]; descriptions[key]=names[i];
 }
}
const width=2432,height=Math.max(304,Math.ceil(parts.length/8)*304);
await sharp({create:{width,height,channels:4,background:'#00000000'}}).composite(parts).webp({quality:92,alphaQuality:100}).toFile(new URL('atlas.webp',out).pathname);
await fs.writeFile(new URL('atlas.json',out),JSON.stringify({width,height,entries},null,2));
console.log(`Packed ${parts.length} cards from ${selected.size} sheets. Sources: ${[...selected.values()].join(', ')}`);
