// Produce a portable file with no runtime requests, including fonts and notices.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const read=p=>readFileSync('dist/'+p,'utf8')
const uri=(p,mime)=>'data:'+mime+';base64,'+readFileSync('dist/'+p).toString('base64')
const art=Object.fromEntries(readdirSync('dist/art').filter(p=>p.endsWith('.webp')).map(p=>[p.slice(0,-5),uri('art/'+p,'image/webp')]))
let css=read('style.css').replace(/url\(([^)]+)\)/g,(s,p)=>'url('+(p.endsWith('woff2')?uri(p,'font/woff2'):art.home)+')')
const code=read('hunt.js').replace(/<\/script/gi,'<\\/script')
const credits=readdirSync('dist').filter(p=>p.endsWith('LICENSE.txt')).map(p=>p+'\n'+read(p)).join('\n\n')
const html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace(/<script src="hunt.js"[\s\S]+?<\/script>/,()=>'<script>globalThis.LH_ART='+JSON.stringify(art)+'</script><script>'+code+'</script>')
 .replace('</body>',()=>'<script type="text/plain" id="licenses">'+credits+'</script></body>')
writeFileSync('Larva-Hunt.html',html)
console.log('Offline edition ready, '+Math.round(Buffer.byteLength(html)/1024)+' KiB')