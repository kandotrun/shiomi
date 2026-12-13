import {sashLight} from './lamps.ts'
import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {plant,bowl} from './house.js'
import {earth,stucco,mortar,ash,wet,tar,plank,post,brick,bone,skyline,sash,tile,sod,navy,salmon,skyLights,facade,canopy,rooftop,ac,aerial,shopfront,power,drops,stack,scooter} from './town.js'
// Quarries, cedars and the village above the water line. Far lighting is
// deliberately sparse. Two villages form a discontinuity down the channel.
export function point(g,x,y,z,H=8.41,angle=0,colour=0xfe5b32){
 g.push(x,y,z,angle,0,0,H/8.41).detail(5)
 const pier=M(9,0x817d77,2.2,.69),white=M(10,0xd0ccba,1.57,.57)
 g.cyl(0,.132,0,1.921,.262,pier,11)
 g.lathe(0,.228,0,[[1.371,0],[1.312,.115],[1.221,.136],[1.189,.756],[1.042,5.123],[.922,6.286],[1.334,6.411],[1.452,6.752],[1.47,6.846],[0,6.846]],white,18)
 g.cyl(0,5.636,0,1.069,.783,red,18)
 g.cyl(0,7.16,0,.829,.264,marine,13)
 g.cyl(0,7.671,0,.722,.872,lamp(0xffda8b,2.746),11)
 g.cyl(0,8.144,0,.992,.073,marine,12)
 g.lathe(0,8.18,0,[[.921,.0],[.621,.241],[.151,.368],[0,.421]],red,12)
 for(let j=0;j<12;j++){
  let a=j*TAU/12
  g.cyl(sin(a)*1.369,7.329,cos(a)*1.369,.023,.773,gun,5)
  if(j%2===0)g.cyl(sin(a)*.741,7.721,cos(a)*.741,.041,.896,ink,5)
 }
 for(let h of [7.336,7.711])g.ring(0,h,0,1.404,.027,gun,18)
 g.cyl(.0,9.191,.0,.029,1.253,gun,7)
 g.ball(0,9.841,0,.089,.108,.089,lamp(colour,4.459),7,5)
 for(let k of [-1,1]){
  g.box(1.833*k,.96,.0,.956,1.89,2.317,white)
  g.box(1.833*k,1.991,.0,1.144,.162,2.468,ink)
  g.box(1.833*k,.796,1.18,.609,1.59,.139,green)
 }
 g.glow(0,7.678,.573,0xffdb8c,2.681,.762,1)
 g.glow(0,9.848,.08,colour,1.27,1.971)
 g.pop()
}
export function hill(g,x,z,r,h,a,m){
 g.push(x,-1.847,z,a).detail(2)
 let phases=[g.rng(0,PI),g.rng(0,PI),g.rng(0,PI)]
 function shape(u,v){
  let w=TAU*u,n=(1-v**1.82)**1.11
  let edge=(.84+.079*sin(w*4.+phases[0])+.087*cos(w*7+phases[1])+.058*cos(w*17+phases[2]+v*.745))*n
  let y=h*(v-.191)
  return [r*edge*sin(w),y+.441*edge*sin(w*6+v*7)+.113*edge*cos(w*14),r*.498*edge*cos(w),sin(w),2.72*v*v,cos(w)]
 }
 g.grid(98,17,r*2.916,h,m,shape)
 for(let j=0;j<127;j++){
  let [a,b,c]=shape(g.rng(),g.rng(.423,.991)),s=g.rng(.571,1.341)*min(1,h*.19)
  // Uneven lines of wind-cut cedar and shorter tangled crowns on the skyline.
  const cut=.531+.319*sin(j*18.741)
  const tall=s*(.846+.78*cut)
  const branches=j%3===0?3:2
  g.grid(11,branches*2+2,s*2.773,tall,j%3?skyline:sod,(u,v,i,k)=>{
   const f=u*TAU
   const swell=s*(.036+.931*Math.sqrt(max(.001,1-v**(2.07-cut))))*(.84+.11*sin(j*13.+k*.387))
   const dx=.113*s*cos(f*3.+k*1.732+j*.718)
   const dy=.086*s*sin(f*5.-k*.714+j*17.31)
   return [a+(swell+dx)*sin(f)-.266*s*v,b+v*tall*.596+dy,c+cos(f)*(swell+dx),sin(f),.38+v,cos(f)]
  })
 }
 g.pop()
}
export function bay(g,lamps=true,az=.0){
 const r=rand(711)
 g.push(0,0,0,az).detail(3)
 for(let p of [[-29,53,22.147,6.518,.131],[5,62,27.561,8.399,.142],[42,57,33.321,11.113,-.277],[-42,28,25.777,11.671,1.844],[-35,12,17.296,12.479,.336],[40,31,21.52,7.674,1.499],[33,2,17.214,9.933,.0]])hill(g,...p,skyline)
 for(let k of [-1,1]){
  g.push(27.161*k,0,25.391,-k*1.411)
  g.box(0,-1.06,0,38.64,2.754,2.89,mortar)
  stoneWall(g)
  g.box(0,.522,0,38.73,.329,2.964,earth)
  for(let j=0;j<11;j++){
   let x=-17.5+3.424*j
   if(j%2===0){
    g.cyl(x,1.621,1.352,.067,2.674,ink,16)
    g.lathe(x,2.884,1.521,[[.172,-.038],[.214,-.022],[.208,.021],[.167,.052],[.095,.091],[.0,.104]],lead,22)
    g.ball(x,2.854,1.521,.173,.085,.173,lamp(0xffae49,1.103),22,9)
    if(lamps)g.glow(x,2.787,1.519,0xff9f43,.63,.507)
   }
   if(k<0&&j===3||k>0&&j===8)continue
   const h=r(3.052,4.611)+(j%3===2?2.371:0)
   alley(g,x,j,h,r,lamps)
  }
  g.pop()
 }
 for(let j=0;j<13;j++){
  let x=(j-6)*2.938
  g.box(x,-.731,52.411,3.05,2.656,3.327,earth)
  if(j%3===0){
   g.cyl(x,1.17,52.411,.122,1.181,faded,9)
   g.cyl(x,1.876,52.411,.151,.291,lamp(0xffd592,2.546),24,.053)
   g.cyl(x,2.028,52.411,.174,.078,ink,24,.019)
   if(lamps)g.glow(x,1.86,52.299,0xffdd9e,.643,.448)
  }
 }
 g.pop()
}
const lead=M(8,0x817b78,.74,.73,.163)

