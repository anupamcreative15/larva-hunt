import {hatch} from './larvae.js'
export const tools=['','Pulse','Scanner','Repellent','Water','Radio','Electric racket']
export const stations=[[2.9,14],[-4,-6.4],[5,10.5]]
export const trees=[[-3.25,11.1],[3.25,7.9],[-13,2],[-7.2,-3.4],[-13.7,-6.6],[12,-11],[.8,-10.5],[-3.6,-15.3]]
export const places=[
 ['Courtyard','Forgotten bucket',0,12.55,3,'Empty and scrub with Papa','Papa helped scrub the bucket and store it upside down.'],
 ['Market lane','Abandoned tyre',2.1,4.1,4,'Ask the mechanic to drain it','The mechanic stored the tyre under cover.'],
 ['Gulmohar Park','Flowerpot saucer',-9.8,1.1,4,'Empty the tray with the gardener','The gardener put the tray away.'],
 ['Gulmohar Park','Watering bowl',-11.7,-5.1,5,'Scrub the bowl with the gardener','The gardener adds a weekly water check.'],
 ['Sun terrace','Rooftop tank',11.9,-3.3,0,'Call the caretaker','The caretaker secured the tank lid.'],
 ['Storage yard','Discarded tin',-9.7,-12.1,5,'Ask the collector to recycle it','The collector emptied and recycled the tin.'],
 ['Storage yard','Old paint pail',-5.8,-14.1,6,'Ask the collector to remove it','The collector safely removed the pail.'],
 ['Drain crossing','Blocked drain',4.3,-15,0,'Call sanitation','The sanitation crew cleared the drain.']
]
export function missions(demo){
 return places.map(([zone,name,x,z,n,action,reply],i)=>({
  i,zone,name,x,z,y:i===4?3:0,action,reply,remote:!n,n,larvae:hatch(n),inspected:false,done:false,stage:i%4===2?0:1,
  left:28+i*4,pressure:0,cycles:0,adult:{x:x+1,z:z+.5,state:'Patrol',timer:0,phase:i*4},
  enabled:!demo||[0,1,7].includes(i)
 })).filter(s=>s.enabled)
}
export const stages=['Egg','Larva','Pupa','Adult']
export function nearSite(g){
 const {x,y,z}=g.p
 const close=g.sites.filter(s=>Math.abs(s.y-y)<1.3&&Math.hypot(x-s.x,z-s.z)<(s.remote?3.5:2.18))
 return close.find(s=>!s.done)||close[0]
}
export function waypoint(g){
 const s=g.site||g.sites.find(s=>!s.done)
 if(!s)return null
 if(g.p.y<2.75&&s.i===4){
  if(g.p.z<10.4&&g.p.x<6)return {x:2.19,z:11.95,y:0,name:'Terrace • pass the scooter'}
  if(g.p.z<10.4&&g.p.x>9)return {x:10.3,z:11.1,y:0,name:'Go around the stairs'}
  if(g.p.x>=6&&g.p.x<=9&&g.p.z<=10&&g.p.z>2.6)return {x:7.5,z:2.3,y:3,name:'Climb the stairs'}
  return {x:7.5,z:11.6,y:0,name:'Terrace stairs'}
 }
 if(s.i!==4&&g.p.y>0.08&&g.p.x>=6&&g.p.z<10&&g.p.z>=-7){
  return g.p.z>1.5&&g.p.x<9?{x:7.5,z:10.5,y:0,name:'Go down the stairs'}:{x:7.5,z:2.65,y:3,name:'Find the stairs'}
 }
 return s
}