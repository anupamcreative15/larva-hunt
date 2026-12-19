import {combo,key,scheme,movement,looking} from './bindings.js'
import * as T from 'three'
import {tools,stations} from './missions.js'
import {icon,status,cap} from './ui.js'
import {clamp} from './player.js'
const bug='<svg aria-hidden="true" viewBox="0 0 64 64" width="56" height="56" stroke="#152636" stroke-width="3" fill="#dffaff"><path d="M32 32Q-3 -4 9 28Q13 38 32 32Q60 -7 56 24Q54 34 32 32Z"/><path fill="none" d="M31 32L14 41L10 54M34 33L48 46L54 43M28 32L3 55"/><path stroke-width="10" stroke-linecap="round" d="M30 32L52 36"/><path stroke="#ffc546" d="M38 28L36 37M46 30L44 39"/><circle cx="25" cy="31" r="6"/></svg>'
export function createHud(root){
 const part=(id,cls=id)=>'<div class="'+cls+'" id="'+id+'"></div>'
 const meter=(id,label)=>'<div class="meter">'+icon(id)+label+'<div class="bar"><i id="'+id+'"></i></div><span id="'+id+'value"></span></div>'
 root.innerHTML='<div class="vitals">'+part('hearts')+meter('energy','Energy')+part('stamina')+'</div>'+part('rescue')+
 '<div class="clockDock">'+part('missionClock')+part('hotkeys')+'</div>'+
 part('swarm')+part('objective')+part('pins')+part('crosshair')+part('toast')+part('prompt')+part('tutorial')+part('charge')+part('activeKey')+
 '<div class="belt">'+tools.slice(1).map((t,i)=>'<button class="slot" id="tool'+(i+1)+'"><small>'+(i+1)+'</small>'+icon(i+1)+'<span>'+t+'</span></button>').join('')+'</div>'+part('diagnostic')
 const $=s=>document.getElementById(s),set=(s,t)=>{if($(s).innerHTML!==t)$(s).innerHTML=t}
 let spoken='',toast='',expires=0
 function show(msg,duration=2250){if(msg)$('announce').textContent=msg;toast=msg;expires=performance.now()+duration}
 function render(g,camera,locked,diag,p,keys,zoom,lastPress){
  const hints=p.hints
  const near=g.near
  let s=g.site||(near&&!near.done?near:g.goal)
  if(!s)return
  root.className=g.site?'inside':''
  const button=(id,label)=>'<button data-do="'+id+'">'+label+'</button>'
  const left=Math.ceil(g.remaining)
  const clock=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
  set('hearts','<span aria-label="Health '+Math.ceil(g.guard)+' percent">'+Array.from({length:5},(_,i)=>'<b style="--fill:'+clamp(g.guard*5-i*100,0,100)+'%">♥</b>').join('')+'</span> '+(g.repel?Math.ceil(g.repel)+'s shield':''))
  $('energy').style.width=g.energy+'%'
  set('energyvalue',String(Math.ceil(g.energy)))

  const attackers=g.site||g.repel||g.guided?[]:g.sites.filter(a=>g.inReach(a)&&['Approach','Exposure'].includes(a.adult.state))
  set('swarm',attackers.slice(0,2).map(()=>'<button data-do="zap" aria-label="Swing electric racket">'+bug+'</button>').join(''))
  set('stamina',g.site||g.energy>=100?'':(g.energy<20?'Low • Slow walk':g.p.fast?'Sprinting':g.p.moving?'Walking':g.energy<100?'Resting • Recovering':'Ready'))
  $('energy').style.background=g.energy<20?'#ff8068':'#62e7c6'
  const aid=$('rescue')
  if(g.bite){
   if(!aid.firstChild){aid.classList.remove('compact');aid.innerHTML='<strong role="alert">⚠ Danger! Mosquito bite</strong><p>You’ve been bitten! Use water or repellent before time runs out.</p><span id="seconds" role="timer"></span><div>'+button('drink','Water')+button('protect','Repellent')+'</div>'+button('minimize','Keep playing')}
   if(g.bite<=56)aid.classList.add('compact')
   set('seconds',Math.ceil(g.bite)+'s left')
   aid.querySelector('[data-do=drink]').disabled=!g.water
   aid.querySelector('[data-do=protect]').disabled=!g.sprays
   if(!g.water&&!g.sprays)set('seconds',Math.ceil(g.bite)+'s • Refill at blue station')
  }else aid.replaceChildren()
  $('crosshair').hidden=!!g.site&&!s.remote;$('crosshair').classList.toggle('ready',!!g.near)
  let marks=''
  function pin(t,other=false){
   let x=t.x-g.p.x,z=t.z-g.p.z,d=Math.hypot(x,z)
   let v=new T.Vector3(t.x,(t.y||0)+(t.i===4?2.65:1.39),t.z).project(camera)
   let side=Math.cos(g.p.yaw)*x-Math.sin(g.p.yaw)*z,front=-Math.sin(g.p.yaw)*x-Math.cos(g.p.yaw)*z
   let clipped=front<=0||Math.abs(v.x)>.77
   if(other&&clipped)return
   let X=clipped?(side>=0?86:14):50+v.x*50,Y=clipped?48:clamp(50-50*v.y,28,64)
   marks+='<span class="marker '+(other?'secondary':'')+'" style="left:'+X+'%;top:'+Y+'%">'+(clipped?(side>=0?'▶ ':'◀ '):'◆ ')+(other?t.name+' · ':'')+Math.ceil(d)+' m</span>'
  }
  if(!g.site){
   if((g.guided||g.scan||hints)&&(!g.near||g.near.done))pin(s)
   if(g.scan||hints){
    for(let a of g.sites)if(!a.done&&s!==a&&Math.hypot(a.x-g.p.x,a.z-g.p.z)<12)pin(a,true)
    for(let [x,z] of stations)if(Math.hypot(x-g.p.x,z-g.p.z)<10)pin({x,z,y:.43,name:'Supplies'},true)
   }
  }
  const k=a=>key(p.keys,a),tag=a=>cap(k(a))
  const title=g.guided?'Guide '+g.guideStep+' / 5':g.site?(g.site.remote?'Remote survey':g.site.larvae.length?'Inspection':'Prevention'):g.demo?'Jury demo':'Save the gali'
  set('missionClock','<span>'+(g.guided?'Timer paused':'Mission time')+'</span><b role="timer">'+clock+'</b>')
  $('missionClock').classList.toggle('urgent',left<=60&&!g.guided)
  set('objective','<small>'+title+' • '+g.done+' / '+g.sites.length+' safe</small>'+((g.guided||g.site||g.scan||hints)?'<span>'+s.name+'</span>':'')+
   '<div class="scorePair" aria-label="Kills"><span>Larvae killed <b id="larvaCount">'+g.hits+'</b></span><span>Mosquitoes killed <b id="adultCount">'+g.kills+'</b></span></div>')
  set('hotkeys','<div>'+button('map','Map')+button('help','Help')+button('paused','Pause')+'</div>'+
    (g.site?'':button('walk','Hold to walk')))
  set('tutorial',g.guided?['','Follow the gold marker','Inspect the water','Select a tool','Tap the larvae','Finish prevention'][g.guideStep]+' '+button('skip','Skip guide'):'')
  let prompt=''
  if(g.site){
   if(s.remote)prompt=button('call','Call an adult')
   else if(!s.larvae.length)prompt=button('inspect',s.action||'Finish cleanup')
   else if(g.tool!==1)prompt=button('pulse','Equip Pulse')
   else if(!g.charge)prompt=button('refill',g.recharge?'Charging…':'Recharge')
   else prompt=button('track','Track')+button('fire','Fire')
  }else if(near&&!near.done)prompt=button('inspect','Inspect '+near.name)
  else if(g.station)prompt=button('refill','Refill supplies')
  set('pins',marks)
  set('prompt',prompt+(g.site?button('leave','Leave'):''))
  set('toast',performance.now()<expires&&!g.bite?toast:'')
  for(let i=1;i<=6;i++){
   const el=$('tool'+i)
   el.classList.toggle('selected',g.tool===i)
   el.setAttribute('aria-pressed',String(g.tool===i));const name=''
   if(el.firstChild.textContent!==name)el.firstChild.textContent=name
   el.classList.toggle('longkey',name.length>2)
  }
  const resource=['','Pulse',g.scan?Math.ceil(g.scan)+'s scanning':'Scan',g.repel?Math.ceil(g.repel)+'s protected':'Protect • '+g.sprays,'Drink • '+g.water,'Hint','Swing • 8 energy'][g.tool]
  set('charge',g.tool===1||g.site&&![3,4].includes(g.tool)?'':button('fire',resource))
  let held=Object.keys(keys).filter(a=>keys[a]&&[...movement,...looking,'KeyC','ShiftLeft'].includes(a))
  let activity=held.length?held.map(a=>k(a)).join(' + ')+' · '+(g.site?'Aiming':g.p.fast?'Sprinting':keys.KeyC?'Crouching':held.some(a=>movement.includes(a))?'Moving':'Looking'):''
  set('activeKey',p.showKeys?(zoom?k('zoom')+' · Zoom':activity||lastPress):'')
  if(prompt!==spoken){spoken=prompt;if(prompt)$('announce').textContent=$('prompt').textContent}
  $('diagnostic').hidden=!diag;if(diag)$('diagnostic').textContent=status(g)
 }
 return {show,render}
}