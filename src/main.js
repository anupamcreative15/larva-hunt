import {attachStick} from './joystick.js'
import * as T from 'three'
import {Game} from './game.js'
import {createWorld} from './world.js'
import {look} from './player.js'
import {aimAt} from './larvae.js'
import {equipment} from './equipment.js'
import {lens} from './lens.js'
import {intro,demoIntro,win,loss} from './story.js'
import {sound} from './audio.js'
import {createHud} from './hud.js'
import {prevention,btn,footerBack,menu,panel,settings,setup,pausePanel,help,lesson,controls,trouble,cap,map,inventory,results,storyMarkup,icon} from './ui.js'
import {storage,preferences,actionFor,assign,key,label as labelKey,names,scheme,layouts} from './bindings.js'
import {snapshot,readSlot,resumeSlot} from './checkpoint.js'
const $=id=>document.getElementById(id),ui=$('ui'),hud=$('hud'),world=$('world'),scope=$('scope')
const store=storage()
const prefs=preferences(store.read('larva-hunt-v1'),matchMedia('(prefers-reduced-motion: reduce)').matches)
let renderer,camera,w,rig,keys={},last=0,diag=false,zoom=false,drag=false,page='',slides=[],index=0,storyTime=0,label='',auto=false,demo=false,replay=false,scale=1,slow=0,anim=0,focusSite=null,focusTime=0
const still=new T.Scene(),backdrop=new T.WebGLRenderTarget(1,1)
backdrop.texture.colorSpace=T.SRGBColorSpace
still.background=backdrop.texture
let cached=null
const L=lens(scope),overlay=createHud(hud),audio=sound(prefs)
const game=new Game((event,text)=>{
 audio.cue(event)
 if(text)overlay.show(text,event==='hit'?850:event==='success'?3500:2100)
 if(event==='buzz'&&!prefs.reduced)world.animate?.([{filter:'sepia(1)'},{filter:'none'}],450)
 if(['hit','miss','drink','shield','radio','scan'].includes(event))rig.kick()
})
const locked=()=>document.pointerLockElement===world
const isStory=()=>game.state.endsWith('_STORY')
const radius=()=>Math.min(innerHeight*(zoom?.367:.322),innerWidth*.392)
function resize(){
 if(!renderer)return
 const q=prefs.quality
 renderer.setPixelRatio(Math.min(devicePixelRatio,q==='High'?1.55:q==='Low'?.73:1)*scale)
 renderer.setSize(innerWidth,innerHeight);cached=null;renderer.shadowMap.enabled=q!=='Low'
 renderer.shadowMap.needsUpdate=true
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 scope.width=innerWidth;scope.height=innerHeight
}
const saveId='larva-hunt-campaign-v2'
let checkpoint=readSlot(store.read(saveId))?store.read(saveId):null
let savedAt=0,stack=[],guided=false,trigger='',lastPress='',lastKeyUntil=0
let restoreView='',pausedByLoss=0
const live=()=>game.state==='PAUSED'||game.state==='SETTINGS'&&restoreView==='PAUSED'
const talk=s=>{$('announce').textContent=s}
function saveRun(force=false){
 if(game.demo||!(game.active||live())||!game.sites)return
 if(!force&&game.time-savedAt<5)return
 const data=snapshot(game)
 if(!data)return
 savedAt=game.time;checkpoint=data;store.write(saveId,data)
}
function clearRun(){
 if(!game.demo){checkpoint=null;store.write(saveId,null)}
}
function apply(save=true){
 document.body.classList.toggle('reduced',prefs.reduced)
 document.body.classList.toggle('contrast',prefs.contrast)
 document.body.classList.toggle('strong',prefs.focus)
 document.body.dataset.theme=prefs.theme
 document.documentElement.style.setProperty('--scale',prefs.scale/100)
 document.documentElement.style.setProperty('--text',({Small:.9,Medium:1,Large:1.13,'Extra large':1.27})[prefs.textSize])
 game.bindings=prefs.keys;game.easy=prefs.difficulty==='Easy';audio.levels()
 if(save)store.write('larva-hunt-v1',prefs)
}
const stopStick=attachStick(hud,(x,y)=>{keys.rightAxis=x;keys.forwardAxis=y},store)
function resetInput(){
 stopStick();origin=null;viewPointer=null;walking=null
 keys={};drag=zoom=false;lastPress='';lastKeyUntil=0
}
function release(){
 resetInput()
 if(locked()){hadLock=false;document.exitPointerLock()}
}
function capture(){
 if(!game.active||locked()||!world.requestPointerLock||!navigator.userActivation?.isActive)return
 try{world.requestPointerLock()?.catch(()=>{})}catch{}
}
function focusables(){
 return [...ui.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), .copy[tabindex]')].filter(b=>b.getClientRects().length)
}
function focusIn(control,prevent=false){
 if(!control)return
 control.focus({preventScroll:true})
 if(!prevent)control.scrollIntoView({block:'nearest',inline:'nearest'})
}
function show(html,view,preferred='',scroll=0){
 page=view
 ui.dataset.view=view
 ui.innerHTML=html
 hud.hidden=scope.hidden=true
 if(view==='game')return
 release()
 const sc=ui.querySelector('.copy')
 if(sc){
  if(!sc.querySelector('button,input,select')&&sc.scrollHeight>sc.clientHeight+1){
   sc.tabIndex=0;sc.setAttribute('role','region');sc.setAttribute('aria-label','Read with arrow keys')
  }
  sc.scrollTop=scroll
 }
 const f=focusables()
 const target=f.find(b=>(b.dataset.act||b.name)===preferred)||(['controls','access','settings'].includes(view)?f[0]:ui.querySelector('.primary'))||f[0]
 if(target)focusIn(target,!!scroll)
 talk(ui.querySelector('h2')?.innerText||'Larva Hunt · Main menu')
}
function root(id,focus=''){
 stack=[{id,focus}]
 drawPage()
}
function push(id,info={}){
 const parent=stack.at(-1)
 if(parent){
  parent.focus=trigger||document.activeElement?.dataset.act||document.activeElement?.name
  parent.scroll=ui.querySelector('.copy')?.scrollTop||0
 }
 if(['settings','access'].includes(id)&&game.state!=='SETTINGS'){
  restoreView=game.state;game.go('SETTINGS')
 }
 stack.push({id,...info})
 drawPage()
}
function drawPage(){
 const v=stack.at(-1)
 if(!v)return
 const id=v.id
 let html
 switch(id){
 case 'menu':html=menu(prefs,checkpoint,store.local);break
 case 'setup':html=setup(!!checkpoint);break
 case 'paused':html=pausePanel(game);break
 case 'help':html=help(prefs,live());break
 case 'lesson':html=lesson(prefs,v.step);break
 case 'trouble':html=trouble(prefs);break
 case 'controls':html=controls(prefs,v.message||'');break
 case 'settings':case 'access':html=settings(prefs,id==='access');break
 case 'inventory':html=panel('Utility belt',inventory(prefs));break
 case 'map':case 'review':html=panel('Neighbourhood',map(game));break
 case 'prevention':html=prevention();break
 case 'results':html=results(game);break
 case 'diagnostics':
  html=panel('AI diagnostics','<p>Display the local rules, target behaviour and difficulty adjustments as you play.</p><p>The defeat preview ends this run. Use it for demonstrations.</p>',
   footerBack()+btn('diag',diag?'Hide AI states':'Show AI states','primary')+btn('defeat','Preview defeat','caution'));break
 case 'bind':
  html=panel('Change key','<div class="keyCapture"><p>'+names[v.a]+' &nbsp; '+cap(key(prefs.keys,v.a))+'</p><h3>Press a new key</h3><p role="status" id="keyNotice">Esc cancels. Tab stays available for navigation.</p></div>',btn('back','Cancel'));break
 case 'confirm':
  html=panel(v.title,'<p>'+v.text+'</p>',btn('back','Cancel')+btn('yes',v.label,'primary'));break
 case 'credits':
  html=panel('Credits','<p><b>Larva Hunt</b> · Small hero. Big mission.</p><p>SDG 3 · Good Health and Well-being<br>National Humain AI Hackathon 2026 · Grades 9–12</p><p>Built with OpenAI Codex and Three.js. Illustrations generated with OpenAI ImageGen. Procedural models and synthesized audio. Original music &ldquo;Courtyard Breeze&rdquo; was created for Larva Hunt. Fonts by Astigmatic, the Barlow Project and Nunito Sans authors.</p><p>Health guidance from WHO, India’s NCVBDC and CDC. See the project guide for references and licences.</p>',footerBack()+btn('replay','Replay story'));break
 }
 show(html,id,v.focus,v.scroll)
 if(!store.local&&id!=='menu'){
  const note=document.createElement('p');note.className='warning';note.textContent='Storage is blocked. Changes last until you close this page.'
  ui.querySelector('.copy')?.append(note)
 }
}
function confirmAction(title,text,label,run){
 push('confirm',{title,text,label,run,focus:'back'})
}
function mainMenu(focus=''){
 if(game.state!=='MAIN_MENU'&&!game.go('MAIN_MENU'))return
 window.speechSynthesis?.cancel();root('menu',focus)
}
function slide(preferred='next'){
 storyTime=0;show(storyMarkup(slides,index,label,auto,replay),'story',preferred)
 const img=ui.querySelector('img')
 img.onerror=()=>{if(!img.dataset.fallback){img.dataset.fallback='1';img.src=globalThis.LH_ART?.home||'art/home.webp'}else img.hidden=true}
 window.speechSynthesis?.cancel()
 talk(slides[index][1]+'. '+slides[index][2])
 if(prefs.narrate&&window.speechSynthesis){
  const v=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('en'))
  if(v&&!prefs.mute){
   const voice=new SpeechSynthesisUtterance(slides[index][2]);voice.voice=v;voice.volume=prefs.master/100;speechSynthesis.speak(voice)
  }
 }
 if(slides[index][0].startsWith('ready'))audio.cue('switch')
}
function story(showIntro){
 index=0;auto=prefs.auto
 if(showIntro){if(!game.go('INTRO_STORY'))return;label='The promise';slides=demo?demoIntro:intro}
 else{replay=false;label=game.won?'Mission complete':'Another chance';slides=game.won?win:loss}
 slide()
}
function ready(){
 diag=false;L.fx.length=0;focusSite=null;focusTime=0;cached=null;overlay.show('',0);anim=game.done
 renderer.shadowMap.needsUpdate=true;play();saveRun(true)
}
function start(){
 if(!game.start(demo,prefs.difficulty==='Easy',guided))return
 ready()
}
function launch(mode){
 demo=mode==='demo';guided=mode==='guided';replay=mode==='replay'
 if(mode==='quick')start();else story(true)
}
function play(){
 if(game.state==='PAUSED'&&!game.go(game.resumeTo))return
 if(!game.active)return
 stack=[];show('','game');hud.hidden=false;resetInput();last=performance.now()
 world.focus({preventScroll:true})
 talk((game.guided?'Guided start. ':'')+game.prompt+' Help '+game.key('help'))
}
function finishStory(){
 window.speechSynthesis?.cancel()
 if(game.state==='INTRO_STORY'){
  if(replay){game.go('MAIN_MENU');replay=false;drawPage()}
  else start()
 }else if(game.go('RESULTS'))root('prevention')
}
function pause(id='paused'){
 if(!game.active)return
 game.pause();saveRun(true);root(id)
}
function back(){
 if(page==='story'){
  if(game.state==='INTRO_STORY'){
   window.speechSynthesis?.cancel();game.go('MAIN_MENU');replay=false;drawPage()
  }else finishStory()
  return
 }
 if(page==='prevention')return root('results')
 if(page==='results')return mainMenu()
 if(stack.length>1){
  stack.pop()
  if(game.state==='SETTINGS'&&!stack.some(v=>['settings','access'].includes(v.id)))game.go(restoreView)
  drawPage()
 }else if(game.state==='PAUSED')play()
}
function assignKeys(next,message,actionId){
 prefs.keys={...next};apply()
 while(stack.at(-1)?.id!=='controls'&&stack.length>1)stack.pop()
 const v=stack.at(-1)
 Object.assign(v,{message,focus:actionId||'wasd'})
 if(!actionId)v.scroll=0
 drawPage();talk(message)
}
function bindKey(code){
 const v=stack.at(-1),a=v.a,result=assign(prefs.keys,a,code)
 if(result.error){$('keyNotice').textContent=result.error;return}
 function accept(next){assignKeys(next,names[a]+' is now '+labelKey(code)+'.','bind-'+a)}
 if(result.conflict){
  const other=result.conflict
  confirmAction('Swap keys?',cap(labelKey(code))+' already controls '+names[other]+'. Give '+names[other]+' the key '+cap(key(prefs.keys,a))+' instead?','Swap keys',()=>accept(assign(prefs.keys,a,code,true).bindings))
 }else accept(result.bindings)
}
function action(id){
 trigger=id;audio.unlock();audio.cue('soft')
 if(id.startsWith('bind-'))return push('bind',{a:id.slice(5)})
 if(id.startsWith('lesson')){
  const step=Number(id.slice(6))
  if(page==='lesson'){stack.at(-1).step=step;drawPage()}else push('lesson',{step})
  return
 }
 switch(id){
 case 'new':push('setup');break
 case 'continue':
  if(resumeSlot(game,checkpoint,w.walls)){demo=replay=false;guided=game.guided;ready();overlay.show('Campaign resumed · '+game.done+' of 8 safe')}
  break
 case 'guided':case 'quick':
  if(checkpoint)confirmAction('Replace campaign?','Your saved progress will be replaced when gameplay begins.','Start new game',()=>{stack.pop();launch(id)})
  else launch(id)
  break
 case 'demo':case 'replay':
  stack.at(-1).focus=id;launch(id);break
 case 'next':if(++index===slides.length)finishStory();else slide();break
 case 'prev':index=Math.max(0,index-1);slide('prev');break
 case 'auto':auto=!auto;storyTime=0;ui.querySelector('[data-act=auto]').textContent=auto?'Auto on':'Auto off';break
 case 'skip':finishStory();break
 case 'scores':root('results');break
 case 'retry':start();break
 case 'quit':
  confirmAction('Return to title?',game.demo?'This ends the jury run. Your campaign is separate.':(store.local?'Your campaign will be saved.':'Your progress will last until this page closes.')+' Continue returns you outside the lens.','Return to title',()=>{saveRun(true);mainMenu()});break
 case 'restart':
  confirmAction('Restart mission?','All sites, resources and the clock will reset. Your settings stay the same.','Restart',()=>{guided=game.guided;start()});break
 case 'menu':mainMenu();break
 case 'resume':play();break
 case 'back':back();break
 case 'yes':stack.at(-1).run();break
 case 'unstuck':game.recover();play();overlay.show('Back in the courtyard · Progress kept');saveRun(true);break
 case 'diag':diag=!diag;play();break
 case 'defeat':
  confirmAction('Preview defeat?','This diagnostic ends the active run and shows the alternate ending.','Show defeat',()=>{
   if(game.go('DEFEAT_STORY')){clearRun();game.reason='Jury diagnostic • Defeat preview';game.won=false;audio.cue('lose');story(false)}
  });break
 case 'settings':case 'access':case 'controls':case 'inventory':case 'map':case 'review':case 'credits':case 'diagnostics':case 'help':case 'trouble':push(id);break
 case 'wasd':case 'arrows':case 'reset':{
  const name=id==='arrows'?'Arrows':'WASD'
  if(scheme(prefs.keys)===name){assignKeys(layouts[name],name+' is already active.');break}
  confirmAction('Use '+name+' controls?','This will replace the current keyboard bindings.','Apply layout',()=>assignKeys(layouts[name],name+' layout applied.'));break
 }
 case 'sound':
  prefs.mute=!prefs.mute;apply()
  ui.querySelector('[data-act=sound]').innerHTML=icon(prefs.mute?'mute':'volume')
  ui.querySelector('[data-act=sound]').setAttribute('aria-label',prefs.mute?'Unmute sound':'Mute sound')
  talk(prefs.mute?'Muted':'Sound on');break
 case 'full':
  if(document.fullscreenElement)document.exitFullscreen()
  else document.documentElement.requestFullscreen().catch(()=>talk('Full screen is unavailable in this browser.'))
  break
 }
}
ui.onclick=e=>{
 const b=e.target.closest('[data-act]')
 if(!b||b.disabled||!ui.contains(b))return
 action(b.dataset.act)
}
ui.oninput=e=>{
 const el=e.target,k=el.name
 if(!k||!Object.hasOwn(prefs,k))return
 prefs[k]=el.type==='range'?Number(el.value):el.type==='checkbox'?el.checked:el.value
 if(el.type==='range')el.nextElementSibling.textContent=el.value
 if(k==='quality'){scale=1;slow=0;resize()}
 apply()
}
function changed(){
 if(game.state==='VICTORY_STORY'||game.state==='DEFEAT_STORY'){
  if(page!=='story'){clearRun();story(false);if(game.won&&!prefs.reduced)ui.animate([{filter:'brightness(2.2)'},{filter:'none'}],780)}
 }
 if(game.done!==anim){anim=game.done;renderer.shadowMap.needsUpdate=true;saveRun(true)}
}
function navigate(e){
 const k=e.code
 const nodes=focusables()
 if(!nodes.length)return
 let current=document.activeElement,i=nodes.indexOf(current)
 if(k==='Tab'){
  e.preventDefault()
  focusIn(nodes[(i+(e.shiftKey?-1:1)+nodes.length)%nodes.length]);return
 }
 if(!k.startsWith('Arrow'))return
 if(current.tagName==='SELECT'||current.type==='range'&&(k==='ArrowRight'||k==='ArrowLeft'))return
 e.preventDefault()
 if(i<0)return focusIn(nodes[0])
 const vertical=k==='ArrowUp'||k==='ArrowDown',sign=k==='ArrowUp'||k==='ArrowLeft'?-1:1
 // Build rows in document order. A scrolling panel's offscreen rows can
 // geometrically overlap its fixed footer but must come before it.
 const rows=[]
 for(const node of nodes){
  const r=node.getBoundingClientRect(),y=r.y+r.height/2,x=r.x+r.width/2
  const group=node.closest('.copy,footer,nav,.filmTop,.corner')
  const row=rows.at(-1)
  const pos={node,x,y,group}
  if(row&&row[0].group===group&&Math.abs(row[0].y-y)<9)row.push(pos)
  else rows.push([pos])
 }
 if(current.classList.contains('copy')&&vertical){
  const canScroll=sign>0?current.scrollHeight-current.scrollTop>current.clientHeight+2:current.scrollTop>0
  if(canScroll){current.scrollTop+=sign*current.clientHeight*.64;return}
 }
 const rowIndex=rows.findIndex(r=>r.some(c=>c.node===current))
 if(!vertical){
  focusIn(nodes[(i+sign+nodes.length)%nodes.length])
 }else{
  const target=rows[(rowIndex+sign+rows.length)%rows.length]
  const r=current.getBoundingClientRect(),x=r.x+r.width/2
  target.sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))
  focusIn(target[0].node)
 }
}
function fire(){
 if(!game.active)return
 const hit=game.fire()
 if(typeof hit==='boolean')L.fx.push({...game.aim,age:0,hit})
 changed()
}
function pressZoom(on){
 if(prefs.zoomToggle){if(on)zoom=!zoom}else zoom=on
}
function displayKey(a){
 lastPress=key(prefs.keys,a)+' · '+names[a];lastKeyUntil=performance.now()+1150
}
window.addEventListener('keydown',e=>{
 const k=e.code
 if(e.isComposing||e.metaKey||e.altKey||e.ctrlKey)return
 if(page==='error')return
 if(k==='Escape'){
  e.preventDefault()
  if(e.repeat)return
  if(game.active)pause()
  else if(page!=='menu'&&!(page==='paused'&&performance.now()-pausedByLoss<240))back()
  return
 }
 if(page==='bind'&&k==='Tab'){stack.at(-1).cancelFocus=true}
 if(page==='bind'&&k!=='Tab'&&!(stack.at(-1).cancelFocus&&['Enter','Space'].includes(k))){
  e.preventDefault()
  if(!e.repeat)bindKey(k)
  return
 }
 const a=actionFor(prefs.keys,k)
 if(!game.active){
  if(e.repeat&&(k==='Enter'||k==='Space'||k==='NumpadEnter')){e.preventDefault();return}
  if(page==='story'&&['ArrowRight','ArrowLeft'].includes(k)){
   e.preventDefault()
   if(!e.repeat&&(k==='ArrowRight'||index>0))action(k==='ArrowRight'?'next':'prev')
   return
  }
  if(stack.length===1&&game.state==='PAUSED'&&
    (a==='KeyP'&&page==='paused'||a==='KeyM'&&page==='map'||a==='KeyI'&&page==='inventory'||a==='help'&&page==='help')&&
    !['Enter','Space'].includes(k)&&!k.startsWith('Arrow')){
   e.preventDefault();if(!e.repeat)play();return
  }
  navigate(e);return
 }
 if(k==='Tab'&&!hud.contains(e.target)){e.preventDefault();$('tool'+game.tool).focus();return}
 if(e.target.closest('.slot')){
  if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(k)){
   e.preventDefault();equip(1+(game.tool+(['ArrowRight','ArrowDown'].includes(k)?0:4))%6);$('tool'+game.tool).focus();return
  }
  if(k==='Enter'||k==='Space'){e.preventDefault();if(!e.repeat)fire();return}
 }
 if(hud.contains(e.target)&&['Enter','Space'].includes(k))return
 if(!a)return
 e.preventDefault()
 if(e.repeat)return
 displayKey(a)
 if(a==='KeyP')return pause()
 if(a==='KeyM'||a==='KeyI'||a==='help')return pause(({KeyM:'map',KeyI:'inventory',help:'help'})[a])
 if(a==='ShiftLeft'&&prefs.sprintToggle)keys[a]=!keys[a]
 else keys[a]=true
 if(a==='KeyT')game.skipGuide()
 if(a==='KeyE')game.interact()
 if(a==='KeyQ'){
  if(game.site)closeInspection()
  else overlay.show('No inspection open')
 }
 if(a==='KeyH')overlay.show(game.hint(),4200)
 if(a==='KeyR')game.refill()
 if(a==='F3')diag=!diag
 if(a==='zoom')pressZoom(true)
 if(a==='track')game.track()
 if(a==='use')fire()
 if(/^Digit[1-6]$/.test(a)){equip(+a.slice(-1))}
 changed()
})
window.onkeyup=e=>{
 const a=actionFor(prefs.keys,e.code)
 if(a==='zoom')pressZoom(false)
 if(a&&!(a==='ShiftLeft'&&prefs.sprintToggle))keys[a]=false
}
let hadLock=false
document.onpointerlockchange=()=>{
 const lost=hadLock&&!locked();hadLock=locked()
 if(lost&&game.active){pausedByLoss=performance.now();pause()}
 else if(locked()&&!game.active)release()
}
document.onvisibilitychange=()=>{if(document.hidden&&game.active)pause()}
window.onblur=()=>{if(game.active)pause()}
window.addEventListener('pagehide',()=>saveRun(true))
function outsideLens(e){
 return Math.hypot(e.clientX-innerWidth/2,e.clientY-innerHeight/2)>radius()
}
function closeInspection(){
 game.leave();zoom=false;world.focus();overlay.show('Inspection closed · Progress kept')
}
function mouse(e){
 if(!game.active)return
 const sens=prefs.sens/100*(zoom?.5:1)
 if(game.site&&!game.site.remote){
  if(e.target!==world)return; if(e.movementX||e.movementY)game.tracked=null
  const a=game.aim,r=radius()
  if(locked())aimAt(a,a.x+e.movementX*sens/r,a.y+e.movementY*sens/r)
  else if(!game.tracked)aimAt(a,(e.clientX-innerWidth/2)/r,(e.clientY-innerHeight/2)/r)
 }else if(locked()||drag)look(game.p,e.movementX,e.movementY,sens)
}
window.onmousemove=mouse
world.oncontextmenu=e=>e.preventDefault()
function equip(n){
 game.tool=n
 for(const slot of hud.querySelectorAll('.slot')){
  const selected=slot.id==='tool'+n
  slot.classList.toggle('selected',selected);slot.setAttribute('aria-pressed',String(selected))
 }
 audio.cue('switch');talk('Equipped '+names['Digit'+n])
}
let walking=null
hud.onpointerdown=e=>{
 if(e.target.dataset.do!=='walk')return
 walking=e.clientX;e.target.setPointerCapture(e.pointerId);keys.KeyW=true
}
hud.onpointermove=e=>{
 if(walking!==null&&game.active){
  look(game.p,e.clientX-walking,0,1.6);walking=e.clientX
 }
}
hud.onlostpointercapture=e=>{if(e.target.dataset.do==='walk'){walking=null;keys.KeyW=false}}
hud.onclick=e=>{
 if(!game.active)return
 const b=e.target.closest('button')
 if(!b)return
 if(b.matches('.slot')){equip(+b.id.slice(-1));b.focus();return}
 const id=b.dataset.do
 if(['paused','help','map'].includes(id))return pause(id)
 if(id==='inspect'){
  game.interact()
  if(game.site)equip(game.site.remote?5:1)
 }
 if(id==='minimize')$('rescue').classList.add('compact')
 if(id==='skip')game.skipGuide()
 if(id==='track')game.track()
 if(id==='leave')closeInspection()
 if(id==='refill')game.refill()
 if(id==='pulse')equip(1)
 if(id==='call'){equip(5);fire()}
 if(id==='drink'||id==='protect'){
  const previous=game.tool
  game.tool=id==='drink'?4:3
  fire();game.tool=previous
 }
 if(id==='zap'){equip(6);fire()}
 if(id==='fire')fire()
 if(id!=='walk')world.focus()
 changed()
}
let origin=null,viewPointer=null,lastTouch
world.onpointerdown=e=>{
 if(!game.active)return
 if(e.button===2){pressZoom(true);return}
 if(e.button!==0)return
 if(viewPointer!==null)return
 viewPointer=e.pointerId
 lastTouch=[e.clientX,e.clientY]
 world.setPointerCapture(viewPointer)
 world.focus();origin=[e.clientX,e.clientY];drag=true
}
world.onpointermove=e=>{
 if(e.pointerId!==viewPointer)return
 if(origin&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>6)origin=null
 if(e.pointerType==='touch'&&drag){
  if(game.site)mouse(e)
  else look(game.p,e.clientX-lastTouch[0],e.clientY-lastTouch[1],prefs.sens/100*1.85)
  lastTouch=[e.clientX,e.clientY]
 }
}
world.onpointerup=e=>{
 if(e.button===0&&viewPointer!==e.pointerId)return
 viewPointer=null;drag=false
 if(e.button===2){pressZoom(false);return}
 if(!origin||!game.active)return
 origin=null
 if(game.site&&!game.site.remote){
  if(outsideLens(e)){closeInspection();changed();return}
  game.tracked=null;mouse(e)
 }
 fire()
}
world.onpointercancel=world.onlostpointercapture=e=>{if(e.pointerId===viewPointer){viewPointer=null;drag=false;origin=null}}
const aimPoint=new T.Vector3()
function render(dt){
 const p=game.p,s=game.site
 if(s!==focusSite){stopStick();focusTime=0;focusSite=s;L.fx.length=0;zoom=false}
 const dx=(+!!keys.ArrowRight-!!keys.ArrowLeft)*dt,dy=(+!!keys.ArrowDown-!!keys.ArrowUp)*dt
 if(!s||s.remote)look(p,dx*780,dy*620,zoom?.48:1)
 else if(dx||dy){
  game.tracked=null;aimAt(game.aim,game.aim.x+dx*(zoom?.49:1),game.aim.y+dy*(zoom?.49:1))
 }else if(prefs.trackAssist&&game.tool===1&&!game.tracked&&s.larvae.length){
  game.tracked=s.larvae[0];game.follow()
 }
 let inside=s&&!s.remote
 focusTime+=dt
 const approach=inside?prefs.reduced?1:Math.min(1,focusTime*4.5):0
 const bob=prefs.reduced||s?0:Math.sin(p.walk)*.027
 camera.position.set(p.x,p.y+p.eye+bob,p.z);camera.rotation.set(p.pitch,p.yaw,0,'YXZ')
 if(s?.remote){
  const q=camera.quaternion.clone();camera.lookAt(s.x,s.y+(s.i===4?1.35:.55),s.z);camera.quaternion.slerpQuaternions(q,camera.quaternion.clone(),prefs.reduced?1:Math.min(1,focusTime*3))
 }
 if(inside){
  camera.position.lerp(aimPoint.set(s.x,s.y+1.56,s.z+.55),approach)
  const q=camera.quaternion.clone();camera.lookAt(s.x,s.y+.37,s.z);camera.quaternion.slerpQuaternions(q,camera.quaternion.clone(),approach)
 }
 camera.fov+=((prefs.fov-(zoom&&!inside?24:0))-camera.fov)*Math.min(1,dt*14);camera.updateProjectionMatrix()
 // During inspection the field clock stops. Reuse this view while the tool and larvae move.
 if(inside&&approach===1){
  if(cached!==s){
   backdrop.setSize(world.width,world.height)
   w.update(game);renderer.setRenderTarget(backdrop);renderer.clear();renderer.render(w.scene,camera)
   renderer.setRenderTarget(null);cached=s
  }
  renderer.clear();renderer.render(still,camera)
 }else{
  cached=null;w.update(game);renderer.clear();renderer.render(w.scene,camera)
 }
 rig.draw(renderer,game,prefs.reduced,zoom,dt)
 scope.hidden=!inside
 if(inside){scope.style.opacity=approach;L.draw(game,radius(),dt)}
 world.style.cursor=inside?'auto':'crosshair'
 overlay.render(game,camera,locked(),diag,prefs,keys,zoom,performance.now()<lastKeyUntil?lastPress:'')
}
function frame(now){
 const raw=(now-last)*.001,dt=Math.min(.09,Math.max(0,raw));last=now
 if(game.active){
  if(raw>.044&&raw<.45)slow++;else slow=Math.max(0,slow-1)
  if(slow>52&&scale>.69){scale*=.82;resize();slow=0}
  game.advanceTimers(Math.max(0,raw-dt))
  let left=dt
  while(left>.00001){const step=Math.min(.016,left);game.tick(step,keys,w.walls);left-=step}
  changed();if(game.active){saveRun();render(dt)}
 }else if(isStory()&&auto&&!document.hidden){
  storyTime+=dt
  if(storyTime>(slides[index][0].startsWith('ready')?4:7.5)&&!window.speechSynthesis?.speaking)action('next')
 }
 audio.update(game)
 requestAnimationFrame(frame)
}
function boot(){
 hud.hidden=scope.hidden=true;apply(false)
 try{
  renderer=new T.WebGLRenderer({canvas:world,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.autoClear=false;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
  camera=new T.PerspectiveCamera(prefs.fov,1,.033,110)
  w=createWorld();rig=equipment();window.onresize=resize;resize()
  window.speechSynthesis?.getVoices()
  mainMenu();requestAnimationFrame(frame)
 }catch(error){
  console.error(error)
  show(panel('Unable to start','Use a current desktop browser with WebGL 2 and hardware acceleration. Extract the entire game folder, then try again.',btn('reload','Try again','primary')),'error');ui.onclick=()=>location.reload()
 }
}
world.addEventListener('webglcontextlost',e=>{e.preventDefault();if(game.active)pause();show(panel('Graphics interrupted','The browser lost its graphics connection. Reload to restart.',btn('reload','Reload')),'error');ui.onclick=()=>location.reload()})
requestAnimationFrame(()=>requestAnimationFrame(boot))