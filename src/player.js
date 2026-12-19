export const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
export const radius=.285
export const home=()=>({x:0,z:16.5,y:0,vx:0,vz:0,vy:0,yaw:0,pitch:-.12,eye:1.15,walk:0,moving:false,fast:false})
export const ground=(x,z)=> x>=6 && x<=9 && z>3 && z<=10 ? (10-z)*3/7 : x>=6&&x<=15.5&&z<=3&&z>=-7 ? 3:0
export function move(p,keys,dt,boxes,energy){
 const f=+!!keys.KeyW-!!keys.KeyS+(keys.forwardAxis||0),r=+!!keys.KeyD-!!keys.KeyA+(keys.rightAxis||0)
 const low=keys.KeyC||keys.ControlLeft||keys.ControlRight
 p.fast=!!((keys.ShiftLeft||keys.ShiftRight)&&energy>20&&!low&&(f||r))
 const speed=(low?1.6:p.fast?5.65:energy<20?2:3.1)/Math.max(1,Math.hypot(f,r)),s=Math.sin(p.yaw),c=Math.cos(p.yaw)
 const alpha=1-Math.exp(-13*dt)
 p.vx+=((c*r-s*f)*speed-p.vx)*alpha
 p.vz+=((-s*r-c*f)*speed-p.vz)*alpha
 p.eye+=((low?.72:1.15)-p.eye)*alpha
 if(keys.Space&&p.y<=ground(p.x,p.z)+.005&&p.vy<=0){p.vy=4.45;keys.Space=false}
 p.vy-=13*dt
 p.y+=p.vy*dt
 let ox=p.x,oz=p.z
 for(let axis of ['x','z']){
  const old=p[axis]
  p[axis]+=p['v'+axis]*dt
  if(Math.abs(p.x)>15.3||Math.abs(p.z)>18.4||ground(p.x,p.z)>p.y+.21||boxes.some(b=>p.y<b.top-.035&&p.y+1.25>b.bottom&&Math.abs(p.x-b.x)<b.w/2+radius&&Math.abs(p.z-b.z)<b.d/2+radius)){
   p[axis]=old;p['v'+axis]=0
  }
 }
 let floor=ground(p.x,p.z)
 for(let b of boxes)if(Math.abs(p.x-b.x)<b.w/2+radius&&Math.abs(p.z-b.z)<b.d/2+radius&&p.y>=b.top-.035)floor=Math.max(floor,b.top)
 if(p.y<=floor){p.y=floor;p.vy=0}
 p.moving=Math.hypot(p.x-ox,p.z-oz)>.2*dt
 if(p.moving)p.walk+=dt*(p.fast?14:9)
 if(!Number.isFinite(p.y+p.x+p.z)||p.y< -2||Math.abs(p.x)>16||Math.abs(p.z)>19)Object.assign(p,home())
}
export function look(p,dx,dy,sens){p.yaw-=dx*.0024*sens;p.pitch=clamp(p.pitch-dy*.0024*sens,-1.43,1.35)}