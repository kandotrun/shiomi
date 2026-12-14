import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {plant,bowl} from './house.js'
import {earth,stucco,mortar,ash,wet,tar,plank,post,brick,bone,skyline,sash,tile,sod,navy,salmon,skyLights,facade,canopy,rooftop,ac,aerial,shopfront,power,drops,stack,scooter} from './town.js'
// A flooded shopping street. The only dry way to the exchange is one lap
// along the stepped eaves. The closed shop on the return leg is the same shop.
const russet=M(14,[1.921,1.847,1.911],1.72,.34,.03),floor=M(16,0xb0aba0,.961,.273,.13)
const stoveBlue=M(1,0x344f5b,.491,.197,.331)
function general(g,x,y,z,a,n=0){
 g.push(x,y,z,a).detail(17)
 g.block(0,0,1.316,.421,1.797)
 for(let k of [-1,1])g.box(.607*k,.894,0,.056,1.789,.392,bark)
 g.box(0,.917,-.167,1.191,1.713,.043,post)
 for(let i=0;i<5;i++){
  let y=.294+i*.368
  g.box(0,y,0,1.266,.031,.394,wood,.005)
  g.box(0,y,.184,1.266,.037,.02,cream)
  let u=g.rng()
  for(let j=0;j<7;j++){
   let x=.158*(j-3)+g.rng(-.009,.009),m=[red,gun,green,stoveBlue,ivory,ochre][(n+Math.floor(j/3)+i)%6]
   if(j&&g.rng()<.107)continue
   let h=g.rng(.17,.294)
   if((n+i)%2===0){
    let r=g.rng(.047,.069)
    g.lathe(x,y+.017,.07,[[0,0],[r*.894,0],[r,.018],[r,h*.573],[r*.841,h*.629],[r*.46,h*.707],[r*.41,h],[0,h]],m,9)
    g.cyl(x,y+h+.017,.07,.032,.023,brass,9)
    g.cyl(x,y+.279*h,.07,r+.001,.377*h,paper,9,0,0)
    g.cyl(x,y+.347*h,.07,r+.003,.057*h,m,9,0,0)
   }else{
    g.box(x,y+.018+h/2,.06,.136,h,.167,m)
    g.print(x,y+.018+h*.574,.146,.13,.09,j<4?P.palette:P.boxLetter)
    g.box(x,y+.042,.147,.138,.022,.008,ivory)
   }
  }
 }
 g.pop()
}
export function fan(g,x,y,z,a=0){
 g.push(x,y,z,a)
 g.cyl(0,.038,0,.166,.055,cream,18,.008)
 g.cyl(0,.283,0,.025,.454,green,12)
 g.box(0,.469,0,.136,.121,.161,green,.019)
 g.push(0,.493,.113,0,half)
 g.ring(0,0,0,.184,.012,cream,30)
 for(let j=0;j<3;j++)g.push(0,0,0,j*TAU/3).push(0,0,.099,-.22)
  .ball(0,0,0,.057,.011,.088,marine,11,5).pop().pop()
 for(let j=0;j<21;j++)g.push(0,.007,0,j*TAU/21).rod([0,.05,.027],[0,.015,.18],.002,cream,5).pop()
 g.cyl(0,.047,0,.043,.039,cream,18,.007)
 g.ring(0,.067,0,.033,.004,stoveBlue,24)
 g.pop().pop()
}
import {manualSwitch} from './instruments.js'
function soda(g,x,y,z,hue=0){
 g.push(x,y,z).detail(12)
 const amber=M(1,[.795,.297,.092],.113,.117,.322)
 g.lathe(0,0,0,[[0,0],[.032,0],[.034,.017],[.034,.163],[.031,.179],[.013,.208],[.012,.261],[0,.265]],hue?glass:amber,14)
 g.cyl(0,.263,0,.016,.016,brass,12,.003)
 g.cyl(0,.108,0,.035,.073,paper,14)
 g.cyl(0,.138,0,.0356,.008,hue?blue:red,14)
 g.box(0,.105,.035,.026,.027,.003,hue?blue:red)
 g.pop()
}
function hangingRack(g,x,y,z,a){
 const r=g.rng
 g.push(x,y,z,a).detail(11)
 for(let k=0;k<6;k++){
  let length=r(.323,.992),dx=k*.17-.435
  g.rod([dx,0,0],[dx,-length,.01],.002,ink,5)
  for(let i=0;i<4;i++){
   g.push(dx,-length+i*.113,.012,-.14+r(-.17,.188),-.071,r(-.149,.179))
   g.box(0,0,0,.157,.171,.02,[blue,red,fire,green][(k+i)%4],.009)
   g.print(0,-.021,.011,.146,.111,[P.palette,P.sweets,P.boxLetter,P.produce][(k+i)%4])
   g.box(0,.067,.008,.156,.006,.006,ivory)
   g.pop()
  }
 }
 g.pop()
}
function shopDress(g,cold){
 const r=g.rng
 g.push(-2.454,0,.138)
 for(let k=0;k<2;k++)g.box(.7*k,.367,.013,.022,.711,.086,zinc)
 poster(g,-.227,1.341,.018,.373,.488,P.tonic,.029)
 poster(g,.28,1.358,.021,.293,.399,P.schedule,-.071)
 g.box(-.021,1.079,.053,1.047,.036,.109,bark)
 g.pop()
 g.push(-2.238,.881,1.262)
 g.push(.871,0,.011,-.971,-.29)
 poster(g,0,.139,0,.134,.091,P.mother,.017)
 g.pop()
 for(let k=0;k<7;k++){
  let x=-.961+(k%2)*.063,z=-.257+.073*(k>>1)
  soda(g,x,0,z,k%3)
 }
 for(let j=0;j<8;j++){
  let m=j>5?brass:copper
  g.cyl(.131+r(-.111,.112),.001+r(.0005,.004),.239+r(-.046,.061),.017,.004,m,16)
 }
 g.cyl(.031,.071,-.101,.041,.136,cream,16,.003)
 for(let i=0;i<6;i++)g.rod([.021,.014,-.109],[.031+r(-.068,.068),r(.151,.246),-.101+r(-.065,.065)],.005,i<2?blue:red,6)
 g.pop()
 g.push(2.298,.881,1.22)
 for(let k=0;k<8;k++)soda(g,.31+.098*(k%4),0,.292-.099*(k>>2),k%2)
 stack(g,-.638,.003,.152,.459,.329,.238,-.086,P.produce)
 g.pop()
 g.push(2.469,1.237,.185)
 poster(g,-.729,.265,.078,.178,.449,P.junior,.038)
 poster(g,.489,.309,.064,.293,.428,P.summerAd,-.109)
 g.pop()
 // Sunlit hooks where the packets of cheap candy would twist in the draught.
 hangingRack(g,2.631,2.451,7.46,PI)
 g.push(-2.854,1.273,7.618,PI)
 poster(g,.037,.752,.012,.474,.62,P.ice,-.024)
 g.pop()
 // The three bottles are gone when the shop opens. The family photo
 // has been put back on the counter, clear of the hinged lid.
 if(!cold){
  g.push(-2.638,.8176,6.541,half)
  photo(g,.128,0,-.076,P.mother,.171,.22)
  for(let j=0;j<3;j++)soda(g,.36+.094*j,0,-.081)
  g.pop()
 }
 g.push(-1.55,0,6.875,.196)
 g.box(0,.189,0,.469,.326,.432,walnut,.017)
 g.box(0,.361,0,.491,.048,.449,enamel,.009)
 g.cyl(0,.402,0,.174,.036,cream,22,.007)
 for(let j=0;j<7;j++){
  g.push(0,.449,0,j*TAU/7)
  g.ball(0,0,.113,.051,.048,.047,M(17,0xf07d19,.181,.711),11,6)
  g.pop()
 }
 g.ball(0,.489,0,.051,.048,.047,M(17,0xdd750c,.171,.648),11,6)
 g.block(0,0,.531,.47,.511);g.pop()
 g.push(.009,.0031,7.213,PI)
 g.plane(0,0,.129,1.881,.79,M(17,0x834635,.467,.931),X,back)
 for(let j of [-1,1])g.box(0,0,.129+.347*j,1.86,.007,.018,bone)
 g.pop()
 g.push(0,.006,9.136)
 for(let k=0;k<6;k++){
  let a=k/6
  g.push(.178*k-.053,0,.622*k-3.116,.313+.169*sin(3*k))
  g.print((k%2)*.118,.002,0,.129,.224,P.boot,X,back)
  g.pop()
 }
 g.pop()
}
function store(g,cold=false){
 const width=7.6
 let L=width/2,D=7.934,H=3.325
 threshold(g,-L,L,H,false,earth,post)
 g.actor('hatch','shutter',0,0,.011)
 g.box(0,-.153,D/2,width,.303,D,earth)
 g.plane(0,0,D/2,width,D,floor,X,back)
 g.floor(0,D/2,width,D,0,'hard')
 g.box(0,H,D/2,width,.196,D,russet)
 g.box(0,3.447,D/2,8.541,.139,D+.191,tar)
 for(let k of [-1,1]){
  g.push(L*k,0,D/2,-k*half)
  g.box(0,H*.5,-.032,D,H,.148,stucco)
  g.block(0,0,D,.132,H)
  g.box(0,.45,.062,D,.908,.072,russet)
  for(let j=0;j<4;j++)g.box(-D/2+.052+j*2.554,H*.5,.119,.142,H,.169,post)
  g.box(0,2.637,.126,D,.134,.17,post)
  for(let i=0;i<3;i++)g.box(0,.13+.412*i,.103,D,.052,.045,bark)
  for(let i of [1,2])general(g,-3.136+i*1.439,0,.351,0,k<0?i:i+1)
  g.pop()
  g.box(L*k*.676,1.571,D,2.402,3.14,.124,post)
  g.block(L*k*.676,D,2.413,.16,H)
  g.box(L*k*.703,1.817,D-.073,2.136,1.873,.076,ink)
  facade(g,L*k*.669,1.718,D+.074,2.116,1.764,0,.37,3,post)
  g.push(k*2.56,1.687,D-.117,PI)
  facade(g,0,0,0,1.974,1.61,0,.639,3,post)
  g.pop()
  g.box(k*1.347,1.583,D-.085,.129,3.126,.231,bark)
 }
 g.box(0,2.909,D,2.771,.783,.224,brick)
 g.box(0,.036,D,3.177,.062,.235,sash)
 for(let i=0;i<6;i++){
  g.box(0,3.158,.291+1.466*i,7.528,.171,.162,post)
 }
 g.push(0,2.916,D-.123,PI)
 marking(g,1.341,.437,P.closedShop,bark)
 g.pop()
 canopy(g,.01,2.972,D+.118,7.789,1.026,0,navy,18)
 g.box(.0,3.736,D+.021,5.73,1.302,.146,gun)
 g.print(.0,3.766,D+.099,5.685,1.269,P.store,X,Y,.191)
 for(let x of [-2.47,2.47])g.box(x,3.751,D-.124,.087,1.472,.122,zinc)
 for(let i=0;i<2;i++){
  g.push(-2.253+i*4.412,0,1.26,PI)
  g.box(0,.42,0,2.106,.839,.776,russet,.016)
  g.box(0,.843,0,2.122,.073,.817,wood,.011)
  g.block(0,.0,2.237,.819,.88)
  if(!i){
   g.push(-.523,.881,-.012,-.047)
   phone(g)
   g.item('phone',0,.136,0,.242,2.251)
   g.pop()
   book(g,.352,.881,-.086,.395,.028,.383,marine,.13,true)
   g.print(.352,.913,-.061,.168,.221,P.deliveryList,X,back)
   g.item('orders',.335,.93,-.096,.201)
   deskLamp(g,-.016,.881,.193,PI-.246)
  }else{
   g.push(.299,.882,-.141,.087)
   g.box(0,.136,0,.32,.268,.363,cream,.017)
   g.box(0,.156,-.189,.296,.127,.028,ink,.004)
   for(let i=0;i<7;i++)g.box(0,.111+i*.015,-.209,.267,.005,.016,brass)
   g.pop()
   fan(g,-.384,.881,0,PI-.211)
   g.item('fan',-.376,1.191,0,.338)
  }
  g.pop()
 }
 g.push(-2.248,0,.112)
 g.print(-.112,1.993,.012,1.31,.524,P.palette,X,Y,.179)
 g.box(.633,1.602,.056,.314,.437,.133,russet,.016)
 dial(g,.636,1.618,.139,.127,brass)
 g.item('clock',.633,1.618,.211,.156,2.536)
 g.pop()
 g.push(2.173,0,.162)
 poster(g,.132,1.611,.059,.498,.751,P.brochure,.053)
 g.item('fair',.132,1.611,.067,.292,2.111)
 g.pop()
 g.push(-2.638,0,6.541,half)
 if(cold){
  // Open well, with an insulated right half, only for the return visit.
  g.box(0,.249,0,1.247,.49,.959,cream,.025)
  g.box(-.309,.598,0,.626,.289,.959,cream,.021)
  for(const k of [-1,1])g.box(.298,.601,.446*k,.641,.287,.067,cream,.012)
  g.box(.583,.611,0,.08,.269,.854,cream,.016)
 }else g.box(0,.372,0,1.247,.736,.959,cream,.032)
 g.block(0,0,1.286,1,.893)
 for(let j of cold?[-1]:[-1,1]){
  g.box(.312*j,.771,0,.598,.093,.921,zinc,.033)
  g.box(.312*j,.821,.316,.293,.043,.051,ivory,.013)
 }
 g.print(0,.41,.485,.953,.316,P.sweets)
 g.item('ice',0,.551,.431,.391)
 g.pop()
 g.push(2.752,0,5.86,-half)
 for(let k=0;k<4;k++)stack(g,-.717+k*.367,0,0,.364,.414,.282,.024*k,P.produce)
 for(let k=0;k<2;k++)stack(g,.296-k*.433,.283,0,.414,.471,.281,-.027,P.produce)
 g.block(-.154,0,1.691,.49,.622)
 g.item('box',0,.411,.02,.31)
 g.pop()
 g.push(-1.034,2.054,D-.061,PI)
 g.tube([[0,.66,0],[0,.174,0],[.011,-.034,.01],[.018,-.127,.016]],.0021,ink,5)
 g.lathe(0,.167,0,[[.069,.015],[.071,.054],[.054,.083],[.021,.107],[0,.107]],stoveBlue,22)
 g.box(.018,-.154,.016,.046,.159,.004,paper)
 g.item('bell',0,.058,0,.133)
 g.pop()
 strip(g,-.576,2.872,2.472,1.821,.129,0xf9e9ba,2.932)
 strip(g,1.241,2.911,5.739,1.416,0,0x9de1f7,1.635)
 g.light(-2.439,1.383,1.544,0xffab58,.391,.157)
 g.light(.12,1.908,7.59,0xffb966,5.418,[.786,.361,.229])
 shopDress(g,cold)
 g.tag('isobe',0,3.93,7.611,D)
 g.pin('till',.21,0,2.847)
 g.safe(0,0,2.516,-1.673,.98,1.251,2.451)
}
function neighbourhood(g){
 const ground=-4.8,D=42
 g.plane(0,ground,D*.5,41.513,D,wet,X,back)
 g.push().detail(6)
 for(let k of [-1,1]){
  let x=k*2.968
  g.box(x,ground+.054,D*.5,.76,.117,D,mortar)
  g.box(k*2.521,ground+.041,D*.5,.042,.014,D,cream)
  for(let j=0;j<6;j++){
   let z=5.752+j*5.321
   g.box(0,ground+.011,z,.117,.013,2.36,ivory)
   let w=4.967,h=g.rng(5.7,7.7),u=i=>k*(i+.5*w)
   let m=k>0?[P.photoShop,P.sweets,null,P.cigs,null,P.store][j]:[P.pawn,null,P.palette,P.produce,null,P.cigs][j]
   let l=k===1?6.823:9.972
   g.box(u(l+1.7),ground+h/2,z,3.41,h,w+.191,stucco)
   shopfront(g,k*(l+1.663),ground,z,w,h,-k*half,(k+4+j)%4,m)
   rooftop(g,k*(l+3.31),ground+h,z,w,3.47,g.rng(.69,1.233),-k*half,j===3)
   let al=k* (l+3.341)
   if(j%2===0)aerial(g,al,ground+h+.781,z,2.303,g.rng(-1,1))
   if(j%3===0){
    g.push(k*(l+1.35),ground+4.131,z-1.78,-k*half)
    g.box(0,0,.791,.152,2.672,.79,red)
    g.print(.081,0,.791,.781,2.661,P.highStreet,back,Y,.479)
    g.print(-.081,0,.791,.781,2.661,P.highStreet,Z,Y,.479)
    g.pop()
   }
  }
  for(let j=0;j<9;j++){
   let l=k* (k>0?16.263:19.362),z=3.649+j*4.731,h=g.rng(5.22,12.537),w=g.rng(4.217,5.701)
   g.box(l,ground+h*.5,z,5.931,h,w, [skyline,stucco,brick,mortar][j%4])
   rooftop(g,l,ground+h,z,w,5.933,g.rng(.86,1.617),half,false)
   facade(g,l-k*3.008,ground+h-1.863,z,w*.784,1.577,-k*half,g.rng()<.372,4)
   if(j%3===1){
    g.cyl(l,ground+h+2.197,z,1.001,1.974,earth,15)
    g.cyl(l,ground+h+3.191,z,1.08,.117,hull,17)
   }
  }
 }
 g.pop()
 g.push().detail(10)
 for(let j=0;j<2;j++){
  const X=j?1.691:-3.638,H=j?15.127:13.984
  let list=j?[13.489,25.718,39.421]:[9.123,21.83,37.328]
  for(let z of list)power(g,X,ground,z,H,0,z>35)
  drops(g,list.map(z=>[X,ground+H-.03,z]),1.311,j?5:4)
 }
 g.pop()
 for(let j=0;j<5;j++){
  let z=12.927+j*3.147
  g.box(2.174,ground+.471,z,.131,.917,.109,gun)
  g.rod([2.174,ground+.831,z],[2.174,ground+.831,z+3.21],.044,rail,7)
 }
 scooter(g,.518,ground,17.53,-1.73)
 g.light(1.671,ground+2.862,16.637,0xff8636,4.671,.493)
 g.push(-4.716,ground,21.616,half)
 canopy(g,0,2.432,0,3.619,.98,0,salmon,11)
 g.print(.382,2.963,.104,2.163,.633,P.sweets)
 g.box(0,2.979,.013,2.223,.701,.137,post)
 for(let n=0;n<5;n++)stack(g,n*.582-1.281,.217,.847,.561,.462,.384,g.rng(-.17,.146))
 g.pop()
 // Concrete jetty, a distant beacon and low warehouses at the river mouth.
 g.push().detail(4)
 for(let i of [-1,1])for(let j=0;j<4;j++){
  let x=i*(6.711+j*4.58)
  let h=g.rng(.933,4.717),z=36.86+g.rng(-1,2.71)
  g.box(x,ground+.5*h,z,4.322,h,6.061,mortar)
  facade(g,x,ground+h-.478,z-3.05,3.433,.626,PI,g.rng()>.5)
  rooftop(g,x,ground+h,z,4.31,6.212,.75,0,false)
 }
 let a=-.61
 g.cyl(a,-1.7,41.6,.447,5.393,cream,11)
 for(let y of [-2,-.31])g.cyl(a,y,41.6,.46,.964,red,11)
 g.pin('beacon',a,1.446,41.6)
 g.cyl(a,1.033,41.6,.633,.152,hull,11)
 g.cyl(a,1.446,41.6,.343,.698,lamp(0xff5021,3.6),9)
 g.glow(a,1.521,41.343,0xff4517,2.06,.61,1)
 g.pop()
}

