import {courtyard,rate} from './music.js'
export function sound(settings){
 let ctx,master,music,fx,buzz,noise,bed,quiet=false,bird=0,steps=0
 function unlock(){
  if(!window.AudioContext)return
  if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
  try{ctx=new AudioContext()}catch{return};master=ctx.createGain();master.connect(ctx.destination)
  music=ctx.createGain();fx=ctx.createGain();music.connect(master);fx.connect(master)
  buzz=ctx.createGain();buzz.gain.value=0;buzz.connect(fx)
  const osc=ctx.createOscillator();osc.type='triangle';osc.frequency.value=511;osc.connect(buzz);osc.start()
  noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  let arr=noise.getChannelData(0);for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
  levels()
  const samples=courtyard(),buffer=ctx.createBuffer(1,samples.length,rate)
  buffer.copyToChannel(samples,0)
  bed=ctx.createGain();bed.connect(music)
  const loop=ctx.createBufferSource();loop.buffer=buffer;loop.loop=true;loop.connect(bed);loop.start()
  document.addEventListener("visibilitychange",syncMusic)
 }
 function syncMusic(){
  bed.gain.setTargetAtTime(document.hidden||quiet?0:1,ctx.currentTime,.18)
 }
 function levels(){
  if(ctx){master.gain.value=settings.mute?0:settings.master/100;music.gain.value=settings.music/100;fx.gain.value=settings.fx/100}
 }
 function tone(f,d=.16,v=.13,type='sine',delay=0,to=f,out=fx){
  if(!ctx)return
  const t=ctx.currentTime+delay,g=ctx.createGain(),o=type==='noise'?ctx.createBufferSource():ctx.createOscillator()
  if(type==='noise'){
   o.buffer=noise;const filter=ctx.createBiquadFilter();filter.frequency.value=f;o.connect(filter);filter.connect(g)
  }else{o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);o.connect(g)}
  g.connect(out);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.start(t);o.stop(t+d+.02)
 }
 function cue(name){
  if(!ctx)return
  if(['hit','miss','drink','shield'].includes(name))tone(2600,.35,.23,'noise')
  if(['win','success','lose','charge'].includes(name)){
   ;(name==='lose'?[330,294,220,165]:[392,494,587,784]).forEach((f,i)=>tone(f,.47,.17,'triangle',.12*i));return
  }
  let x={hit:[480,1230],miss:[311,130],scan:[560,1150],soft:[590,650],switch:[235,478],radio:[870,654],buzz:[236,155],shield:[560,730],drink:[440,860]}[name]||[424,524]
  tone(x[0],.2,.13,'sine',0,x[1])
 }
 function update(g){
  if(!ctx)return
  const t=ctx.currentTime,live=g.active&&!g.site
  const paused=g.state==='PAUSED'||g.state==='SETTINGS'
  if(paused!==quiet){quiet=paused;syncMusic()}
  buzz.gain.setTargetAtTime(live&&g.sites.some(s=>['Approach','Exposure'].includes(s.adult.state))?.022:0,t,.08)
  if(document.hidden||g.state==='PAUSED'||g.state==='SETTINGS')return
  if(live&&t>bird){
   bird=t+4+Math.random()*6
   for(let j=0;j<3;j++)tone(1870+j*90,.15,.031,'sine',j*.17,3200)
   tone(900,.94,.083,'noise')
   for(let j=0;j<6;j++)tone(170+Math.random()*110,.24,.013,'triangle',.7+j*.19,183)
  }
  if(live&&g.p.moving&&t>steps){tone(310,.17,.3,'noise');steps=t+(g.p.fast?.22:.35)}
  if(g.state==='INSPECTING'&&t>steps){tone(550,.7,.08,'noise');steps=t+.53}
 }
 return {unlock,cue,levels,update}
}