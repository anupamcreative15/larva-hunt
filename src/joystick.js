export function attachStick(hud,axes,store){
 const pad=document.createElement('div')
 pad.id='joystick'
 pad.setAttribute('aria-label','Movement joystick')
 pad.innerHTML='<span>▲</span><span>▶</span><span>▼</span><span>◀</span><b></b>'
 const swap=document.createElement('button')
 swap.type='button'
 swap.id='swapStick'
 const pref='larva-hunt-stick-right'
 function side(right){
  hud.dataset.stick=right?'right':'left'
  swap.textContent=right?'← Stick left':'Stick right →'
  swap.setAttribute('aria-label','Move joystick to the '+(right?'left':'right'))
 }
 side(store.read(pref)===true)
 swap.onclick=e=>{
  e.stopPropagation()
  stop()
  const right=hud.dataset.stick!=='right'
  side(right)
  store.write(pref,right)
 }
 hud.append(pad,swap)
 let id=null
 function stop(e){
  if(e&&e.pointerId!==id)return
  id=null
  axes(0,0)
  pad.lastChild.style.transform=''
  pad.classList.remove('held')
 }
 function steer(e){
  if(e.pointerId!==id)return
  const b=pad.getBoundingClientRect(),r=b.width*.32
  const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
  const length=Math.hypot(x,y),limit=Math.max(1,length/r)
  const strength=Math.max(0,Math.min(1,(length/r-.12)/.88))/Math.max(1,length)
  axes(x*strength,-y*strength)
  pad.lastChild.style.transform='translate('+x/limit+'px,'+y/limit+'px)'
 }
 pad.onpointerdown=e=>{
  if(id!==null||e.button!==0)return
  e.preventDefault()
  id=e.pointerId
  pad.setPointerCapture(id)
  pad.classList.add('held')
  steer(e)
 }
 pad.onpointermove=steer
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=stop
 window.addEventListener('resize',()=>stop())
 return stop
}