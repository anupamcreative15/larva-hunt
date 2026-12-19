import test from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../src/game.js'
import {waypoint} from '../src/missions.js'
function launch(){
 const g=new Game()
 g.go('MAIN_MENU');g.go('INTRO_STORY');g.start()
 return g
}
function advance(g,steps){for(let i=0;i<steps;i++)g.tick(.02,{},[])}
test('empty water cannot consume charge, untreated sites can repopulate',()=>{
 const g=launch()
 g.p.z=14;g.interact();const s=g.site
 g.tool=1
 while(s.larvae.length){g.aim={...s.larvae[0]};g.fire()}
 const q=g.charge;g.fire();assert.equal(q,g.charge);assert.equal(g.done,0)
 g.leave();g.p.z=18;g.grace=300;advance(g,6600)
 assert.ok(s.larvae.length>0);assert.equal(s.cycles,1)
})
test('site clocks, pressure and enemies stop after prevention',()=>{
 const g=launch()
 Object.assign(g.p,{x:4,z:-12.5});g.interact();g.tool=5;g.fire()
 const s=g.sites.at(-1),snap=JSON.stringify(s);advance(g,510)
 assert.equal(JSON.stringify(s),snap);assert.equal(s.adult.state,'Gone');assert.equal(s.pressure,0)
})
test('wrong tool cannot resolve a hazardous site, repeated errors prompt assist',()=>{
 const g=launch();Object.assign(g.p,{x:4,z:-12.5})
 g.interact();g.tool=1;g.fire();g.fire();advance(g,9)
 assert.match(g.hint(),/adult/);assert.equal(g.decision,'Assist');assert.equal(g.done,0);assert.equal(g.shots,0)
})
test('unrelated field clicks cost nothing, recovery preserves progress, new run is independent',()=>{
 const g=launch();g.tool=1;g.fire();assert.equal(g.charge,8)
 Object.assign(g.p,{x:4,z:-12.5});g.interact();g.tool=5;g.fire()
 g.pause();g.recover();g.go(g.resumeTo);assert.equal(g.p.z,16.5);assert.equal(g.done,1)
 const first=g.sites;g.pause();g.go('MAIN_MENU');g.go('INTRO_STORY');g.start(true)
 assert.equal(g.done,0);assert.equal(g.sites.length,3);assert.notEqual(first[0].adult,g.sites[0].adult)
})
test('approaching adult retreats under protection, stamina zero does not disable walking',()=>{
 const g=launch();const a=g.sites[0].adult
 advance(g,210);assert.equal(a.state,'Approach')
 g.tool=3;g.fire();advance(g,2);assert.equal(a.state,'Retreat')
 g.energy=0;g.tick(.016,{KeyW:true,ShiftLeft:true},[])
 assert.ok(g.p.z<16.5);assert.equal(g.p.fast,false)
})
test('terrace guidance routes around the wall from the park',()=>{
 const g=launch()
 for(let i=0;i<4;i++)g.sites[i].done=true
 Object.assign(g.p,{x:-10,z:-3})
 assert.match(waypoint(g).name,/scooter/)
 Object.assign(g.p,{x:7.5,z:7,y:1.3});assert.match(waypoint(g).name,/Climb/)
})