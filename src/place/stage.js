import {Mesh,M,lamp,tint,solid,trace} from '../graphics/mesh.ts'
import {mat,mat4,dir,pt,linear,mul,rand,X,Y,Z,zero,PI,TAU,half,min,max,abs,sin,cos,atan2,norm,ceil} from '../core/math.ts'
// Materials share measured texels but can be dyed or worn in different ways.
export const ink=M(0,0x26282b,.36,.37,.34),rubber=M(8,0x282624,.34,.64),
 gun=M(0,0xd6cfba,.48,.42,.7),brass=M(1,0xcf9756,.26,.32,.71),chrome=M(1,0xeff6fd,.24,.2,.81),
 fuse=M(6,0x80786d,.51,.51,.51),rust=M(4,0xd2afa1,.6,.64,.38),
 zinc=M(3,0xc7dbc5,.85,.44,.49),copper=M(0,[1.48,.96,.67],.3,.35,.69),coal=M(1,0x393b3f,.45,.22,.25),
 red=M(2,0xca3824,.48,.43,.15),cream=M(10,[1.019,.994,.884],1.01,.39,.167),
 ivory=M(1,0xf7e8bc,.52,.31,.15),fire=M(2,0xfdd772,.6,.34,.12),
 chalk=M(12,0xfefdf1,1.8,.66),enamel=M(1,[1.19,1.16,1.04],.27,.26,.1),
 wood=M(13,0xe6c797,1,.48),bark=M(13,0x956f46,.82,.52),walnut=M(14,[1.4,1.55,1.74],.86,.36),
 green=M(5,0x98959e,1.98,.36,.43),marine=M(2,0x5b817e,2.02,.4,.33),hull=M(3,0x9da19d,2.4,.45,.51),
 rail=M(5,0xd9be86,.9,.46,.4),paper=M(18,[1.15,1.28,1.55],.65,.6),cloth=M(17,0xf7e6c9,.35,.75),
 blue=M(2,0x3b5f81,1.2,.43,.26),bakelite=M(1,0x202123,.32,.14,.12),
 ochre=M(18,[1.21,1.09,.53],.44,.55),tide=M(7,0x8d9a9a,1.18,.24,.5,0,1)
export const glass=M(1,0x405152,.84,.16,.74)
export class Stage extends Mesh {
 constructor(id,definition,layoutOnly=false){
  super(layoutOnly?0:definition.density||32)
  this.id=id;this.def=definition;this.physicalUV=!!definition.precise
  this.rng=rand(definition.seed||1975);this.layoutOnly=layoutOnly
  this.isSea=!!definition.sea
  this.ambient=definition.amb||(this.isSea?[.032,.056,.065]:[.11,.087,.078])
  this.fog=definition.fog||(this.isSea?[.016,.054,.062,.035]:[.163,.097,.052,.021])
  this.water=definition.water??(this.isSea?.017:-100)
  this.hazeLights=[];this.lights=[];this.glows=[];this.colliders=[];this.things=[];this.actors=[];this.points={};this.regions=[]
  this.phases=[];this.walk=[];this.checks=[];this.coaching=[];this.paths=[];this.outdoor=!!definition.outdoor;this.route=definition.route||null;this.reflections=definition.reflections!==false
 }
 light(x,y,z,color,power=1,r=.1,specular=1,sun=0){
  this.lights.push({p:sun?norm(dir(this.matrix,x,y,z)):this.at(x,y,z),c:mul(linear(color),power),
   r:typeof r==='number'?[r,r,r]:r,specular,sun});return this
 }
 shaft(a,b,w,h,c,amount=.1,ripple=.0,until=''){
  // Visible cones of dust. End the beam at its real receiver within the room.
  this.hazeLights.push({a:this.at(...a),b:this.at(...b),c:mul(linear(c),amount),w,h,ripple,until})
  return this
 }
 glow(x,y,z,c,r=.16,power=.5,style=0){this.glows.push({p:this.at(x,y,z),c:mul(linear(c),power),r,style});return this}
 block(x,z,w,d,h=3,y=0,type='solid'){
  let M=this.matrix,[a,b,c]=this.at(x,y,z),r=atan2(M[8],M[10]),A=M[0]**2+M[2]**2,B=M[8]**2+M[10]**2
  this.colliders.push({x:a,z:c,w:w*Math.sqrt(A)*.5,d:d*Math.sqrt(B)*.5,h:h+b,y:b,c:cos(r),s:sin(r),type})
  return this
 }
 // Allowed floor rectangles keep the user on built surfaces; steps overlap in height.
 floor(x,z,w,d,y=0,tag='hard'){
  const a=this.at(x,0,z),M=this.matrix
  this.walk.push({x:a[0],z:a[2],w:.5*(abs(M[0])*w+abs(M[8])*d),d:.5*(abs(M[2])*w+abs(M[10])*d),y:y+a[1],tag})
  return this
 }
 safe(x,y,z,lookX,lookY,lookZ,r=1.11,name=''){
  this.checks.push({p:this.at(x,y,z),target:this.at(lookX,lookY,lookZ),r,name});return this
 }
 lesson(x,z,w,d,hint,test=''){this.coaching.push({p:this.at(x,0,z),w:w/2,d:d/2,hint,test});return this}
 pin(id,x,y,z){this.points[id]=this.at(x,y,z);return this}
 item(id,x,y,z,r=.2,reach=1.9,flags=0){
  this.things.push({id,p:this.at(x,y,z),r,reach,flags})
  return this.pin(id,x,y,z)
 }
 // A layer may also remove a route (a lifted bridge or a closed fire door).
 phase(test,mesh,point,yaw,shape=null,drop=[0,-6,0],size=1){
  const n=this.walk.length,i=this.colliders.length
  this.push(...point,yaw,0,0,size)
  if(shape)shape(this)
  const surfaces=this.walk.splice(n),blocks=this.colliders.splice(i)
  this.phases.push({test,mesh,surfaces,blocks,matrix:new Float32Array(this.matrix),drop})
  return this.pop()
 }
 // Instanced pieces: state drivers live in play/production, artists define object space here.
 actor(id,mesh,x,y,z,ry=0,rx=0,rz=0,size=1){
  this.actors.push({id,mesh,matrix:new Float32Array(this.push(x,y,z,ry,rx,rz,size).matrix),p:this.at(0,0,0)})
  return this.pop()
 }
 tag(id,x,z,w,d){let [a,_,c]=this.at(x,0,z);this.regions.push({id,x:a,z:c,w:w/2,d:d/2});return this}
 grid(...args){return this.layoutOnly?this:super.grid(...args)}
}
export function makeSet(id,def,layout=false){
 let s=new Stage(id,def,layout)
 def.build(s)
 if(!layout)s.pack(def.width||1536)
 return s
}