// Pitched roofs and extensions of the shop. The tiled ridges are outside
// the runnable strip so a player can read the landing from its entire silhouette.
function roof(g,x,y,z,w,d,sign=0,slope=false){
 let h=y+4.776
 g.push(x,y,z)
 const facadeMat=[stucco,brick,earth,tint(stucco,0xd7e7ed),tint(earth,0xeac9a3)][Math.abs(Math.round(x*.729+z*.915))%5]
 g.box(0,-h/2-.046,0,w-.13,h-.08,d-.127,facadeMat)
 // A separate salt line, foundation, cornices, conduit and rain-dark concrete.
 for(let y of [-.209,2.93-h]){
  g.box(0,y,0,w+.012,.116,d+.024,y<-.6?mortar:sash)
 }
 for(let k of [-1,1]){
  g.box(k*(w*.5-.116),-h*.55,0,.171,h*.882,d-.037,mortar)
  g.box(0,-h*.5,k*(d*.5-.032),w-.351,h-.247,.059,tint(facadeMat,0xe3ded8))
 }
 g.box(0,-.11,0,w,.204,d,earth)
 g.box(0,-.135,0,w+.081,.167,d+.094,ash)
 let m=slope?M(5,[1.083,.991,1.133],1.482,.347,.351):M(9,[.761,.79,.87],1.872,.446,.18)
 g.plane(0,0,0,w,d,m,X,back)
 g.block(0,0,w,d,h,-h,'climb')
 g.floor(0,0,w,d,0,slope?'rim':'hard')
 if(slope){
  for(let j=0;j<w/.646;j++){
   let q=-w/2+.19+.646*j
   g.box(q,.011,0,.043,.026,d,marine,.005)
  }
 }else{
  for(let j=0;j<3;j++)g.box(0,.002,d*(j-1)/3,w,.004,.013,gun)
 }
 let k=-Math.sign(x)
 if(sign){
  g.push((w/2-.036)*k,-1.883,0,k*half)
  facade(g,0,0,0,d*.692,1.701,0,g.rng()<.73,4,post)
  for(let q of [-1,1]){
   g.cyl(q*d*.448,-1.25,.11,.061,h-.66,ash,8)
   g.box(q*d*.448,-.371,.086,.251,.09,.329,zinc)
  }
  g.pop()
 }
 if(slope||sign>0){
  g.push(0,-1.31,d*.5-.007,0,0,0,[1,1,.417])
  facade(g,0,0,0,w*.679,1.457,0,sign>0,3,post)
  g.pop()
  g.push(0,-1.349,-d*.5+.007,PI,0,0,[1,1,.417])
  facade(g,0,0,0,w*.571,1.314,0,sign!==0,3,post)
  g.pop()
 }
 g.pop()
}
function walkRoof(g,returning=false){
 const R=g.rng
 // Delivery platform.
 g.box(.745,-2.463,7.55,8.66,4.792,7.944,mortar)
 g.box(-.023,-.112,9.752,8.971,.218,3.636,ash)
 g.plane(0,.003,9.752,8.873,3.632,wet,X,back)
 g.block(0,9.75,8.889,3.6,4.41,-4.41,'climb')
 g.floor(0,9.751,8.881,3.664,0,'wet')
 g.safe(-.32,0,9.699,4.923,1.455,10.026,1.838)
 if(!returning)g.lesson(0,9.889,5.69,3.16,'左の屋根へ　　<kbd>Space</kbd> つかまる')
 g.push(1.083,0,11.481,PI)
 rails(g,0,0,0,4.039,0,.969,'rail',sash)
 g.push(.142,.663,.082)
 marking(g,.824,.278,P.mud,ash)
 g.pop().pop()
 for(let k of [-1,1]){
  g.push(-2.781+k*.833,0,11.47,PI)
  g.cyl(0,.583,0,.057,1.167,rail,9)
  g.box(0,.938,0,.141,.083,.139,cream)
  g.pop()
 }
 g.push(-3.173,.006,8.544,0)
 scooter(g,0,0,.032,.039)
 g.block(0,.058,1.768,.601,1.141)
 g.item('bike',-.504,.813,.073,.364)
 g.pop()
 g.push(2.251,0,8.147)
 plant(g,-.216,.004,.19,.189,22)
 plant(g,.361,.002,.277,.124,15)
 g.block(.021,.233,1.217,.452,.68)
 g.pop()
 // The first drain leads to a narrow gap between two buildings.
 roof(g,5.383,1.245,9.903,4.33,4.672,1,true)
 edge(g,3.23,1.245,10.067,2.846,half)
 edge(g,5.052,1.245,12.23,2.582,PI)
 if(returning)g.safe(4.886,1.245,10.28,0,.538,8.406,1.373)
 else g.safe(4.886,1.245,10.28,5.423,1.584,17.211,1.373)
 if(!returning)g.lesson(5.171,10.528,4.347,3.506,'助走をつけて、向こうのひさしへ')
 if(!returning)arrow(g,5.07,1.245,11.118,PI)
 ac(g,6.664,1.257,8.674,-1.349)
 g.block(6.685,8.719,.714,1.011,.758,1.216)
 g.push(3.82,1.251,8.008,0)
 g.box(0,.54,0,1.191,1.071,.116,green)
 g.print(0,.657,.061,.949,.644,P.relay)
 g.pop()
 g.block(3.8,8.009,1.21,.161,1.082,1.232)
 for(let i=0;i<2;i++)g.box(7.411,1.253+i*.203,10.112,.131,.137,4.283,green)
 g.block(7.446,10.11,.134,4.211,.512,1.21,'rail')
 g.light(6.895,3.091,12.826,0xf17841,1.17,.381)
 roof(g,5.448,1.041,17.03,4.9,5.243,1)
 if(returning)g.safe(5.307,1.041,16.38,5.06,2.464,9.955,1.398)
 else g.safe(5.307,1.041,16.38,5.457,1.657,22.867,2.209)
 edge(g,5.208,1.041,14.427,3.281)
 rails(g,5.373,1.041,17.133,4.337,PI,.876,'vault',ash)
 ac(g,7.241,1.046,18.559,-1.421,1.231,true)
 g.block(7.215,18.651,.779,1.361,.94,1.041)
 rails(g,3.188,1.041,17.21,4.716,half,.899,'rail',ash)
 edge(g,5.33,1.041,19.641,2.884,PI)
 g.push(3.26,1.041,16.112,half)
 panel(g,0,.63,0,.618,.677,.084,green)
 g.print(0,.606,.049,.541,.64,P.brochure)
 g.item('poster',0,.68,.112,.281)
 g.pop()
 roof(g,5.419,.916,24.366,5.076,5.76,1,true)
 if(returning)g.safe(5.351,.916,23.537,4.68,1.907,12.484,2.15)
 else g.safe(5.351,.916,23.537,5.566,2.58,29.112,2.15)
 edge(g,5.411,.916,21.488,2.84)
 ac(g,3.433,.928,25.476,.802,.944)
 g.block(3.433,25.476,1.14,.748,.696,.916)
 g.push(6.327,.916,25.967,PI)
 stack(g,.046,.004,0,.577,.56,.44,-.027,P.produce)
 g.block(.046,0,.581,.56,.44)
 g.pop()
 roof(g,5.373,2.291,29.411,4.911,4.732,1)
 g.safe(5.347,2.291,29.12,-1.307,2.481,29.411,1.854)
 edge(g,5.21,2.291,27.054,3.54)
 edge(g,2.946,2.291,29.42,2.914,half)
 g.print(5.282,1.739,27.031,.601,.601,P.towards,left,Y,.271)
 arrow(g,4.431,2.294,29.37,half,.972)
 g.cyl(6.772,2.867,30.148,.41,1.147,hull,18,.016)
 g.block(6.772,30.148,.856,.841,1.142,2.291)
 aerial(g,6.772,3.46,30.148,2.041)
 rails(g,5.347,2.291,31.572,4.484,0,.862,'rail',zinc)
 // A hotel sign sags into the line between two roofs.
 roof(g,-1.422,2.171,29.422,4.673,5.639,1,true)
 g.safe(-1.433,2.171,29.125,-8.172,1.977,29.346,1.929)
 edge(g,.889,2.171,29.456,3.057,half)
 shutter(g,-1.685,2.171,29.266,4.371,2.395,1.191,half)
 edge(g,-3.751,2.171,29.4,3.079,half)
 rails(g,-1.433,2.171,32.008,4.339,0,.93,'rail',zinc)
 g.push(-1.656,4.033,29.263,half)
 g.box(0,0,.116,4.119,.919,.094,post)
 g.print(0,0,.171,4.033,.891,P.pawn,X,Y,.643)
 g.pop()
 g.lesson(-.744,29.369,3.139,5.54,'看板の下を、かがんで進む　　<kbd>C</kbd>')
 g.light(-.118,4.863,29.377,0xffab56,2.733,.244)
 roof(g,-8.811,1.653,29.402,5.712,5.048,-1)
 g.safe(-8.504,1.653,29.283,-8.664,2.361,21.2,2.371)
 edge(g,-5.98,1.653,29.536,3.761,-half)
 edge(g,-8.816,1.653,26.886,3.727)
 arrow(g,-8.531,1.653,28.377)
 rails(g,-8.816,1.653,31.763,5.411,0,.89,'rail',zinc)
 ac(g,-10.879,1.657,28.668,1.361,1.548,true)
 g.block(-10.882,28.644,.966,1.771,1.171,1.653)
 g.push(-10.659,1.653,30.482)
 aerial(g,0,.007,0,2.279,.458)
 g.cyl(0,.428,0,.068,.851,rust,12);g.block(0,0,.19,.19,2.427)
 g.pop()
 // A run across a row of shops on the west side.
 roof(g,-8.846,1.798,21.667,5.636,6.282,1)
 edge(g,-8.879,1.798,24.806,3.128)
 g.safe(-8.543,1.798,22.638,-8.94,3.241,17.74,2.162)
 rails(g,-6.17,1.798,21.816,5.678,half,.941,'rail',steelTone())
 rails(g,-8.888,1.798,21.511,5.509,0,.836,'vault',faded)
 ac(g,-10.974,1.803,20.221,1.451,1.119,true)
 g.block(-10.974,20.221,.721,1.12,.816,1.798)
 roof(g,-8.714,3.113,16.864,5.635,3.717,-1,true)
 edge(g,-8.816,3.114,18.708,3.903)
 edge(g,-8.816,3.114,15.011,3.239)
 g.safe(-8.897,3.113,17.138,-8.832,2.619,10.346,1.773)
 g.print(-8.799,2.514,18.753,.632,.633,P.towards,X,Y,.244)
 g.light(-9.248,3.594,19.611,0xfbbc8f,3.49,.232)
 g.push(-6.26,3.113,17.911,0)
 g.cyl(0,1.191,0,.078,2.386,gun,12)
 g.tube([[0,.246,0],[0,.09,.002],[-.029,.043,-.112],[-.02,.038,-1.327],[-.082,.047,-2.772],[-.057,-.02,-2.949],[-.07,-.581,-3.227]],.043,ink,7)
 g.block(0,0,.203,.22,2.441)
 g.pop()
 // Call box welded onto the repairman's workbench.
 roof(g,-8.42,2.607,10.381,5.673,5.361,1)
 edge(g,-8.712,2.607,13.047,3.824)
 edge(g,-5.609,2.607,10.229,2.44,half)
 g.safe(-8.42,2.607,10.897,-8.851,3.631,8.46,2.161)
 g.push(-8.793,2.607,8.239)
 g.box(0,1.699,0,4.712,3.312,.156,green)
 g.block(0,0,4.79,.225,3.441)
 g.box(0,3.441,.873,4.94,.145,2.308,gun)
 strip(g,.14,3.328,1.22,1.721,0,0xffb955,4.413)
 for(let i of [-1,1]){
  g.cyl(2.284*i,1.713,1.411,.048,3.432,gun,9)
  g.block(2.284*i,1.411,.133,.133,3.5)
 }
 g.push(0,2.469,.138);marking(g,1.116,.416,P.relay);g.pop()
 g.push(0,1.213,.361);manualSwitch(g);g.pop()
 g.item('links',0,1.185,.393,.518)
 for(let i of [-1,1]){
  let x=.793*i
  bundle(g,[[x,3.338,.121],[x,2.727,.138],[x,1.718,.162],[x,1.48,.204],[i*.647,1.347,.201],[i*.361,1.31,.212]],4,.017,[ink,rail,copper,gun])
  g.light(.348*i,1.349,.37,i>0?0xff7821:0x69eaff,.089,.041)
  poster(g,i*1.361,1.281,.122,.372,.491,i>0?P.ledger:P.deliveryList,.034*i)
 }
 g.item('memo',-1.368,1.313,.131,.314)
 desk(g,1.395,.731,.467,1.182,.642,ash)
 book(g,1.401,.736,.543,.26,.04,.304,ochre,.021,true)
 g.item('linebook',1.4,.807,.541,.191)
 g.pop()
 arrow(g,-6.504,2.609,10.689,-half)
 g.lesson(-7.276,11.01,2.512,3.357,'下の通りへ着地できる')
 g.block(0,42.615,44,.61,22,-6)
 for(let i of [-1,1])g.block(i*15.821,21,.331,43,23,-5)
}
function steelTone(){return sash}
// On the way back the shop is where it has always been. Keep the vault,
// the air conditioners and the gaps exact, down to the landing edge.
export function morningStreet(g){
 skyLights(g,.244,5.186,.243,.782,0xffbf7d)
 store(g,true)
 neighbourhood(g)
 walkRoof(g,true)
}
export function coastShop(g){
 skyLights(g,.096,4.214,.222,.612)
 store(g)
 neighbourhood(g)
 walkRoof(g)
}
