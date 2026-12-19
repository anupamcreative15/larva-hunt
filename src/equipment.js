import * as T from 'three'
import {group,box,ball,rod,ring,cyl,lights} from './mesh.js'
const ink=0x172f42,orange=0xff7619,amber=0xffc142,blue=0x098c9d,skin=0xba5832,palm=0xe38953,cream=0xffedbf,glow=new T.MeshBasicMaterial({color:0x88ffec})
export function equipment(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.01,4)
 lights(scene)
 const wrist=group(scene),items=[null,...Array.from({length:6},()=>group(wrist))]
 const sleeve=group(wrist,.074,-.096,.12)
 rod(sleeve,amber,[0,0,0],[.106,-.115,.201],.079,18)
 rod(sleeve,0xf58b23,[-.008,.012,-.01],[.008,-.012,.019],.082,18)
 rod(wrist,skin,[.073,-.098,.12],[.022,-.023,.016],.055,14)
 ball(wrist,palm,.029,-.015,.021,.065,.081,.07)
 for(let i=0;i<4;i++)ball(wrist,palm,-.036,-.058+i*.029,-.022,.039,.018,.047)
 ball(wrist,palm,-.03,.017,.058,.029,.061,.025).rotation.z=.52
 ball(wrist,0xffbe8c,-.044,.048,.074,.012,.017,.006).rotation.z=.5
 for(let m of items.slice(1))cyl(m,ink,0,-.014,0,.041,.185)
 const pulse=items[1],glass=new T.MeshPhongMaterial({color:0x54ddf5,transparent:true,opacity:.24,shininess:95})
 box(pulse,orange,0,.112,-.063,.176,.138,.282,.038)
 box(pulse,blue,0,.118,-.074,.183,.083,.203,.022)
 box(pulse,ink,0,.107,.077,.141,.094,.027,.013)
 // A display mounted on the rear of the Pulse follows the weapon through recoil.
 const panel=document.createElement('canvas')
 panel.width=384;panel.height=224
 const ctx=panel.getContext('2d'),screen=new T.CanvasTexture(panel)
 screen.colorSpace=T.SRGBColorSpace
 const readout=new T.Mesh(new T.PlaneGeometry(.132,.077),new T.MeshBasicMaterial({map:screen}))
 readout.position.set(0,.11,.094);pulse.add(readout)
 let lastAmmo=-1
 function updateAmmo(n){
  if(n===lastAmmo)return
  lastAmmo=n
  ctx.fillStyle='#051d2b';ctx.fillRect(0,0,384,224)
  ctx.textAlign='center';ctx.font='bold 164px Arial'
  ctx.fillStyle=n>2?'#80ffe1':'#ffcb36';ctx.fillText(String(n),192,151)
  for(let i=0;i<8;i++){
   ctx.fillStyle=i<n?'#80ffe1':'#355565'
   ctx.fillRect(21+i*43,175,36,28)
  }
  screen.needsUpdate=true
 }
 const coil=group(pulse,0,.116,-.235)
 for(let [d,r,l,c] of [[0,.09,.081,ink],[-.04,.094,.022,amber],[-.133,.049,.17,glow],[-.135,.081,.17,glass],[-.222,.092,.058,blue],[-.257,.086,.026,amber]]){
  cyl(coil,c,0,0,d,r,l).rotation.x=Math.PI/2
 }
 for(let i=0;i<3;i++)ring(coil,ink,0,0,-.094-i*.043,.08,.006,false)
 ring(pulse,ink,0,.207,-.143,.026,.008,false)
 box(pulse,amber,0,.188,.017,.07,.025,.055,.01)
 const scanner=items[2];cyl(scanner,blue,0,.065,0,.036,.126)
 ring(scanner,ink,0,.221,0,.115,.021,false);ring(scanner,amber,0,.221,.013,.117,.014,false)
 ball(scanner,glass,0,.221,0,.112,.112,.012,28)
 for(let i=0;i<2;i++)box(scanner,cream,-.051+i*.026,.271,.016,.009,.06-i*.021,.005).rotation.z=-.52
 for(let i of [3,4]){
  const m=items[i],col=i===3?0x49ac6e:0x147fc6
  cyl(m,col,0,.067,0,.056,.238);cyl(m,cream,0,.084,0,.057,.086)
  cyl(m,col,0,.202,0,.033,.044,.056);cyl(m,ink,0,.234,0,.039,.033)
  ball(m,col,0,.083,.054,.021,.031,.006)
  if(i===3)box(m,orange,0,.26,-.018,.054,.03,.08,.008)
  else ring(m,amber,.042,.247,0,.029,.009,false)
 }
 const radio=items[5];box(radio,0xd84b2b,0,.084,0,.137,.232,.079,.019)
 box(radio,ink,0,.116,.042,.108,.119,.015,.009);box(radio,glow,0,.144,.051,.083,.041,.005)
 for(let i=0;i<4;i++)box(radio,blue,0,.108-i*.012,.053,.073,.006,.006)
 cyl(radio,ink,-.042,.27,0,.011,.204);ball(radio,ink,-.042,.37,0,.013);cyl(radio,amber,.036,.206,0,.019,.035)
 const bat=items[6]
 rod(bat,ink,[0,-.07,0],[0,.17,0],.025,12)
 ring(bat,amber,0,.3,0,.145,.014,false)
 for(let i=-4;i<=4;i++){
  const a=i*.03,b=Math.sqrt(.145**2-a*a)
  rod(bat,0x97fafa,[a,.3-b,0],[a,.3+b,0],.002,6)
  rod(bat,0x97fafa,[-b,.3+a,0],[b,.3+a,0],.002,6)
 }
 let kick=0,swap=0,tool=0
 function draw(renderer,g,reduced,zoom,dt){
  const aspect=innerWidth/innerHeight
  if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
  if(tool!==g.tool){tool=g.tool;swap=1;items.forEach((m,i)=>{if(m)m.visible=i===tool})}
  const bob=reduced?0:Math.sin(g.p.walk)*.009,small=Math.min(1,aspect/1.4)
  const drift=!reduced?Math.sin(g.time*2.6)*.003:0
  const inspecting=tool===1&&g.site&&!g.site.remote
  wrist.scale.setScalar(inspecting?Math.min(small,aspect*.58):small)
  wrist.position.set((tool===1?(g.site?.302:.25):g.site?.352:zoom?.226:.265)*aspect*.7+bob,(-.273+bob+drift-(reduced?0:swap*.17)-.064*!!g.recharge)*small,-.676+kick*.045)
  wrist.rotation.set(kick*.16-.09,-.12+(tool===1?.37:0),.09+Math.sin(g.recharge*5)*.32+(reduced?0:swap*.42))
  if(tool===1){pulse.rotation.x=-.08;wrist.position.y+=.034*small;if(inspecting)wrist.position.y=-.23+drift}
  coil.rotation.z=g.time*(g.recharge?10:1)
  if(tool===1)updateAmmo(g.charge)
  if(tool===6&&g.swing&&!reduced){
   const arc=Math.sin(Math.PI*g.swing/.36)
   wrist.rotation.z+=arc*1.38
   wrist.position.x-=arc*.29
   wrist.position.y+=arc*.11
  }
  swap=Math.max(0,swap-dt*5);kick=Math.max(0,kick-dt*6)
  renderer.clearDepth();renderer.render(scene,camera)
 }
 return {draw,kick:()=>kick=1}
}