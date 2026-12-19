import {hatch} from './larvae.js'
export function direct(g,dt){
 const accuracy=g.shots?g.hits/g.shots:1,stuck=g.time-g.progress
 const help=g.easy||g.misses>=3||g.errors>=2||g.energy<18||g.guard<32||stuck>55||(g.shots>4&&accuracy<.48)
 const push=!help&&g.done>1&&accuracy>.82&&stuck<25
 g.decision=help?'Assist':push?'Challenge':'Steady'
 g.pace+=((help?.61:push?1.12:.88)-g.pace)*dt*1.4
 g.pressure+=((help?.61:push?1.12:1)-g.pressure)*dt
}
function change(a,state){a.state=state;a.timer=0}
function seek(a,x,z,v){
 const dx=x-a.x,dz=z-a.z,r=Math.hypot(dx,dz)
 if(r>.05){a.x+=dx/r*Math.min(v,r);a.z+=dz/r*Math.min(v,r)}
 return r
}
function fly(g,s,dt){
 const a=s.adult,p=g.p,t=g.time+a.phase
 if(a.state==='Gone')return
 const close=Math.abs(p.y-s.y)<1.75&&Math.hypot(p.x-s.x,p.z-s.z)<(4.2+s.pressure)
 a.timer+=dt
 if(!Number.isFinite(a.x+a.z)||Math.hypot(a.x-s.x,a.z-s.z)>9){a.x=s.x;a.z=s.z;change(a,'Return')}
 if((g.repel||!close)&&['Detect','Approach','Exposure'].includes(a.state))change(a,'Retreat')
 switch(a.state){
 case 'Patrol':
  seek(a,s.x+Math.sin(t*1.7)*1.3,s.z+Math.cos(t*1.2)*1.4,dt*1.25)
  if(close&&!g.repel&&a.timer>2.7/g.pressure)change(a,'Detect')
  break
 case 'Detect':if(a.timer>1.2)change(a,'Approach');break
 case 'Approach':
  if(seek(a,p.x,p.z,dt*(1.35+s.pressure*.45)*g.pressure)<.6)change(a,'Exposure')
  else if(a.timer>6)change(a,'Return')
  break
 case 'Exposure':
  if(a.timer>1.6){
   if(!g.bite&&!g.grace&&Math.hypot(p.x-a.x,p.z-a.z)<1.15){
    g.guard=Math.max(0,g.guard-(g.easy?10:20));g.grace=3;g.bite=60;g.emit('buzz','Bitten! Use Water or Repellent within 60s')
   }
   change(a,'Retreat')
  }break
 case 'Retreat':seek(a,s.x+Math.sin(t)*2,s.z-1.6,dt*2.8);if(a.timer>2)change(a,'Return');break
 case 'Return':if(seek(a,s.x,s.z,dt*1.4)<.2||a.timer>5)change(a,'Patrol');break
 }
}
// A separate emerging cohort shares each container with the visible hunt targets.
export function ecology(g,dt){

 for(const s of g.sites){
  if(s.done)continue
  s.left-=dt
  if(s.left<=0){
   s.stage=(s.stage+1)%4;s.left=[24,48,24,19][s.stage]
   if(s.stage===3){
    s.cycles++
    if(s.adult.state==='Gone'){
     Object.assign(s.adult,{x:s.x,z:s.z})
     change(s.adult,'Patrol')
    }
   }
   if(s.stage===1&&!s.remote&&!s.larvae.length)s.larvae=hatch(2)
  }
  s.pressure=s.stage*.21+Math.min(1.45,s.cycles*.37)

  fly(g,s,dt)
 }

}