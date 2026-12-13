import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {aqua,bare,oxide,chalky,contact,creamCord,tin,jar,vinyl,cementGreen,rind,signed,cage,coil,chain,wallSeam,handwheel,switches,breaker,snare,toolbox,boots,glassBottle,gasBottle,shipLocker} from './deepsea.js'
import {pose,mat4} from '../core/math.ts'
const iron=M(1,0x221d1a,.081,.384,.39)
const ivory2=M(19,0xffeaca,.263,.381,.073)
const vermilion=M(5,[1.73,.394,.201],.329,.32,.361)
const grade=M(2,[2.136,.57,.384],.19,.3,.411)
const pale=M(10,[.994,.917,.793],.705,.532,.163)
const brass2=M(1,[1.337,.903,.487],.173,.244,.83)
export function tallyBoard(g){
 g.push(0,0,1)
 g.plane(0,0,-.26,3.61,1.91,tin)
 for(let k of [-1,1]){
  pipe(g,k*.61,.094,-.179,2.164,.033,gun,6)
  g.box(k*.544,.0,-.19,.018,1.577,.071,oxide)
 }
 g.box(0,0,-.131,.929,.71,.139,walnut,.013)
 g.box(.0,.0,-.063,.896,.675,.024,zinc,.008)
 g.box(.0,.0,-.04,.869,.652,.034,cementGreen,.012)
 g.print(.0,.278,-.021,.217,.073,P.wetReturn)
 g.push(-.338,.266,-.022)
 g.box(.0,.0,.003,.159,.084,.005,hull,.004)
 g.print(.0,.0,.006,.142,.053,P.wetRoom)
 g.pop()
 for(let j of [-1,1]){
  for(let k of [-1,1])bolt(g,j*.405,k*.296,-.023,.012,brass)
  g.box(.0,.329*j,-.036,.889,.014,.038,bakelite)
  g.box(.438*j,.0,-.032,.018,.668,.043,ink)
 }
 bulb(g,.356,.277,-.018,.016,0xff9962,3.641)
 g.glow(.356,.277,.013,0xff4b17,.143,.481)
 g.print(-.307,-.301,-.022,.237,.028,P.rust)
 // Individual faceplates pivot around brass pins.
 for(let i=0;i<6;i++){
  const x=.245*(i%3-1),y=.118-.241*Math.floor(i/3)
  g.box(x,y,-.014,.203,.226,.033,tin,.006)
  g.box(x,y,.002,.19,.211,.007,iron,.006)
  g.box(x,y+.061,.009,.15,.076,.016,brass,.004)
  g.box(x,y+.061,.012,.141,.071,.014,ivory2,.003)
  g.print(x,y+.061,.0193,.136,.071,P['dryTag'+i])
  g.push(x,y-.044,.016,0,0,half).cyl(0,0,0,.01,.165,brass2,12,.002).pop()
  for(let k of [-1,1]){
   g.box(x+k*.077,y-.044,.018,.019,.077,.023,oxide,.005)
   bolt(g,x+k*.077,y-.044,.032,.006,chrome)
  }
 }
 g.light(-.313,.218,.416,0xffdb9e,.324,.197,1.016)
 g.light(.416,-.22,.486,0xa7dae9,.111,.167,.692)
 g.pop()
}
function tagBlade(g){
 g.box(.0,.0,.0,.123,.124,.017,iron,.011)
 for(let i of [0,1]){
  g.push(0,0,0,0,PI*i)
  g.box(0,0,.009,.118,.119,.006,i?grade:ivory2,.008)
  g.print(0,0,.0124,.108,.108,i?P.lostDot:P.returnDry)
  g.pop()
 }
}
export function tallyMotion(g,obj,o){
 if(g.id!=='returnBoard')return
 let d=o.macro||{}
 for(let i=0;i<6;i++){
  let x=.245*(i%3-1),y=.074-.241*Math.floor(i/3),n=d.flip?.[i]??0
  obj('tagBlade',pose([x,y,.0+1.016+.051*sin(n*PI)],0,PI*n))
 }
}
export const tallyParts={tagBlade}
export const macroWet={build:tallyBoard,density:491,width:1536,macro:true,reflections:false,amb:[.072,.069,.056],fog:[.034,.016,.017,.006]}
