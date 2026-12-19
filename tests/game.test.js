import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../src/game.js'
import {move,home} from '../src/player.js'
import {swim,hatch,target} from '../src/larvae.js'
const eq=assert.equal
function start(demo=false){
 const g=new Game();g.go('MAIN_MENU');g.go('INTRO_STORY');g.start(demo);return g
}
function walk(g,n,keys={},walls=[]){for(let i=0;i<n;i++)g.tick(.02,keys,walls)}
function visit(g,i){let s=g.sites.find(s=>s.i===i);Object.assign(g.p,{x:s.x-1,y:s.y,z:s.z});g.interact();eq(g.site,s);return s}
function clear(g,s){
 if(s.remote){g.tool=1;g.interact();eq(s.done,false);g.tool=5;g.fire()}
 else{
  g.tool=1
  while(s.larvae.length){
   if(!g.charge){g.refill();walk(g,70)}
   g.aim={...s.larvae[0]};eq(g.fire(),true)
  }
  eq(s.done,false);g.interact()
 }
 eq(s.done,true)
}
test('transition guards, pause and settings freeze exposure and elapsed time',()=>{
 let g=start();eq(g.go('RESULTS'),false);walk(g,490);g.pause();g.go('SETTINGS');let snap=JSON.stringify(g)
 walk(g,1500);eq(JSON.stringify(g),snap);g.go('PAUSED');g.go(g.resumeTo);walk(g,1);eq(g.time>9.8,true)
})
test('full route out of order, radio gating, duplicate prevention, win once and reset',()=>{
 let g=start(),wins=0;g.emit=k=>{if(k==='win')wins++}
 for(let i of [7,2,3,1,0,5,4,6]){
  clear(g,visit(g,i));let score=g.done;g.interact();eq(g.done,score);eq(g.site,null)
 }
 walk(g,100);eq(g.state,'VICTORY_STORY');eq(wins,1);g.go('RESULTS');g.start();eq(g.done,0);eq(g.charge,8);eq(g.shots,0);eq(g.sites[0].larvae.length,3)
})
test('protected inspection, miss, recharge, exit and resume preserve targets',()=>{
 const g=start(),s=visit(g,0);g.tool=1;g.aim={x:1,y:1}
 for(let k=0;k<8;k++)eq(g.fire(),false)
 eq(g.charge,0);g.refill();walk(g,150);eq(g.charge,8);eq(g.field,0);eq(g.decision,'Assist')
 g.aim={...s.larvae[0]};g.fire();g.leave();eq(g.state,'PLAYING');g.interact();eq(g.site.larvae.length,2)
})
test('genuine exposure defeat, once, retry, timeout and tie rule',()=>{
 const g=start();let n=0;g.emit=k=>{if(k==='lose')n++}
 walk(g,40000);eq(n,1);eq(g.guard,0);eq(g.state,'DEFEAT_STORY')
 g.go('RESULTS');g.start(true);eq(g.guard,100);eq(g.time,0);eq(g.sites.length,3);eq(g.sites[0].adult.state,'Patrol')
 g.grace=2000;walk(g,42000);eq(g.reason,'Time ran out');eq(n,2)
 g.go('RESULTS');g.start();g.sites.forEach(s=>s.done=true);g.guard=0;g.resolve();eq(g.state,'VICTORY_STORY')
})
test('larval bounds, tail hits, adult recovery, scanner, shade and supplies',()=>{
 const list=hatch(7)
 for(let i=0;i<1000;i++){swim(list,{x:0,y:0},.04,i*.04,1.3);for(let l of list)assert.ok(Math.hypot(l.x,l.y)<=.801)}
 assert.ok(target(list,list[0].tail.at(-1))>=0)
 const g=start();g.sites[0].adult.x=999;walk(g,1);assert.ok(g.sites[0].adult.x<9)
 g.fire();eq(g.scan,12);g.tool=3;g.fire();eq(g.repel,40);g.tool=4;g.energy=0;g.fire();eq(g.energy,60)
 Object.assign(g.p,{x:2.7,z:14});g.refill();eq(g.water,3);eq(g.sprays,2)
})
test('collision, jump, crouch, boundary, safe recovery, stamina and stairs',()=>{
 let p=home(),wall={x:0,z:14,w:4,d:1,top:3,bottom:-1}
 for(let i=0;i<200;i++)move(p,{KeyW:true},.02,[wall],0)
 assert.ok(p.z>=14.78&&p.z<15)
 move(p,{Space:true,KeyC:true},.02,[],5);assert.ok(p.y>0&&p.eye<1.15)
 for(let i=0;i<900;i++)move(p,{KeyW:true},.02,[],0)
 assert.ok(p.z>=-18.4&&p.z< -18)
 p.y=-10;move(p,{},.02,[],1);assert.ok(p.y>=0)
 Object.assign(p,home(),{x:7.5,z:10.5})
 for(let i=0;i<150;i++)move(p,{KeyW:true},.02,[],100)
 eq(p.y,3)
})
test('timeout during inspection starts the loss story',()=>{
 const g=start();visit(g,0);g.remaining=.03;walk(g,3)
 eq(g.state,'DEFEAT_STORY');eq(g.reason,'Time ran out')
})
test('racket kills an approaching adult, spends energy and prevents its bite',()=>{
 const g=start(),s=g.sites[0]
 Object.assign(g.p,{x:s.x-1,z:s.z,y:s.y})
 Object.assign(s.adult,{state:'Approach',x:s.x,z:s.z})
 g.grace=0;g.tool=6;g.fire()
 eq(s.adult.state,'Gone');eq(g.kills,1);eq(g.energy,92)
 walk(g,200);eq(g.bite,0);eq(g.energy,100)
})
test('bite countdown survives inspection and stops at defeat',()=>{
 const g=start();visit(g,0);g.bite=60;walk(g,2999);eq(g.active,true)
 walk(g,2);eq(g.state,'DEFEAT_STORY');eq(g.reason,'Bite countdown expired')
})
test('either rescue tool cancels the countdown even at full stamina',()=>{
 for(const tool of [3,4]){
  const g=start();g.bite=1;g.tool=tool;g.fire();eq(g.bite,0)
  if(tool===3){eq(g.repel,40);walk(g,2001);eq(g.repel,0)}
  else eq(g.water,2)
 }
})
