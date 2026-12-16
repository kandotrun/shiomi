import {tubOptics} from './bath.ts'
import {streetHeight} from './cove.ts'
import {shaftLight} from './beacon.ts'
import {cycle,shells,sparks,flareVS,flareFS} from './hanabi.ts'
import {aperture,acrossSill} from './aperture.ts'
import {drawPartition,uploadStage} from './refinement.ts'
import {mat4,mat,pose,dir,pt,lookDir,lookAt,add,sub,dot,norm,mad,mul,PI,abs,min,max,floor,round,clamp,hypot,dist,zero,X,Y,Z,TAU,sin,cos} from '../core/math.ts'
import {stride,M,solid} from './mesh.ts'
import {Breakwater,oceanVS,oceanFS,sprayVS,sprayFS} from './sea.ts'
import {farVS,farFS,rainVS,rainFS} from './weather.ts'
import * as shader from './glsl.ts'
import {moving} from '../place/props.ts'
import {warmProps,propGeometry} from './props.ts'
import {Factory,revive} from './factory.ts'
import {stage,sets} from '../place/index.js'
import {projectScreens} from './screens.ts'
import {volumes} from '../place/lightfield.ts'
import {arms} from './body.js'
import {animate} from './scene.js'
function shaderProgram(gl,vsrc,fsrc){
 const prog=gl.createProgram()
 for(let [type,src] of [[gl.VERTEX_SHADER,vsrc],[gl.FRAGMENT_SHADER,fsrc]]){
  const s=gl.createShader(type)
  gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s)+'\n'+src.split('\n').map((s,i)=>(i+1)+' '+s).join('\n'))
  gl.attachShader(prog,s);gl.deleteShader(s)
 }
 gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 let u={}
 for(let i=0;i<gl.getProgramParameter(prog,gl.ACTIVE_UNIFORMS);i++){
  let name=gl.getActiveUniform(prog,i).name
  u[name.replace(/\[0\]$/,'')]=gl.getUniformLocation(prog,name)
 }
 gl.useProgram(prog)
 return {prog,u}
}
const pattern=[[-.375,.125],[.125,-.375],[.375,.375],[-.125,-.125],[.125,.375],[-.375,-.375],[-.125,.125],[.375,-.125]]
import {artwork} from '../core/edition.ts'
import {originalPicture} from '../core/opening.ts'
const picture=path=>originalPicture(path,()=>artwork(path))
function target(gl,w,h,hdr,depth=false,isShadow=false){
 const f=gl.createFramebuffer()
 gl.bindFramebuffer(gl.FRAMEBUFFER,f)
 function make(z){
  let tex=gl.createTexture(),t=gl.TEXTURE_2D
  gl.bindTexture(t,tex)
  gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,z&&!isShadow?gl.NEAREST:gl.LINEAR)
  gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,z&&!isShadow?gl.NEAREST:gl.LINEAR)
  gl.texParameteri(t,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(t,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  if(isShadow){
   gl.texParameteri(t,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
   gl.texParameteri(t,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
  }
  gl.texStorage2D(t,1,z?gl.DEPTH_COMPONENT24:hdr?gl.RGBA16F:gl.RGBA8,w,h)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,z?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,t,tex,0)
  return tex
 }
 let tex=isShadow?null:make(false),z=depth?make(true):null
 if(isShadow){gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('WebGL framebuffer unavailable')
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 return {f,tex,z,w,h,dispose(){if(tex)gl.deleteTexture(tex);if(z)gl.deleteTexture(z);gl.deleteFramebuffer(f)}}
}
function buffer(gl,data){
 const {buf,indices}=data,vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer()
 gl.bindVertexArray(vao)
 gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
 let pos=0
 for(let [i,n] of [3,3,2,2,3,1,4].entries()){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,stride*4,pos*4);pos+=n
 }
 gl.bindVertexArray(null)
 const len=indices.length
 return {vao,len,vb,dispose(){gl.deleteVertexArray(vao);gl.deleteBuffer(vb);gl.deleteBuffer(ib)}}
}
// Conservatively rank complete shafts rather than the room's first four emitters.
// Blend across the cutoff to prevent a shaft popping into view during a turn.
export function visibleBeams(view,items,turn,limit){
 if(!limit||items.length<=limit)return limit?items:[]
 const fwd=lookDir(view.ry,view.rx)
 let draw=items.map(item=>{
  let a=place(item.a,turn),b=place(item.b,turn)
  let d=sub(b,a),v=sub(view.pos,a),p=mad(a,d,clamp(dot(d,v)/max(.001,dot(d,d))))
  let nearest=dist(view.pos,p)
  let inFront=max(...[a,b,p].map(x=>dot(fwd,norm(sub(x,view.pos)))))
  let width=item.w+item.h,exposure=max(...item.c)
  return {item,w:(.031+clamp((inFront+.19+.517*width/(.5+nearest))*1.33))*Math.sqrt(width*exposure)/(.891+nearest)}
 }).sort((a,b)=>b.w-a.w)
 let gate=draw[limit].w
 return draw.slice(0,limit).map(({item,w})=>({...item,c:mul(item.c,clamp((w-gate)/(.35*gate+.00001))) }))
}
function place(p,turn){return turn?[-p[0],p[1],-p[2]]:p}
function flip(m,turn){return turn?mat4.multiply(mat(),rot,m):m}
const identity=mat(),rot=pose(null,PI)
// Include the distant sea in both directions of a telephone connection.
const dawnSea=id=>id==='cove61'||id==='lastline'||id==='aloft'||id==='walkway'
const hasSea=id=>dawnSea(id)||id==='harbor'||id==='festival'||id==='pier'||id==='waiting'||id==='tower'||id==='shore'||id==='choir'
export function seaClip(a,b){return a==='walkway'||b==='walkway'||a==='lastline'||b==='lastline'?258:a==='tower'||b==='tower'||a==='choir'||b==='choir'?194:67}
export function camera(pos,ry,rx,fov,aspect,near=.036,far=67,roll=0){
 let view=mat4.lookAt(mat(),pos,add(pos,lookDir(ry,rx)),Y),proj=mat4.perspective(mat(),fov,aspect,near,far)
 if(roll)mat4.multiply(view,pose(null,0,0,-roll),view)
 return {roll,view,proj,vp:mat4.multiply(mat(),proj,view),pos,ry,rx,aspect,fov}
}
export class Renderer{
 constructor(canvas,{quality=1}={}){
  this.canvas=canvas
  const gl=this.gl=canvas.getContext('webgl2',{antialias:false,powerPreference:'high-performance',alpha:false,stencil:false,preserveDrawingBuffer:false,depth:false,desynchronized:false})
  if(!gl)throw Error('WebGL 2 を使える環境が必要です。')
  this.hdr=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))
  this.aniso=gl.getExtension('EXT_texture_filter_anisotropic')
  this.factory=new Factory()
  this.geometry=quality===0?'fine':'compact'
  this.rooms=new Map();this.objects=new Map();this.quality=quality
  this.seaField=null;this.farSea=null;this.seaProgram=null;this.salt=null
  this.scene=shaderProgram(gl,shader.objectVS,shader.objectFS)
  ;['sheets','details','prints','lightMap','mirror','shadowMap','envAtlas','lightMoment','wavesMap','wavesDir','wetMirror','heights','candidates','filmGate'].forEach((x,i)=>gl.uniform1i(this.scene.u[x],i))
  this.temporal=shaderProgram(gl,shader.fullVS,shader.temporalFS)
  gl.uniform1i(this.temporal.u.currentColor,0)
  gl.uniform1i(this.temporal.u.depthImage,1)
  gl.uniform1i(this.temporal.u.prev,2)
  this.historyFrame=0;this.history=[]
  this.bloom=shaderProgram(gl,shader.fullVS,shader.bloomFS)
  this.ambient=shaderProgram(gl,shader.fullVS,shader.aoFS)
  this.final=shaderProgram(gl,shader.fullVS,shader.finalFS)
  gl.uniform1i(this.final.u.bloom,1);gl.uniform1i(this.final.u.sceneDepth,2);gl.uniform1i(this.final.u.occlusion,3)
  this.sparks=shaderProgram(gl,shader.shineVS,shader.shineFS)
  this.background=shaderProgram(gl,farVS,farFS)
  this.raining=shaderProgram(gl,rainVS,rainFS)
  this.shadows=shaderProgram(gl,shader.shadowVS,shader.shadowFS)
  this.shadow=target(gl,1024,1024,false,true,true)
  this.glowArray=gl.createVertexArray()
  gl.bindVertexArray(this.glowArray)
  this.glowBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.glowBuffer)
  for(let [i,n] of [3,3,2].entries()){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,12*i);gl.vertexAttribDivisor(i,1)
  }
  gl.bindVertexArray(null)
  this.blank=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,this.blank);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,1,1)
  gl.clearDepth(1)
 }
 array(w,count){
  const gl=this.gl,t=gl.TEXTURE_2D_ARRAY,id=gl.createTexture()
  gl.bindTexture(t,id)
  gl.texStorage3D(t,1+floor(Math.log2(w)),gl.RGBA8,w,w,count)
  gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(t,gl.TEXTURE_WRAP_S,gl.REPEAT)
  gl.texParameteri(t,gl.TEXTURE_WRAP_T,gl.REPEAT)
  return id
 }
 async fetchLayers(first,last,jobs,each){
  let at=first
  async function load(){
   while(at<last)await each(at++)
  }
  await Promise.all(Array.from({length:jobs},load))
 }
 mipmaps(items,anisotropy){
  const gl=this.gl,t=gl.TEXTURE_2D_ARRAY,E=this.aniso
  for(let item of items){
   gl.bindTexture(t,item)
   gl.generateMipmap(t)
   if(E)gl.texParameterf(t,E.TEXTURE_MAX_ANISOTROPY_EXT,min(gl.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT),anisotropy))
  }
  gl.bindTexture(t,null)
 }
 // Static images live as long as the room. Moving objects share a
 // second page, so taking a receiver across the doorway needs no upload.
 async stagePrints(names){
  const gl=this.gl,t=gl.TEXTURE_2D_ARRAY,side=this.printSide
  if(!names.length)return null
  let canvas,ctx,aborted=false
  const tex=this.array(side,names.length)
  try{
   await this.fetchLayers(0,names.length,4,async i=>{
    const image=await this.plate(names[i])
    if(aborted)return
    let src=image
    if(image.width!==side||image.height!==side){
     if(!ctx){
      canvas=document.createElement('canvas')
      canvas.width=canvas.height=side
      ctx=canvas.getContext('2d')
      ctx.imageSmoothingQuality='high'
     }
     ctx.clearRect?.(0,0,side,side)
     ctx.drawImage(image,0,0,image.width,image.width,0,0,side,side)
     src=canvas
    }
    gl.bindTexture(t,tex)
    gl.texSubImage3D(t,0,0,0,i,side,side,1,gl.RGBA,gl.UNSIGNED_BYTE,src)
   })
   this.mipmaps([tex],side===320?2:4)
   return tex
  }catch(error){
   aborted=true;gl.deleteTexture(tex);throw error
  }
 }
 plate(id){
  const src=this.plates.get(id)
  if(src){this.plates.delete(id);this.plates.set(id,src);return src}
  const next=picture('prints/'+id).catch(e=>{
   if(this.plates.get(id)===next)this.plates.delete(id)
   throw e
  })
  this.plates.set(id,next)
  if(this.plates.size>63)this.plates.delete(this.plates.keys().next().value)
  return next
 }
 async init(progress=()=>{},hd=false){
  const gl=this.gl,small=this.quality>=2,t=gl.TEXTURE_2D_ARRAY
  const A=small?256:512,B=this.printSide=small?320:512,L=moving.length
  this.plates=new Map()
  this.surfaces=[this.array(A,24),this.array(A,24),this.array(B,L)]
  this.heights=this.array(512,24)
  let n=0
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  const upload=(s,img,i,w,y=0)=>{
   let source=img
   if(img.width!==w||img.height!==w){
    canvas.width=canvas.height=w
    c.imageSmoothingQuality='high'
    c.drawImage(img,0,y,img.width,img.width,0,0,w,w)
    source=canvas
   }
   gl.bindTexture(t,this.surfaces[s])
   gl.texSubImage3D(t,0,0,0,i,w,w,1,gl.RGBA,gl.UNSIGNED_BYTE,source)
  }
  const ready=(async()=>{
   for(let id of warmProps){
    if(this.objects.has(id))continue
    const data=await this.factory.sculpt(id,propGeometry)
    if(!this.objects.has(id))this.objects.set(id,buffer(gl,data))
   }
  })()
  await Promise.all([ready,this.fetchLayers(0,L+48,6,async i=>{
   if(i>=L+24){
    const layer=i-L-24,img=await picture('relief/'+layer)
    gl.bindTexture(t,this.heights)
    gl.texSubImage3D(t,0,0,0,layer,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,img)
    progress(++n/(L+48+(hd?48:0)))
    return
   }
   if(i<24){
    let img=await picture('surfaces/'+i)
    upload(0,img,i,A);upload(1,img,i,A,img.width)
   }else upload(2,await this.plate(moving[i-24]),i-24,B)
   progress(++n/(L+48+(hd?48:0)))
  })])
  this.mipmaps([this.heights],1)
  this.mipmaps(this.surfaces.slice(0,2),small?1:2)
  this.mipmaps(this.surfaces.slice(2),small?2:4)
  if(hd)await this.highDetail(()=>progress(++n/(L+48+48)))
 }
 async highDetail(report=()=>{}){
  if(this.hd||this.pendingHD||this.failedHD)return this.pendingHD
  const gl=this.gl,t=gl.TEXTURE_2D_ARRAY
  let images=[this.array(1024,24),this.array(1024,24)]
  if(gl.getError()!==gl.NO_ERROR){
   this.failedHD=true;images.forEach(img=>gl.deleteTexture(img));return false
  }
  const task=this.pendingHD=(async()=>{
   await this.fetchLayers(0,48,3,async n=>{
    let i=n>>1,a=n%2,img=await picture('materials/'+i+(a?'n':''))
    if(this.failedHD)return
    gl.bindTexture(t,images[a])
    gl.texSubImage3D(t,0,0,0,i,1024,1024,1,gl.RGBA,gl.UNSIGNED_BYTE,img)
    gl.bindTexture(t,null)
    report(n)
   })
   this.mipmaps(images,4)
   if(gl.getError()!==gl.NO_ERROR)throw Error('HD texture allocation failed')
   for(let i=0;i<2;i++){
    gl.deleteTexture(this.surfaces[i])
    this.surfaces[i]=images[i]
   }
   this.hd=true;this.historyFrame=0;return true
  })().catch(()=>{
   this.failedHD=true
   images.forEach(img=>gl.deleteTexture(img));return false
  }).finally(()=>this.pendingHD=null)
  return task
 }
 resize(w,h,quality=this.quality){
  if(this.main&&this.canvas.width===w&&this.canvas.height===h&&this.quality===quality)return
  if(this.quality!==quality){this.seaField?.release();this.seaField=null;this.farSea?.release();this.farSea=null}
  this.quality=quality
  this.canvas.width=w;this.canvas.height=h
  let gl=this.gl
  for(let b of [this.main,this.refl,this.quay,this.transmission,this.b1,this.b2,this.ao,...this.history])b?.dispose()
  this.history=[];this.historyFrame=0
  let q=quality===0?.65:quality===1?.4375:.175
  this.main=target(gl,w,h,this.hdr,true)
  this.quay=null;this.transmission=null
  this.refl=target(gl,max(4,round(w*q)),max(4,round(h*q)),this.hdr,true)
  this.ao=target(gl,max(4,w>>1),max(4,h>>1),this.hdr)
  this.b1=target(gl,max(4,w>>2),max(4,h>>2),this.hdr)
  this.b2=target(gl,max(4,w>>2),max(4,h>>2),this.hdr)
 }
 async load(id,stream=false){
  if(this.rooms.has(id))return this.rooms.get(id)
  let promise=this._load(id,stream).catch(e=>{if(this.rooms.get(id)===promise)this.rooms.delete(id);throw e})
  this.rooms.set(id,promise);return promise
 }
 async sky(dawn=false,print=false){
  const school=print==='lantern'
  const id=school?'schoolPrint':print?'safetyPrint':dawn?'cloudMap':'dome'
  const slot=school?'rollTexture':print?'safetyTexture':dawn?'dawn':'daylight'
  if(!this[id])this[id]=picture(school?'images/roll52':print?'images/safety51':dawn?'images/weather49':'images/sky').then(img=>{
   const gl=this.gl,t=gl.TEXTURE_2D
   const side=min(gl.getParameter(gl.MAX_TEXTURE_SIZE),this.quality>=2?4096:8192)
   if(max(img.width,img.height)>side){
    const canvas=document.createElement('canvas'),scale=side/max(img.width,img.height)
    canvas.width=Math.max(1,Math.round(scale*img.width));canvas.height=Math.max(1,Math.round(scale*img.height))
    const ctx=canvas.getContext('2d')
    ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,canvas.width,canvas.height)
    img=canvas
   }
   const tex=this[slot]=gl.createTexture()
   gl.bindTexture(t,tex)
   gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
   gl.texParameteri(t,gl.TEXTURE_WRAP_S,dawn?gl.REPEAT:gl.CLAMP_TO_EDGE)
   gl.texParameteri(t,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   gl.texImage2D(t,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
   gl.generateMipmap(t)
   gl.bindTexture(t,null)
  }).catch(err=>{this[id]=null;throw err})
  return this[id]
 }
 prepareSea(){
  const gl=this.gl
  this.seaProgram??=shaderProgram(gl,oceanVS,oceanFS)
  this.salt??=shaderProgram(gl,sprayVS,sprayFS)
  this.seaField??=new Breakwater(gl,this.seaProgram,this.hdr,this.quality)
  return this.seaField
 }
 async _load(id,stream){
  const split=()=>stream?new Promise(ok=>setTimeout(ok,17)):null
  const gl=this.gl,t=gl.TEXTURE_2D
  // Submit the first wave field before the CPU starts on the pier geometry.
  // Do not put shader compilation or texture allocation on the first jump.
  if(id==='festival')this.hanabi??=shaderProgram(gl,flareVS,flareFS)
  if(hasSea(id)&&!this.seaField){
   this.prepareSea().advance(-1,id==='festival',id==='pier'||id==='waiting'||id==='tower',id==='tower',id==='waiting',undefined,id==='shore',undefined,id==='choir')
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   gl.flush()
  }
  const def=sets[id],level=this.geometry,field=volumes({def,id})
  const [product,img,moments,capture]=await Promise.all([this.factory.build(id,level,()=>stage(id)),picture('light/'+id),field.length?picture('light/'+id+'-d'):null,field.length?picture('light/'+id+'-e'):null,def.sky?this.sky(def.sky[3]>2.5):null,id==='choir'||id==='lantern'?this.sky(false,id):null])
  let g=revive(def,product)
  const d=g
  if(img.width!==d.size[0]||img.height!==d.size[1])throw Error(id+' / light map mismatch '+img.width+'x'+img.height+' vs '+d.size)
  const load=source=>{
   let tex=gl.createTexture()
   gl.bindTexture(t,tex)
   gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
   gl.texParameteri(t,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(t,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   gl.texImage2D(t,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
   return tex
  }
  const marks=await this.stagePrints(product.plates)
  const tex=load(img),fieldMaps=[]
  if(field.length){
   await split()
   fieldMaps.push(load(capture))
   await split()
   fieldMaps.push(load(moments))
  }
  if(field.length>=4){
   const grid=gl.createTexture()
   gl.bindTexture(t,grid)
   gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
   gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
   gl.texImage2D(t,0,gl.RGBA8,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,product.candidates)
   fieldMaps.push(grid)
  }
  g.field={count:field.length,centres:field.flatMap(v=>v.slice(0,3)),lo:field.flatMap(v=>v.slice(3,6)),hi:field.flatMap(v=>v.slice(6)),maps:fieldMaps}
  await split()
  const geo={model:uploadStage(gl,g,level,()=>stage(id),product)}
  g.buf=g.indices=g.charts=null
  return {id,g,geo,tex,marks,dispose(){geo.model.dispose();gl.deleteTexture(tex);if(marks)gl.deleteTexture(marks);fieldMaps.forEach(t=>gl.deleteTexture(t))}}
 }
 prune(ids){
  for(let [id,p] of this.rooms)if(!ids.includes(id)){
   this.rooms.delete(id)
   p.then(r=>r.dispose()).catch(()=>{})
  }
 }
 instance(key){
  if(!this.objects.has(key)){
   const data=propGeometry(key)
   this.objects.set(key,buffer(this.gl,data))
  }
  return this.objects.get(key)
 }
 texture(i,t,arr=false){
  let gl=this.gl;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(arr?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,t)
 }
 use(prog,rt,clear=true){
  let gl=this.gl
  gl.useProgram(prog.prog)
  gl.bindFramebuffer(gl.FRAMEBUFFER,rt?.f||null)
  gl.viewport(0,0,rt?.w||this.main.w,rt?.h||this.main.h)
  if(clear)gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  return prog.u
 }
 // Resolve opaque colour and the matching z values exactly once. The copy
 // is released on leaving the bath so it has no cost in the harbour.
 refract(view,clock,opt,reflection){
  const gl=this.gl,{f,w,h}=this.main
  this.optics??=shaderProgram(gl,shader.fullVS,tubOptics)
  const copy=this.transmission??=target(gl,w,h,this.hdr,true)
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f)
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,copy.f)
  gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)
  const u=this.use(this.optics,this.main,false)
  gl.uniform1i(u.room,0);gl.uniform1i(u.zMap,1);gl.uniform1i(u.bright,2)
  this.texture(0,copy.tex);this.texture(1,copy.z);this.texture(2,reflection?this.refl.tex:this.blank)
  gl.uniform1i(u.reflecting,reflection?1:0)
  gl.uniformMatrix4fv(u.vp,false,view.vp)
  gl.uniformMatrix4fv(u.inv,false,mat4.invert(mat(),view.vp))
  gl.uniform3fv(u.camera,view.pos)
  gl.uniform4fv(u.basin,opt.centre)
  gl.uniform4f(u.edge,...opt.bounds,2/(h*view.proj[5]))
  gl.uniform4fv(u.dropA,opt.ringA??[0,0,0,0])
  gl.uniform4fv(u.dropB,opt.ringB??[0,0,0,0])
  gl.uniform3fv(u.watch,opt.bob??[0,0,0])
  gl.uniform1f(u.clock,clock)
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 optician(){
  if(this.movie)return this.movie
  const gl=this.gl,u=(this.movie=shaderProgram(gl,shader.fullVS,shader.opticalFS)).u
  gl.uniform1i(u.bloom,1);gl.uniform1i(u.sceneDepth,2);gl.uniform1i(u.occlusion,3);gl.uniform1i(u.beamMask,5)
  return this.movie
 }
 draw(view,sideA,sideB,opt={}){
  const gl=this.gl,c=view.pos,t=opt.time||0,lamp=opt.lamp||0,Q=this.quality
  let sides=[sideA,sideB].filter(Boolean),S=sideA.g
  if(!this.main)this.resize(this.canvas.width,this.canvas.height)
  const useHistory=this.hdr&&Q===0&&!!opt.temporal&&!S.def.macro
  const level=opt.geometry??(Q===0?"fine":"compact")
  const stats=this.stats={total:0,submitted:0,groups:0,background:0,parts:0,level}
  const key=level+"|"+sideA.id+'|'+(sideB?.id||'')
  const unjittered=view.vp
  if(!useHistory||this.key!==key||this.previousTime>t||t-this.previousTime>.161)this.historyFrame=0
  if(useHistory&&this.historyFrame){
   const halton=pattern[this.historyFrame%8]
   let proj=mat4.clone(view.proj)
   proj[8]+=halton[0]*1.61/this.main.w
   proj[9]+=halton[1]*1.61/this.main.h
   view={...view,proj,vp:mat4.multiply(mat(),proj,view.view)}
  }
  this.key=key;this.previousTime=t
  let lists=sides.map(({g,geo,tex,marks},i)=>{
   let actors=animate(g,i,opt).map(a=>[this.instance(a.mesh),flip(a.matrix,i),a])
   let mat=i?rot:identity
   let l=g.lights.filter(l=>!l.sun&&l.specular>0).map(l=>({...l,p:place(l.p,i)})).sort((a,b)=>dist(c,a.p)-dist(c,b.p)).slice(0,8)
   if(opt.lighting?.length)l=[...opt.lighting.map(([p,c,r=.22,specular=.98])=>({p,c,r:[r],specular})),...l].slice(0,8)
   return {g,geo,tex,actors,mat,i,l,marks}
  })
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE)
  gl.depthFunc(gl.LEQUAL)
  let rY=opt.surface??(c[2]<0&&sideB?sideB:sideA).g.water
  if(rY< -48)rY=.075
  let refl=mat4.multiply(mat(),view.vp,pose([0,2*rY,0],0,0,0,[1,-1,1]))
  let camDir=lookDir(view.ry,view.rx),hand=mad(c,lookDir(view.ry-1.46,0),.095)
  hand[1]-=.092
  let shadow=lamp>0&&Q<2
  let heading=view.ry,pitch=view.rx
  if(opt.torch){
   hand=opt.torch[0]
   ;[heading,pitch]=lookAt(hand,opt.torch[1]);camDir=lookDir(heading,pitch)
  }
  let beamColor=opt.torch?.[2]||[1.73,1.59,1.28]
  let lightCam=shadow?camera(hand,heading,pitch,1.47,1,.032,31):null
  function drawMesh(geo,matrix,u){
   gl.bindVertexArray(geo.vao)
   gl.uniformMatrix4fv(u.model,false,matrix)
   gl.drawElements(gl.TRIANGLES,geo.len,gl.UNSIGNED_INT,0)
  }
  const worldPerPixel=opt.fixedMesh?0:(opt.pitch??1.22)*2/(this.main.h*view.proj[5])
  function drawSet(geo,matrix,u,i,clip,background,reflected=false){
   const tier=reflected?geo.model.mirror:background?geo.model.compact:geo.model.select(level)
   if(!background&&!i&&!S.def.macro&&!S.def.mini)stats.level=tier.mode
   gl.uniformMatrix4fv(u.model,false,matrix)
   const masks=lists[i].g.screens
   const gate=(!background&&masks.length&&!opt.noMasks)?projectScreens(place(c,i),masks):undefined
   drawPartition(gl,tier,clip,i?-1:1,u.refine||null,stats,background,worldPerPixel,gate,reflected)
  }
  if(shadow){
   let u=this.use(this.shadows,this.shadow)
   gl.uniformMatrix4fv(u.vp,false,lightCam.vp)
   for(let {geo,mat,actors,i} of lists){
    drawSet(geo,mat,u,i,lightCam.vp,true)
    for(let [obj,m,attr] of actors)if(!attr.noShadow)drawMesh(obj,m,u)
   }
  }
  let glows=[]
  const here=c[2]<0&&lists[1]?lists[1]:lists[0]
  const horizon=here.g.def.sky?here:lists.find(z=>z.g.def.sky)
  const weather=horizon?.g.def
  const flash=opt.flare||0
  // A call can connect two entirely different seas. Keep the physical
  // one under the player's feet continuous until they cross the sill.
  const hasWaves=({g})=>hasSea(g.id)
  const shore=hasWaves(here)?here:lists.find(hasWaves)
  const choir=shore?.g.id==='choir',still=shore?.g.id==='shore'
  const floodWake=opt.wake40||[opt.water?.waiting??-.968,0,0,0]
  const fair=shore?.g.id==='festival',gale=shore?.g.id==='pier',tower=dawnSea(shore?.g.id)||shore?.g.id==='tower',waiting=shore?.g.id==='waiting'
  // Separate the sea behind the aperture. A view of a quiet street from
  // the storm pier must not inherit either the storm or the pier's foam.
  const peer=shore&&lists.find(row=>row!==shore&&hasWaves(row))
  if(shore){
   const readWaves=(sim,room)=>{const id=dawnSea(room)?'tower':room;return sim.advance(t,id==='festival',id==='pier'||id==='tower'||id==='waiting',id==='tower',id==='waiting',floodWake,id==='shore',id==='shore'?streetHeight(opt.flags||{},opt.open??0):undefined,id==='choir')}
   shore.waves=readWaves(this.prepareSea(),shore.g.id)
   if(peer&&(abs(c[2])<.43||opt.noPortal||aperture(view.vp,this.main.w,this.main.h)!==null)){
    this.farSea??=new Breakwater(gl,this.seaProgram,this.hdr,min(2,Q+1))
    peer.waves=readWaves(this.farSea,peer.g.id)
   }
   this.texture(8,shore.waves.move);this.texture(9,shore.waves.normal)
  }else{
   this.texture(8,this.blank);this.texture(9,this.blank)
   if(this.seaField){this.seaField.release();this.seaField=null}
  }
  if(!peer&&this.farSea){this.farSea.release();this.farSea=null}
  this.texture(11,this.heights,true)
  this.surfaces.forEach((a,i)=>this.texture(i,a,true))
  const wet=shore&&!tower&&(!waiting||rY<.24||c[1]>=5.06)&&Q===0&&c[1]>.061&&here===shore
  const wetLine=still?(abs(c[2])>28?.094:0):waiting?(c[1]>=5.06?3.82:.19*clamp((abs(c[2])-21.)*.4)):gale?clamp((abs(c[2])-8.4)*.224)*((c[0]*(shore.i?-1:1)>1)?.644:.113):shore&&!fair?-.119*(1-clamp((abs(c[2])-21.8)/2.14))*clamp((abs(c[2])-15.71)/2.08)*clamp(c[0]*(shore.i?-1:1)*.7):0
  const mirror=wet?mat4.multiply(mat(),view.vp,pose([0,2*wetLine,0],0,0,0,[1,-1,1])):null
  if(wet){
   if(!this.quay)this.quay=target(gl,max(4,round(this.main.w*.59)),max(4,round(this.main.h*.59)),this.hdr,true)
  }else if(this.quay){
   this.quay.dispose();this.quay=null
  }
  // target() binds its depth texture on the active unit. Bind the shadow
  // after every lazy allocation, including the very first wet frame.
  this.texture(5,this.shadow.z)
  const underside=!!opt.bath&&c[1]<rY-.012
  const mirrored=Q<2&&S.reflections&&(rY<c[1]-.02||underside)
  let glassView=false
  for(let pass=wet?2:mirrored?1:0;pass>=0;pass--){
   const surface=pass===2?this.quay:pass?this.refl:this.main
   const vp=pass===2?mirror:pass?refl:view.vp
   const line=pass===2?wetLine:rY
   gl.clearColor(.015,.019,.022,1)
   let u=this.use(this.scene,surface)
   // Glass in exterior close-ups blends over the sky as well as the
   // geometry. No Z write is made by the translucent pass. A late sky
   // would replace the entire exposed section of the neck of the bottle.
   const earlySky=!!(horizon&&lists.length===1&&horizon.g.def.mini)
   const drawHorizon=()=>{
    gl.bindVertexArray(null)
    let a=this.use(this.background,surface,false)
    gl.uniformMatrix4fv(a.inv,false,mat4.invert(mat(),vp))
    gl.uniform3fv(a.pos,pass?[c[0],2*line-c[1],c[2]]:c)
    gl.uniform4fv(a.dome,opt.skies?.[horizon.g.id]||weather.sky)
    gl.uniform3fv(a.optics,horizon.g.id==='tower'?shaftLight(t):[0,0,0])
    gl.uniform1f(a.turn,horizon.i?-1:1)
    gl.uniform1f(a.tick,t)
    gl.uniform1f(a.flash,flash)
    this.texture(6,weather.sky[3]>2.5?this.dawn:this.daylight);gl.uniform1i(a.atlas,6)
    gl.drawArrays(gl.TRIANGLES,0,3)
   }
   if(earlySky){
    drawHorizon()
    gl.useProgram(this.scene.prog)
   }
   gl.uniform1i(u.reflecting,pass?1:0)
   gl.uniform1i(u.fromBelow,underside?1:0)
   gl.uniform1i(u.wetPass,wet&&!pass?1:0)
   if(mirror)gl.uniformMatrix4fv(u.wetVP,false,mirror)
   this.texture(10,!pass&&wet?this.quay.tex:this.blank)
   gl.uniform1i(u.low,Q)
   gl.uniform4fv(u.printLight,opt.printLight||[0,0,0,0])
   gl.uniformMatrix4fv(u.vp,false,vp)
   gl.uniformMatrix4fv(u.mirrorVP,false,refl)
   gl.uniform3fv(u.eye,pass?[c[0],2*line-c[1],c[2]]:c)
   gl.uniform3f(u.fxTime,t,0,0)
   gl.uniform4f(u.hand,...hand,lamp)
   gl.uniform3fv(u.cameraDir,camDir);gl.uniform3fv(u.flashColor,beamColor)
   gl.uniform1i(u.useShadow,shadow&&!pass?1:0)
   if(shadow)gl.uniformMatrix4fv(u.shadowVP,false,lightCam.vp)
   gl.uniform1f(u.cutPlane,pass===2?line+.019:line+(underside?1:-1)*(opt.mirrorLip??.036))
   gl.uniform1f(u.openDoor,sideB?(opt.open??1):0)
   gl.uniform1f(u.stir,opt.stir??0)
   gl.uniform4fv(u.waterA,opt.ripple||[100,100,0,0])
   gl.uniform4fv(u.waterB,opt.ripple2||[100,100,0,0])
   this.texture(4,pass?this.blank:this.refl.tex)
   const crop=lists.length===2&&abs(c[2])>.42&&!opt.noPortal?aperture(vp,surface.w,surface.h):undefined
   for(let {g,geo,tex,actors,mat,i,l,marks,waves} of lists){
    const limit=i===here.i?undefined:crop
    if(limit===null){
     if(!pass)stats.total+=geo.model.select(level).faces
     continue
    }
    if(limit){gl.enable(gl.SCISSOR_TEST);gl.scissor(...limit.rect)}
    if(peer&&waves){this.texture(8,waves.move);this.texture(9,waves.normal)}
    let other=lists[1-i]?.g
    gl.uniform3f(u.fxTime,t,g.def.drift?(i?-1:1):0,g.id==='pier'||g.id==='tower'||g.id==='waiting'?2:g.id==='harbor'||g.id==='refuge'||g.id==='choir'?1:g.id==='festival'||g.id==='shore'?.25:0)
    gl.uniform1i(u.dollHouse,g.id==='basin'?1:0)
    gl.uniform1i(u.reef,dawnSea(g.id)||g.id==='tower'?1:0)
    if(g.id==='onair'){
     const angle=(Math.floor(t)+.11*Math.sin((t%1)*22)*Math.exp(-8*(t%1)))*Math.PI/30
     gl.uniform4f(u.booth56,1,angle,opt.flags?.live56?1:0,opt.flags?.secondLine56?1:0)
    }else gl.uniform4f(u.booth56,0,0,0,0)
    gl.uniform1i(u.morning,dawnSea(g.id)||g.id==='choir'?1:0)
    gl.uniform3fv(u.salute,opt.salute||[0,0,0])
    // Each connected room can thread its own print on the same texture unit.
    const musicRoom=g.id==='lantern', slide=musicRoom?opt.slide52:opt.slide51
    this.texture(13,(musicRoom?this.rollTexture:this.safetyTexture)||this.blank)
    gl.uniform4fv(u.slide51,slide||[0,0,0,0])
    gl.uniform4fv(u.adult52,opt.adult52||[20,1,1,0])
    gl.uniform4fv(u.friend52,opt.friend52||[0,0,0,0])
    gl.uniform4fv(u.hall53,opt.hall53||[0,0,0,0])
    gl.uniform4fv(u.parent54,opt.parent54||[0,0,0,0])
    gl.uniform4fv(u.pupil54,opt.pupil54||[0,0,0,0])
    gl.uniform3fv(u.optics,g.id==='tower'?shaftLight(t):[0,0,0])
    gl.uniform4fv(u.air,opt.survey?[.039,.072,.093,.0042]:g.fog)
    const cones=pass||Q>=2?[]:visibleBeams(view,g.hazeLights.filter(a=>!a.until||!opt.flags?.[a.until]),i,Q===1?4:8)
    gl.uniform1i(u.lanterns,cones.length)
    if(cones.length){
     gl.uniform4fv(u.lampStart,cones.flatMap(o=>[...place(o.a,i),o.w]))
     gl.uniform4fv(u.lampEnd,cones.flatMap(o=>[...place(o.b,i),o.h]))
     gl.uniform4fv(u.lampBleed,cones.flatMap(o=>[...o.c,o.film?-Math.max(.0001,o.ripple*Math.abs(slide?.[0]??1)):o.ripple]))
    }
    gl.uniform1i(u.sea,g.isSea?1:0)
    gl.uniform3fv(u.spill,other?.def.spill||(other?.isSea?[.173,.256,.33]:[1.527,.662,.214]))
    gl.uniform1f(u.tideY,opt.water?.[g.id]??g.water)
    gl.uniform1f(u.waveLift,g.id==='shaft'?(opt.water?.shaft??g.water)+1.218:g.id==='waiting'?(opt.water?.waiting??g.water)-g.water:0)
    gl.uniform1f(u.fadeLight,(opt.light?.[g.id]??1)*(g.def.sky?1+flash*.796:1))
    gl.uniform2fv(u.atlas,g.size)
    gl.uniform1i(u.lights,l.length)
    if(l.length){
     gl.uniform4fv(u.lightPos,l.flatMap(a=>[...a.p,max(...a.r)]))
     gl.uniform4fv(u.energy,l.flatMap(a=>[...a.c,a.specular]))
    }
    const e=g.field
    const rich=e.count&&Q<2&&!pass
    gl.uniform1f(u.handed,i?-1:1)
    gl.uniform1i(u.envCount,rich?e.count:0)
    this.texture(6,rich?e.maps[0]:this.blank);this.texture(7,rich?e.maps[1]:this.blank)
    const accelerate=!!(rich&&e.maps[2]&&!opt.noCells)
    this.texture(12,accelerate?e.maps[2]:this.blank)
    gl.uniform1i(u.shortlist,accelerate?1:0)
    if(rich){
     gl.uniform3fv(u.probePlace,e.centres)
     gl.uniform3fv(u.boxLo,e.lo)
     gl.uniform3fv(u.boxHi,e.hi)
    }
    let shadows=actors.filter(v=>v[2].occluder)
    // The returning kitchen already has four small occluders. Reserve
    // both pairs of moving soles before filling slots with tableware.
    if(g.id==='table58'&&shadows.length>6)shadows.sort((a,b)=>(b[2].crossThreshold?1:0)-(a[2].crossThreshold?1:0))
    shadows=shadows.slice(0,6)
    if(sideB&&shadows.length<6){
     for(const other of lists[1-i].actors){
      if(other[2].crossThreshold&&shadows.length<6)shadows.push(other)
     }
    }
    gl.uniform1i(u.spheres,shadows.length)
    if(shadows.length)gl.uniform4fv(u.occluder,shadows.flatMap(([,m,o])=>[...pt(m,...o.occluder.slice(0,3)),o.occluder[3]]))
    this.texture(3,tex)
    this.texture(2,marks||this.surfaces[2],true)
    gl.uniform1i(u.dynamic,0);gl.uniform1i(u.kind,0)
    drawSet(geo,mat,u,i,limit?.matrix||vp,!!pass,!!pass)
    if(!pass)stats.parts+=actors.reduce((sum,[a])=>sum+a.len/3,0)
    if(actors.length)this.texture(2,this.surfaces[2],true)
    gl.uniform1i(u.dynamic,1)
    for(let [obj,m,o] of actors){
     if(pass&&o.noMirror||o.translucent)continue
     gl.uniform1i(u.kind,o.kind||0)
     drawMesh(obj,m,u)
    }
    if(actors.some(v=>v[2].translucent)){
     // Resolve just once, after opaque labels, liquid and horizon. The
     // bathtub's transmission target is idle for all three shop sets.
     if(!pass&&actors.some(v=>v[2].kind===61)){
      const {w,h}=surface
      const copy=this.transmission??=target(gl,w,h,this.hdr,true)
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,surface.f)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,copy.f)
      gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,surface.f)
      this.texture(10,copy.tex)
      glassView=true
     }
     gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
     for(let [obj,m,o] of actors)if(o.translucent&&!(pass&&o.noMirror)){
      gl.uniform1i(u.kind,o.kind||0)
      drawMesh(obj,m,u)
     }
     gl.disable(gl.BLEND);gl.depthMask(true)
    }
    if(limit)gl.disable(gl.SCISSOR_TEST)
    if(!pass)for(let a of g.glows){
     if(a.until&&opt.flags?.[a.until])continue
     const p=place(a.p,i)
     if(i!==here.i&&!opt.noPortal&&!acrossSill(c,p))continue
     glows.push(...p,...mul(a.c,opt.light?.[g.id]??1),a.r,a.style)
    }
   }
   if(horizon&&!earlySky){
    drawHorizon()
    if(fair){
     const h=this.use(this.hanabi,surface,false)
     gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
     gl.uniformMatrix4fv(h.vp,false,vp)
     gl.uniform1f(h.side,shore.i?-1:1)
     gl.uniform2f(h.scale,surface.w*.5,surface.h*.5)
     const clock=opt.fairTime??t
     for(const [cue,x,y,z,r,color] of shells){
      const age=(clock+cycle+1.107-cue)%cycle-1.107
      if(age>2.821)continue
      gl.uniform3f(h.pivot,x,y,z)
      gl.uniform3f(h.clock,age,r,color)
      gl.drawArraysInstanced(gl.TRIANGLES,0,6,age<0?1:sparks)
     }
     gl.disable(gl.BLEND);gl.depthMask(true)
    }
    gl.useProgram(this.scene.prog)
   }
  }
  if(shore&&!fair&&!still&&Q<2){
   gl.bindVertexArray(null);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
   let u=this.use(this.salt,this.main,false)
   gl.uniformMatrix4fv(u.vp,false,view.vp)
   gl.uniform3fv(u.eye,c)
   gl.uniform3f(u.right,cos(view.ry),0,-sin(view.ry))
   gl.uniform1i(u.choir,choir?1:0);gl.uniform1i(u.waiting,waiting?1:0);gl.uniform1i(u.reef,tower?1:0);gl.uniform1i(u.gale,gale||tower||waiting?1:0);gl.uniform1f(u.signZ,shore.i?-1:1);gl.uniform1f(u.seaLevel,opt.water?.[shore.g.id]??shore.g.water)
   gl.uniform4fv(u.overwash,floodWake)
   gl.uniform1f(u.clock,t)
   gl.drawArraysInstanced(gl.TRIANGLES,0,3,Q===0?4992:2400)
   gl.disable(gl.BLEND);gl.depthMask(true)
   gl.useProgram(this.scene.prog)
  }
  if(weather?.rain&&Q<2){
   gl.bindVertexArray(null)
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
   let w=this.use(this.raining,this.main,false)
   gl.uniformMatrix4fv(w.vp,false,view.vp)
   gl.uniform3fv(w.eye,c)
   gl.uniform4fv(w.climate,weather.rain)
   gl.uniform1i(w.waiting,waiting?1:0)
   gl.uniform2fv(w.wind,weather.wind||[.694,-.449])
   gl.uniform3f(w.right,cos(view.ry),0,-sin(view.ry))
   gl.uniform1f(w.clock,t);gl.uniform1f(w.signZ,horizon.i?-1:1)
   gl.uniform1f(w.glare,flash)
   let heavy=(opt.rain??1)*weather.rain[3]
   if(heavy>0)gl.drawArraysInstanced(gl.TRIANGLES,0,3,Math.floor((Q===0?4800:2444)*heavy))
   gl.disable(gl.BLEND);gl.depthMask(true)
   gl.useProgram(this.scene.prog)
  }
  if(opt.body){
   const body=arms(opt.body,view)
   if(body.length){
    const u=this.scene.u
    const world=mat4.invert(mat(),view.view)
    gl.uniform1i(u.kind,4);gl.uniform1i(u.dynamic,1)
    gl.uniform4f(u.hand,0,0,0,0)
    gl.uniform1f(u.tideY,-100)
    gl.depthRange(0,.227)
    for(let part of body)drawMesh(this.instance(part.mesh),mat4.multiply(mat(),world,part.matrix),u)
    gl.depthRange(0,1)
   }
  }
  if(opt.glows)glows.push(...opt.glows)
  if(Q!==2)for(let {g,i} of lists){
   // Volumetric dust in the threshold and steam drifting out of the saucepan.
   if(g.points.steam&&opt.simmer!==false){
    let [x,y,z]=place(g.points.steam,i)
    for(let j=0;j<22;j++){
     let k=(t*.41+j/22)%1,f=.059*sin(k*PI)*(opt.steam??1)
     glows.push(x+sin(t*.77+j)*.029-.096*k,y+.092+k*.41,z+.036*cos(j*TAU*.37),f,f*.89,f*.74,.088+.146*k,0)
    }
   }
   if(sideB&&i===0)for(let j=0;j<(Q?64:182);j++){
    let x=1.47*sin(j*456.2231+t*.019)+.04*sin(j+t),y=(1.488+j*4.33519+.013*t)%2.54,z=2.45*cos(29.1397*j)-.941
    let f=(.081+.074*sin(j+t*.708))*(opt.open??1)
    glows.push(x,y,z,f,f*.843,f*.624,.0035+Math.abs(sin(j))*.0031,0)
   }
  }
  if(glows.length){
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
   let u=this.use(this.sparks,this.main,false)
   gl.uniformMatrix4fv(u.vp,false,view.vp);gl.uniform2f(u.proj,view.proj[0],view.proj[5])
   gl.bindVertexArray(this.glowArray);gl.bindBuffer(gl.ARRAY_BUFFER,this.glowBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(glows),gl.STREAM_DRAW)
   gl.drawArraysInstanced(gl.TRIANGLES,0,3,glows.length/8)
   gl.disable(gl.BLEND);gl.depthMask(true)
  }
  gl.bindVertexArray(null)
  gl.disable(gl.DEPTH_TEST)
  if(opt.bath)this.refract(view,t,opt.bath,mirrored)
  else if(this.transmission&&!glassView){this.transmission.dispose();this.transmission=null}
  let source=this.main
  if(useHistory){
   if(!this.history.length){
    for(let i=0;i<2;i++)this.history.push(target(gl,this.main.w,this.main.h,true))
   }
   const prev=this.history[(this.historyFrame+1)%2]
   source=this.history[this.historyFrame%2]
   const u=this.use(this.temporal,source,false)
   this.texture(0,this.main.tex);this.texture(1,this.main.z);this.texture(2,prev.tex)
   gl.uniform2f(u.size,source.w,source.h)
   gl.uniform1f(u.valid,this.historyFrame>0?1:0)
   const xform=this.historyFrame===0?identity:mat4.multiply(mat(),this.prevVP,mat4.invert(mat(),unjittered))
   gl.uniformMatrix4fv(u.toPrevious,false,xform)
   gl.drawArrays(gl.TRIANGLES,0,3)
   this.prevVP=unjittered;this.historyFrame++
  }else if(this.history.length){
   for(let b of this.history)b.dispose()
   this.history=[];this.historyFrame=0
  }
  for(let [i,rt,img,x,y] of [[1,this.b1,source,1.21,1.21],[0,this.b2,this.b1,1,0],[0,this.b1,this.b2,0,1]]){
   let u=this.use(this.bloom,rt,false)
   this.texture(0,img.tex);gl.uniform2f(u.stepUV,x/img.w,y/img.h);gl.uniform1i(u.threshold,i)
   gl.drawArrays(gl.TRIANGLES,0,3)
  }
  const aoActive=Q===0&&!(typeof __TEST__!=='undefined'&&__TEST__&&opt.skipAO)
  if(aoActive){
   const u=this.use(this.ambient,this.ao,false)
   this.texture(0,this.main.z);gl.uniform2f(u.pixel,1/this.main.w,1/this.main.h)
   gl.uniform2f(u.project,view.proj[0],view.proj[5]);gl.uniform2f(u.offset,view.proj[8],view.proj[9])
   gl.drawArrays(gl.TRIANGLES,0,3)
  }
  const film=opt.cine
  const u=this.use(film?this.optician():this.final,null,false)
  if(film){
   gl.uniform1f(u.printFilm,opt.printFilm||0)
   gl.uniform1i(u.quality,Q);gl.uniform3fv(u.eye,c);gl.uniform3fv(u.torch,hand)
   gl.uniform3fv(u.lampColor,beamColor)
   this.texture(5,this.shadow.z)
   gl.uniformMatrix4fv(u.inverseVP,false,mat4.invert(mat(),view.vp))
   gl.uniformMatrix4fv(u.beamVP,false,lightCam?.vp||identity)
   gl.uniform4f(u.glass,film.focus??1,film.iris??.0072,film.curve??.024,film.edge??2.25)
   gl.uniform4f(u.grade,film.sun??-.146,film.tide||0,film.chroma??.814,film.stain??.34)
   gl.uniform4f(u.flash,shadow?lamp:0,film.mist??.039,film.red??0,film.halo??.853)
  }
  gl.uniform1i(u.aoEnabled,aoActive?1:0)
  this.texture(2,this.main.z);this.texture(3,this.ao.tex)
  this.texture(0,source.tex);this.texture(1,this.b1.tex)
  gl.uniform4f(u.knobs,t,opt.exposure||.881,opt.bloom??.19,opt.alpha??1)
  if(!film)gl.uniform4f(u.distress,opt.fear||0,opt.under||0,0,0)
  gl.uniform2f(u.stepUV,1/this.main.w,1/this.main.h)
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
