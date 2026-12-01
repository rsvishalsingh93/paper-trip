import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome Beta.app/Contents/MacOS/Google Chrome Beta',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],requests=new Set();
async function open(options={}){const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,...options});p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>requests.add(r.url()));await p.goto('http://127.0.0.1:4273/');await p.waitForFunction(()=>window.__journey?.ready);return p}
const page=await open();
assert.equal(await page.evaluate(()=>__journey.plan),'with-gokarna');
assert.equal(await page.evaluate(()=>__journey.total),80.5);
const autoStart=await page.evaluate(()=>__journey.time);await page.waitForTimeout(350);assert((await page.evaluate(()=>__journey.time))>autoStart,'Autoplay must advance on phone without a gesture');assert.equal(await page.locator('#hint').textContent(),'');
// A tap pauses the clock exactly; another tap resumes.
await page.locator('canvas').tap({position:{x:195,y:350}});const before=await page.evaluate(()=>__journey.time);await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>__journey.time),before);assert(await page.evaluate(()=>__journey.paused));assert.equal(await page.locator('#hint').textContent(),'Ⅱ');
await page.locator('canvas').tap({position:{x:195,y:350}});await page.waitForTimeout(150);assert((await page.evaluate(()=>__journey.time))>before);
// The phone overview must contain at least four complete U-turn centers above the card.
await page.evaluate(()=>__journey.seek(13.5));
const climb=await page.evaluate(()=>__journey.inspect());
assert(climb.hairpins.filter(p=>p.x>12&&p.x<378&&p.y>135&&p.y<620).length>=4,'Four hairpins must remain visible in the phone composition');
assert(Math.abs(Math.sin(climb.yaw))>.35,'The contact moment must catch the taxi turning');
await page.evaluate(()=>__journey.seek(4.5));const flight=await page.evaluate(()=>__journey.inspect());assert(flight.planeWidth>80&&flight.planeWidth<170,'Flight art must read clearly on the phone');
const packed=JSON.parse(await fs.readFile('public/trip/atlas.json','utf8'));assert.equal(Object.keys(packed.entries).filter(k=>/^(city|coast|forest|hills|landmarks|nature|props|transport)-[0-9]+$/.test(k)).length,96);
// Both plans preserve all source dates, route metadata and stays.
await page.getByRole('button',{name:'No Gokarna',exact:true}).click();assert.equal(await page.evaluate(()=>location.hash),'#without-gokarna');assert.equal(await page.evaluate(()=>__journey.total),71);
await page.evaluate(()=>__journey.seek(64));assert((await page.locator('#card').innerText()).includes('8:55'));assert((await page.locator('#card').innerText()).includes('Mangaluru'));
await page.evaluate(()=>__journey.seek(71));assert((await page.locator('#card').innerText()).includes('under the stars'));
await page.locator('canvas').tap({position:{x:195,y:350}});assert((await page.evaluate(()=>__journey.time))<1);assert.equal(await page.evaluate(()=>__journey.paused),false);
await page.goto('http://127.0.0.1:4273/#without-gokarna');await page.waitForFunction(()=>window.__journey?.ready);assert.equal(await page.evaluate(()=>__journey.plan),'without-gokarna');
// No persistence dependency, even if storage APIs are actively denied.
await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('localStorage forbidden')}}));await page.reload();await page.waitForFunction(()=>window.__journey?.ready);
await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>__journey.seek(22.5));assert((await page.screenshot()).length>10000);
const reduced=await open({reducedMotion:'reduce'});await reduced.waitForTimeout(150);const image1=await reduced.locator('canvas').screenshot();await reduced.waitForTimeout(250);const image2=await reduced.locator('canvas').screenshot();assert(image1.equals(image2),'Reduced-motion canvas must stay perfectly still within each card');
const buildFiles=[];async function walk(dir){for(const f of await fs.readdir(dir,{withFileTypes:true})){if(f.isDirectory())await walk(`${dir}/${f.name}`);else buildFiles.push({file:`${dir}/${f.name}`,size:(await fs.stat(`${dir}/${f.name}`)).size})}}await walk('dist');assert(buildFiles.every(f=>f.size<=15*1024*1024));assert(await fs.readFile('dist/LICENSE','utf8'));assert([...requests].every(url=>url.startsWith('http://127.0.0.1:4273/')||url.startsWith('https://cdn.jsdelivr.net/npm/three@0.187.0/')),'Only the pinned Three.js CDN is allowed');assert((await fs.stat('dist/app.js')).size<150000);assert((await fs.readFile('dist/app.js','utf8')).includes('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js'));assert.deepEqual(errors,[]);
console.log(`Passed: both plans, deep links, pause/resume/replay, denied localStorage, reduced-motion stills, desktop, ${requests.size} allowed local/CDN requests, no console errors. Build ${(buildFiles.reduce((n,f)=>n+f.size,0)/1024/1024).toFixed(2)} MiB; largest file ${(Math.max(...buildFiles.map(f=>f.size))/1024/1024).toFixed(2)} MiB.`);
await browser.close();
