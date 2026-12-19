import {courtyard,rate} from './src/music.js'
import {writeFileSync} from 'node:fs'
const data=courtyard(),wav=Buffer.alloc(44+data.length*2)
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34)
wav.write('data',36);wav.writeUInt32LE(data.length*2,40)
let peak=0
data.forEach((n,i)=>{peak=Math.max(peak,Math.abs(n));wav.writeInt16LE(Math.round(32767*n),44+i*2)})
console.log({duration:data.length/rate,peak,seam:Math.abs(data[0]-data.at(-1))})
writeFileSync('Courtyard-Breeze.wav',wav)