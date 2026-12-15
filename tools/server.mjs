import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {build} from 'esbuild'
import {trailerFiles} from './trailer.mjs'
let trailer
let root=path.resolve(process.argv[3]||'.')
const types={html:'text/html; charset=utf-8',js:'application/javascript',json:'application/json',webp:'image/webp',jpg:'image/jpeg',png:'image/png',css:'text/css',woff2:'font/woff2',mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav',svg:'image/svg+xml',zip:'application/zip',mp4:'video/mp4',m4s:'video/iso.segment',m3u8:'application/vnd.apple.mpegurl',vtt:'text/vtt; charset=utf-8'}
const server=http.createServer(async(req,res)=>{
 try{
  let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
  if(name==='/trailer'){res.writeHead(308,{Location:'/trailer/'});return res.end()}
  if(name.startsWith('/trailer/')){
   const file=name.slice('/trailer/'.length)||'index.html'
   trailer??=trailerFiles(root)
   if(!trailer.has(file)){res.writeHead(404);return res.end()}
   const data=trailer.get(file)
   res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'Content-Length':data.length,'Cache-Control':'no-cache'})
   return res.end(data)
  }
  if(name==='/.forge.js'||name==='/.dev.js'||name==='/.game.js'){
   const r=await build({entryPoints:[name==='/.forge.js'?'src/graphics/forge.ts':name==='/.dev.js'?'tests/studio.js':'src/main.js'],bundle:true,define:{__TEST__:'true',__CAST__:String(fs.existsSync('assets/sounds/lines/knock.mp3'))},format:'esm',write:false,logLevel:'error',sourcemap:'inline'})
   res.writeHead(200,{'Content-Type':'application/javascript','Cache-Control':'no-store'});return res.end(r.outputFiles[0].contents)
  }
  if(!/^\/(?:|index\.html|studio\.html|src\/interface\/[a-z-]+\.css|assets\/[.a-zA-Z0-9\/_-]+|boat\.svg|credits\.txt|short\/.*|game\.js|shiomi-offline\.zip)$/.test(name)||name.includes("..")){res.statusCode=404;res.end();return}
  let f=path.join(root,name.endsWith('/')?name+'index.html':name)
  if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.statusCode=404;res.end('Not found');return}
  res.writeHead(200,{'Content-Type':types[f.split('.').pop()]||'application/octet-stream','Cache-Control':'no-cache'});fs.createReadStream(f).pipe(res)
 }catch(e){res.writeHead(500);res.end(e.stack)}
})
server.listen(+(process.argv[2]||46791),'127.0.0.1',()=>console.log('Testing on '+server.address().port))
