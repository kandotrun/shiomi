import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
const sage=M(1,0xbacf97,.45,.26,.17), linen=M(12,[.942,.873,.785],1.372,.65)
const shoji=M(18,[1.18,1.28,1.39],1.3,.64,0,.171)
const tableTop=M(32+P.flowers,0xffedda,.626,.48),redware=M(1,0x9f3f21,.38,.16,.35)
export function bowl(g,x,y,z,r=.072,m=enamel,full=false,pattern=true){
 g.push(x,y,z).detail(49)
 g.lathe(0,0,0,[[.481*r,0],[.48*r,r*.17],[.61*r,r*.24],[.89*r,r*.579],[r,r*.91],[r*.946,r*.91],[r*.85,r*.58],[r*.49,r*.28],[0,r*.259]],m,22)
 g.ring(0,r*.9,0,r*.975,r*.025,pattern?blue:brass,22,4)
 if(full)g.cyl(0,.72*r,0,.88*r,.002,M(0,0x924518,.25,.19),22)
 if(pattern){
  g.ring(0,r*.795,0,r*.966,r*.019,blue,22,4)
  for(let j=0;j<11;j++)g.push(0,0,0,j*TAU/11).ball(0,r*.62,r*.907,r*.074,r*.082,r*.029,blue,6,3).pop()
 }
 g.pop()
}
export function plant(g,x,y,z,r=.095,n=17,hang=0){
 g.push(x,y,z).detail(19)
 g.lathe(0,0,0,[[r*.7,0],[r,r*1.39],[r*1.06,r*1.43],[r*1.06,r*1.66],[r*.92,r*1.66]],bark,14)
 g.cyl(0,r*1.49,0,.922*r,.017,ink,13)
 let rnd=g.rng||rand(8)
 for(let i=0;i<n;i++){
  let a=i*2.401,b=rnd(.29,1.51),h=r*(1.34+rnd(.58,2.25)),v=rnd(.71,1.19)
  let p=[r*b*sin(a),h,r*b*cos(a)]
  g.rod([0,r*1.44,0],p,.003,green,4)
  g.push(...p,a,rnd(-1.4,.58),rnd(-1.93,1.36)).print(0,0,0,r*v,r*1.65*v,decal(P.leaf,.66,.05)).pop()
 }
 for(let i=0;i<hang;i++){
  let d=rnd(-1.15,1.15)*r,e=rnd(.92,1.3)*r,l=rnd(3,9)*r
  g.tube([[0,r*1.56,0],[d,r*1.89,e*1.24],[d,r*1.64,e*2],[d,.28*r,e*2.84],[d,-l,r*3.22]],.003,green,4)
  for(let j=0;j<l/.066;j++)g.push(d+sin(j)*.039,-l+.066*j,r*3.18+j*.001,j,-.561,j*2).print(0,0,0,r*.845,r*1.24,P.leaf).pop()
 }
 g.pop()
}
export function dining(g,x,z,a=-.061){
 g.push(x,0,z,a)
 const w=1.619,d=.892,h=.743
 g.block(0,0,w,d,h)
 for(let i of [-1,1])for(let j of [-1,1]){
  g.beam([i*.668,.004,j*.346],[i*.633,h,j*.316],.061,.061,walnut,.006)
  g.box(i*.645,h-.113,j*.031,.042,.158,.586,wood)
 }
 g.box(0,h-.049,0,w,.079,d,wood,.016)
 g.plane(0,h,0,w,d,tableTop,X,back)
 for(let i=0;i<4;i++){
  let W=(i%2?d:w)+.027,D=i%2?w:d
  g.push(0,0,0,i*half)
  g.grid(44,6,W,.196,tableTop,(u,v)=>{
   let l=u*W,P=sin(37*l+.72*v),q=.86*cos(37*l+.72*v)
   return [(u-.5)*W,h-.216*(1-v)+.005*P*(1-v),D*.5+.004+(1-v)*(.012+.012*P),-q,0,1,l,v*.197-.197]
  })
  g.pop()
 }
 for(let j of [-1,1]){
  g.push(.15,h+.001,j*.231,j===1?0:PI)
  bowl(g,-.117,0,0,.083,enamel,false)
  bowl(g,.069,0,-.031,.069,redware,true,false)
  if(g.id==='table58'){
   // The daughter learned from the left-handed father. Their broad
   // lacquered grips rest to the left, opposite the new place at the end.
   g.box(-.059,.008,.096,.038,.015,.054,enamel,.005)
   for(const l of [0,.016]){
    g.push(.153,.006,.089+l,0,0,half-.078)
    g.lathe(0,0,0,[[.0014,0],[.0027,.055],[.0037,.158],[.004,.227],[.003,.231],[0,.231]],j===1?blue:redware,14)
    for(let k=0;k<3;k++)g.cyl(0,.181+.005*k,0,.0041,.002,k===0?brass:ivory,14)
    g.pop()
   }
  }else{
   g.box(.125,.008,.096,.038,.015,.054,enamel,.005)
   for(let l of [0,.014])g.rod([-.082,.005,.102+l,.0021],[.151,.02,.099+l,.0042],bark===wood?.002:.003,bark,6)
  }
  g.pop()
 }
 mug(g,-.429,h+.002,.143,.035,sage)
 g.cyl(-.514,h+.088,-.041,.038,.171,redware,15,.004)
 g.cyl(-.514,h+.186,-.041,.031,.06,red,15,.004)
 g.item('supper',0,.852,0,.39,1.911)
 chair(g,-.155,0,-.573,-.097,walnut,redware)
 chair(g,.241,0,.582,PI+.181,walnut,redware)
 chair(g,.818,0,.089,-1.614,walnut,redware)
 g.pop()
}
export function curtain(g,x,y,z,w,h,lace=true,m=cloth,phase=.11){
 // Scalloped, semi-transparent cloth. Only the solid hem casts a hard ray shadow.
 g.push(x,y,z).nocast()
 let n=ceil(w*30),t=m
 if(lace)t=M(32+P.lace,0xffe7bd,.358,.7,0,.334,4)
 g.grid(n,13,w,h,t,(u,v)=>{
  let a=(u*w*5.28+.04*v)*TAU+phase
  let nx=1.317*cos(a)
  return [(u-.5)*w*(1.03-v*.03),h*(v-.5)+.018*sin(2*a)*(1-v),.047*sin(a)+.021*sin(7*u+v*4),-nx,0,1,u*w*1.86,v*h*1.421]
 })
 g.pop()
}
export function kitchenWindow(g,x,cy,W=2.118,h=1.307,sky=true){
 g.push(x,cy,0)
 for(let s of [-1,1]){
  g.box(s*W*.5,0,.011,.089,h+.158,.156,walnut,.008)
  g.box(0,s*h*.5,.007,W+.064,.073,.172,walnut,.009)
  g.box(s*(W*.5-.073),0,.008,.024,h-.078,.041,brass,.003)
  g.box(0,s*(h*.5-.065),0,W-.091,.017,.061,brass)
 }
 g.box(.026,0,.009,.045,h,.112,bark,.004)
 g.box(0,.231*h,.018,W,.043,.096,bark)
 g.push(0,h*.5+.112,.201,0,0,half)
 g.cyl(0,0,0,.018,W+.37,gun,12)
 g.pop()
 for(let j=0;j<18;j++){
  let a=-W/2+j*W/17
  g.push(a,h*.5+.106,.201,half,half)
  g.ring(0,0,0,.032,.005,brass,8,4).pop()
 }
 if(sky){
  g.push().nocast()
  g.print(.184,.083,-1.89,W*2.52,h*2.27,M(32+P.sunset,0xffddbb,1,.75,0,7.16,2))
  g.pop()
 }
 curtain(g,-.624,.033,.189,W*.418,h+.091)
 curtain(g,W*.447,.031,.19,W*.145,h+.117)
 curtain(g,.267,h*.388,.21,W*.455,.338)
 g.pop()
}
function vent(g,x,y,z){
 g.push(x,y,z)
 g.box(0,0,0,.396,.397,.089,cream,.023)
 g.push(0,0,.051,0,half)
 g.disc(0,.006,0,.16,ink,24)
 g.ring(0,0,0,.168,.012,ivory,24)
 for(let k=0;k<5;k++)g.push(0,0,0,k*TAU/5).push(0,.014,.089,.237,.187).ball(0,0,0,.036,.006,.064,gun,10,6).pop().pop()
 g.cyl(0,.011,0,.048,.068,ivory,19,.004)
 g.pop()
 g.rod([.168,-.138,0],[.168,-.442,.016],.002,cloth,5)
 g.ball(.168,-.453,.016,.008,.021,.008,ivory,9,5)
 g.pop()
}
export function cupboard(g,x,y,z,w,h,d,m=walnut,n=2){
 g.push(x,y,z)
 g.box(0,h/2,d/2,w,h,d,m,.005)
 for(let i=0;i<n;i++){
  let a=-w/2+(i+.5)*(w/n),ww=w/n-.044
  g.box(a,h/2,d+.019,ww,h-.039,.039,bark,.004)
  g.box(a,h*.5,d+.042,ww-.032,h-.075,.019,glass)
  for(let j=0;j<2;j++){
   let Y=h*.075+h*j*.431
   g.box(a,Y,d+.07,ww,.019,.133,wood)
   for(let k=0;k<2;k++)for(let t=0;t<=k+1;t++){
    let mat=j===0?enamel:ivory
    g.push(a+(k-.5)*ww*.49,Y+.016+t*.032,d+.056).detail(19)
    g.lathe(0,0,0,[[.026,0],[.062,.042],[.063,.058],[.056,.058],[.034,.017],[0,.013]],mat,10)
    g.pop()
   }
  }
  for(let s of [-1,1])g.box(a+s*ww*.462,h/2,d+.121,.028,h-.039,.029,walnut,.002)
  g.box(a,h*.412,d+.118,.019,.046,.033,brass)
 }
 g.pop()
}
export function refrigerator(g,x,z){
 g.push(x,0,z)
 g.block(0,0,.667,.733,1.72)
 g.box(0,.843,0,.669,1.673,.664,enamel,.031,2)
 g.box(0,.864,.339,.641,1.641,.026,rubber,.01)
 for(let [y,h] of [[.61,1.133],[1.437,.495]]){
  g.box(0,y,.38,.656,h,.091,ivory,.025,2)
  g.box(.244,y+(h>1?.34:-.089),.461,.024,.187,.067,brass,.007)
  g.box(.244,y+(h>1?.34:-.089),.489,.029,.196,.026,ivory,.007)
 }
 g.push(-.098,1.411,.429,0,0,.095)
 poster(g,0,0,0,.149,.107,P.father)
 g.pop()
 g.ball(-.042,1.472,.442,.023,.026,.012,red,12,6)
 poster(g,.096,1.054,.431,.128,.176,P.ledger,-.066)
 g.ball(.079,1.132,.444,.018,.018,.012,blue)
 plant(g,-.14,1.684,.129,.111,24,3)
 g.item('fridge',-.031,1.369,.473,.214)
 g.pop()
}
export function pot(g,x,y,z,style=0){
 g.push(x,y,z).detail(42)
 let m=style?sage:gun,r=.139
 g.lathe(0,0,0,[[.075,0],[.121,.013],[.134,.036],[r,.132],[.137,.146],[.126,.149]],m,33)
 for(let s of [-1,1])g.box(.151*s,.101,0,.069,.029,.067,ink,.009)
 g.ring(0,.144,0,.136,.007,chrome,33,5)
 g.lathe(0,.143,0,[[.134,0],[.127,.018],[.103,.031],[.047,.041],[0,.043]],m,35)
 g.cyl(0,.199,0,.033,.033,bakelite,17,.006)
 if(style){
  g.box(0,.082,.139,.093,.102,.019,enamel,.013)
  g.box(0,.072,.155,.04,.043,.016,rubber,.004)
  g.box(0,.061,.16,.038,.017,.025,ivory,.003)
  bulb(g,0,.11,.154,.006,0xff4003,1.29)
 }
 g.pop()
}
export function sink(g,x,y,z,w){
 g.push(x,y,z)
 g.box(0,0,0,w,.034,.598,chrome,.013)
 g.box(-.027,.019,.036,w*.802,.007,.346,gun,.011)
 for(let s of [-1,1]){
  g.box(-.027,.028,.036+s*.171,w*.809,.017,.012,chrome,.005)
  g.box(-.027+s*w*.399,.028,.036,.012,.017,.349,chrome,.005)
  g.cyl(.108*s,.096,-.213,.017,.161,chrome,12)
  g.cyl(.108*s,.181,-.213,.027,.019,ivory,10,.003)
  g.box(.108*s,.19,-.213,.083,.018,.02,chrome,.004)
 }
 g.cyl(0,.061,-.211,.038,.113,chrome,18,.004)
 g.tube([[0,.03,-.214],[0,.169,-.213],[0,.237,-.192],[0,.276,-.154],[0,.288,-.103],[0,.273,-.059],[0,.249,-.03],[0,.197,-.01]],.014,chrome,12)
 g.pop()
}
export function bench(g,x,y,z,W=2.36,n=6){
 g.push(x,y,z)
 g.block(0,.308,W,.642,.861)
 g.box(0,.419,.278,W-.062,.831,.512,bark)
 g.box(0,.471,.332,W,.721,.534,linen,.012)
 for(let j=0;j<n;j++){
  let w=W/n,u=(j+.5)*w-W/2
  for(let [h,y] of [[.543,.391],[.127,.74]]){
   g.box(u,y,.603,w-.006,h,.038,M(12,0xedd6aa,1.273,.45,.12),.006)
   g.box(u,y+h/2-.048,.638,.126,.019,.04,gun,.005)
   for(let s of [-1,1])g.box(u+s*.059,y+h/2-.05,.632,.013,.023,.031,brass,.003)
  }
 }
 g.box(0,.839,.306,W+.02,.047,.641,chrome,.01)
 g.box(0,.892,.042,W,.101,.049,chrome,.009)
 g.pop()
}
export function kitchen(g){
 const returning=g.id==='table58'
 const L=-3.12,R=2.862,D=4.373,H=2.748,T=.079
 g.push(0,T,0)
 g.floor((L+R)/2,D/2,R-L,D,0,'vinyl').tag('meal',0,D/2,R-L,D)
 g.plane((R+L)*.5,0,D*.5,R-L,D,M(32+P.vinyl,0xffeecd,1.213,.232,.04,0,1),X,back)
 g.plane((R+L)*.5,H,D*.5,R-L,D,M(12,0xe8d6bb,1.26,.68),X,Z)
 g.push(0,-T,.001);threshold(g,L,R,H+T,false,linen);g.pop()
 for(let i of [0,1,2,3,4])g.box(L+.572+i*1.129,H-.017,D/2,.046,.038,D,wood)
 g.push(0,0,D,PI)
 let windowX=1.324,winW=2.13,Y0=1.059,Y1=2.408
 for(let [x,w] of [[-R,(R+windowX-winW*.5)],[windowX+winW*.5,-L-windowX-winW*.5]])g.box(x+w*.5,H*.5,-.067,w,H,.134,linen)
 g.box(windowX,Y0/2,-.062,winW,Y0,.124,linen)
 g.box(windowX,(Y1+H)*.5,-.062,winW,H-Y1,.124,linen)
 g.block(0,0,7,.11)
 kitchenWindow(g,windowX,(Y0+Y1)/2,winW,Y1-Y0,!returning)
 if(returning){
  g.push().nocast()
  g.print(1.269,1.602,-2.103,6.019,3.793,M(32+P.sunset,0x84bcff,1.03,.75,0,3.38,2))
  g.pop()
  g.light(1.45,1.813,.106,0x94c5ff,1.261,[.803,.533,.137],1.161)
  g.light(2.113,1.621,.196,0xfee4ad,.406,.27,3.376)
  g.light(2.85,.478,-1.048,0xffc998,1.824,.19,.844,1)
  g.glow(2.03,1.535,.064,0xd9dbff,1.009,.649,1)
  g.shaft([2.108,1.539,.206],[.731,.871,2.819],.447,.216,0xffe9bb,.148,.02)
 }else{
 g.glow(1.013,1.794,.113,0xffa342,1.45,1.23,1)
 g.light(1.429,1.872,.351,0xffb778,1.179,[.87,.48,.104],1.74)
 g.light(1.833,1.801,.152,0xffae4c,.65,.07,2.65)
 g.light(.419,.484,-1,0xffbd68,7.831,.012,.911,1)
 }
 g.plane(.531,.936,.011,3.357,.237,M(16,0xdbc598,1.34,.318))
 g.plane(-.441,1.339,.013,1.36,.73,M(16,0xf5dda4,1.34,.328))
 bench(g,.764,0,0,3.51,8)
 refrigerator(g,-1.588,.429)
 vent(g,-1.639,2.266,.069)
 cupboard(g,-.493,1.742,.036,1.301,.718,.28,walnut,3)
 sink(g,1.916,.866,.353,.91)
 pot(g,.69,.862,.355,1)
 g.item('rice',.69,1.026,.416,.239)
 g.box(-.285,.902,.367,.917,.072,.492,gun,.01)
 for(let s of [-1,1]){
  g.ring(-.28+.226*s,.958,.351,.132,.017,ink,16)
  g.push(-.28+.23*s,.892,.623,0,half).cyl(0,0,0,.027,.031,ink,13,.002).pop()
 }
 pot(g,-.126,.969,.369)
 g.pin('steam',-.13,1.129,.372)
 g.item('stove',-.13,1.04,.389,.229)
 g.item('tap',1.911,1.004,.392,.236)
 for(let i=0;i<6;i++){
  let x=-.878+i*.155
  let down=1.434+.043*sin(i*4.31);g.rod([x,1.662,.09],[x,down,.126],i===3?.013:.009,i===2||i===3?bark:zinc)
  g.push(x,down-.033,.131,.49*i,-.23)
  if(i===2)g.box(0,-.008,.01,.069,.096,.013,bark,.005)
  else if(i===4)g.ring(0,0,.01,.043,.006,gun,16,5)
  else g.ball(0,0,0,.039,.054,.028,i%3?chrome:wood,11,6)
  g.pop()
 }
 g.rod([-1.013,1.658,.091],[.08,1.658,.091],.015,chrome)
 mug(g,.141,.859,.126,.036,sage);bowl(g,.349,.861,.171)
 dishes(g,-.78,.866,.187);dishes(g,1.143,.87,.19)
 for(let x of [2.277,2.373,2.468]){g.cyl(x,.971,.167,.043,.229,x===2.277?sage:ivory,14,.014);g.cyl(x,1.096,.167,.031,.068,x===2.277?red:wood,10)}
 plant(g,1.723,1.102,.084,.061,9)
 g.grid(11,9,.184,.279,cloth,(u,v)=>[.691+u*.217,.482+v*.346,.694-v*.025+.014*sin(16*u),-.77*cos(16*u),.18,1])
 for(let j=0;j<2;j++)g.box(.802,.522+j*.014,.709,.226,.005,.004,redware)
 g.pop()
 g.push(L,0,D/2,half);houseWall(g,D,H,1)
 g.push(-.909,0,.01);shojiDoor(g,1.367,2.17);g.pop()
 g.push(.907,0,.29);bench(g,0,0,-.219,1.173,3);plant(g,.283,.87,0);g.pop()
 dial(g,.846,1.941,.081,.186,bark)
 g.item('calendar',.848,1.939,.161,.21)
 poster(g,.532,1.473,.119,.215,returning?.327:.292,returning?P.today58:P.schedule,returning?-.014:-.068)
 g.item('boyCard',.53,1.472,.122,.211,2.193)
 g.pop()
 g.push(R,0,D*.5,-half);houseWall(g,D,H,0);g.pop()
 g.push(R-.289,0,2.45,-half)
 g.block(0,0,.949,.556,1.004)
 g.box(0,.487,0,.897,.973,.486,walnut,.016)
 g.box(0,.996,0,.94,.045,.506,bark,.009)
 for(let j=0;j<5;j++){
  let y=.113+j*.184
  g.box(0,y,.254,.86,.173,.035,wood,.005)
  for(let i of [-1,1])g.box(.215*i,y,.291,.118,.019,.052,brass,.006)
 }
 g.push(0,1.021,.044,.112)
 phone(g,true,false)
 g.item('kphone',0,.166,0,.236)
 g.pop()
 g.push(.321,1.128,-.042,-.179,-.193);poster(g,0,0,0,.176,.117,P.father);g.pop()
 g.item('album',.322,1.175,.011,.123)
 book(g,-.281,1.025,.055,.171,.029,.246,blue,-.139)
 g.pop()
 g.push(R-.295,0,.795,-half);cupboard(g,0,0,-.208,.866,1.593,.332,bark,2);g.block(0,0,.887,.533,1.61);plant(g,-.17,1.606,-.046);g.pop()
 g.push(R-.093,0,3.827,-half);shojiDoor(g,.951,2.023);g.item('bedroom',0,1.061,.114,.493);g.pop()
 dining(g,.519,2.295,.021)
 g.actor('step','stool',.151,0,1.296,-.47)
 g.item('step',.151,.164,1.296,.262)
 g.pin('placed',1.942,0,2.427)
 g.item('onstep',1.951,.186,2.427,.25)
 g.pin('ship',-.09,.099,1.13).pin('first',.681,0,.751)
 g.pin('seat',-.596,0,1.277)
 if(returning){
  g.light(.518,2.027,2.084,0xffb577,.377,.225,.672)
  g.light(-.687,1.596,2.319,0x84b1cc,.303,.21,1.26)
  g.light(2.202,1.661,2.615,0xffbb8b,.159,.114,.929)
 }else{
 g.light(.424,2.022,2.063,0xffcd93,.346,.317,.53)
 g.light(-.417,1.471,2.996,0xffd9ad,.284,.122,1.61)
 g.light(2.276,1.637,2.738,0xffcf86,.29,.089,.718)
 }
 g.rod([.684,H,2.216],[.684,2.132,2.216],.013,rubber)
 g.lathe(.684,2.139,2.216,[[.272,0],[.209,.074],[.044,.12]],sage,26)
 g.disc(.684,2.142,2.216,.253,lamp(0xffdb91,.811),25,-1)
 g.ball(.684,2.123,2.216,.057,.062,.057,lamp(0xffcd73,4.33))
 g.pop()
}
export function houseWall(g,w,h,deco=0){
 g.plane(0,h/2,0,w,h,linen)
 g.block(0,0,w,.081)
 for(let j of [-1,1])g.box(j*(w/2-.049),h/2,.044,.094,h,.091,walnut,.005)
 for(let y of [.069,2.13,h-.026])g.box(0,y,.044,w,.067,.091,walnut,.004)
 if(deco)g.plane(0,.393,.011,w,.761,wood)
}
export function shojiDoor(g,w,h,m=shoji){
 g.push().detail(23)
 g.box(0,h/2,.048,w,h,.056,walnut)
 for(let s of [-1,1]){
  g.box(s*w*.46,h/2,.103,.09,h,.086,bark,.006)
  g.plane(s*w*.212,h*.602,.089,w*.378,h*.678,m)
  for(let l=1;l<4;l++)g.box(s*w*(.031+l*.092),h*.606,.107,.014,h*.671,.022,wood)
 }
 for(let j=0;j<7;j++)g.box(0,h*.258+h*j*.113,.111,.86*w,.017,.023,bark)
 g.box(0,h*.61,.114,.039,h*.717,.046,walnut)
 g.box(-w*.311,.784,.138,.039,.172,.029,gun,.006)
 g.pop()
}
function dishes(g,x,y,z){
 g.push(x,y,z).detail(42)
 for(let i=0;i<4;i++)g.lathe(0,i*.017,0,[[.055,0],[.091,.013],[.092,.024],[.079,.019],[0,.011]],i%2?enamel:ivory,19)
 g.push(.055,.094,.061,.292,.326)
 g.lathe(0,0,0,[[.041,0],[.042,.085],[.038,.085],[.036,.01],[0,.01]],enamel,13).pop()
 g.pop()
}
