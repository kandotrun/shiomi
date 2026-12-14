import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {pose,mat4,smooth,mix} from '../core/math.ts'
const ox=M(1,[.327,.161,.093],.037,.181,.193)
const flange=M(1,[1.157,1.207,1.196],.33,.276,.638)
const base=M(0,[.768,.776,.731],.338,.482,.516)
const faded=M(0,[.42,.51,.456],.399,.351,.376)
const worn=M(1,0xa18b6c,.126,.643,.23)
const black=M(8,0x35302c,.176,.497)
const marker=M(18,[1.381,1.264,1.11],.133,.541,.037,.168)
const cherry=M(1,[1.124,.316,.235],.131,.331,.079,.157)
const spark=lamp(0xff9b28,3.24)
const dim=lamp(0xdb4722,1.83)
const rim=M(2,[1.33,1.37,1.41],.32,.41,.49)
const amber=M(18,[1.419,1.12,.784],.131,.628,.036,.512)

export function reelPlate(g,R=.154,m=flange,n=6,slots=true){
 let r=R*.808,r2=R*.327
 g.push(0,0,0,0,0,0,R/.154)
 g.ring(0,.0,.0,.152,.0021,m,56,5)
 g.lathe(0,.0,.0,[[.121,.0,0,1],[.151,.0,0,1]],m,68)
 g.cyl(.0,.0,.0,.059,.003,m,30,.001)
 let w=TAU/n
 for(let j=0;j<n;j++){
  let a=w*j,b=slots?.146:.071
  g.push(0,0,0,a)
  g.lathe(0,.0,.0,[[.058,.0,0,1],[.122,.0,0,1]],m,8,w*b*2,w*(-b))
  g.push(0,0,.083)
  if(slots){
   g.box(0,.0,.012,.012,.0037,.07,m,.001)
   g.box(.007,.0001,.013,.002,.0039,.062,gun,.0004)
   if(j%2===0)g.box(.0,.0007,.054,.014,.002,.019,j===0?red:m,.0003)
  }
  g.pop()
  g.cyl(0,.002,.048,.003,.006,brass,9)
  g.push(.0,.0,.0,.5*w)
  if(slots)g.cyl(.0,.0005,.101,.023,.002,ink,15)
  g.pop().pop()
 }
 g.cyl(.0,.003,.0,.033,.011,m,30,.002)
 g.cyl(.0,.011,.0,.024,.008,black,27,.002)
 g.cyl(.0,.017,.0,.014,.007,gun,21,.001)
 g.cyl(.0,.023,.0,.007,.01,brass,11,.001)
 g.push(.0,.021,.0,.41)
 g.box(.0,.0,.0,.039,.013,.006,flange,.0015)
 g.pop().pop()
}
export function drumReel(g,R=.154,full=.82,m=flange,n=6){
 g.push(.0,0,.0,0,0,0,R/.154)
 g.cyl(.0,.001,.0,.062,.024,gun,27,.001)
 g.cyl(.0,.001,.0,.15*full,.023,ox,52)
 if(full>.4)for(let j=0;j<3;j++)g.ring(.0,.013,.0,.15*full-.009*j,.00091,j%2?ink:ox,43,6)
 g.push(0,.015,0)
 reelPlate(g,.154,m,n,false)
 g.pop()
 g.push(.0,-.015,.0,.0,PI)
 reelPlate(g,.154,m,n,false)
 g.pop().pop()
}
function control(g,x,z,r,m=gun){
 g.push(x,.002,z)
 g.cyl(0,.0,.0,r*1.15,.004,black,28,.001)
 g.cyl(0,.013,0,r,.021,m,22,.0016)
 g.ring(0,.021,.0,r*.911,.00091,m===ink?brass:gun,20)
 g.push(0,.024,0,2.411*x+z)
 g.box(0,.0,-.61*r,.0021,.001,.622*r,m===black||m===ink?ivory:ink)
 g.pop().pop()
}
function levelNeedles(g,x,z,a=0){
 let w=.083,h=.049
 g.push(x,0,z)
 g.box(.0,.003,.0,w+.013,.017,h+.013,black,.004)
 g.box(.0,.012,.0,w,.007,h,amber,.001)
 for(let j=-9;j<=9;j++){
  let b=j*.062,X=Math.sin(b)*.058,Z=-Math.cos(b)*.058
  g.push(X,.0166,.042+Z,-b)
  g.box(.0,0,0,.0011,.001,(j%3)? .002:.005,j<5?ink:red)
  g.pop()
 }
 g.push(0,.017,.021,a)
 g.box(.0,0,-.022,.001,.001,.043,red)
 g.pop()
 g.cyl(.0,.016,.019,.004,.004,brass,9)
 g.pop()
}
export function editor(g,active=false){
 g.push(0,.086,0)
 g.box(0,-.061,0,.719,.118,.562,walnut,.012)
 g.box(0,-.011,.0,.697,.021,.549,base,.005)
 for(let k of [-1,1]){
  g.box(k*.357,-.041,0,.019,.112,.565,bark,.003)
  for(let t of [-1,1])g.cyl(k*.337,.0007,t*.257,.0047,.003,gun,8)
  g.push(k*.174,0,-.106)
  g.cyl(0,.003,0,.157,.006,black,55,.002)
  g.cyl(0,.006,0,.155,.003,faded,57)
  g.cyl(0,.009,0,.052,.018,gun,27,.002)
  if(!active){
   g.push(0,.028,0,.3*k)
   drumReel(g,.146,k<0?.836:.586,flange,5)
   g.pop()
  }
  g.pop()
  for(let j of [0,1]){
   let a=k*(j?.226:.152),b=j?.093:.129
   g.cyl(a,.022,b,j?.017:.022,.042,black,23,.002)
   g.cyl(a,.043,b,j?.015:.02,.006,chrome,25,.001)
   g.cyl(a,.047,b,.009,.004,brass,14)
   g.cyl(a,.049,b,.004,.003,ink,9)
  }
  g.box(.278*k,.007,.113,.075,.014,.106,faded,.002)
  control(g,.274*k,.128,.021,ink)
  g.cyl(k*.27,.017,.082,.006,.016,k>0?dim:spark,10)
  if(k<0){
   levelNeedles(g,-.26,.223,-.048)
   levelNeedles(g,-.154,.223,.353)
  }
  g.push(.328*k,.0,.156,.0,.0,0)
  g.box(.0,.024,.0,.013,.018,.153,gun,.003)
  for(let j of [-1,1])g.box(.0,.012,.074*j,.018,.031,.016,gun,.002)
  g.pop()
 }
 g.box(.0,.018,.071,.238,.036,.085,ink,.006)
 g.box(.0,.041,.073,.215,.014,.081,base,.003)
 g.print(0,.0485,.071,.162,.041,P.caret,X,back,.227)
 for(let k of [-1,1]){
  g.cyl(k*.096,.049,.072,.006,.004,brass,10)
  g.cyl(k*.087,.021,.138,.011,.042,chrome,17)
  g.box(k*.04,.018,.127,.036,.016,.028,gun,.002)
 }
 for(let j=0;j<5;j++){
  let x=(j-2)*.041
  g.box(x,.017,.165,.027,.022,.032,black,.002)
  g.box(x,.023,.166,.024,.016,.029,base,.002)
 }
 g.box(0,.023,.149,.292,.007,.0016,ox)
 g.box(.0,.009,.222,.204,.017,.062,black,.003)
 for(let i=-2;i<=2;i++){
  g.box(i*.038,.018,.219,.035,.016,.05,i===-2?red:flange,.003)
  g.box(i*.038,.028,.222,.01,.001,.006,i===-2?ivory:ink)
 }
 for(let i=0;i<3;i++){
  let x=.131+i*.074
  control(g,x,.22,.024,i===2?worn:ink)
  for(let j=0;j<=7;j++)g.cyl(x+.03*sin(j*.62-.57),.001,.22+.03*cos(j*.62-.57),.0013,.002,black,6)
 }
 g.pop()
}
function flatbed(g){
 g.push(0,-.036,1)
 editor(g,true)
 g.box(0,-.1,0,2.313,.029,1.109,walnut)
 g.push(.424,-.082,-.083,.119)
 g.box(0,0,0,.339,.031,.414,paper,.002)
 g.print(.0,.016,.0,.328,.393,P.splice,X,back)
 g.pop()
 spoolCan(g,-.427,-.055,-.107,1,.146,.549)
 g.light(-.36,.428,.244,0xffcf85,.539,.143,.454)
 g.light(.113,.455,-.285,0xffefd8,.213,.087,.573)
 g.light(.481,.606,.402,0x8ba4bb,.22,.132,.37)
 g.pop()
}
export function spoolCan(g,x,y,z,k=1,r=.156,a=.415){
 g.push(x,y,z,a,0,0,r/.156)
 let m=k===2?blue:k?red:base
 g.cyl(0,.0,0,.156,.044,m,39,.004)
 g.ring(.0,.006,.0,.154,.0028,gun,38)
 g.ring(.0,.022,.0,.141,.0019,gun,42)
 g.ring(.0,.022,.0,.095,.0023,m,43)
 g.print(.0,.0228,.0,.173,.076,k===2?P.canBlue:k?P.canRed:P.blurGate,X,back,.101)
 for(let i of [-1,1])g.box(i*.156,.0,.0,.009,.028,.021,brass,.003)
 g.pop()
}
function projectorBody(g,working){
 g.box(.0,.046,.0,.343,.087,.473,faded,.016,2)
 g.box(.0,.186,.0,.249,.23,.374,ink,.017)
 g.box(.018,.264,-.045,.228,.246,.335,faded,.018,2)
 g.box(.0,.252,.029,.291,.217,.215,faded,.011)
 g.box(.0,.204,.164,.244,.131,.072,base,.005)
 g.push(.0,.246,.193,.0,half)
 g.cyl(.0,.024,.0,.057,.14,ink,34,.003)
 g.ring(.0,.092,.0,.056,.003,chrome,33)
 g.cyl(.0,.094,.0,.047,.004,glass,37)
 g.ring(.0,.097,.0,.047,.0027,gun,32)
 for(let j=0;j<4;j++)g.ring(.0,.034+.011*j,.0,.057,.002,brass,37)
 g.pop()
 for(let k of [-1,1]){
  g.push(.143*k,.263,-.093,k*half)
  for(let j=0;j<9;j++)g.box(0,.0124*j-.033,0,.126,.006,.011,black)
  for(let j of [-1,0,1])bolt(g,.043*j,-.075,.012,.009,gun)
  g.pop()
  g.beam([0,.33,.136*k],[0,.531,k*.209],.034,.038,base,.004)
  g.rod([-.089,.531,k*.209],[.112,.531,k*.209],.023,gun,10)
  g.push(.066,.531,.209*k,half,half)
  if(working)g.phase('',k>0?'supply53':'takeup53',[0,0,0],0)
  else drumReel(g,.172,k>0?.821:.45,flange,4)
  g.pop()
  g.rod([.064,.531,.323*k],[.065,.347,.107*k],.004,ox,6)
  g.rod([.064,.531,.109*k],[.065,.347,.041*k],.004,ox,6)
  g.cyl(.099*k,.297,.168,.017,.056,gun)
 }
 g.push(0,.0,-.227,PI)
 g.box(.0,.103,.0,.209,.092,.072,base,.005)
 for(let k of [-1,1])bolt(g,k*.046,.102,.044,.026,ink,20)
 g.ball(.0,.123,.037,.009,.009,.006,dim)
 g.pop()
}
export function projector(g,x,y,z,a=.0,n=1,working=false){
 g.push(x,y,z,a,0,0,n)
 projectorBody(g,working)
 g.pop()
}
export const editMeshes={
 supply53:g=>drumReel(g,.172,.821,flange,4),
 takeup53:g=>drumReel(g,.172,.45,flange,4),
 wound:g=>drumReel(g,.146,.821,flange,5),
 winding:g=>drumReel(g,.146,.581,flange,5),
 littleRod:g=>g.box(0,.0,.5,.0017,.012,1,ox),
 cueStick:g=>g.box(.0,.0,0,.007,.009,.029,cherry,.002),
 grease:g=>g.box(0,.0,0,.028,.008,.0021,marker,.0009),
}
export function editMotion(g,obj,opt){
 if(g.id!=='editor')return
 let m=opt.macro||{},n=m.index??0,t=m.reel??0,v=n+t
 for(let k of [-1,1]){
  let r=k<0?.114:.082
  obj(k<0?'wound':'winding',pose([k*.174,.078,.894],.638*k-(k<0?3.127:4.294)*v))
  for(let [a,b,c,d]of [[.174+r,-.106,.242,.093],[.242,.093,.172,.138],[.172,.138,.151,.149]]){
   let A=k*a,B=k*c,h=hypot(A-B,b-d)
   obj('littleRod',pose([A,.077,1+b],atan2(B-A,d-b),.0,.0,[1,1,h]))
  }
 }
 for(let u of [0,3,4,5]){
  let x=(u-v)*.166
  if(abs(x)<.128)obj('grease',pose([x,.074,1.15]))
 }
 obj('cueStick',pose([(v/6-.5)*.151,.102,1.046]))
}
export const editingSet={build:flatbed,density:534,width:1536,macro:true,reflections:false,amb:[.067,.047,.037],fog:[.018,.013,.011,.023]}
