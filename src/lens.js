import {target} from './larvae.js'
export function lens(canvas){
 const c=canvas.getContext('2d'),fx=[]
 const circle=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 const line=(x,y,u,v,w,color)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function draw(game,r,dt){
  let w=innerWidth,h=innerHeight,a=game.aim,t=game.time,list=game.site.larvae
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);let shade=c.createLinearGradient(0,0,w,0);shade.addColorStop(0,'#062937cf');shade.addColorStop(.66,'#092937a6');shade.addColorStop(1,'#06293734');c.fillStyle=shade;c.fillRect(0,0,w,h)
  c.translate(w/2,h/2);c.scale(r,r)
  circle(0,0,1.072,'#0e2635');circle(0,0,1.058,'#ffb535');circle(0,0,1.036,'#133546')
  for(let i=0;i<80;i++){
   let b=i*Math.PI/40;line(Math.sin(b),Math.cos(b),Math.sin(b)*1.025,Math.cos(b)*1.025,i%5?.003:.009,'#fff6ca')
  }
  let g=c.createRadialGradient(-.22,-.28,.1,0,0,1);g.addColorStop(0,'#96ece3');g.addColorStop(.72,'#37b2bd');g.addColorStop(1,'#11627d');circle(0,0,1,g)
  c.save();c.clip()
  for(let i=1;i<=70;i++){
   let y=Math.sin(i*4.34)*.97,x=Math.cos(i*1.81)+.07*Math.sin(t+i)
   line(x,y,x+Math.sin(i+t*.36)*.21,y+.012,.005+i%4*.003,'#ffffff36')
   circle(y,x,.004*(i%5),'#ebfff745')
  }
  for(let l of list){
   c.save();c.lineCap='round';c.shadowColor='#08324667';c.shadowOffsetX=4;c.shadowOffsetY=7;c.shadowBlur=4
   for(let i=l.tail.length-1;i>=0;i--){
    let q=l.tail[i],b=.034-i*.00225
    circle(q.x,q.y,b,'#132940');circle(q.x-.003,q.y-.005,b*.71,i%3?'#755058':'#ffa342')
   }
   circle(l.x,l.y,.051,'#11283c');c.shadowColor='transparent'
   c.translate(l.x,l.y);c.rotate(l.dir)
   for(let k of [-1,1]){line(.026,k*.021,.063,k*.042,.007,'#192439');circle(.021,k*.022,.012,'#fff2a8')}
   c.restore()
  }
  for(let i=fx.length-1;i>=0;i--){
   let f=fx[i],u=f.age+=dt
   if(u>.45){fx.splice(i,1);continue}
   c.globalAlpha=1-u/.46
   c.strokeStyle=f.hit?'#fff692':'#ffffff';c.lineWidth=.011;c.beginPath();c.arc(f.x,f.y,u*.56,0,7);c.stroke()
   for(let j=0;j<13;j++)circle(f.x+Math.cos(j*5)*u*.7,f.y+Math.sin(j*5)*u*.71+u*u*.52,.018*(1-u),j%2?'#ffdf62':'white')
   c.globalAlpha=1
  }
  c.restore()
  let hot=target(list,a,game.easy)>=0
  c.translate(a.x,a.y)
  for(let j=0;j<4;j++){
   line(0,.04,0,.093,.018,'#103447');line(0,.043,0,.09,.009,hot?'#ffcc39':'white');c.rotate(Math.PI/2)
  }
  circle(0,0,.012,'#153044');circle(0,0,.006,'white')
 }
 return {draw,fx}
}