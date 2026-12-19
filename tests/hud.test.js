import test from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../src/game.js'
import {createHud} from '../src/hud.js'
import {defaults} from '../src/bindings.js'

test('approaching mosquito renders a racket target and the HUD updates after a kill',t=>{
 const nodes={}
 globalThis.document={getElementById:id=>nodes[id]??={style:{},firstChild:{},classList:{add(){},remove(){},toggle(){}},setAttribute(){},replaceChildren(){}}}
 t.after(()=>delete globalThis.document)
 const g=new Game()
 g.go('MAIN_MENU');g.go('INTRO_STORY');g.start()
 const hud=createHud({})
 const render=()=>hud.render(g,null,false,false,{keys:defaults},{},false,'')
 const s=g.sites[0]
 Object.assign(g.p,{x:s.x-1,z:s.z,y:s.y})
 Object.assign(s.adult,{x:s.x,z:s.z,state:'Approach'})
 render()
 assert.match(nodes.swarm.innerHTML,/data-do="zap".*<svg/)
 g.tool=6;g.fire();render()
 assert.equal(nodes.swarm.innerHTML,'')
 assert.match(nodes.objective.innerHTML,/id="adultCount">1</)
 assert.match(nodes.missionClock.innerHTML,/8:00/)
 g.interact();render()
 assert.match(nodes.prompt.innerHTML,/data-do="leave"/)
 assert.doesNotMatch(nodes.hotkeys.innerHTML,/data-do="leave"/)
 g.bite=60;nodes.rescue.firstChild=null;nodes.rescue.querySelector=()=>({})
 render()
 assert.match(nodes.rescue.innerHTML,/Danger! Mosquito bite/)
 assert.equal(nodes.seconds.innerHTML,'60s left')
})