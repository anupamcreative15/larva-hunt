import * as T from 'three'
import {box,cyl,rod,ring,ball,group} from './mesh.js'
const ink=0x273448,ivory=0xffedc9,gold=0xffb235,teal=0x168786
const pick=(a,i)=>a[Math.abs(i)%a.length]
let seed=712
export function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function canvasTexture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
export function sign(g,x,y,z,w,h,text,bg='#12807c',turn=0){
 let map=canvasTexture(768,192,(c,W,H)=>{
  c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle='#ffe6a8';c.lineWidth=7;c.strokeRect(13,13,W-26,H-26)
  c.fillStyle='#fff2c7';c.textAlign='center';c.textBaseline='middle'
  c.font='bold 100px Arial';c.fillText(text,W/2,102,686)
 })
 let b=box(g,new T.MeshBasicMaterial({map}),x,y,z,w,h,.045);b.rotation.y=turn;return b
}
export function paving(){
 let map=canvasTexture(1024,1024,c=>{
  c.fillStyle='#bda086';c.fillRect(0,0,1024,1024)
  for(let j=0;j<10;j++)for(let i=-1;i<=5;i++){
   let x=204.8*i+j%2*102.4,y=j*102.4
   c.fillStyle=pick(['#e7ca9f','#e9ceaa','#e3c39c','#e4c9a6'],Math.floor(rand()*4))
   c.fillRect(x+1,y+1,202.8,100.4)
   c.fillStyle='#fff6dc66';c.fillRect(x+1,y+1,202,2)
  }
  for(let i=0;i<78000;i++){
   c.fillStyle=rand()<.47?'#fff7da21':'#692e1f0e';c.fillRect(rand()*1024,rand()*1024,rand()*6,rand()*4)
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(7,8)
 return new T.MeshLambertMaterial({map})
}
export function pot(g,x,y,z,s=1,flowers=true){
 const p=group(g,x,y,z);p.scale.setScalar(s)
 cyl(p,0xc35235,0,.21,0,.255,.42,.164,10);cyl(p,0xf08750,0,.39,0,.276,.073,.276,10)
 cyl(p,0x553229,0,.432,0,.227,.016,.227,10)
 for(let i=0;i<9;i++){
  let a=i*2.41,b=rand()*.27
  let l=ball(p,pick([0x267354,0x4e994d,0x99b534],i),Math.cos(a)*b,.61+rand()*.16,Math.sin(a)*b,.09,.25,.064,6)
  l.rotation.order='YXZ';l.rotation.y=-a;l.rotation.z=-b*4
  if(flowers&&i<5)ball(p,i%2?0xffaf21:0xf55259,l.position.x,.84+rand()*.15,l.position.z,.084,.08,.084,7)
 }
}
export function tree(g,x,z,i){
 const p=group(g,x,0,z)
 cyl(p,0x79503a,0,1.7,0,.155,3.4,.32,8)
 cyl(p,0xeee0bb,0,.61,0,.266,1.22,.323,8)
 cyl(p,0xb7472c,0,.35,0,.3,.19,.316,8)
 for(let j=0;j<8;j++){
  let a=j*2.4,d=1+rand()*1.2,X=Math.sin(a)*d,Z=Math.cos(a)*d,Y=3.4+rand()*1.5
  rod(p,0x684332,[0,1.5+rand(),0],[X,Y,Z],.11)
  for(let k=0;k<5;k++){
   let h=rand(),m=ball(p,pick(i%3?[0x348051,0x568b3a,0x8fad38,0x24654b]:[0x2a7647,0x87a438,0xf16a32,0xe95339],Math.floor(h*4)),X+rand()-.5,Y+h*.95,Z+rand()-.5,.71+rand()*.74,.6+h*.4,.98,7)
   m.rotation.y=a
  }
 }
}
export function tank(g,x,y,z){
 cyl(g,ink,x,y+.84,z,1,1.68,1)
 for(let j=0;j<6;j++)cyl(g,0x424b5e,x,y+.15+j*.28,z,1.025,.05)
 cyl(g,ink,x,y+1.76,z,.62,.19,.99);cyl(g,0x666666,x,y+1.92,z,.48,.15)
}
export function house(root,x,z,w,height,turn,id,shop=''){
 const g=group(root,x,0,z);g.rotation.y=turn
 const color=pick([0xffad78,0xf0b94d,0x62bdb1,0xed887a,0x90bfce,0xffd797,0xe37d59],id)
 const door=pick([0x186675,0xa74138,0x266059,0x446d77],id)
 box(g,color,0,height/2,-3,w,height,6)
 box(g,ivory,0,height,.03,w+.14,.2,.32)
 box(g,color,0,height+.36,-.14,w,.56,.24)
 box(g,ivory,0,height+.69,-.14,w+.04,.09,.34)
 if(id%2)tank(g,w*.21,height,-2)
 if(id%3===0)for(let j=0;j<30;j++)box(g,0xc46946,(rand()-.5)*(w-.32),rand()*height,.013,.29,.116,.024)
 for(let j=0;j<height/3-1;j++){
  const y=3+j*3
  box(g,ivory,0,y,.43,w*.91,.19,1.26)
  box(g,door,0,y+1,1.03,w*.91,.067,.08)
  box(g,door,0,y+.26,1.03,w*.9,.052,.055)
  for(let k=-10;k<=10;k++)box(g,door,k*w*.044,y+.56,1.03,.037,.88,.036)
  for(let k of [-1,1]){
   let X=k*w*.226
   box(g,ivory,X,y+1.41,.028,1.51,1.97,.09);box(g,ink,X,y+1.41,.09,1.32,1.76,.08)
   for(let m of [-1,1]){
    box(g,door,X+.51*m,y+1.35,.16,.36,1.7,.095)
    for(let n=0;n<9;n++)box(g,ink,X+.51*m,y+.69+.17*n,.214,.31,.018,.028)
   }
   box(g,ivory,X,y+2.45,.18,1.82,.115,.5)
  }
  if((id+j)%2)pot(g,-1.42,y+.095,.68,.98)
  else for(let k=0;k<3;k++)box(g,pick([0xebb334,0xe8514b,0x55babc],k),-.8+.79*k,y+.67,1.09,.64,.78,.035)
 }
 box(g,door,0,.23,.015,w,.46,.08)
 if(!shop){
  box(g,ivory,-.55,.99,.076,1.64,2.53,.22)
  box(g,door,-.55,1.07,.204,1.4,2.14,.11)
  for(let i=0;i<8;i++)box(g,ink,-1.16+.173*i,1.1,.264,.014,2,.03)
  ball(g,gold,-.18,1.07,.29,.064)
  box(g,ivory,1.23,1.45,.062,1.42,1.36,.14);box(g,ink,1.23,1.45,.16,1.19,1.15,.1)
  for(let n=0;n<6;n++)box(g,door,1.23,1+.184*n,.23,1.21,.05,.06)
  box(g,ivory,-.55,2.41,.26,2.17,.11,.66)
  for(let n=-4;n<=4;n++)ball(g,n%2?gold:0xe65b21,-.55+n*.182,2.27-.23*Math.cos(n*.36),.36,.109,.13,.094,7)
 }else{
  box(g,ink,0,1.24,.1,w*.79,2.46,.2)
  for(let j=0;j<3;j++)for(let k=0;k<12;k++)box(g,pick([gold,ivory,0xc74431,teal],k+j),w*(k-5.5)*.054,.7+j*.46,.24,.19,.33,.14)
  box(g,door,0,.45,.33,w*.75,.9,.56);box(g,ivory,0,.92,.38,w*.77,.09,.6)
  for(let k=0;k<12;k++){
   const c=k%2?ivory:0xe94433,X=(k-5.5)*w*.072
   box(g,c,X,2.41,.54,w*.073,.08,1.21).rotation.x=.26;box(g,c,X,2.17,1.12,w*.073,.21,.07)
  }
  sign(g,0,2.98,.68,w*.8,.74,shop,'#146561')
 }
}
export function bicycle(root,x,z,rot,scooter){
 let g=group(root,x,0,z);g.rotation.y=rot
 const c=scooter?0x36a8a0:0xe04532
 for(let k of [-1,1]){
  ring(g,ink,.61*k,.35,0,.29,scooter?.092:.046,false)
  ring(g,ivory,.61*k,.35,0,.24,.018,false)
  for(let a=0;a<6;a++)rod(g,0x999999,[.61*k,.35,0],[.61*k+.26*Math.cos(a*1.05),.35+.26*Math.sin(a*1.05),0],.012)
 }
 for(let [a,b] of [[[-.61,.35],[-.28,.83]],[[-.61,.35],[0,.34]],[[0,.34],[-.28,.83]],[[-.28,.83],[.4,.84]],[[0,.34],[.4,.84]],[[.61,.35],[.35,1.03]]])rod(g,c,[...a,0],[...b,0],.035)
 box(g,ink,-.29,.918,0,scooter?.74:.32,.12,scooter?.42:.19,.044)
 rod(g,ink,[.35,1.06,-.32],[.35,1.06,.32],.041)
 if(scooter){
  ball(g,c,-.42,.563,0,.54,.326,.285);box(g,c,.062,.32,0,.8,.14,.43,.05)
  box(g,c,.413,.652,0,.19,.78,.46,.085).rotation.z=.24
  ball(g,c,.48,1.063,0,.18,.16,.24);ball(g,ivory,.61,1.085,0,.082,.113,.121)
  for(let i of [-1,1]){rod(g,ink,[.39,1.08,i*.19],[.34,1.34,i*.34],.014);ball(g,ink,.34,1.34,i*.34,.054,.08,.09)}
 }
}
export function lineAcross(g,x1,z1,x2,z2,h,bunting){
 const pt=k=>[x1+(x2-x1)*k,h-Math.sin(k*Math.PI)*.77,z1+(z2-z1)*k]
 for(let j=0;j<24;j++){
  let p=pt(j/24);rod(g,ink,p,pt((j+1)/24),.015,4)
  if(bunting&&j%2===0){
   const flag=cyl(g,pick([0xe94735,0xffb718,0x17a297,0xfff5bf,0xed6684],j),p[0],p[1]-.224,p[2],.28,.45,.009,3)
   flag.scale.z*=.08;flag.rotation.z=(rand()-.5)*.42
  }
 }
}
// Combine static copies into instanced batches with per-instance colours.
export function batch(g,scene){
 g.updateMatrixWorld(true)
 const batches=new Map(),solid=new T.MeshLambertMaterial({color:0xffffff})
 g.traverse(m=>{
  if(!m.isMesh)return
  if(m.material.map){m.matrixWorld.decompose(m.position,m.quaternion,m.scale);return}
  if(!batches.has(m.geometry))batches.set(m.geometry,[])
  batches.get(m.geometry).push(m)
 })
 let textured=[];g.traverse(m=>{if(m.material?.map)textured.push(m)})
 for(let m of textured)scene.add(m)
 for(let [geometry,list] of batches){
  const inst=new T.InstancedMesh(geometry,solid,list.length)
  list.forEach((m,i)=>{inst.setMatrixAt(i,m.matrixWorld);inst.setColorAt(i,m.material.color)})
  inst.castShadow=inst.receiveShadow=true;scene.add(inst)
 }
}