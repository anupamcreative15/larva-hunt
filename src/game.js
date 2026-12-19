import {key,combo,movement} from './bindings.js'
import {home,move,clamp} from './player.js'
import {swim,target} from './larvae.js'
import {missions,nearSite,stations,trees,waypoint} from './missions.js'
import {direct,ecology} from './ecology.js'
const play=['TUTORIAL','PLAYING','INSPECTING']
const graph={
 BOOT:['LOADING'],LOADING:['MAIN_MENU'],MAIN_MENU:['INTRO_STORY','SETTINGS','TUTORIAL'],
 INTRO_STORY:['MAIN_MENU','TUTORIAL'],TUTORIAL:['PLAYING','INSPECTING','PAUSED','VICTORY_STORY','DEFEAT_STORY'],
 PLAYING:['INSPECTING','PAUSED','DEFEAT_STORY','VICTORY_STORY'],INSPECTING:['PLAYING','TUTORIAL','PAUSED','VICTORY_STORY','DEFEAT_STORY'],
 PAUSED:[...play,'MAIN_MENU','SETTINGS','DEFEAT_STORY'],SETTINGS:['MAIN_MENU','PAUSED'],
 VICTORY_STORY:['RESULTS'],DEFEAT_STORY:['RESULTS'],RESULTS:['MAIN_MENU','TUTORIAL','INTRO_STORY']
}
export class Game{
 constructor(emit=()=>{}){this.emit=emit;this.state='BOOT';this.go('LOADING')}
 go(state){
  if(!graph[this.state]?.includes(state))return false
  this.state=state;return true
 }
 start(demo=false,easy=false,guided=false){
  if(!this.go('TUTORIAL'))return false
  Object.assign(this,{demo,guided,tracked:null,easy,p:home(),remaining:demo?180:easy?720:480,bite:0,kills:0,swing:0,time:0,field:0,progress:0,shots:0,hits:0,misses:0,errors:0,charge:8,tool:2,recharge:0,aim:{x:0,y:0},site:null,energy:100,
   sites:missions(demo),guard:100,water:3,sprays:2,repel:0,scan:0,grace:7,pace:.84,pressure:1,decision:'Steady',reason:'',shaded:false,won:false,resumeTo:'TUTORIAL'})
  if(!guided)this.go('PLAYING')
  return true
 }
 get active(){return play.includes(this.state)}
 get near(){return nearSite(this)}
 get station(){return this.p.y<1&&stations.some(([x,z])=>Math.hypot(x-this.p.x,z-this.p.z)<2.2)}
 get done(){return this.sites.filter(s=>s.done).length}
 get goal(){return waypoint(this)}
 key(action){return key(this.bindings,action)}
 get guideStep(){
  if(!this.guided)return 0
  if(!this.site)return this.near&&!this.near.done?2:1
  if(this.site.remote)return this.tool===5?5:3
  return !this.site.larvae.length?5:this.tool===1?4:3
 }
 skipGuide(){
  if(!this.guided)return this.emit('soft','The guide is off. Open Help for a refresher.')
  this.guided=false
  if(this.state==='TUTORIAL')this.go('PLAYING')
  this.emit('soft','Guide skipped. Explore in any order.')
 }
 get prompt(){
  const s=this.site||this.near,k=a=>this.key(a)
  const use=k('use')+' or click'
  if(s?.done)return this.station?k('KeyR')+' · Refill supplies':'✓ Secured · Follow the gold marker'
  if(!this.site){
   if(s)return k('KeyE')+' · '+(s.remote?'Survey from safety':'Inspect')+' the '+s.name.toLowerCase()
   if(this.station)return k('KeyR')+' · Refill supplies at the blue station'
   if(this.guided)return combo(this.bindings,movement)+' · Walk to the orange bucket'
   if(this.energy<20)return this.tool===4?use+' · Drink water':k('Digit4')+' · Equip water or rest in shade'
   if(this.guard<40&&!this.repel&&this.sprays)return this.tool===3?use+' · Apply protection':k('Digit3')+' · Equip repellent'
   if(this.goal?.zone==='Gulmohar Park'&&!this.scan)return this.tool===2?use+' · Scan the park':k('Digit2')+' · Equip scanner'
   return ''
  }
  if(s.remote)return this.tool===5?use+' · '+s.action:k('Digit5')+' · Equip radio and stay back'
  if(!s.larvae.length)return k('KeyE')+' · '+s.action
  if(this.recharge)return 'Charging…'
  if(!this.charge)return k('KeyR')+' · Recharge the Pulse'
  if(this.tool!==1)return k('Digit1')+' · Equip the Pulse'
  return use+' · '+(this.tracked?'Fire at tracked larva':'Aim and fire')+' · '+s.larvae.length+' left'
 }
 hint(){
  const k=a=>this.key(a)
  if(this.site){
   if(this.site.remote)return 'Stay back. Select '+k('Digit5')+', then '+k('use')+' to call an adult.'
   if(!this.charge||!this.site.larvae.length||this.tool!==1)return this.prompt
   return 'Press '+k('track')+' to track a larva. Fire with '+k('use')+' or left click.'
  }
  if(this.guard<45&&!this.repel)return this.sprays?'Select '+k('Digit3')+' then '+k('use')+' for adult-guided protection.':'Press '+k('KeyR')+' by a blue station for supplies.'
  if(this.energy<24)return 'Rest by a tree or select '+k('Digit4')+' then '+k('use')+' to drink.'
  this.scan=12
  return this.near&&!this.near.done?this.prompt:'Follow the marker to '+this.goal?.name+'. Press '+k('KeyM')+' for a map.'
 }
 track(){
  const list=this.site?.larvae
  if(!list?.length||this.site.remote)return this.emit('soft',this.site?this.prompt:'Inspect a small container to track a larva.')
  this.tracked=list[(list.indexOf(this.tracked)+1)%list.length]
  this.follow()
  this.emit('soft',this.tool===1?'Tracking a larva · '+this.key('use')+' to fire':this.prompt)
 }
 follow(){
  if(!this.tracked)return
  this.aim.x=this.tracked.x;this.aim.y=this.tracked.y
 }
 pause(){if(this.active){this.resumeTo=this.state;this.go('PAUSED')}}
 recover(){this.site=null;this.tracked=null;this.p=home();this.grace=6;this.resumeTo=this.guided?'TUTORIAL':'PLAYING'}
 advanceTimers(dt){
  if(!this.active||this.guided)return
  this.remaining=Math.max(0,this.remaining-dt)
  if(this.bite>0){
   this.bite=Math.max(0,this.bite-dt)
   if(!this.bite){this.guard=0;this.reason='Bite countdown expired'}
  }
  if(this.repel){
   this.repel=Math.max(0,this.repel-dt)
   if(!this.repel)this.emit('soft','Repellent wore off')
  }
 }
 inReach(s){
  const a=s.adult
  return !s.done&&a.state!=='Gone'&&Math.hypot(a.x-this.p.x,a.z-this.p.z,s.y-this.p.y)<4
 }
 tick(dt,keys,walls){
  if(!this.active)return
  this.advanceTimers(dt);this.swing=Math.max(0,this.swing-dt);this.time+=dt;direct(this,dt)
  if(this.recharge>0&&(this.recharge=Math.max(0,this.recharge-dt))===0){this.charge=8;this.emit('charge','Pulse fully charged')}
  if(this.site){
   swim(this.site.larvae,this.aim,dt,this.time,this.pace*(.8+this.site.i*.085));this.follow()
  }else{
   const p=this.p;if(!this.guided)this.field+=dt
   for(const key of ['grace','scan'])this[key]=Math.max(0,this[key]-dt)
   move(p,keys,dt,walls,this.energy)
   this.shaded=this.station||trees.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<2.65)
   this.energy=clamp(this.energy+dt*(p.fast?-10:!p.moving?(this.shaded?15:6):this.shaded?-1:-3),0,100)
   if(!this.guided)ecology(this,dt)
  }
  this.resolve()
 }
 resolve(){
  if(!this.active)return
  if(this.done===this.sites.length){this.won=true;this.go('VICTORY_STORY');this.emit('win','Gali secured!')}
  else if(!this.remaining){this.reason="Time ran out";this.go("DEFEAT_STORY");this.emit("lose",this.reason)}
  else if(this.guard<=0){this.reason=this.reason||'Protection depleted';this.go('DEFEAT_STORY');this.emit('lose',this.reason)}
 }
 leave(){if(this.state==='INSPECTING'){this.site=null;this.tracked=null;this.go(this.guided?'TUTORIAL':'PLAYING');this.grace=3}}
 interact(){
  if(!this.active)return
  if(!this.site){
   if(!this.near)return this.emit('soft',this.hint())
   if(this.near.done)return this.emit('soft','This site is already safe.')
   this.site=this.near;this.site.inspected=true;this.go('INSPECTING')
   this.aim={x:0,y:0};this.emit('scan',this.site.remote?'Remote survey • Ask an adult':this.site.larvae.length?'Larvae found':'Prevent new breeding')
  }else if(this.site.remote)this.report()
  else if(!this.site.larvae.length)this.complete()
  else this.emit('soft',this.prompt)
 }
 report(){
  if(this.tool!==5){this.errors++;this.emit('miss','Stay back. Use '+this.key('Digit5')+' then '+this.key('use')+' to call an adult.');return}
  this.complete()
 }
 complete(){
  const s=this.site
  if(this.state!=='INSPECTING'||!s||s.done||s.larvae.length||s.remote&&this.tool!==5)return
  this.guided=false;s.done=true;s.pressure=0;s.adult.state='Gone';this.errors=this.misses=0;this.progress=this.time
  this.guard=Math.min(100,this.guard+6)
  this.emit('success',s.reply);this.leave();this.resolve()
 }
 refill(){
  if(!this.active)return
  if(this.station&&!this.site){this.sprays=2;this.water=3;this.energy=100;this.guard=Math.min(100,this.guard+25);this.charge=8;this.recharge=0;this.emit('charge','Supplies restored')}
  else if(this.site&&!this.site.remote){
   if(!this.recharge&&this.charge<8){this.recharge=1.25;this.emit('switch','Charging at the inspection point…')}
   else if(!this.recharge)this.emit('soft','Already charged')
  }else this.emit('soft','Recharge at a blue station or inside a safe inspection lens.')
 }
 fire(){
  if(!this.active)return
  if(this.tool===6&&!this.site){
   if(this.swing)return
   if(this.energy<8)return this.emit('soft','Low energy • Rest or drink')
   this.swing=.36
   this.energy-=8
   let count=0
   for(const s of this.sites){
    if(!this.inReach(s))continue
    s.adult.state='Gone'
    count++
   }
   this.kills+=count
   if(count)this.emit('shield','Zap! '+count+' down • '+this.kills+' total')
   else this.emit('soft','No mosquitoes in reach')
   return
  }
  if(this.site?.remote&&![3,4].includes(this.tool))return this.report()
  if(this.tool===2){
   this.scan=12
   if(!this.site&&this.near&&!this.near.done)return this.interact()
   return this.emit('scan',this.site?this.prompt:'Scan active • Nearby water marked')
  }
  if(this.tool===3){
   if(this.repel||!this.sprays)return this.emit('soft',this.repel?'Protection already active':'Press '+this.key('KeyR')+' near a blue supply station.')
   this.sprays--;this.repel=40;this.bite=0
   for(const s of this.sites)if(!s.done&&s.adult.state!=='Gone'){
    s.adult.state='Retreat';s.adult.timer=0
   }
   this.emit('shield','Adult-guided protection • 40 seconds');return
  }
  if(this.tool===4){
   if(this.energy>=100&&!this.bite)return this.emit('soft','Energy full · Save the water for later.')
   if(!this.water)return this.emit('soft','Refill at a blue station.')
   this.water--;this.bite=0;this.energy=clamp(this.energy+60,0,100);this.emit('drink','A refreshing drink');return
  }
  if(this.tool===5)return this.emit('radio',this.hint())
  if(!this.site)return this.emit('soft','Pulse only works on larvae. Press '+this.key('KeyE')+' near water.')
  if(!this.charge||this.recharge||!this.site.larvae.length)return this.emit('soft',this.prompt)
  const i=target(this.site.larvae,this.aim,this.easy)
  this.charge--;this.shots++
  if(i<0){this.misses++;this.emit('miss',this.misses>=3?this.hint():'Miss • Try again');return false}
  this.tracked=null;this.site.larvae.splice(i,1);this.hits++;this.misses=0;this.emit('hit',this.site.larvae.length?'Hit!':'Water remains • Finish prevention');return true
 }
}