import {morningParts,wetPaper} from './morning.ts'
import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {rope,cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {plant,bowl} from './house.js'
import {earth,stucco,mortar,ash,wet,tar,plank,post,brick,bone,skyline,sash,tile,sod,navy,salmon,skyLights,facade,canopy,rooftop,ac,aerial,shopfront,power,drops,stack,scooter} from './town.js'
import {editor,spoolCan,projector,reelPlate,drumReel} from './reels.js'
import {clouds,outside,outsideDoor} from './theatre.js'
import {seabird,girl,linkPart,onBench,puppetMeshes,indigo,scarf,thread} from '../cinema/puppets.js'
import {mat4,pose,pt,smooth} from '../core/math.ts'
const blackPaint=M(1,[.141,.147,.133],.167,.334,.142)
const charcoal=M(17,[.186,.166,.16],.391,.973)
const white=M(18,[1.19,1.284,1.316],.816,.741)
const theatreRed=M(17,[.891,.219,.172],.687,.926)
const redTape=M(17,[1.422,.291,.173],.037,.677,.012,.094)
const darkGreen=M(16,[.581,.708,.659],1.417,.467)
const coffee=M(14,[1.641,1.709,1.764],1.77,.449)
const oak=M(13,[1.029,.886,.819],2.511,.484)
const oldWood=M(14,[2.347,2.591,2.971],2.44,.491)
const jacket=M(17,[.918,.785,.57],.407,.926)
const steel=M(0,[.878,.867,.918],1.367,.348,.582)
const canvas=M(17,[1.319,1.286,1.239],2.18,.821)
const seat=M(17,[.61,.097,.083],.341,.77)
const acoustic=M(20,[1.242,1.011,.93],.773,.954)
const greenHammer=M(1,[.217,.362,.276],.881,.353,.245)
const oldRed=M(2,[1.202,.444,.316],1.231,.341,.231)
const blueRim=M(1,[.361,.594,.781],.61,.391,.741)
const dull=M(1,[.146,.132,.098],.081,.217,.338)
const ebony=M(14,[.627,.717,.881],.448,.37,.073)
const ray=lamp(0xffecbb,2.14)
function parallelPaper(g,x,y,z,w,d,a,P1=P.splice,n=5){
 let R=rand(n*13+Math.round(x*3577))
 for(let i=0;i<n;i++){
  g.push(x+R(-.009,.009),y+.00089*i,z+R(-.009,.009),a+R(-.116,.116))
  g.box(0,.0003,0,w,.00091,d,i===n-1?paper:almond)
  if(i===n-1)g.print(.0,.0012,.0,w*.97,d*.953,P1,X,back)
  g.pop()
 }
}
const almond=M(18,[1.076,.951,.787],.26,.639)
export function mic(g,x,y,z,angle=0,s=1){
 g.push(x,y,z,angle,0,0,s)
 g.cyl(.0,.019,.0,.097,.036,blackPaint,27,.005)
 g.cyl(.0,.041,.0,.037,.039,gun,22,.003)
 g.rod([.0,.039,.0],[-.034,.197,.081],.009,chrome,14)
 g.cyl(-.034,.216,.081,.017,.093,blackPaint,14,.003)
 g.ring(-.034,.244,.081,.015,.0022,copper)
 g.push(-.034,.311,.081,.0,-.22)
 g.box(.0,.0,.0,.088,.132,.074,charcoal,.031,3)
 for(let j of [-1,1]){
  g.push(j*.051,.0,0,j*half)
  g.box(0,-.001,.0,.057,.104,.012,steel,.005)
  bolt(g,.0,-.006,.009,.011,brass,12)
  g.pop()
 }
 for(let i=-4;i<=4;i++){
  g.box(0,.0113*i,.036,.084,.0041,.009,gun,.0017)
  g.box(0,.0113*i,-.036,.082,.004,.008,steel,.0017)
 }
 g.box(.0,.0,.041,.011,.108,.006,chrome,.003)
 g.box(.0,-.027,.041,.027,.019,.006,brass,.003)
 g.pop()
 g.push(-.044,.312,.246,.0,-.27)
 g.push(0,0,0,0,half)
 g.ring(0,0,0,.081,.0048,blackPaint,40)
 g.disc(0,0,0,.079,M(32+P.grate,0x1c1b18,.31,.492,0,0,2),34,1,true)
 g.pop().pop()
 g.tube([[-.071,.124,.0],[-.136,.274,.026],[-.131,.32,.123],[-.128,.316,.236]],.004,ink,7)
 g.tube([[0,.01,-.073],[.016,.009,-.141],[.074,.008,-.135],[.178,.006,-.089],[.211,.004,-.18]],.006,blackPaint,7)
 g.pop()
}
export function mixer(g,x,y,z,angle=0,n=8){
 g.push(x,y,z,angle,.153)
 let w=n*.046+.09
 g.box(0,.032,.0,w,.063,.376,blackPaint,.008)
 g.box(.0,.063,.0,w-.046,.006,.369,steel,.002)
 g.box(.0,.081,-.151,w-.046,.036,.067,ink,.005)
 for(let k of [-1,1]){
  g.box(k*(w*.5-.014),.069,.0,.028,.069,.379,walnut,.006)
  for(let j of [-1,1])g.cyl(k*(w*.5-.029),.07,.179*j,.004,.003,gun,8)
 }
 g.push().detail(22)
 for(let i=0;i<n;i++){
  let X=(i-(n-1)/2)*.046
  g.box(X,.067,.071,.006,.003,.141,blackPaint)
  for(let j=0;j<9;j++)g.box(X-.011,.067,.131-.017*j,.008,.002,.0017,ink)
  for(let j=0;j<2;j++){
   g.cyl(X,.078,-.043-.045*j,.0135,.025,j===1&&i%3===1?red:ink,10)
   g.cyl(X,.092,-.043-.045*j,.009,.004,j===0?chrome:cream,11)
   g.box(X-.002,.096,-.043-.045*j,.0017,.004,.009,ink)
  }
  for(let j=0;j<4;j++)g.box(X,.1,-.145-.008*j,.022,.003,.004,j===3||j>=2&&i===3?lamp(j===3?0x85b357:0xfaa748,.921):fuse)
  g.box(X,.079,.068+.049*sin(i*5.641),.031,.016,.025,i===n-1?red:i%3===2?ink:cream,.003)
  g.box(X,.086,.068+.049*sin(i*5.641),.029,.003,.003,blackPaint)
  g.box(X,.067,.163,.022,.003,.019,i%3===1?worn:ivory)
 }
 g.pop().pop()
}
const worn=M(18,[.889,.944,.937],.113,.591)
function crate(g,x,y,z,w=.625,d=.448,h=.621,a=0){
 g.push(x,y,z,a)
 g.box(0,.5*h,0,w,h,d,greenHammer,.011)
 for(let k of [-1,1]){
  g.box(k*(w*.5-.026),.5*h,0,.027,h+.001,d+.011,gun)
  g.box(.0,h*.5,k*(d*.5-.014),w+.006,h,.022,fuse)
  for(let q of [.036,.7*h,h-.031]){
   g.box(0,q,0,w+.011,.023,d+.012,gun)
  }
  g.box(0,.46*h,k*(d*.5+.008),.141,.086,.009,steel,.003)
  g.box(0,.46*h,k*(d*.5+.016),.119,.058,.021,ink,.002)
  g.box(0,.46*h,k*(d*.5+.026),.112,.014,.013,gun,.002)
 }
 g.print(w*.174,h*.84,d*.5+.0027,.131,.087,P.archive)
 g.block(0,0,w,d,h)
 g.pop()
}
function microphoneBooth(g){
 g.push(-1.23,0,4.132,PI)
 desk(g,.0,.777,.0,2.491,.971,coffee)
 g.push(.0,.777,.0)
 mic(g,-.184,.0,.124,-.319,1.311)
 g.item('mic',-.202,.369,.244,.218,2.074)
 mixer(g,.246,.056,.182,.013)
 g.push(.831,.0,.159,.039);phone(g,false,false,false,greenHammer);g.item('spare',.0,.126,.021,.183,2.183);g.pop()
 // Spare set has no live line. Its cable is tied to the answering desk.
 parallelPaper(g,-.624,0,.194,.343,.277,.124,P.splice,6)
 book(g,-.954,.006,-.129,.267,.027,.344,blue,.221)
 g.pop().pop()
}
function archiveRack(g,x,y,z,a,w,low=false){
 g.push(x,y,z,a)
 g.block(0,0,w,.444,2.366)
 g.box(0,1.197,-.173,w,2.409,.111,coffee)
 for(let j of [-1,1])g.box(j*w*.49,1.197,0,.054,2.393,.473,oldWood)
 let rnd=rand(753)
 for(let i=0;i<7;i++){
  let h=.104+i*.372
  g.box(0,h,0,w,.048,.481,oldWood,.004)
  if(i===6)break
  for(let j=-1;j<=1;j++){
   let u=j*.714
   if(i===3&&j===0||i===4&&j===1&&!low)continue
   if(i===1||i===5&&j===1){
    for(let m=0;m<2;m++)stack(g,u+.323*(m-.5),h+.026,.023,.316,.322,.273,.022,m%2?P.archive:P.boxLetter)
   }else if((i+j+6)%2){
    for(let n=-4;n<=4;n++){
     let k=h+.027,H=rnd(.195,.31)
     g.box(u+n*.073,k+H/2,.021,.069,H,.29,[ink,bark,red,greenHammer,walnut,ivory][Math.floor(rnd(0,6))])
     g.box(u+n*.073,k+.06,.167,.057,.043,.008,n%3?paper:red)
    }
   }else{
    g.push().detail(11)
    for(let k=-1;k<=1;k+=2){
     let n=Math.floor(rnd(2.55,5.821))
     for(let q=0;q<n;q++){
      let y=h+.027+.049*(q+.5),x=u+k*.162
      g.cyl(x,y,.014,.149,.046,q%2?gun:greenHammer,14)
      g.ring(x,y+.01,.014,.1492,.0018,ink,14,4)
      g.box(x,y,.157,.111,.021,.025,q%3?paper:jacket)
     }
    }
    g.pop()
   }
  }
 }
 if(!low){
  for(let j=0;j<3;j++)spoolCan(g,.016*j,1.274+.048*j,.037,1,.164,.288*j)
  g.item('can',.046,1.421,.153,.262,1.97)
  spoolCan(g,.747,1.649,.03,0,.16,.33)
  cassette(g,.746,1.676,.022,.04,0)
  g.item('tin',.75,1.694,.117,.157,1.942)
 }else{
  spoolCan(g,-.014,1.274,.049,2,.169,-.391)
  g.item('blue',.0,1.312,.128,.289,1.95)
 }
 g.box(0,1.524,-.061,.613,.033,.151,ink)
 g.box(0,1.505,-.039,.551,.015,.083,ray)
 g.light(.0,1.487,.123,0xffcf7c,.256,.067,.697)
 g.pop()
}
function absorption(g,x,y,z,w,h,a=0){
 g.push(x,y,z,a)
 g.box(0,h*.5,-.146,w,h,.22,charcoal)
 g.block(0,-.142,w,.23,h)
 let n=ceil(w/1.272)
 for(let i=0;i<n;i++){
  let t=w/n,j=t*(i-(n-1)/2)
  g.box(j,h*.56,-.09,t-.023,h*.84,.168,i%4===1?jacket:acoustic,.011)
  g.box(j-t*.5,.5*h,.0,.029,h,.029,walnut)
 }
 g.box(0,.406,.004,w,.812,.069,oldWood)
 for(let q of [.051,.72,.808,h-.046])g.box(0,q,.039,w,.068,.046,coffee)
 for(let q of [.261,.424])g.print(-.232*w,q,.045,1.287,.717,P.damp)
 g.pop()
}
function posting(g){
 g.push(-2.148,0,.137)
 g.box(0,1.136,.008,1.111,1.689,.058,walnut,.014)
 g.box(0,1.327,.036,.978,1.024,.021,acoustic)
 poster(g,.276,1.504,.064,.32,.471,P.tally,.081)
 poster(g,-.137,1.471,.065,.467,.463,P.lesson,-.021)
 poster(g,-.317,1.677,.074,.186,.122,P.reform,.21)
 g.box(.0,.86,.121,1.113,.069,.321,greenHammer,.011)
 g.box(.0,.913,.278,1.113,.139,.036,greenHammer,.009)
 for(let k of [-1,1])g.box(.53*k,.991,.151,.037,.32,.266,ink,.011)
 // Leave the actual twelve envelopes where the post would have arrived.
 for(let j=0;j<12;j++){
  let x=(j-5.5)*.0463
  g.push(x,.91,.061+.012*j,.045*cos(j),-.19-.029*j,.121*sin(3.231*j))
  g.box(.0,.126,.0,.163,.313,.007,almond,.003)
  g.print(.0,.191,.00391,.15,.059,P.reform)
  g.box(.0,.058,.004,.152,.007,.002,red)
  g.pop()
 }
 g.item('receipt',.081,1.097,.238,.243,2.066)
 g.item('postbox',.391,1.464,.116,.284,2.043)
 g.block(.0,.102,1.111,.346,1.002)
 g.pop()
}
function transmitter(g){
 const W=7.193,H=3.916
 threshold(g,-W,W,H,false,acoustic,walnut)
 g.plane(.0,.0,3.048,W*2,6.096,coffee,X,back)
 g.floor(.0,3.048,W*2,6.096,0,'wood')
 g.box(.0,-.238,3.048,W*2,.47,6.096,oak)
 g.box(.0,3.931,3.048,W*2,.158,6.096,acoustic)
 g.safe(.0,.0,1.847,2.316,1.111,4.389,1.422)
 for(let k of [-1,1]){
  absorption(g,k*W,0,3.019,6.036,H,-k*half)
  g.box(4.282*k,.419,.071,5.799,.839,.05,coffee)
  for(let q of [.814,.134,2.724,3.711])g.box(k*4.274,q,.129,5.811,.064,.098,walnut)
  g.box(k*4.264,2.98,.071,5.787,.383,.071,oldWood)
  for(let j=0;j<6;j++)g.box(k*(1.351+j*.974),1.719,.122,.036,1.796,.052,coffee)
  g.box(k*3.75,3.614,3.08,.169,.181,6.133,coffee)
  g.box(k*3.753,2.941,3.474,.034,.024,6.891,fuse)
  // Keep the west return opening high enough for the descending jump.
  const lintel=k>0?2.581:3.644
  g.box(k*4.69,lintel,5.878,3.517,.201,.314,coffee)
  g.box(k*4.69,(lintel+4)/2,5.948,3.517,4-lintel,.171,acoustic)
  for(let y of [1.19,k>0?2.041:2.727])g.box(k*3.429,y,5.792,.156,2.082,.243,oldWood)
  for(let q of [1.601,2.441])g.box(k*6.189,q,5.829,.156,2.692,.261,coffee)
  for(let v of [3.403,6.149])g.block(k*v,5.877,.166,.22,3.51)
  g.box(k*6.693,1.222,5.897,.972,2.55,.141,oldWood)
  g.block(k*6.693,5.888,.969,.177,2.557)
  g.box(k*4.811,.019,5.953,2.584,.051,.19,yellow)
 }
 g.item('mat',.0,.051,.867,.398,2.612)
 g.item('lip',-.813,.812,3.751,.148,2.04)
 g.pin('case572',-.812,.816,3.761)
 g.pin('mat572',.0,.034,.954)
 g.pin('glass572',.0,1.611,.103)
 g.pin('guest572',1.119,1.649,1.321)
 g.pin('father572',-1.124,1.604,1.329)
 // Akai lamp above door.
 g.box(.0,2.769,.201,1.437,.376,.199,blackPaint,.027)
 g.print(0,2.768,.302,1.344,.327,P.redAir,X,Y,1.516)
 g.light(.0,2.752,.418,0xff4924,.512,[.461,.141,.027],.613)
 g.glow(0,2.74,.384,0xff3512,.616,.221)
 g.box(0,3.243,2.852,14.47,.24,.084,oak)
 for(let i=0;i<3;i++)g.box(0,3.787,.726+i*.073,14.272,.029,.032,i?gun:ink)
 for(let i of [-1,1]){
  g.box(2.394*i,.582,5.89,2.081,1.148,.194,oldWood)
  g.box(2.394*i,1.124,5.828,2.072,.068,.399,walnut)
 }
 g.box(.0,.452,5.912,2.941,.923,.16,oldWood)
 g.box(.0,3.137,5.89,6.892,1.584,.164,acoustic)
 g.block(.0,5.916,6.896,.172,3.53)
 // Soundproof window has a removable centre pane for the lens.
 for(let q of [1.412,2.321,3.323]){
  for(let k of [-1,1])g.box(q*k,1.693,5.9,.112,1.432,.207,coffee)
 }
 for(let q of [.947,2.376])g.box(0,q,5.927,6.958,.106,.203,coffee)
 for(let k of [-1,1])g.box(k*2.671,.026,2.753,1.171,.046,5.377,M(17,[.642,.281,.193],.31,.941))
 // Projection stand.
 g.push(1.148,0,4.002)
 desk(g,0,.797,.0,1.633,.943,coffee)
 projector(g,0,.843,.0,.016,1.442)
 g.box(0,.818,.0,.719,.043,.701,blackPaint,.011)
 g.ball(.006,1.198,.424,.069,.068,.058,lamp(0xffdea1,2.733))
 g.glow(.006,1.198,.46,0xffca96,.283,.491)
 g.shaft([.007,1.198,.43],[-1.128,2.21,14.206],.066,3.831,0xffd9a6,.068,1,'flown')
 g.item('lens',0,1.189,.31,.203,1.826)
 g.item('projector',0,1.311,-.191,.334,2.271)
 spoolCan(g,.516,.831,.051,0,.167)
 spoolCan(g,.523,.872,.069,1,.168)
 parallelPaper(g,-.539,.799,-.12,.278,.211,.156,P.blurGate)
 g.pop()
 microphoneBooth(g)
 g.push(-1.972,0,2.867,.12)
 chair(g,0,0,0,0,oldWood,seat)
 g.item('chair',.0,.758,-.119,.271,1.741)
 g.pop()
 g.push(4.408,.0,.596)
 desk(g,0,.809,.0,2.712,.884,oak)
 g.push(-.821,.809,.066,-.145)
 phone(g);g.item('phone',0,.131,.014,.236,2.203)
 g.pop()
 deskLamp(g,.364,.815,-.167,-1.311,true)
 book(g,.185,.824,.21,.248,.021,.272,red,.17)
 parallelPaper(g,.197,.848,.217,.25,.233,.124,P.logPier)
 for(let k=0;k<3;k++)rack(g,.962,.824+k*.248,-.036,.564,.251,.454,k,greenHammer)
 g.push(-.155,.807,.027,.046)
 mug(g,.0,.0,0,.056,ivory)
 g.print(-.041,.085,.042,.036,.016,P.rust)
 g.item('cup',.0,.064,.0,.083,1.689)
 g.pop()
 poster(g,.112,1.584,-.428,.466,.59,P.schedule,-.046)
 g.item('program',.127,1.575,-.409,.307,2.32)
 g.pop()
 posting(g)
 // Mixer table on opposite side.
 g.push(-5.612,0,2.681,half)
 desk(g,.0,.799,.0,2.474,1.061,coffee)
 g.push(.261,.821,.037,.031)
 editor(g)
 g.item('spools',.0,.171,-.04,.429,1.973)
 g.pop()
 g.push(-.54,.799,.028,.131)
 g.box(.0,.036,.0,.433,.074,.33,ink,.007)
 g.print(.0,.075,.0,.411,.316,P.splice,X,back,.161)
 g.item('clockTape',.0,.09,.0,.247,1.83)
 g.pop()
 g.push(.984,.799,.206)
 g.cyl(.0,.017,0,.069,.029,ink,21)
 g.ring(0,.03,.0,.064,.008,gun,21)
 for(let i=0;i<4;i++){
  let x=.043*cos(i*2.431)
  g.rod([x,.031,-.013],[x+.018,.049,.023],.0059,i===2?paper:chalk)
  g.ball(x,.031,-.013,.006,.006,.006,blackPaint)
 }
 g.item('cig',0,.061,.0,.121,1.811)
 g.pop()
 deskLamp(g,-.97,.802,-.167,.72,true)
 g.box(0,1.453,-.491,2.469,1.307,.13,coffee)
 g.block(0,-.491,2.468,.14,2.037)
 g.box(0,1.436,-.408,2.273,1.16,.092,acoustic)
 poster(g,-.312,1.577,-.349,.562,.417,P.splice,.079)
 poster(g,.661,1.396,-.346,.621,.864,P.guard,.019)
 dial(g,-.856,1.656,-.281,.126,ink)
 g.item('log',-.313,1.621,-.301,.352,2.484)
 g.push(.0,2.264,-.462);marking(g,1.32,.438,P.cutting,walnut);g.pop()
 g.pop()
 archiveRack(g,6.866,0,2.802,-half,2.212)
 g.push(6.922,.0,4.973,-half)
 poster(g,.0,1.721,.112,.917,1.083,P.lesson,-.049)
 g.pop()
 dial(g,-3.785,1.811,.181,.34,greenHammer)
 for(let i=0;i<3;i++)crate(g,5.879,.648*i,.382,.721,.413,.647,.081)
 g.box(-2.014,3.509,3.092,.041,.724,.041,blackPaint)
 strip(g,0,3.142,3.092,1.867,.0,0xffdb9e,1.776)
 strip(g,-4.882,3.407,1.686,1.436,half,0xb0d1c2,1.46)
 g.light(.972,2.137,4.536,0xffb06d,1.397,.358,.467)
 g.light(-2.216,1.951,.45,0xffd28e,.364,.216,.527)
 g.light(5.919,1.916,2.811,0xffa968,.451,.233,.61)
 g.light(1.287,1.316,5.689,0x58a6d4,.716,.562,.54)
 g.light(-3.938,2.481,4.784,0x78949e,.396,.267,.746)

}

function curtains(g,x,y,z,w,h,m=theatreRed,folds=14){
 let n=folds*10
 g.push(x,y,z)
 for(let k of [-1,1]){
  g.grid(n,4,w*1.58,h,m,(u,v)=>{
   let a=u*TAU*folds*k,p=h*v,q=.823+.326*sin(v*3.77+.66)
   let x=(u-.5)*w*k,z=q*(.104*sin(a)+.021*cos(2*a))+.052*sin(1.731*a)*v+.008*k
   let n=-q*(.104*cos(a)-.042*sin(2*a))*TAU*folds/w
   return [x,p+.048*sin(a)*v,z,k*n,.03,k]
  })
 }
 g.pop()
}
function flyer(g){
 g.box(.0,2.182,0,8.012,4.34,.071,darkGreen)
 g.box(.0,2.182,.0,7.83,4.29,.081,canvas)
 g.print(.0,2.156,-.043,6.917,2.546,P.keiko,left,Y,.281)
 for(let i of [-1,1]){
  g.box(.0,2.18+2.124*i,.0,8.129,.099,.171,coffee)
  g.box(3.983*i,2.18,.0,.129,4.319,.236,ink)
  g.box(3.784*i,2.18,.0,.019,4.115,.098,brass)
 }
 for(let j=-3;j<4;j++)g.box(j*1.182,5.221,0,.024,1.779,.018,ink)
 for(let i=0;i<3;i++){
  let x=(i-1)*3.334
  g.push(x,1.673,.052)
  g.print(0,0,0,1.231,2.638,P.damp)
  g.pop()
 }
}
export function workLight(g,x,y,z,ry=0,rx=.18,active=true,w=.23){
 g.push(x,y,z,ry,rx,0,w/.23).detail(16)
 g.box(0,0,-.09,.447,.476,.479,ink,.025)
 for(let k of [-1,1]){
  g.box(k*.24,.16,-.051,.027,.424,.088,gun,.003)
  g.box(k*.24,.014,-.051,.039,.167,.041,gun,.004)
 }
 g.box(.0,.364,-.051,.51,.041,.079,gun)
 g.push(0,0,0,0,half)
 g.cyl(0,.104,.0,.251,.21,steel,28,.003)
 g.ring(0,.203,.0,.25,.018,ink,29,5)
 g.disc(0,.211,.0,.233,active?lamp(0xffd397,3.11):glass,37)
 for(let j=0;j<3;j++)g.ring(0,.216,0,j*.047+.04,.004,brass,30)
 for(let i=0;i<4;i++){
  g.push(0,.232,0,i*half)
  g.push(.0,.114,.326,0,.641)
  g.box(0,.0,.0,.328,.313,.018,ink,.012)
  g.pop().pop()
 }
 g.pop()
 if(active)g.glow(0,0,.228,0xffc589,.61,.567)
 g.pop()
}
function theatreSeat(g,x,y,z,a=0,k=0){
 g.push(x,y,z,a,.0,.0,1).detail(8)
 g.box(0,.441,.0,.516,.113,.444,k===1?coffee:seat,.039)
 g.box(.0,.231,-.037,.21,.463,.143,ink)
 g.box(.0,.036,-.038,.514,.059,.455,gun)
 g.push(.0,.687,-.224,.0,-.097)
 g.box(0,.0,.0,.518,.623,.091,coffee,.032)
 g.box(0,.0,.05,.454,.578,.104,seat,.046)
 g.box(0,.221,-.05,.151,.066,.017,brass)
 g.pop()
 for(let k of [-1,1]){
  g.box(.258*k,.382,.0,.038,.538,.179,steel)
  g.box(.258*k,.641,.006,.052,.047,.444,oak,.009)
 }
 g.pop()
}
function auditorium(g){
 g.box(0,-2.56,12.419,14.341,.273,13.02,cement)
 g.plane(0,-1.812,12.286,14.36,12.78,pool,X,back)
 g.box(0,7.977,15.681,14.704,.351,19.638,darkGreen)
 for(let k of [-1,1]){
  absorption(g,k*7.172,-2.5,15.617,19.73,10.382,-k*half)
  g.push(k*7.148,.0,15.643,-k*half)
  for(let j=-3;j<4;j++){
   let u=j*2.596
   g.box(u,2.658,.0,.381,10.17,.298,oldWood)
   g.box(u,2.443,.138,.099,10.084,.102,gun)
   for(let v of [-.75,.04,3.389,5.424]){
    g.box(u,v,.214,.408,.177,.052,brass)
   }
   g.push(u,3.612,.237)
   g.box(.0,.0,.0,.364,.616,.281,ink)
   if(!(j%3)){
    g.box(0,.0,.138,.284,.471,.11,lamp(0xffc874,1.732))
    g.light(0,-.188,.412,0xff9741,1.041,.331,.781)
   }
   for(let b=0;b<4;b++)g.box(0,-.239+.151*b,.221,.34,.024,.036,gun)
   g.pop()
  }
  g.box(.0,.562,.116,19.221,.256,.146,walnut)
  g.box(.0,5.363,.14,19.251,.367,.218,coffee)
  for(let i=0;i<3;i++)g.box(.0,5.716+i*.087,.331,19.211,.041,.049,i===1?copper:gun)
  g.pop()
  g.rod([6.043*k,-1.961,6.281],[6.043*k,6.772,6.281],.092,fuse,10)
  for(let j=0;j<5;j++){
   festoon(g,[6.875*k,5.806,6.49+3.6*j],[6.785*k,6.391,10.21+3.6*j],1.264+(j%2)*.438,2,j%2?2:0)
  }
  curtains(g,k*6.537,-1.924,17.972,1.206,8.861,theatreRed,7)
  for(let j=0;j<3;j++)curtains(g,k*(6.497+.048*j),.149,19.113+2.261*j,1.187,7.321,charcoal,6)
 }
 g.box(0,5.968,5.973,14.43,4.316,.18,cement)
 g.box(0,3.79,5.978,14.43,.278,.476,oldWood)
 g.box(0,.024,18.601,14.333,.469,.43,coffee)
 for(let i=0;i<6;i++){
  let z=6.482+3.713*i
  g.box(.0,7.709,z,14.31,.317,.281,oldWood)
  g.box(.0,7.167,z,14.312,.133,.176,fuse)
  g.box(.0,7.089,z,14.312,.066,.216,ink)
  for(let j=-6;j<=6;j++){
   g.beam([j,7.167,z],[j+.871,7.631,z],.052,.084,hull)
   if((j+i)%2===1)g.beam([j,7.167,z],[j-.881,7.631,z],.052,.091,gun)
  }
  if(i===2||i===3||i===5){
   for(let j=-2;j<=2;j++)workLight(g,j*2.081,6.716,z,i===5?PI:.12*j,.748,j%2!==0,.239)
  }
  if(i%2)for(let k of [-1,1])ropeDrop(g,k*(3.452+.462*i),7.294,z,2.15+.169*i,.27,2)
 }
 let choose=rand(1987)
 // Forty-three places overlooking the stage. One more on the concrete aisle.
 for(let i=0;i<44;i++){
  let j=i%7,L=Math.floor(i/7)
  let x=(j-3)*.756-(j<3?.414:-.149),z=7.391+1.389*L
  if(i===43){
   x=-2.801;z=15.338
   g.push(x,-1.754,z,-.192)
   theatreSeat(g,0,.0,0)
   g.rod([-.105,1.014,-.219],[.131,1.056,-.181],.011,redTape)
   g.pop()
   g.light(x,.061,z-.749,0xff8143,2.01,.227,.786)
  }else theatreSeat(g,x+choose(-.042,.042),-2.326+.027*L,z,.015*sin(i*18.55),choose()<.147?1:0)
 }
 g.pin('audience',.0,-1.412,12.193)
 g.light(-.649,.46,11.57,0x4e96bf,8.861,.891,.419)
 g.light(3.518,-1.056,8.263,0x4cbcec,4.816,.429,.862)
 g.shaft([-2.061,6.451,14.007],[-2.86,-1.459,15.431],.164,1.174,0xb6d2fc,.114)
 g.light(.123,.919,13.116,0x93ccfa,1.296,.444,.411)
 g.light(.231,4.989,17.827,0xffbe77,5.681,.654,.567)
}

const towMat=M(7,[1.41,1.264,1.164],1.261,.364,.356)
function ledges(g,x,y,z,w,d,t=0){
 deck(g,x,y,z,w,d,{m:t?oldWood:towMat,edgePaint:t||3,thick:.203,curb:false,tag:t?'wood':'hard'})
 for(let k of [-1,1]){
  for(let j of [-1,1]){
   const x1=x+(w*.5-.025)*k,z1=z+(d*.5-.066)*j
   g.rod([x1,y-.157,z1],[x1,7.703,z1],.015,steel,7)
   g.cyl(x1,y+.061,z1,.026,.217,gun,9)
  }
  g.box(x+k*(w*.5-.066),y-.003,z,.096,.027,d-.137,walnut)
 }
}
function flybox(g){
 g.box(0,-.114,.0,2.578,.213,2.694,oak)
 g.box(0,-.218,.0,2.625,.106,2.704,steel)
 for(let k of [-1,1]){
  g.box(.0,-.039,1.344*k,2.689,.098,.076,yellow)
  g.box(.0,-.021,1.284*k,1.361,.028,.1,gun)
  g.box(1.253*k,-.009,.0,.064,.051,2.649,yellow)
  g.box(1.221*k,-.133,.0,.153,.305,2.698,oldRed)
  for(let m of [-1,1]){
   g.cyl(1.211*k,.114,1.279*m,.044,.366,gun,9)
   g.rod([1.211*k,.2,1.279*m],[1.211*k,6.631,1.279*m],.014,steel,6)
   g.box(1.221*k,.189,1.281*m,.096,.027,.091,ray)
  }
 }
 g.print(.0,.001,.0,.462,.462,P.towards,X,back,.132)
}
function closed(g){
 g.box(0,1.26,0,2.71,2.657,.116,acoustic)
 for(let i=0;i<12;i++)g.box(0,i*.217+.062,.0,2.649,.023,.141,oak)
 for(let k of [-1,1])g.box(1.283*k,1.288,.0,.118,2.641,.144,oldWood)
 g.box(0,1.26,-.146,1.408,.448,.132,ink)
 g.print(0,1.26,-.219,1.33,.39,P.redAir,left,Y,.81)
}
export const studioParts={...morningParts,safetyGate:closed,flyScreen:flyer,flyFloor:flybox}
function catwalk(g){
 let x=4.82
 g.phase('!lightsOn','safetyGate',[x,-.039,5.79],.0,w=>w.block(0,0,2.712,.176,2.666),[.0,3.768,0])
 g.phase('!flown','flyScreen',[.0,-.061,18.3],0,w=>w.block(0,0,14.373,.188,6.141),[0,4.634,0])
 for(let k of [-1,1]){
  g.box(4.841*k,.023,6.368,2.571,.137,.637,oldWood)
  g.floor(4.841*k,6.369,2.577,.637,.097,'wood')
  edge(g,4.841*k,.097,6.663,2.577)
  g.push(4.841*k,k>0?2.902:3.793,5.768,PI)
  marking(g,1.561,.519,k>0?P.backstage:P.cutting,ink)
  g.pop()
 }
 g.safe(4.804,.0,5.143,4.817,1.147,8.374,1.067)
 g.lesson(4.82,5.486,2.482,1.441,'<kbd>Shift</kbd> で走り、端で跳ぶ','lightsOn !overSeats')
 g.pin('firstLamp',4.852,2.341,5.887)
 ledges(g,x,.461,8.921,2.392,1.999)
 ledges(g,x,1.342,11.47,2.21,1.937)
 g.safe(x,1.342,11.467,x,2.504,15.174,1.433)
 ledges(g,x,1.793,15.791,2.311,4.144,3)
 shutter(g,x,1.793,16.31,2.381,2.653,1.191,PI)
 g.lesson(x,14.378,2.581,2.459,'<kbd>C</kbd> 滑り込む','overSeats !upstage')
 edge(g,3.669,1.799,16.892,1.932,half)
 g.safe(x,1.793,17.167,1.537,2.491,16.997,1.041)
 g.push(x,1.793,17.658,PI)
 rails(g,.0,.0,.0,2.296,.0,1.094)
 g.print(.0,.681,.059,1.231,.406,P.backstage,X,Y,.226)
 g.box(.0,.679,.0,1.242,.412,.086,greenHammer)
 g.pop()
 arrow(g,4.791,1.794,17.056,-half,.461)
 ledges(g,.131,2.108,16.741,3.609,2.287,12)
 rails(g,.141,2.104,15.621,3.584,0,1.023,'rail',walnut)
 g.safe(.664,2.108,16.737,-.892,3.101,16.713,1.366)
 g.push(-1.178,2.108,16.801,half)
 g.box(0,.633,0,.783,1.26,.41,greenHammer,.059)
 g.box(0,1.268,0,.846,.086,.442,ink,.011)
 g.box(0,1.398,-.133,.841,.216,.16,greenHammer,.011)
 g.block(0,0,.796,.451,1.451)
 g.rod([.0,1.301,.036],[.0,1.514,.159],.027,chrome)
 g.rod([-.131,1.525,.164],[.131,1.525,.164],.046,oldRed,14)
 g.box(0,1.319,.046,.054,.016,.21,ink)
 bulb(g,.206,1.426,-.024,.042,0xff4221,4)
 bulb(g,-.206,1.426,-.024,.041,0xff9b33,1.74)
 dial(g,-.241,1.149,.218,.101,blackPaint,P.meter,22)
 g.print(.072,1.097,.219,.42,.144,P.tug)
 g.item('lightSwitch',.0,1.414,.151,.328,2.065)
 g.light(.147,1.919,.41,0xff9553,.196,.107,1.27)
 g.pop()
 g.light(2.468,4.763,15.277,0x688dca,3.641,.308,.762)
 g.light(5.257,2.597,9.115,0xff9638,1.132,.297,.683)
 // The other side is missing two hoists. Only a call can restore them.
 let v=-4.782
 g.phase('cuedReturn linked','flyFloor',[v,.879,15.938],PI,n=>n.floor(0,0,2.587,2.71,.0,'wood').block(0,0,2.578,2.694,.214,-.214,'climb'),[0,-6.81,0])
 ledges(g,v,1.137,13.719,2.642,1.757)
 ledges(g,v,1.399,11.222,2.611,3.269,3)
 rails(g,v,1.399,11.611,2.478,PI,.876,'vault',faded)
 g.lesson(v,13.549,2.649,2.867,'<kbd>Space</kbd> 白いテープの手すりを越える','trimReel !flyHome')
 g.safe(v,1.399,10.431,v,1.833,7.491,1.193)
 g.phase('cuedReturn linked','flyFloor',[v,.727,7.831],PI,n=>n.floor(0,0,2.587,2.71,.0,'wood').block(0,0,2.578,2.694,.214,-.214,'climb'),[0,-6.623,0])
 g.lesson(v,10.218,2.716,2.137,'<kbd>Q</kbd> 通話をつなぎ直す','!linked cuedReturn')
 g.safe(v,0,5.316,-5.983,1.211,2.661,1.016)
 g.light(-5.082,2.783,10.442,0x9ccfef,1.194,.162,.858)
}

function workshops(g){
 let stage=.317
 deck(g,0,stage,21.788,14.172,6.826,{m:oldWood,edgePaint:2,support:2.324,tag:'wood'})
 g.safe(.103,stage,19.166,.383,1.314,22.419,1.479)
 g.lesson(-4.767,19.134,3.562,2.132,'<kbd>Q</kbd> 回線をつなぐと足元が戻る','cuedReturn !linked')
 arrow(g,-4.818,stage,18.852,PI,.543)
 g.push(0,stage,0)
 absorption(g,0,-.749,25.079,14.43,8.114,PI)
 g.box(0,5.62,24.722,14.232,.341,.398,walnut)
 g.box(0,.061,24.796,14.232,.124,.672,ink)
 for(let i of [-1,1]){
  g.rod([4.368*i,0,23.97],[4.361*i,7.267,23.97],.056,steel,8)
  g.rod([4.369*i,5.619,23.97],[5.964*i,.0,23.971],.041,steel,8)
  g.box(5.803*i,.0,23.879,.426,.179,.317,oldWood)
  g.block(5.053*i,23.944,1.586,.221,5.661)
 }
 // Painted backdrop, with its register marks still tacked to both corners.
 g.push(0,.0,24.228,PI)
 g.box(0,2.728,0,8.421,5.323,.222,M(17,[.16,.331,.487],.828,.814))
 for(let j of [-1,1]){
  let u=j*3.141
  g.push(u,2.264,.446,.0,0,-.16*j,1.852)
  clouds(g)
  g.pop()
  g.rod([u,2.569,.447],[u,6.046,.421],.008,ink)
  g.box(u,.242,.127,.341,.346,.163,walnut)
 }
 g.push(.581,2.413,.114,.0,half)
 g.cyl(0,.026,0,1.793,.041,M(17,[1.131,.803,.217],1.377,.857),63)
 g.ring(0,.053,0,1.766,.011,white,64)
 g.pop()
 for(let j=-2;j<3;j++){
  g.push(.111+j*1.754,3.729+.712*sin(j*3.189),.224,0,.0,.017*j)
  g.rod([0,.044,.0],[0,3.761,.0],.007,rope,6)
  g.print(.0,.0,.0,.327,.327,P.sunThread)
  g.pop()
 }
 g.block(0,0,8.416,.237,5.434)
 g.pop()
 // Workshop counter, light from a single hot scrim.
 g.push(.881,.0,22.666,PI)
 desk(g,0,.784,.0,3.244,1.221,coffee,1)
 g.push(-.293,.786,.0,-.121,.0,.0,1.77)
 outside(g)
 g.push(-.146,.006,.026,-1.03)
 outsideDoor(g)
 g.item('doorknob',.244,.252,.043,.131,2.104)
 g.pin('brassKnob',.244,.252,.046)
 g.pop()
 g.item('cardboard',.48,.256,.007,.27,2.437)
 g.pin('house',-.063,.384,.034)
 g.pop()
 parallelPaper(g,-1.38,.784,.311,.312,.311,.23,P.lesson,5)
 g.push(1.079,.781,.054,.014)
 puppetMeshes.birdBench(g)
 g.push(.131,.174,.051,.01)
 puppetMeshes.paperPhone(g)
 g.pop().pop()
 deskLamp(g,-1.412,.786,-.246,1.547,true)
 g.pop()
 g.push(-.37,.0,22.202)
 g.item('hand',.0,1.239,.0,.222,2.051)
 g.pop()
 // Cables, control bar and a bigger-than-usual bird.
 g.push(-2.271,.0,21.474)
 g.block(0,0,1.432,1.068,.855)
 crate(g,.0,.0,0,1.402,1.016,.793,-.049)
 g.box(.0,.811,.0,1.437,.081,1.071,walnut,.012)
 g.item('gull',.226,2.043,-.283,.331,2.097)
 g.pop()
 archiveRack(g,-5.841,.0,22.086,half,2.283,true)
 g.push(-5.537,.0,20.719,half)
 poster(g,0,1.472,.0,.487,.669,P.quiet,.073)
 g.pop()
 for(let i=0;i<3;i++){
  crate(g,4.417+.511*i,0,22.977-.716*i,.974,.757,.617,.127*i)
  spoolCan(g,4.312+.511*i,.641,22.977-.716*i,0,.224,.474)
 }
 g.push(.014,1.649,22.289,.186,.0,-.041)
 g.rod([-.39,1.371,.0],[.041,1.371,0],.019,oak,8)
 g.rod([-.18,1.371,-.194],[-.18,1.371,.163],.016,oak)
 g.rod([-.18,1.374,.0],[-.18,5.293,0],.01,rope,8)
 g.pop()
 g.push(4.978,.0,20.025)
 crate(g,0,0,0,1.172,.694,.871,.077)
 workLight(g,0,1.474,0,-1.097,.094,true,.311)
 g.rod([0,.816,0],[0,1.49,.0],.062,gun)
 g.light(-1.232,1.698,.641,0xffbd68,1.32,.423,.791)
 g.pop()
 g.rod([-4.098,4.529,20.913],[4.386,4.529,20.913],.046,steel)
 workLight(g,-.104,4.11,20.921,.533,1.013,true,.257)
 workLight(g,-2.813,4.111,20.921,.004,1.168,false,.266)
 g.light(.521,3.461,21.308,0xffd588,2.526,.37,.671)
 g.light(-1.732,2.08,19.871,0x689ac3,1.176,.451,.482)
 g.light(-4.713,2.717,22.981,0x76cecd,1.648,.264,.614)
 g.shaft([-.016,3.983,21.0],[.271,.876,22.642],.131,1.436,0xffd593,.096)
 g.light(1.081,1.827,23.711,0xff7e23,.326,.251,.51)
 g.light(-3.721,.366,19.771,0xe34212,.563,.164,.746)
 festoon(g,[5.176,5.767,22.169],[-5.86,4.631,24.542],1.277,1,5)
 g.pop()
}
export function castDolls(g,obj,o){
 if(g.id!=='studio')return
 wetPaper(obj,o)
 let t=o.time,peek=o.flags?.redThread||false,shift=peek?smooth(.0,1,o.pulled??0):0
 let hand,head,loose
 let traceHands=(mesh,m)=>{
  if(mesh==='wrist'&&!hand)hand=pt(m,0,-.027,.0)
  else if(mesh==='wrist')loose=pt(m,0,-.048,.0)
  if(mesh==='kidFace')head=pt(m,0,.102,-.024)
  obj(mesh,m)
 }
 girl(traceHands,{p:[-.381,1.521,22.261],size:1.419,lines:false,yaw:3.094,turn:-.167-.953*shift,tilt:.141,nod:.453-.576*shift,
     wave:1.163,lifted:.097,swing:sin(t*2.021),roll:-.249+.066*sin(t*1.394)})
 let k=g.points.brassKnob,q=[1.136,1.532,21.999],r=q
 linkPart(obj,'thickString',k,q,1.818)
 for(let j=1;j<=11;j++){
  let u=j/11,p=blend(r,hand,u)
  p[1]-=.197*u*(1-u)
  linkPart(obj,'thickString',q,p,1.914)
  q=p
 }
 linkPart(obj,'onString',head,[-.216,3.349,22.389],3.196)
 linkPart(obj,'onString',loose,[-.42,3.354,22.243],2.314)
 seabird(obj,{p:[-2.163,1.626,21.151],size:1.684,lines:false,yaw:-2.674,nod:.229,flap:-.603,tug:.216,rot:-.648+.496*shift,phase:.774,roll:.156})
}
export function voiceStage(g){
 transmitter(g)
 auditorium(g)
 catwalk(g)
 workshops(g)
}
