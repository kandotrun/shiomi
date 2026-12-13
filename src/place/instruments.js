import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.js'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.js'
import {mat4,pose,mix,smooth,dist,pt} from '../core/math.ts'
// A scratched 1980s patch panel. Each permutation of the four leads
// is one mesh, with a separate depth channel to prevent intersections.
const body=M(1,0x393c37,.4,.25,.46),deskGreen=M(5,0x83938a,.89,.272,.36)
const lead=[M(17,0x903d2a,.126,.412),M(17,0xd39f61,.122,.419),M(17,0x486f76,.136,.416),M(17,0x272627,.137,.421)]
const CH=i=>.216-.144*i
function jack(g,out,hue,plug=false){
 g.push(0,0,0,0,half)
 if(!plug){
  g.cyl(0,.003,0,.035,.005,ink,28,.001)
  g.cyl(0,.007,0,.032,.006,brass,6,.002)
  g.cyl(0,.013,0,.023,.012,chrome,27,.0023)
  g.cyl(0,.019,0,.017,.0017,bakelite,27)
  g.ring(0,.017,0,.018,.0027,brass,31)
  if(out)g.cyl(0,.0196,0,.012,.0018,solid(0x080804),25)
 }else{
  g.cyl(0,.024,0,.014,.021,brass,25,.001)
  g.cyl(0,.032,0,.018,.011,chrome,28,.002)
  g.cyl(0,.056,0,.022,.041,hue,28,.004,3)
  g.cyl(0,.075,0,.021,.011,brass,28,.002)
  for(let i=0;i<3;i++)g.ring(0,.046+.007*i,0,.022,.00127,ink,28)
  g.cyl(0,.085,0,.014,.012,ink,22,.002)
 }
 g.pop()
}
export function manualSwitch(g,top=P.polecap,cols=P.patchshop,detail=true){
 g.box(0,.03,-.136,.89,.833,.255,walnut,.023,3)
 g.box(0,.026,-.043,.844,.77,.068,body,.009,2)
 g.box(0,.027,-.013,.826,.758,.025,deskGreen,.014,3)
 for(let k of [-1,1]){
  g.box(.399*k,.032,.006,.008,.73,.016,chrome,.002)
  for(let h of [-.329,.082,.385]){
   g.push(.381*k,h,.002,0,half)
   g.cyl(0,0,0,.008,.005,gun,16,.001)
   g.box(0,.0025,0,.0019,.00061,.013,ink)
   g.pop()
  }
  g.box(.249*k,-.071,.006,.226,.49,.012,body,.007)
  g.print(.277*k,0,.013,.173,.576,k>0?P.patchjack:cols,X,Y,.211)
  g.box(.157*k,0,.011,.091,.546,.009,coal,.004,2)
  for(let i=0;i<4;i++){
   let y=CH(i)
   g.push(.155*k,y,.013);jack(g,k>0,lead[i]);g.pop()
   g.push(.073*k,y,.004,0,half)
   g.cyl(0,.009,0,.015,.014,brass,24,.002)
   g.ball(0,.017,0,.01,.008,.01,glass,16,8)
   g.pop()
  }
 }
 g.box(0,.342,.012,.388,.092,.018,brass,.004)
 g.print(0,.342,.0215,.371,.083,top,X,Y,.241)
 for(let z of [-1,1])for(let j=0;j<7;j++){
  g.box(.303*z,.317+j*.0101,.001,.101,.0061,.011,ink,.002)
  if(detail)g.box(.303*z,.319+j*.0101,.006,.1,.0033,.009,marine,.0011)
 }
 for(let j=0;j<3;j++)g.box(0,(j-1)*.144,.008,.653,.0024,.013,brass)
 for(let k=0;k<4;k++){
  let t=(1.5-k)*.056
  g.push(t,-.292,.003,0,half)
  g.cyl(0,.006,0,.017,.017,gun,17)
  g.cyl(0,.026,0,.012,.02,rubber,17,.002)
  g.pop()
 }
}
function plugs(g,k,j){
 const dock=j<0,y=CH(k),ty=dock?-.292:CH(j),tx=dock?(1.5-k)*.056:.155,z=.109
 let path=[],depth=.029+.035*k
 g.push(-.155,y,.013);jack(g,false,lead[k],true);g.pop()
 if(!dock){g.push(tx,ty,.013);jack(g,true,lead[k],true);g.pop()}
 for(let i=0;i<=44;i++){
  let t=i/44,b=smooth(0,1,t),fold=sin(PI*t)
  let bow=dock?(-.011+.008*k):.004
  path.push([mix(-.155,tx,b)+bow*fold,mix(y,ty,b)-(.054+k*.013)*(fold**2),z+(depth+.029)*fold-(dock?.073:0)*b])
 }
 g.tube(path,.008,lead[k],12)
}
function relayBoard(g){
 g.push(0,0,1)
 g.box(.032,.036,-.383,2.863,1.98,.22,green)
 for(let k=-5;k<8;k++){
  g.box(k*.158,.039,-.27,.028,2.322,.018,hull,.003)
 }
 manualSwitch(g)
 g.push(-.59,.23,-.142,0,0,-.107)
 g.box(0,0,0,.233,.319,.005,bark)
 g.print(0,0,.003,.229,.311,P.schedule)
 g.pop()
 for(let j=0;j<7;j++){
  let h=.643+j*.043,k=j%2
  g.tube([[h,.966,-.188],[h,.357,-.188],[h,.273,-.186],[h-.021,.213,-.174],[h-.086,.173,-.149],[.454,.178-.023*j,-.141]],.011,k?ink:copper,11)
 }
 g.box(0,-.439,-.101,2.322,.079,1.103,bark)
 mug(g,-.56,-.399,.141,.069,enamel)
 book(g,.823,-.399,.151,.321,.052,.418,marine,-.241)
 g.light(-.617,.497,.682,0x9ed9ff,.692,.304,.528)
 g.light(.331,.571,.214,0xffc070,.582,.27,.781)
 g.light(-.151,-.337,.418,0xffb663,.113,.152,.359)
 g.light(.213,.171,.762,0xffe7d1,.312,.291,.63)
 g.pop()
}
const lampPart=(g,c)=>g.ball(0,0,0,.0105,.0105,.0081,lamp(c,2.63),18,8)
export const instrumentParts={ready:g=>lampPart(g,0xf0b968),patched:g=>lampPart(g,0x88eadd)}
for(let i=0;i<4;i++)for(let k=-1;k<4;k++)instrumentParts['lead'+i+'_'+k]=g=>plugs(g,i,k)
export const instruments={
 patchclose:{build:relayBoard,density:183,width:1536,macro:true,reflections:false,fog:[.012,.016,.01,.035],amb:[.039,.042,.04]}
}
export function instrumentMotion(g,obj,opt){
 if(g.id==='keyboard'){
  let q=opt.macro||{}
  for(let {id,mesh,matrix} of g.actors){
   let j=Number(id.slice(6)),p=q.held===j?q.keyFall||0:0
   obj(mesh,p?pose(null,0,.061*p,0,1,mat4.clone(matrix)):matrix)
  }
 }
 if(g.id==='patchclose'){
  let {values:v=[-1,-1,-1,-1],pick=-1,listen=-1}=opt.macro||{}
  for(let i=0;i<4;i++){
   let l=v[i]??-1
   obj('lead'+i+'_'+l,pose([0,0,1]))
   if(i===pick||l>=0)obj(i===pick?'ready':'patched',pose([-.073,CH(i),1.023]))
   if(i===listen||v.includes(i))obj(i===listen?'ready':'patched',pose([.073,CH(i),1.023]))
  }
 }
}

