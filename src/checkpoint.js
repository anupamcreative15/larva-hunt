import {missions} from './missions.js'
import {home,ground} from './player.js'
const numbers={time:1e7,field:1e7,progress:1e7,shots:1e8,hits:1e8,charge:8,water:3,sprays:2,guard:100,energy:100,repel:40,scan:12,bite:60,kills:1e7,remaining:720,tool:6,misses:1e8,errors:1e8}
const range=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi
export function snapshot(g){
 if(g.demo||!g.sites||g.done===g.sites.length||g.guard<=0)return null
 const {x,z,yaw,pitch}=g.p
 return {v:2,pose:{x,z,yaw,pitch},guided:g.guided,
  stats:Object.fromEntries(Object.keys(numbers).map(k=>[k,g[k]])),
  sites:g.sites.map(s=>({id:s.i,gone:s.adult.state==='Gone',count:s.larvae.length,done:s.done,inspected:s.inspected,stage:s.stage,left:s.left,cycles:s.cycles}))}
}
// Only restore known fields. Recreate motion, collisions and static descriptions from trusted data.
export function readSlot(d){
 if(d?.v!==2||typeof d.guided!=='boolean'||!d.pose||!d.stats||!Array.isArray(d.sites))return null
 const {x,z,yaw,pitch}=d.pose
 if(!range(x,-15.3,15.3)||!range(z,-18.4,18.4)||!Number.isFinite(yaw)||!range(pitch,-1.45,1.45))return null
 const stats={}
 for(const [k,max] of Object.entries(numbers)){
  if(['remaining','bite','kills'].includes(k)&&d.stats[k]===undefined)continue
  const v=d.stats[k]
  if(!range(v,0,max))return null
  if(['kills','tool','shots','hits','charge','water','sprays','misses','errors'].includes(k)&&!Number.isInteger(v))return null
  stats[k]=v
 }
 if(!stats.tool||stats.hits>stats.shots||stats.guard<=0||stats.field>stats.time||stats.progress>stats.time)return null
 const sites=missions(false)
 if(d.sites.length!==sites.length)return null
 for(const s of sites){
  const item=d.sites[s.i]
  if(!item||item.id!==s.i||!Number.isInteger(item.count)||!range(item.count,0,s.n)||typeof item.done!=='boolean'||typeof item.inspected!=='boolean')return null
  if(item.done&&(!item.inspected||item.count)||!Number.isInteger(item.stage)||!range(item.stage,0,3)||!range(item.left,0,60)||!Number.isInteger(item.cycles)||!range(item.cycles,0,1e7))return null
  const {done,inspected,stage,left,cycles,count}=item
  Object.assign(s,{done,inspected,stage,left,cycles})
  if(done||item.gone===true)s.adult.state='Gone'
  s.larvae.length=count
 }
 if(sites.every(s=>s.done))return null
 const p={...home(),x,z,y:ground(x,z),yaw,pitch}
 return {...stats,p,sites,guided:d.guided&&!sites.some(s=>s.done)}
}
export function resumeSlot(g,data,walls){
 const copy=readSlot(data)
 if(!copy||!g.start(false,g.easy,copy.guided))return false
 const {p}=copy
 if(walls.some(b=>p.y<b.top-.035&&p.y+1.25>b.bottom&&Math.abs(p.x-b.x)<b.w/2+.285&&Math.abs(p.z-b.z)<b.d/2+.285))copy.p=home()
 Object.assign(g,copy)
 return true
}