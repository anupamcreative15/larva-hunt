// Keys in the simulation refer to stable actions, physical codes live only in this table.
export const sections = [
 ['Move', {KeyW:'Forward',KeyS:'Backward',KeyA:'Step left',KeyD:'Step right',ShiftLeft:'Sprint',Space:'Jump',KeyC:'Crouch'}],
 ['Look and aim',{ArrowUp:'Look up',ArrowDown:'Look down',ArrowLeft:'Look left',ArrowRight:'Look right',zoom:'Zoom',track:'Track next larva'}],
 ['Actions',{KeyE:'Inspect or finish',use:'Use tool',KeyQ:'Leave inspection',KeyR:'Recharge or refill',KeyH:'Get a hint'}],
 ['Equipment',{Digit1:'Pulse',Digit2:'Scanner',Digit3:'Repellent',Digit4:'Water',Digit5:'Radio',Digit6:'Electric racket'}],
 ['Menus and guide',{KeyP:'Pause or resume',KeyM:'Map',KeyI:'Utility belt',help:'Help & support',KeyT:'Skip guide',F3:'AI diagnostics'}]
]
export const names=Object.assign({},...sections.map(s=>s[1]))
const actions=Object.keys(names)
export const defaults=Object.freeze({...Object.fromEntries(actions.map(a=>[a,a])),use:'KeyF',zoom:'KeyZ',track:'KeyX',help:'Slash'})
export const arrows=Object.freeze({...defaults,KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight',ArrowUp:'KeyI',ArrowDown:'KeyK',ArrowLeft:'KeyJ',ArrowRight:'KeyL',KeyI:'KeyB'})
export const layouts={'WASD':defaults,'Arrows':arrows}
const display={ArrowUp:'↑',ArrowLeft:'←',ArrowDown:'↓',ArrowRight:'→',ShiftLeft:'L Shift',ShiftRight:'R Shift',Backquote:'`',Slash:'/',Backslash:'\\',Minus:'−',Equal:'=',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Period:'.',Comma:',',PageUp:'PgUp',PageDown:'PgDn'}
export const label=code=>display[code]||code?.replace(/^(Key|Digit)/,'').replace('Numpad','Num ')||'—'
export const key=(bind,a)=>label((bind||defaults)[a])
export const combo=(b,group)=>group.map(a=>key(b,a)).join(' ')
export const movement=['KeyW','KeyA','KeyS','KeyD']
export const looking=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight']
export function scheme(b){
 return Object.keys(layouts).find(id=>actions.every(a=>layouts[id][a]===b[a]))||'Custom'
}
export const actionFor=(b,c)=>actions.find(a=>b[a]===c)
export const allowed=code=>typeof code==='string'&&/^(Key[A-Z]|Digit[0-9]|Numpad[0-9]|Arrow(Up|Down|Left|Right)|Space|ShiftLeft|ShiftRight|Enter|Slash|Backslash|Backquote|Semicolon|Quote|Minus|Equal|BracketLeft|BracketRight|Comma|Period|Home|End|PageUp|PageDown|F3)$/.test(code)
export function validBindings(b){
 return !!b&&actions.every(a=>allowed(b[a]))&&new Set(actions.map(a=>b[a])).size===actions.length
}
export function assign(b,a,code,swap=false){
 if(!actions.includes(a)||!allowed(code))return {error:'Choose a letter, number, arrow, punctuation key, Shift, Space or Enter.'}
 const other=actionFor(b,code)
 if(other&&other!==a&&!swap)return {conflict:other}
 const next={...b}
 if(other)next[other]=b[a]
 next[a]=code
 return {bindings:next}
}
export function storage(){
 const memory=new Map()
 let local=true
 return {
  get local(){return local},
  read(id){
   let raw=memory.get(id)
   try{if(local)raw=localStorage.getItem(id)}catch{local=false}
   try{return JSON.parse(raw||'null')}catch{return null}
  },
  write(id,value){
   const raw=JSON.stringify(value)
   memory.set(id,raw)
   try{if(local){if(value==null)localStorage.removeItem(id);else localStorage.setItem(id,raw)}}catch{local=false}
  }
 }
}
export function preferences(saved,reduced=false){
 const p={quality:'Medium',difficulty:'Normal',sens:95,fov:72,master:65,music:39,fx:72,mute:false,reduced,contrast:false,hints:false,auto:false,narrate:false,
  scale:100,textSize:'Medium',theme:'Sunrise',focus:true,sprintToggle:false,zoomToggle:false,trackAssist:false,showKeys:true,keys:{...defaults}}
 if(!saved)return p
 for(const [a,v] of Object.entries(p))if(typeof v==='boolean'&&typeof saved[a]==='boolean')p[a]=saved[a]
 for(const [a,options] of Object.entries({quality:['Low','Medium','High'],difficulty:['Easy','Normal'],theme:['Sunrise','Lagoon','Orchid'],textSize:['Small','Medium','Large','Extra large']})){
  if(options.includes(saved[a]))p[a]=saved[a]
 }
 for(const [a,[min,max]] of Object.entries({sens:[15,220],fov:[52,94],master:[0,100],music:[0,100],fx:[0,100],scale:[85,125]})){
  if(Number.isFinite(saved[a]))p[a]=Math.max(min,Math.min(max,saved[a]))
 }
 if(validBindings(saved.keys))p.keys=Object.fromEntries(actions.map(a=>[a,saved.keys[a]]))
 return p
}
