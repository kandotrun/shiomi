import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.js'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.js'
import {thread,indigo,scarf,goldPaint,whiteFelt,bleached,redPaint,bluePaint,charcoal,almond} from '../cinema/puppets.js'
const typhoon=M(17,[.107,.31,.491],.274,.874)
const tatami=M(18,[.522,.787,.875],.341,.738)
const sand=M(18,[1.273,1.187,.848],.414,.831)
const blush=M(17,[1.337,.671,.498],.196,.811)
const mint=M(2,[.569,.944,.816],.482,.671,.038)
const harborBlue=M(17,[.138,.398,.563],.275,.724)
const deep=M(17,[.12,.262,.371],.121,.891)
const vermilion=M(17,[.89,.217,.108],.23,.867)
const redVelvet=M(17,[.71,.101,.096],.146,.706)
const bright=M(17,[1.419,1.016,.381],.255,.926,0,.258)
const pearl=M(17,[1.43,1.157,.613],.167,.814,0,.513)
const foam=M(18,[1.323,1.306,1.307],.159,.781)
function sun(g,x,y,z,r){
 g.push(x,y,z,.0,half)
 g.cyl(0,0,0,r,.023,bright,91,.004)
 g.ring(.0,.012,.0,r*.971,.0037,pearl,99)
 for(let i=0;i<36;i++){
  let a=i*TAU/36,t=(i%2)?.034:.074
  g.push(0,0,0,a)
  g.box(0,0,r+.022+t*.5,.012,.011,t,bright,.005)
  g.pop()
 }
 g.pop()
}
export function clouds(g){
 for(let j of [-1,0,1]){
  let L=j===-1?.123:j===1?.117:.161,H=j===-1?.073:j===1?.105:.159
  g.ball(j*.161,H*.407,.003*j,L,H,.057,whiteFelt,31,13)
 }
 g.box(0,-.021,.012,.527,.079,.09,whiteFelt,.034,3)
}
function village(g,x,z,f,a,store=false){
 g.push(x,0,z,a,0,0,f)
 g.box(0,.177,0,.417,.36,.284,store?blush:almond)
 for(let k of [-1,1]){
  g.push(.116*k,.417,.0,.0,.0,-.532*k)
  g.box(.0,.0,.0,.287,.043,.347,store?vermilion:indigo,.006)
  g.pop()
  g.box(.123*k,.244,.148,.104,.111,.012,whiteFelt,.003)
  g.box(.123*k,.244,.156,.089,.094,.007,pearl)
  g.box(.123*k,.244,.161,.011,.109,.004,bluePaint)
  g.box(.123*k,.244,.161,.107,.01,.004,bluePaint)
 }
 g.box(.167,.453,-.027,.045,.177,.072,bluePaint)
 g.box(.0,.081,.144,.106,.167,.011,bluePaint)
 g.ball(.034,.073,.153,.008,.008,.005,brass)
 g.pop()
}
function curtain(g,k){
 g.push(k*1.443,0,1.356)
 g.grid(132,29,1.37,1.76,redVelvet,(u,v)=>{
  let t=u*TAU*8,y=1.637*v,h=.127*sin(v*PI),z=.068*cos(t)+.012*sin(2*t)+.079*sin(v*2.449)
  return [(u-.5)*.995+k*h,y-.15,z,-.347*sin(t),.01,1]
 })
 g.box(0,1.53,-.09,1.216,.338,.249,redVelvet,.071)
 for(let j=0;j<2;j++){
  g.tube([[-.551,.421+.023*j,.101],[0,.404+.023*j,.172],[.612,.424+.023*j,.107]],.009,bright,10)
 }
 g.pop()
}
function stageWave(g,n=0){
 let m=[harborBlue,deep,typhoon][n]
 g.push(.0,.0,.0)
 let pos=u=>.036*sin(6.5*TAU*u+.75*n)+.014*cos(TAU*u*13)+.008*sin(TAU*u*26)
 g.grid(225,1,3.07,.421,m,(u,v)=>[3.07*(u-.5),v?pos(u):-.63,.0,.0,0,1])
 let path=[]
 for(let i=0;i<=178;i++)path.push([3.07*(i/178-.5),pos(i/178),.003])
 g.tube(path,.009,foam,7)
 for(let i=1;i<=6;i++){
  let u=(i-.694-.119*n)/6.5,t=.034
  g.push(3.07*(u-.5),pos(u),.0,.0,.0,-.141)
  let edge=[]
  for(let j=0;j<=23;j++){
   let v=1-j/23,a=1.77*PI*v,R=.004+v*.049
   edge.push([.013+R*sin(a),.003+R*cos(a),.004,.009+v*.009])
  }
  g.tube(edge,.011,foam,8)
  g.ball(.054,.049,.004,.021,.011,.006,foam)
  g.ball(.094,.063,.004,.012,.007,.006,foam)
  g.pop()
 }
 for(let i=0;i<18;i++){
  let x=-1.409+.157*i,y=-.094+.043*sin(i*4.71)
  g.ball(x,y,.005,.037,.005,.0018,tatami,10,4)
 }
 g.pop()
}
function woodBoat(g){
 g.push(0,.007,0)
 g.box(0,0,.0,.251,.027,.104,redPaint,.012)
 g.box(0,.021,0,.271,.026,.112,whiteFelt,.009)
 g.box(0,.044,0,.187,.034,.092,almond,.004)
 g.box(-.036,.069,0,.077,.027,.072,whiteFelt,.001)
 g.box(.053,.084,0,.038,.047,.052,redPaint,.003)
 g.box(.053,.108,0,.037,.011,.051,whiteFelt,.002)
 for(let i=0;i<7;i++)g.box((i-3)*.024,.043,.047,.013,.018,.005,indigo,.002)
 g.box(-.057,.099,0,.009,.051,.012,brass)
 g.box(-.057,.112,0,.038,.007,.008,whiteFelt)
 g.pop()
}
function hangingTitle(g,i){
 for(let k of [-1,1]){
  g.rod([.378*k,.071,0],[.378*k,1.363,.0],.002,thread,6)
  g.ball(.378*k,.106,.001,.011,.012,.012,brass,11)
 }
 g.box(0,0,.0,.926,.331,.024,sand,.011,2)
 g.box(0,0,.009,.919,.324,.013,redPaint,.006,2)
 g.print(0,0,.017,.909,.329,i===1?P.keiko:P.keikoEnd,X,Y,.09)
}
export function outside(g){
 g.box(.0,.006,.0,1.157,.012,.469,bluePaint,.004)
 // Panels fit in a pair of loose mortises. The hinge is only accessible from backstage.
 for(let k of [-1,1]){
  g.push(k*.351,.004,0)
  g.box(0,.288,0,.411,.569,.058,almond,.003)
  for(let j=0;j<6;j++)g.box(.0,.024+j*.101,.031,.402,.033,.009,sand,.002)
  for(let m of [-1,1]){
   g.box(.19*m,.291,.035,.024,.558,.044,mint,.002)
  }
  g.box(.0,.317,.057,.247,.241,.02,bluePaint,.003)
  g.box(.0,.317,.069,.217,.221,.017,pearl,.003)
  g.box(.0,.317,.081,.019,.222,.011,bleached)
  g.box(.0,.317,.081,.225,.019,.011,bleached)
  g.box(.0,.195,.067,.278,.023,.074,bluePaint,.004)
  g.box(.0,.053,.051,.381,.082,.038,mint,.003)
  for(let j=-3;j<=3;j++){
   g.push(j*.049,.488,.107,.613)
   g.box(.0,.0,.0,.051,.034,.218,j%2===0?redPaint:whiteFelt,.003)
   g.pop()
   g.ball(j*.049,.415,.199,.025,.021,.013,j%2===0?redPaint:whiteFelt)
  }
  g.pop()
  g.push(k*.304,.693,0,.0,.0,-.313*k)
  g.box(.0,.0,.0,.666,.04,.383,redPaint,.007)
  g.box(.0,.0,.19,.68,.043,.024,scarf,.004)
  g.pop()
 }
 // Lintel.
 g.box(.0,.586,.0,1.119,.111,.096,mint,.004)
 g.box(.0,.637,-.023,.722,.119,.054,almond)
 g.box(.0,.719,-.023,.276,.077,.061,almond)
 g.box(.0,.637,.091,.463,.147,.024,bluePaint,.006)
 g.print(.0,.638,.104,.449,.126,P.isobe)
 g.box(0,.27,-.229,.306,.537,.013,deep)
 g.box(0,.276,-.217,.3,.51,.012,pearl)
 for(let k of [-1,1]){
  g.box(.145*k,.273,-.123,.011,.524,.219,blush)
  g.box(.158*k,.277,.044,.03,.539,.051,bleached,.003)
 }
 // Side porch handrails.
 for(let k of [-1,1]){
  g.box(.706*k,.136,.109,.331,.024,.024,bleached,.003)
  g.box(.706*k,.066,.109,.331,.021,.019,bleached,.002)
  for(let j=0;j<6;j++){
   let x=(.568+j*.058)*k
   g.box(x,.089,.118,.036,.185,.019,whiteFelt,.003)
   g.ball(x,.181,.118,.018,.018,.01,whiteFelt)
  }
 }
}
export function outsideDoor(g){
 g.box(.146,.269,.0,.292,.526,.028,redPaint,.007)
 g.box(.145,.387,.019,.219,.205,.017,blush,.003)
 g.box(.145,.386,.029,.183,.168,.016,pearl,.003)
 g.box(.145,.386,.041,.018,.189,.017,almond,.003)
 g.box(.145,.386,.041,.192,.017,.017,almond,.003)
 g.box(.141,.127,.014,.216,.181,.021,blush,.004)
 g.box(.141,.127,.025,.189,.157,.014,redPaint,.003)
 g.box(.244,.242,.025,.028,.063,.009,bluePaint,.003)
 g.ball(.244,.252,.043,.021,.022,.018,brass,17)
 for(let j of [1,2,3]){
  g.cyl(0,.136*j,.014,.007,.043,brass,12,.002)
 }
}
export const theatreParts={
 houseFlat:outside,houseDoor:outsideDoor,
 stageWave:g=>stageWave(g,0),darkWave:g=>stageWave(g,1),backWave:g=>stageWave(g,2),smallBoat:woodBoat,
 bill:g=>hangingTitle(g,1),billEnd:g=>hangingTitle(g,2),clouds,
}
export function playhouse(g){
 g.box(0,-.029,.913,3.214,.057,1.631,bluePaint,.008)
 g.box(0,.042,.147,3.306,.187,.07,typhoon)
 g.plane(0,.782,.088,3.981,2.476,typhoon)
 sun(g,-.013,.478,.145,.631)
 g.push(0,1.248,.368)
 for(let j=-6;j<=6;j++){
  let x=j*.211
  g.rod([x,1,.0],[x,.033+.181*sin(j*2.78),0],.001,thread,6)
  g.print(x,.033+.181*sin(j*2.78),.0,.075,.075,P.sunThread)
 }
 g.pop()
 for(let k of [-1,1]){
  curtain(g,k)
  for(let j=0;j<6;j++){
   let a=k*(.181+.252*j)
   village(g,a,.313+.067*sin(3.07*j),.431+.196*sin(a*11),.057*sin(a*37),j%2===1)
  }
  g.push(.97*k,.0,.694)
  for(let q of [-1,1])g.rod([.103*q,0,0],[.0,.584,.0],.009,indigo,7)
  for(let j=0;j<8;j++)g.box(.0,.056+j*.063,.0,.187-.021*j,.024,.013,indigo)
  g.rod([.0,.519,.0],[.0,.794,.0],.009,redPaint,7)
  g.ball(.0,.797,.0,.022,.022,.022,pearl)
  for(let j=1;j<3;j++)g.box(.0,.521+j*.067,.0,.176-.037*j,.021,.024,redPaint)
  g.pop()
 }
 g.light(-.614,.993,1.838,0xffe4c1,1.846,.41,.731)
 g.light(.74,.819,1.694,0xfbe6dd,.702,.32,.563)
 g.light(.036,1.052,.424,0xf2eeff,.316,.241,.527)
 g.light(-.204,.061,1.994,0xfeb658,.207,.232,.296)
}
