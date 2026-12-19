// Courtyard Breeze • 16 bars in 4/4, 72 bpm. No recorded samples.
export const rate=22050
const beat=60/72
const chords=[
 [38,54,57,64],[35,50,57,61],[31,47,54,59],[33,52,57,62],
 [38,54,57,61],[42,52,57,61],[31,50,57,59],[33,49,52,59],
 [35,50,54,61],[30,49,52,57],[31,47,54,62],[38,52,57,61],
 [28,47,54,55],[33,50,52,59],[38,49,54,57],[33,52,57,62]
]
const tune=[
 [69,0,66,64],[62,0,0,66],[71,69,0,66],[64,0,0,0],
 [66,0,69,73],[0,69,64,0],[62,0,66,69],[71,0,0,0],
 [74,0,73,69],[66,0,64,0],[62,66,0,71],[69,0,0,66],
 [64,0,67,71],[69,0,64,0],[66,0,62,0],[0,0,64,0]
]
export function courtyard(){
 const samples=new Float32Array(Math.round(rate*beat*64))
 function note(key,start,pad,level){
  const step=2*Math.PI*440*2**((key-69)/12)/rate
  const offset=Math.round(start*beat*rate),length=Math.round(rate*(pad?5.1:3.2))
  for(let i=0;i<length;i++){
   const t=i/rate,x=i*step
   const envelope=pad?Math.sin(Math.PI*i/length)**2:(1-Math.exp(-42*t))*Math.exp(-1.95*t)*(1-i/length)
   const voice=pad?Math.sin(x)+.25*Math.sin(x*1.002):Math.sin(x)+.26*Math.sin(2*x)+.09*Math.sin(3*x)
   samples[(offset+i)%samples.length]+=level*envelope*voice
  }
 }
 chords.forEach((chord,bar)=>{
  chord.forEach((n,i)=>note(n,bar*4+i*.055,true,i?.049:.092))
  tune[bar].forEach((n,i)=>{
   if(!n)return
   const time=bar*4+i+(i===3?.5:0)
   note(n,time,false,.155)
   note(n,time+.75,false,.026)
  })
 })
 return samples
}
