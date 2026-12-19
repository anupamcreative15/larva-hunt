import test from 'node:test'
import assert from 'node:assert/strict'
import {defaults,arrows,actionFor,assign,key,validBindings,preferences,scheme} from '../src/bindings.js'
import {readSlot,snapshot,resumeSlot} from '../src/checkpoint.js'
import {Game} from '../src/game.js'
function menu(){let g=new Game();g.go('MAIN_MENU');return g}
test('all keys resolve to exactly one action in both layouts',()=>{
 for(let b of [defaults,arrows]){
  assert.ok(validBindings(b))
  for(let [a,c] of Object.entries(b))assert.equal(actionFor(b,c),a)
 }
 assert.equal(actionFor(arrows,'ArrowLeft'),'KeyA')
 assert.equal(actionFor(defaults,'ArrowLeft'),'ArrowLeft')
})
test('explicit swap only, protected keys, invalid settings safely discarded',()=>{
 assert.equal(assign(defaults,'KeyE','KeyF').conflict,'use')
 const b=assign(defaults,'KeyE','KeyF',true).bindings
 assert.ok(validBindings(b));assert.equal(key(b,'use'),'E');assert.equal(scheme(b),'Custom')
 assert.ok(assign(defaults,'KeyP','Escape').error)
 assert.ok(assign(defaults,'help','Tab').error)
 assert.deepEqual(preferences({keys:{...b,use:'KeyW'}}).keys,defaults)
 assert.equal(preferences({scale:200,theme:'bad'}).scale,125)
 assert.equal(preferences({keys:b}).keys.KeyE,'KeyF')
})
test('tutorial protects the player through an entire site and can be skipped mid-inspection',()=>{
 const g=menu();g.start(false,false,true)
 for(let i=0;i<25000;i++)g.tick(.02,{},[])
 assert.equal(g.guard,100);assert.equal(g.field,0);assert.equal(g.guideStep,1)
 g.p.z=14;assert.equal(g.guideStep,2);g.interact();assert.equal(g.guideStep,3)
 g.leave();assert.equal(g.state,'TUTORIAL');g.interact();g.tool=1
 assert.equal(g.guideStep,4)
 while(g.site.larvae.length){g.track();g.tick(.016,{},[]);assert.equal(g.fire(),true)}
 assert.equal(g.guideStep,5);assert.equal(g.done,0)
 g.interact();assert.equal(g.state,'PLAYING');assert.equal(g.done,1);assert.equal(g.guided,false)
 g.pause();g.start(false,false,true);g.p.z=14;g.interact();g.skipGuide();g.leave();assert.equal(g.state,'PLAYING')
})
test('checkpoint restores partial targets, resources and site progress outside lens',()=>{
 const g=menu();g.start();Object.assign(g.p,{x:4,z:-12.5});g.interact();g.tool=5;g.fire()
 Object.assign(g.p,{x:0,z:14});g.interact();g.tool=1;g.track();g.fire()
 g.pause();const data=JSON.parse(JSON.stringify(snapshot(g)))
 const copy=menu();assert.ok(resumeSlot(copy,data,[]));assert.equal(copy.done,1)
 assert.equal(copy.site,null);assert.equal(copy.near.larvae.length,2);assert.equal(copy.charge,7);assert.equal(copy.hits,1)
 data.stats.charge=-1;assert.equal(readSlot(data),null)
 data.stats.charge=7;data.sites[0].count=333;assert.equal(readSlot(data),null)
 const d=menu();d.start(true);assert.equal(snapshot(d),null)
})
test('remapped prompts and hints follow the saved bindings through reporting',()=>{
 const g=menu();g.start();g.bindings={...defaults,KeyE:'KeyG',Digit5:'KeyB',use:'KeyU'}
 Object.assign(g.p,{x:4,z:-12.5});assert.match(g.prompt,/^G/);g.interact()
 assert.match(g.prompt,/^B/);assert.match(g.hint(),/B.*U/);g.tool=5;assert.match(g.prompt,/^U/)
})