// The keys tilt around the felt rail. Each finger label is set by the UI, not painted into a texture.
const ivor=M(1,[1.263,1.191,1.034],.271,.265,.057,.023)
function musicKeys(g){
 g.push(0,0,1)
 g.box(0,-.092,.037,2.212,.103,1.174,walnut,.013)
 g.box(0,-.042,-.021,1.233,.061,.423,bakelite,.023)
 g.box(0,.054,-.137,1.449,.157,.098,walnut,.008)
 g.box(0,.016,-.076,1.532,.023,.022,red,.005)
 g.box(0,.139,-.179,1.41,.038,.202,walnut,.008)
 g.box(0,.111,-.079,1.393,.008,.006,brass)
 g.box(0,-.013,.168,1.216,.037,.037,walnut,.003)
 g.box(0,-.007,.188,1.227,.004,.004,brass)
 for(let j=-12;j<=20;j++){
  let q=j%7;if(q<0)q+=7
  let x=(j-3.5)*.037
  if(j<0||j>7)g.box(x,.008,.036,.0361,.031,.241,ivor,.0017)
  else{
   g.actor('keyTop'+j,'ivoryKey',x,0,-.072)
   let u=-.045
   g.box(x,.068,-.085,.003,.009,.004,brass)
  }
  if(q!==2&&q!==6){
   g.box(x+.0185,.037,-.017,.021,.039,.145,bakelite,.0023)
   g.box(x+.0185,.041,.053,.018,.024,.009,ink,.002)
  }
 }
 g.push(-.126,.163,-.136,-.087,-.362)
 g.box(0,.091,0,.147,.2,.008,paper)
 g.print(0,.092,.0043,.141,.192,P.songbook)
 g.pop()
 for(let i=0;i<6;i++){
  let x=.136+.014*i
  g.box(x,.14,-.164,.097,.028,.051,paper,.001)
 }
 g.light(-.244,.269,.348,0xffdaa1,.279,.198,.421)
 g.light(.293,.381,-.041,0xb4e1ff,.146,.142,.821)
 g.light(-.134,.249,-.263,0xffab55,.121,.078,.517)
 g.pop()
}
instrumentParts.ivoryKey=g=>{
 g.box(0,.008,.108,.0362,.031,.241,ivor,.00172,2)
 g.box(0,-.001,.23,.034,.022,.002,ivor,.00041)
}
instruments.keyboard={build:musicKeys,density:327,width:1536,macro:true,reflections:false,fog:[.016,.013,.013,.035],amb:[.056,.044,.028]}
