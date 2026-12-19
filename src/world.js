import * as T from 'three'
import {box,ball,cyl,rod,ring,group,lights} from './mesh.js'
import {trees,stations,places} from './missions.js'
import {sign,house,pot,tree,bicycle,lineAcross,batch,paving,rand} from './street.js'
const ink=0x26364a,white=0xffedca,green=0x147b65,amber=0xffae18
export function createWorld(){
 const scene=new T.Scene(),base=new T.Group(),walls=[],sun=lights(scene)
 const block=(x,z,w,d,top=10,bottom=-1)=>walls.push({x,z,w,d,top,bottom})
 scene.background=new T.Color(0x7cd2f3);scene.fog=new T.FogExp2(0xffe8c6,.019)
 sun.position.set(-9,22,7);sun.castShadow=true;sun.shadow.normalBias=.022;sun.shadow.bias=-.00025
 Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:62});sun.shadow.mapSize.set(2048,2048)
 const ground=box(scene,paving(),0,-.11,0,36,.22,40);ground.castShadow=false
 // Perimeter streets and inner courts
 for(let i=0;i<6;i++){
  for(let k of [-1,1]){
   house(base,(i-2.5)*6,k*19,6,6+(i%2)*3,k===1?Math.PI:0,i+3*k,k===-1&&i===2?'नमस्ते   •   CHAI':'')
   house(base,k*15.96,(i-2.5)*6.4,6.4,i%3===0?9:6,-k*Math.PI/2,i+6+k)
  }
 }
 for(let [x,z,id,store] of [[-4.35,15.7,2,''],[-4.35,9.6,3,''],[4.35,15.7,0,''],[-4.35,5,1,'मिश्रा  •  MART']]){
  const width=z===5?3.1:6.1
  house(base,x,z,width,6,x<0?Math.PI/2:-Math.PI/2,id,store)
  block(x+Math.sign(x)*2.7,z,6,width)
  if(store)block(x+.46,z,.57,2.45)
 }
 // Close the inaccessible backs of the courtyard houses with garden walls.
 for(let k of [-1,1]){
  let z=k<0?3.52:12.55,x=k*12
  box(base,0xe39771,x,1.2,z,7.95,2.4,.28);box(base,white,x,2.43,z,7.95,.14,.41)
  block(x,z,8,.32)
 }
 // Terrace with continuous stair collision and protective parapets
 box(base,0xe88c65,10.75,1.47,-2,9.5,2.94,10);box(base,white,10.75,2.93,-2,9.5,.14,10)
 for(let [x,z,w,d] of [[6,-2,.2,10],[10.75,-7,9.5,.22],[15.35,-2,.2,10],[12.25,2.97,6.5,.19]]){
  box(base,0xf2966e,x,3.55,z,w,1.1,d);box(base,white,x,4.13,z,w+.08,.11,d+.08);block(x,z,w,d)
 }
 for(let i=0;i<18;i++){
  let h=(i+1)/6,z=10-(i+.5)*7/18
  box(base,0xe0a075,7.5,h*.5-.045,z,3,h,.39);box(base,white,7.5,h-.04,z,3.07,.08,.41)
  for(let x of [6,9])rod(base,green,[x,h,z],[x,h+.96,z],.037)
 }
 for(let x of [6,9]){
  rod(base,green,[x,.98,10],[x,3.98,3],.061);block(x,6.5,.13,7)
 }
 sign(base,7.5,.57,8.99,2.26,.31,'TERRACE   ↑','#a64635')
 for(let i=0;i<3;i++)pot(base,7+i*1.2,3,-6,.89)
 block(8.2,-6,3,.6)
 // Drain under a barrier
 block(4.3,-15,5.1,2.7)
 box(base,ink,4.3,.023,-15,5,.05,2.6)
 for(let z of [-16.32,-13.68]){
  box(base,amber,4.3,.65,z,5,.16,.1)
  for(let j=0;j<7;j++){box(base,ink,1.99+j*.774,.41,z,.075,.82,.086);box(base,ink,1.99+j*.774,.65,z,.27,.17,.11)}
 }
 sign(base,4.3,.94,-13.67,2.4,.49,'DRAIN   •   KEEP OUT','#ae3f28')
 for(let i=0;i<3;i++){
  let x=-12.1+1.64*i;box(base,i===0?green:0x29628e,x,.63,-16.7,1.32,1.26,1)
  box(base,ink,x,1.3,-16.7,1.39,.13,1.1);sign(base,x,.75,-16.18,1,.31,i?'DRY':'WET')
  block(x,-16.7,1.4,1.1)
 }
 for(let i=0;i<5;i++){
  let x=-13.9+i%2*1.08,z=-11.5+Math.floor(i/2)*1.03
  box(base,0xb26935,x,.46,z,.93,.92,.9);block(x,z,.93,.9,.92)
  for(let h of [.16,.78])box(base,0x753f23,x,h,z,.97,.089,.952)
 }
 // Bougainvillea and marigold garlands over the courtyard
 for(let side of [-1,1]){
  for(let j=0;j<128;j++){
   let z=12.72+rand()*4.9,y=3.17+rand()*.75-.83*Math.sin(z*1.9)**12,x=side*(3.32-rand()*.28)
   let bloom=j%4===0
   ball(base,bloom?(side===1?0xff495f:0xf5a019):[0x54973d,0x27673a,0x7fad39][j%3],x,y,z,.12,bloom?.116:.18,.158,6)
  }
  for(let j=0;j<6;j++){
   let x=side*(2.37+Math.cos(j*1.047)*.48),z=15.44+Math.sin(j*1.047)*.48
   const flower=ring(base,0xfff2d3,x,.015,z,.29,.018)
   flower.scale.x*=.61;flower.rotation.order='YXZ';flower.rotation.y=-j*1.047
  }
 }
 // Park and rest stops
 box(base,0x92b554,-10.5,.004,-2.5,10.6,.012,10.9)
 for(let j=0;j<13;j++)box(base,0xe0c49b,-8.9+.4*Math.sin(j*.64),.019,2.2-j*.78,1.45,.035,.7)
 for(let z of [1,-5]){
  box(base,0xad5530,-14.17,.5,z,.59,.14,2.04)
  for(let i of [-1,1]){box(base,ink,-14.26,.23,z+i*.74,.42,.54,.13);box(base,ink,-14.47,.84,z+i*.74,.084,.86,.12)}
  for(let i=0;i<3;i++)box(base,0xb56836,-14.46,.76+i*.18,z,.11,.132,2.07)
  block(-14.17,z,.72,2.1)
 }
 for(let i=0;i<90;i++){
  let x=-15+rand()*9,z=2.7-rand()*10
  if(Math.abs(x+9)<1.2)continue
  for(let j=0;j<4;j++)cyl(base,j===3?0xfaa126:0x458537,x+.06*j,.089,z,.005,.15+rand()*.2,.059,4).rotation.z=rand()-.5
 }
 sign(base,-5.67,1.65,1.37,2.45,.59,'GULMOHAR PARK','#146a50',.93)
 box(base,green,-5.67,.81,1.37,.11,1.61,.12);block(-5.67,1.37,.2,.2)
 for(let [i,[x,z]] of trees.entries()){tree(base,x,z,i);block(x,z,.51,.51)}
 for(let [x,z] of stations){
  cyl(base,0x11759a,x,.51,z,.36,1.02,.41)
  cyl(base,0x86eaf0,x,1.19,z,.39,.38)
  cyl(base,0x0c728a,x,1.43,z,.416,.13)
  for(let r of [0,Math.PI/2])box(base,white,x,.7,z,.088,.35,.8).rotation.z=r
  block(x,z,.83,.83)
 }
 for(let [x,z,s] of [[-3.54,14.65,1.14],[-3.59,13.61,.79],[3.79,12.95,1.36],[3.64,16,.95],[-3.44,8,.85],[-10.42,.52,1.35],[-11.5,-5.89,1.3],[-12.58,-4.9,1.18],[-9.32,.54,.86],[10,7,.99]]){
  pot(base,x,0,z,s);block(x,z,.47*s,.47*s,s*.7)
 }
 for(let [x,z,m] of [[3.42,10.23,true],[-3.61,6.82,false],[4.6,-.7,false],[1,-17.6,true],[-2,-17.6,false]]){
  bicycle(base,x,z,z< -17?0:Math.PI/2,m);block(x,z,z< -17?2:.6,z< -17?.6:1.85)
 }
 for(let j=0;j<6;j++){
  let z=15-5.5*j
  lineAcross(base,j<2?-4.35:-16,z,j<2?4.35:16,z-2,4.54+j%2*.9,true)
  lineAcross(base,-16,z-2,16,z+.8,6.1,false)
 }
 for(let x of [-3.2,3.5])for(let j=0;j<3;j++)lineAcross(base,x,19,x+j*.3,-19,5.5+j*.23,false)
 for(let i=0;i<420;i++){
  let x=rand()*30-15,z=rand()*36-18
  if(x>5&&z<10&&z> -7)continue
  const m=ball(base,[0x989537,0xffbc40,0xb27947,0x999448][i%4],x,.022,z,.056,.006,.023,5);m.rotation.y=rand()*5
 }
 batch(base,scene)
 const props=places.map(([,name,x,z,n],i)=>{
  const g=group(scene,x,i===4?3:0,z),fixed=group(g),wet=group(g)
  if(i===7){
   box(wet,0x238696,0,.079,0,4.8,.04,2.54)
   for(let k=0;k<25;k++)box(fixed,0x66737a,-2.36+k*.195,.11,0,.119,.07,2.43)
  }else if(i===4){
   cyl(g,ink,0,.91,0,1.17,1.82)
   for(let k=0;k<6;k++)ring(g,0x465066,0,.21+.31*k,0,1.15,.065)
   ring(g,0x566176,0,1.86,0,1.1,.088);cyl(wet,0x25a9b6,0,1.85,0,1.07,.044)
   cyl(fixed,green,0,1.96,0,1.19,.19);block(x,z,2.4,2.4)
  }else if(i===1){
   ring(wet,ink,0,.2,0,.456,.178);ring(wet,0x50525b,0,.34,0,.457,.042)
   cyl(wet,0x2396a9,0,.23,0,.36,.035);block(x,z,1.13,1.13,.364)
  }else{
   const r=i===2?.433:.363,h=i===2?.15:i===3?.29:.59,col=[0xfb5a23,0,0xc44c29,0x4086b4,0,0x909fa0,0xc45338][i]
   cyl(g,col,0,h/2,0,r,h,r*.8);ring(g,amber,0,h+.035,0,r,.031)
   cyl(wet,0x27c4d4,0,h+.023,0,r*.95,.02);ring(wet,0xa6ffff,0,h+.036,0,r*.71,.008)
   cyl(fixed,0x317964,0,h+.06,0,r,.085)
   if(i===0||i===6){
    for(let k of [-1,1])rod(g,ink,[k*r,.5,0],[k*.19,.89,0],.016)
    rod(g,ink,[-.19,.89,0],[.19,.89,0],.036)
    for(let y of [.13,.18])ring(g,amber,0,y,0,.309,.017)
   }
   block(x,z,r*2,r*2,h+.056)
  }
  const fly=group(scene)
  ball(fly,ink,0,0,0,.045,.038,.096,7)
  for(let k of [-1,1]){
   ball(fly,white,k*.056,.05,0,.05,.011,.095,6).rotation.z=k*.56
   for(let j=-1;j<2;j++)rod(fly,ink,[0,0,.032*j],[k*.089,-.05,.097*j],.006,4)
  }
  return {fixed,wet,fly}
 })
 const dust=new T.BufferGeometry(),xyz=[]
 for(let i=0;i<500;i++)xyz.push(rand()*30-15,rand()*6,rand()*36-18)
 dust.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 const motes=new T.Points(dust,new T.PointsMaterial({color:0xffefae,size:.023}));scene.add(motes)
 function update(game){
  motes.position.y=Math.sin(game.time)*.35;motes.position.x=Math.sin(game.time*.47)*.63
  props.forEach(({fixed,wet,fly},i)=>{
   const s=game.sites.find(s=>s.i===i)
   fixed.visible=!s||s.done;wet.visible=!fixed.visible;fly.visible=wet.visible&&s.adult.state!=="Gone"
   if(s){const a=s.adult;fly.position.set(a.x,s.y+1.28+.17*Math.sin(game.time*7+i),a.z);fly.rotation.y=game.time*3;fly.rotation.z=.21*Math.sin(game.time*19)}
  })
 }
 return {scene,walls,sun,update}
}