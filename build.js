import {build,context} from 'esbuild'
import {cpSync,mkdirSync} from 'node:fs'
mkdirSync('dist',{recursive:true})
cpSync('public','dist',{recursive:true})
const options={entryPoints:['src/main.js'],outfile:'dist/hunt.js',bundle:true,format:'iife',target:'es2020',minify:true,legalComments:'eof'}
if(process.argv.includes('--dev')){
 const ctx=await context(options)
 await ctx.watch()
 const {port}=await ctx.serve({servedir:'dist',host:'127.0.0.1',port:5173})
 console.log('Open http://127.0.0.1:'+port)
}else await build(options)