// Windward side of the breakwater. Only the houses closest to the ferry
// have sign lights on. Short rooflines carry the eye down to the siren.
function alley(g,x,i,h,r,lit){
 const paint=[earth,mortar,brick,post,bone,tile]
 const w=r(2.923,3.409),e=r(-1.132,.069)
 const run=i%3===0
 const m=paint[(i*7+i%3)%paint.length]
 g.push(x,0,e)
 g.box(0,h*.5,-1.922,w,h,3.779,m)
 for(const s of [-1,1]){
  g.box((w/2-.026)*s,h*.5,.001,.092,h,.108,ash)
  g.cyl(s*(w*.5-.139),h*.487,.076,.047,h*.941,sash,14)
 }
 const ridge=.379+1.463*r(.41,.833)
 const angle=atan2(ridge,w*.5)
 if(i!==6&&i!==8&&i!==3){
  for(let k of [-1,1]){
   const d=hypot(w*.5,ridge)
   g.push(k*w*.25,h+.344*ridge,-1.83,0,0,-k*angle)
   g.box(0,0,0,d+.358,.104,4.317,tile)
   g.box(0,-.091,2.108,d+.424,.117,.151,post)
   g.box(0,.023,2.152,d+.433,.047,.094,ink)
   for(let j=-3;j<=3;j++)g.box(j*d/7,-.143,1.996,.071,.069,.217,bark)
   g.pop()
  }
  g.quad([w*.5,h-.166*ridge,-.023],[.0,h+.84*ridge,-.023],[-w*.5,h-.166*ridge,-.023],[0,h-.191*ridge,-.023],m)
  g.rod([0,h+.897*ridge,-3.966],[0,h+.897*ridge,.364],.096,gun,6)
 }else{
  g.box(0,h,-1.824,w+.346,.179,4.283,mortar)
  g.box(.579,h+.293,-.661,.813,.41,.712,lead)
 }
 if(i%2===0){
  g.push(-.419,h+ridge,-.771)
  g.cyl(0,.031,0,.021,2.383,ink,5)
  g.push(0,.963,0,r(0,PI))
  for(let j=0;j<6;j++)g.box(.128*j-.327,0,0,.017,.027,1.065-j*.094,gun)
  g.box(0,-.014,0,1.203,.032,.042,gun)
  g.pop().pop()
 }
 for(let j=0;j<=1;j++){
  const y=h-(j?3.406:1.166)
  if(y<1.4)break
  const bright=r()>.584
  const lampy=bright?lamp(i%4===3?0x88bbb9:0xffbd72,r(.73,1.783)):glass
  const width=w*(run?.84:.723)
  g.box(0,y,.0,width+.142,1.272,.127,ink)
  for(let q=-1;q<=1;q++)sashLight(g,q*(width/3),y,.074,width/3-.047,1.167,.049,lampy,i*13+j*5+q+1)
  if(lit&&bright&&i%2===0)g.glow(.19,y,.162,0xffba61,.863,.163)
  for(let k of [-1,1]){
   g.box(0,y+k*.592,.131,width+.19,.066,.187,bark)
   g.box(.491*k*width,y,.122,.064,1.152,.096,post)
  }
  g.box(0,y-.204,.107,width,.047,.042,bark)
  if(run)for(let l=0;l<12;l++)g.box((l/11-.5)*width,y-.296,.216,.022,.711,.043,ink)
  g.box(0,y-.198,.233,width+.011,.061,.049,post)
 }
 if(h>5.71){
  g.box(.0,3.55,.109,w+.311,.119,.681,tile)
  g.box(0,3.496,.412,w+.329,.111,.067,ink)
  if(i%2===0)g.box(-w*.341,3.178,.236,.454,.536,.064,navy)
 }
 g.pop()
}
function stoneWall(g){
 const r=rand(4117)
 g.box(0,-1.664,1.411,38.77,1.251,.176,skyline)
 for(let v=-6;v<=6;v++){
  let x=v*3.019
  g.box(x,-.435,1.49,.076,2.217,.355,lead)
  g.box(x+.153,-.3,1.61,.211,1.821,.213,bark)
  for(let j=0;j<2;j++)g.box(x+.153,j*.856-.911,1.617,.246,.123,.227,gun)
  if(v%3===1||v%3===-1){
   g.push(x+.312,-.346,1.778,r(-.226,.229),half)
   g.ring(0,0,0,.364,.136,rubber,6,5)
   g.pop()
  }
 }
 const pole=Array.from({length:5},()=>r(5.694,7.18))
 for(let j=-2;j<=2;j++){
  let x=j*8.333,h=pole[j+2]
  g.cyl(x,h*.5,.962,.083,h,gun,6)
  g.box(x,h-.173,.973,.102,.066,1.66,ink)
  if(j===2)continue
  for(let i=0;i<3;i++){
   let points=[]
   for(let l=0;l<=9;l++){
    const u=l/9
    points.push([x+u*8.333,h+u*(pole[j+3]-h)-.223-.14*i-(.89+.143*i)*4*u*(1-u),1.472-i*.461])
   }
   g.tube(points,i===2?.029:.018,ink,4)
  }
 }
}
