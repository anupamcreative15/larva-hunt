// Optional Playwright check. Run from the project root after npm run build.
// The bridge exists only in the temporary test bundle, never in dist.
import {chromium} from 'playwright-core'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import os from 'node:os'
import {build} from 'esbuild'
const project=process.cwd()
const runDir=fs.mkdtempSync(path.join(os.tmpdir(),'larva-hunt-test-'))
console.log('Test images and log',runDir)
process.chdir(runDir)
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-first-run','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:{width:1200,height:720}})
const errors=[]
page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
const wait=ms=>page.waitForTimeout(ms),key=s=>page.keyboard.press(s)
const act=id=>page.locator('[data-act="'+id+'"]').click({timeout:12000}),shot=n=>page.screenshot({path:n+'.png'})
import assert from 'node:assert/strict'

fs.cpSync(path.join(project,'dist'),'qa',{recursive:true})
const original=fs.readFileSync(path.join(project,'src/main.js'),'utf8')
const inspect=`
window.qa={game,w:()=>w,step:n=>{for(let i=0;i<n;i++)game.tick(.01,keys,w.walls)},frame:()=>{changed();if(game.active)render(.06)}}
`
await build({bundle:true,outfile:path.join(runDir,'qa/hunt.js'),stdin:{contents:original+inspect,resolveDir:path.join(project,'src')}})
const call=(fn,a)=>page.evaluate(fn,a)
const click=id=>call(id=>document.querySelector('[data-act="'+id+'"]').click(),id)
const state=()=>call(()=>{const g=qa.game;return [g.state,g.done,g.near?.i,g.p.x,g.p.z,g.p.y,g.guard]})
const tick=n=>call(n=>qa.step(n),n)
const paint=async()=>{await call(()=>qa.frame());await wait(180)}
const log=(...msg)=>{console.log(...msg);fs.appendFileSync('full-log.txt',msg.join(' ')+'\n')}
fs.writeFileSync('full-log.txt','')
const axis=async(ax,val)=>{
 const k=ax==='x'?'d':'s',inv=ax==='x'?'a':'w'
 const curr=await call(a=>qa.game.p[a],ax)
 let count=Math.round(Math.abs(curr-val)/.031)
 let code=val>curr?k:inv
 await page.keyboard.down(code);await tick(count);await page.keyboard.up(code);await tick(55)
 const next=await call(a=>qa.game.p[a],ax)
 if(Math.abs(next-val)>.097)throw Error('blocked '+ax+' '+val+': '+JSON.stringify(await state()))
}
const x=v=>axis('x',v),z=v=>axis('z',v)
const mouse=()=>call(()=>document.getElementById('world').dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true})))
async function secure(i){
 let s=await state();log('site',i,s);assert.equal(s[2],i)
 await key('e');await paint()
 if([4,7].includes(i)){
  await key('1');await key('e');assert.equal((await state())[0],'INSPECTING')
  await key('5');await paint();await mouse()
 }else{
  await key('1')
  if(i===0){
   await key('q');await key('e')
   await call(()=>{let c=document.querySelector('#world');c.dispatchEvent(new MouseEvent('mousemove',{clientX:10,clientY:10,bubbles:true}))})
   for(let a=0;a<8;a++)await mouse()
   assert.equal(await call(()=>qa.game.charge),0);await key('r');await tick(135)
  }
  while(await call(()=>qa.game.site.larvae.length)){
   if(!await call(()=>qa.game.charge)){await key('r');await tick(130)}
   await tick(47)
   let n=await call(()=>{
    let g=qa.game,l=g.site.larvae[0],r=Math.min(.322*innerHeight,.392*innerWidth)
    let c=document.querySelector('#world'),n=g.hits
    let e={clientX:Math.round(innerWidth/2+l.x*r),clientY:Math.round(innerHeight/2+l.y*r),bubbles:true}
    c.dispatchEvent(new MouseEvent('mousemove',e))
    c.dispatchEvent(new MouseEvent('mousedown',e))
    return g.hits-n
   })
   assert.equal(n,1)
  }
  await key('e')
 }
 await paint();log('secured',await state())
}
try{
 await page.addInitScript(()=>{
  let orig=window.requestAnimationFrame
  window.requestAnimationFrame=fn=>window.stopRAF?0:orig(fn)
 })
 await page.setViewportSize({width:960,height:540})
 await page.goto(pathToFileURL(path.resolve('qa/index.html')).href)
 await page.waitForSelector('[data-act=new]')
 await click('settings')
 await page.selectOption('select[name=quality]','Low')
 await click('access');await page.check('[name=reduced]');await click('back')
 await click('back');await click('new');await click('guided');await click('next');await click('prev')
 await act('skip');await wait(850)
 log('lock acquired',await call(()=>!!document.pointerLockElement))
 await call(()=>document.exitPointerLock());await wait(400)
 if((await state())[0]!=='PAUSED')await key('p')
 assert.equal((await state())[0],'PAUSED');log('paused')
 await call(()=>{window.stopRAF=true;Element.prototype.requestPointerLock=()=>Promise.reject('blocked')})
 await wait(350);await click('unstuck');await key('t')
 assert.equal((await state())[0],'PLAYING')
 await key('m');await tick(1000);await key('m');await key('i');await key('i')
 for(let j=0;j<4;j++)for(let k=1;k<=5;k++)await key(String(k))
 await z(14.2);await secure(0)
 await x(1.3);await z(12.2);await x(7.5);await z(-2.2)
 await x(9.6);await paint();await shot('terrace');await secure(4)
 await x(7.5);await z(12.2);await x(1.45);await z(5.55);await secure(1)
 await x(.15);await z(.05);await x(-8.8);await paint();await shot('park');await secure(2)
 await z(-4.65);await x(-10.3);await secure(3)
 await x(-9);await z(-10.9);await secure(5)
 await x(-6.5);await z(-12.85);await secure(6)
 await x(3.7);await secure(7)
 assert.equal((await state())[0],'VICTORY_STORY')
 await click('skip');log('win',await page.innerText('body'));await shot('fullwin')
 await click('retry');await paint()
 assert.equal((await state())[1],0);assert.equal((await state())[6],100)
 await tick(900);await call(()=>window.dispatchEvent(new Event('blur')))
 let paused=await state();assert.equal(paused[0],'PAUSED');await tick(3000);assert.deepEqual(await state(),paused)
 await click('resume');if(await call(()=>qa.game.guided))await key('t');await tick(50000);await paint()
 assert.equal((await state())[0],'DEFEAT_STORY')
 await click('skip');log('loss',await page.innerText('body'))
 await click('retry');await paint();assert.equal((await state())[6],100)
 await page.setViewportSize({width:800,height:610});await paint()
 assert.equal(await call(()=>document.querySelector('#scope').width),800)
 await key('p');await click('quit');await click('yes')
 log('all route checks passed',errors.length,'console errors')
 assert.equal(errors.length,0)
}catch(e){log('FAILED',e.stack);await shot('problem');process.exitCode=1}
finally{await browser.close()}