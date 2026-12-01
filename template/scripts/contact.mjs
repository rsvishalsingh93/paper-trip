import {chromium} from 'playwright';
import sharp from 'sharp';
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome Beta.app/Contents/MacOS/Google Chrome Beta',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
await page.goto('http://127.0.0.1:4273/?t=1.2');await page.waitForFunction(()=>window.__journey?.ready,{timeout:60000});
await page.waitForFunction(()=>getComputedStyle(document.querySelector('#loading')).opacity==='0');
const times=[1.2,4.5,13.5,22.5,43,48.4,61,81];const captions=['Delhi · takeoff','Southbound · on the thread','Nilgiris · hairpin bends','Ooty · 2,240 m','Coorg · coffee country','First sight of the sea','Gokarna · by the shore','Delhi · home'];
const composites=[];
for(let i=0;i<times.length;i++){
 await page.evaluate(t=>window.__journey.seek(t),times[i]);await page.screenshot().then(async buffer=>{composites.push({input:buffer,left:(i%4)*390,top:Math.floor(i/4)*884});});
 const svg=`<svg width="390" height="40"><rect width="390" height="40" fill="#f0e3c8"/><text x="18" y="26" font-family="Georgia" font-size="15" fill="#574531">${captions[i]}</text></svg>`;composites.push({input:Buffer.from(svg),left:(i%4)*390,top:Math.floor(i/4)*884+844});
}
await sharp({create:{width:1560,height:1768,channels:4,background:'#f0e3c8'}}).composite(composites).png().toFile('contact.png');
console.log('Saved contact.png: eight 390 × 844 frames. Console errors:',errors);await browser.close();if(errors.length)process.exitCode=1;
