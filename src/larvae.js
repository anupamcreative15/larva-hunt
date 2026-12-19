import {clamp} from './player.js'
const rnd=Math.random, TAU=Math.PI*2
export function hatch(n){
 return Array.from({length:n},(_,i)=>{
  let a=i*TAU/n+.17,r=.32+rnd()*.38
  return {x:Math.cos(a)*r,y:Math.sin(a)*r,dir:a+1,seed:rnd()*5,state:'Swim',left:rnd()+.3,cool:1,base:.13+rnd()*.14,tail:[]}
 })
}
// The lens uses a circular local coordinate system, radius one.
export function swim(list,aim,dt,time,pace){
 for(let l of list){
  l.left-=dt;l.cool-=dt
  let dx=l.x-aim.x,dy=l.y-aim.y
  if(l.cool<0&&Math.hypot(dx,dy)<.18){
   l.state='Evade';l.dir=Math.atan2(dy,dx);l.left=.28;l.cool=2+rnd()*2
  }else if(l.left<0){
   l.state=l.state==='Swim'?(rnd()<.5?'Wriggle':'Idle'):'Swim'
   l.left=l.state==='Swim'?.7+rnd()*1.2:.3+rnd()*.48
   l.dir+=(rnd()-.5)*3
  }
  l.dir+=Math.sin(time*5+l.seed)*dt*1.4
  const speed=l.base*pace*({Evade:2.6,Wriggle:1.32,Idle:.09,Swim:1}[l.state])
  l.x+=Math.cos(l.dir)*speed*dt;l.y+=Math.sin(l.dir)*speed*dt
  let r=Math.hypot(l.x,l.y)
  if(r>.8){l.x*=.8/r;l.y*=.8/r;l.dir=Math.atan2(-l.y,-l.x)+(rnd()-.5)*1.8}
  let x=l.x,y=l.y
  for(let i=0;i<10;i++){
   const a=l.dir+Math.sin(time*(l.state==='Idle'?6:14)+l.seed-i*.71)*(.43+i*.046)
   x-=Math.cos(a)*.017;y-=Math.sin(a)*.017;l.tail[i]={x,y}
  }
 }
}
export function target(list,aim,easy=false){
 let best=-1,dist=easy?.103:.077
 list.forEach((l,i)=>{for(let p of [l,...l.tail]){const d=Math.hypot(p.x-aim.x,p.y-aim.y);if(d<dist){best=i;dist=d}}})
 return best
}
export function aimAt(aim,x,y){aim.x=clamp(x,-1.08,1.08);aim.y=clamp(y,-1.08,1.08)}
