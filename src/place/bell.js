import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.js'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.js'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {aqua,bare,oxide,chalky,contact,creamCord,tin,jar,vinyl,cementGreen,rind,signed,cage,coil,chain,wallSeam,handwheel,switches,breaker,snare,toolbox,boots,glassBottle,gasBottle,shipLocker} from './deepsea.js'
import {helmet} from '../cinema/bellman.js'
import {frame} from './fittings.js'
const H=5.212,W=6.929,D=21.211
const skirting=M(16,[.37,.58,.56],1.834,.267,.14),timber=M(14,[1.382,1.11,.828],.933,.317)
const cove=M(3,[.491,.692,.667],.584,.391,.361),signalRed=M(5,0xec5322,.467,.417,.36)
const matte=M(17,[.53,.579,.466],.186,.51,.172),cape=M(17,[1.42,1.143,.761],.473,.774)
const coalBlue=M(19,0x141d21,.574,.381,.217),buckle=M(3,[1.623,1.47,1.191],.123,.34,.683)
function tileWall(g,l,y=0,h=H){
 g.push(0,y,0).detail(21)
 g.plane(.0,h*.5,0,l,h,bare)
 g.plane(.0,.856,.012,l,1.712,skirting)
 g.plane(.0,1.715,.015,l,.14,aqua)
 g.box(0,1.808,.036,l,.056,.061,ivory)
 g.box(0,.068,.046,l,.135,.093,cove)
 let rng=g.rng
 for(let i=0;i<l;i+=2.111){
  let x=i-l*.5+.919
  g.print(x+.062,h-1.426,.004,rng(.3,.817),rng(1.846,2.805),P.drip)
 }
 g.pop()
}
function fixture(g,x,y,z,a=0,s=1){
 g.push(x,y,z,a,0,0,s).detail(18)
 g.box(0,.327,.008,.546,.633,.083,ivory,.036)
 g.push(0,0,.213,0,0,0,[1,.414,.79])
 g.lathe(.0,-.012,.0,[[.001,-.374],[.176,-.319],[.261,-.164],[.281,.018],[.261,.067],[.233,.052],[.227,-.062],[.143,-.231],[.038,-.275],[.002,-.273]],enamel,28)
 g.cyl(0,-.255,0,.038,.021,tin,14)
 g.pop()
 g.cyl(0,-.211,.204,.036,.286,zinc,10)
 g.tube([[.0,-.346,.204],[.0,-.396,.204],[.0,-.398,.112],[.0,-.277,.109],[.0,-.273,.039]],.026,gun,8)
 g.tube([[.0,.04,.061],[.0,.196,.081],[.0,.216,.123],[.0,.196,.237],[.0,.162,.238]],.017,chrome,10)
 for(let k of [-1,1]){
  g.cyl(k*.164,.071,.088,.031,.131,chrome,14)
  g.box(k*.164,.135,.088,.098,.032,.034,k>0?red:blue,.009)
 }
 g.box(.0,.882,.03,.499,.684,.044,gun,.009)
 g.box(.0,.885,.054,.478,.659,.019,glass)
 g.print(.0,.714,.068,.434,.349,P.drip)
 g.pop()
}
function vent(g,x,y,z,w,h,a=0){
 g.push(x,y,z,a).detail(13)
 g.box(0,.0,0,w+.063,h+.063,.095,hull,.024)
 g.box(0,.0,.062,w,h,.041,rubber)
 for(let j=0;j<h-.031;j+=.091){
  g.push(0,j-h*.5+.047,.102,0,.534).box(0,0,0,w-.019,.087,.036,tin).pop()
 }
 for(let k of [-1,1])g.box(k*w*.31,.0,.135,.032,h,.029,zinc)
 g.pop()
}
function wallAndRoof(g){
 const rng=g.rng
 g.floor(0,D/2,W*2,D,0,'wet')
 g.plane(0,0,D/2,W*2,D,aqua,X,back)
 g.plane(0,H,D/2,W*2,D,bare,X,Z)
 threshold(g,-W,W,H,true,cove)
 g.push(0,0,D,PI);tileWall(g,W*2);g.block(0,0,W*2,.181,H);g.pop()
 for(let s of [-1,1]){
  g.push(s*W,0,D/2,-s*half)
  tileWall(g,D)
  g.block(0,0,D,.111,H)
  for(let i of [0,1,2]){
   let u=-3.338+i*4.412
   if(s>0||i!==1)porthole(g,u,3.38,.0,.659)
   else vent(g,u,3.4,.0,2.224,.891)
   for(let a of [-1,1])g.rod([u+.871*a,2.659,.197],[u+.871*a,4.213,.197],.061,tin,10)
   g.box(u,2.71,.146,2.133,.149,.283,tin,.013)
   g.print(u,2.327,.014,1.98,.653,P.rust)
  }
  g.pop()
  for(let z of [.23,5.705,10.658,16.047,20.911]){
   g.push(W*s,0,z,-s*half)
   g.box(.0,H*.5,.124,.438,H,.243,tin,.014)
   g.box(.0,.619,.164,.558,1.258,.338,cove,.018)
   g.box(.0,1.261,.161,.583,.067,.353,gun)
   g.block(.0,.134,.597,.386,H)
   g.beam([0,H-.44,1.574],[0,H-1.633,.138],.177,.245,hull)
   for(let k of [-1,1])for(let i=0;i<4;i++)bolt(g,k*.171,1.441+i*.797,.245,.023,gun)
   g.pop()
  }
  for(let i=0;i<3;i++){
   let r=[.146,.084,.073][i]
   pipe(g,(5.062+i*.341)*s,H-.417,D/2,D,r,[oxide,tin,zinc][i],6,1)
  }
  pipe(g,s*(W-.32),2.318,D/2,D-.423,.086,tin,9,1)
  pipe(g,s*(W-.353),2.561,D/2,D-.418,.04,gun,9,1)
 }
 for(let z of [.026,5.685,10.621,16.067,20.962]){
  g.box(0,H-.191,z,W*2,.381,.271,cove)
  g.box(0,H-.368,z,W*2,.086,.356,hull)
  pipe(g,0,H-.816,z,W*2,.118,z===5.685?red:tin,4,2)
  for(let v of [-5.328,-3.28,3.28,5.328]){
   g.box(v,H-.572,z,.097,1.141,.064,gun)
  }
 }
 for(let j=0;j<4;j++){
  let z=j*5.231+.14
  festoon(g,[-4.123,H-.87,z],[3.81,H-.863,z+.017],rng(.29,.794),3)
 }
 for(let k of [-1,1]){
  g.push(4.498*k,.0,9.049,0).detail(9)
  g.box(0,.001,2.967,.214,.004,11.636,ink)
  for(let j=0;j<119;j++)g.box(0,.004,j*.097-2.762,.217,.004,.047,zinc)
  g.pop()
 }
 for(let j=0;j<14;j++){
  let x=6.22*(j%2?1:-1)+rng(-.32,.32),z=rng(.973,20.6),w=rng(.523,2.38)
  g.push(x,.004+(j%6)*.00041,z,j*1.271)
  g.print(.0,.0,.0,w*.237,rng(.168,.497),P.rust,X,back)
  g.pop()
 }
 g.block(0,D,W*2,.128,H)
}
function airlock(g){
 let m=M(5,0xb7a99d,.798,.416,.361)
 const z=5.686
 for(let i of [-1,1]){
  g.box(i*6.186,1.713,z,1.53,3.432,.253,tin)
  g.block(i*6.186,z,1.562,.24,3.482)
  for(let x of [3.428,5.422]){
   g.box(i*x,1.258,z,.163,2.764,.313,cove,.011)
   g.block(i*x,z,.163,.333,2.711)
  }
  g.box(i*4.426,2.987,z,2.132,.931,.238,green)
  signed(g,i*4.437,2.819,z-.144,i===1?1.69:1.436,.439,i===1?P.gown:P.strongLoss,PI)
  g.rod([3.441*i,2.382,z-.118],[5.421*i,2.38,z-.118],.046,gun,14)
  g.print(4.452*i,.011,z,1.94,.11,P.stripe,X,back)
  g.push(i*4.436,2.024,z+.164)
  warn(g,.0,.498,0,1.838)
  g.pop()
  g.glow(4.458*i,2.383,z-.261,i<0?0xff8453:0x64ffe7,.612,.252)
  g.box(i*4.472,2.423,z,.468,.093,.308,lamp(i<0?0xff6832:0x54ffd6,3.91))
  g.light(i*4.472,2.242,z-.139,i<0?0xff8f5c:0x74fff3,1.082,.121)
 }
 g.box(0,.423,z,6.786,.852,.248,bare)
 for(let k of [-1,1]){
  g.push(0,0,z+k*.128,k<0?PI:0)
  g.plane(.0,.433,.004,6.786,.864,skirting)
  g.pop()
 }
 g.block(0,z,6.765,.328,.921)
 g.block(0,z,6.765,.191,1.587,.918,'glass')
 g.box(0,.888,z,6.832,.105,.571,timber,.013)
 g.box(0,2.96,z,6.839,1.023,.247,green)
 g.block(0,z,6.839,.247,1.021,2.452)
 // Uneven window panes with two removable storm covers. The middle is open.
 for(let i=-3;i<=3;i++){
  const x=i*1.119
  g.box(x,1.661,z,.062,1.681,.106,zinc)
  g.box(x,1.658,z-.083,.021,1.603,.075,ink)
 }
 g.box(0,2.279,z,6.791,.047,.161,gun)
 g.box(0,2.513,z,6.791,.217,.332,tin)
 for(let k of [-1,1]){
  g.box(k*2.816,1.618,z,1.076,1.333,.047,tin)
  g.push(k*2.818,1.617,z-.03,PI)
  signed(g,0,.324,.016,.852,.275,k>0?P.wetReturn:P.takaCase)
  g.print(.0,-.283,.005,.94,.622,P.rust)
  g.pop()
  g.rod([k*3.243,3.284,z],[k*3.243,H-.781,z],.035,gun,10)
 }
 g.box(0,3.408,z,W*2,.17,.563,tin)
 g.box(0,2.952,z-.132,4.04,.677,.026,cove)
 signed(g,0,2.924,z-.171,2.247,.604,P.wetRoom,PI)
 // Entrance ceiling low enough to feel cramped before the high drying hall.
 g.plane(0,3.402,2.962,W*2,5.901,hull,X,Z)
 for(let i=-5;i<=5;i++)g.box(1.217*i,3.365,2.869,.049,.061,5.68,tin)
 g.box(0,3.29,2.589,13.68,.207,.203,green)
 vent(g,1.147,3.005,z-.12,1.518,.324)
 strip(g,-1.049,3.124,3.977,1.578,0,0xaefff4,3.978)
 strip(g,3.683,3.184,1.338,1.377,0,0xffdeb4,2.193)
 g.push(0,0,z-.281,PI)
 dial(g,1.767,2.932,.223,.283,ink,P.clock)
 g.pop()
}
function office(g){
 g.push(3.031,0,.711,0)
 desk(g,0,.793,0,2.439,.832,green)
 g.push(-.718,.797,.046,.171);phone(g)
 g.item('phone',.0,.136,.019,.253,2.121)
 g.pop()
 deskLamp(g,.658,.792,-.202,-.442)
 for(let j=0;j<3;j++)book(g,.864,.798+.033*j,.14,.302,.032,.203,j%2?ink:oxide,.02+j*.083)
 book(g,.244,.796,.021,.306,.041,.41,green,-.114)
 g.push(.244,.841,.021,-.114)
 g.print(0,.0,0,.281,.403,P.helmetLog,X,back)
 g.item('log',.0,.012,.0,.266,2.1)
 g.pop()
 photo(g,.213,.797,-.318,P.diver,.03,.183)
 mug(g,-.349,.794,-.003)
 g.light(.116,1.536,.237,0xffca77,.653,.192)
 g.push(.515,1.799,-.522)
 g.box(.0,.0,.0,1.531,1.028,.061,timber,.018)
 g.box(.0,.0,.037,1.473,.96,.015,cream)
 poster(g,-.518,.094,.054,.293,.438,P.ledger,-.022)
 poster(g,-.269,-.163,.064,.239,.341,P.ledger,.091)
 poster(g,.276,.021,.051,.529,.718,P.helmetLog,.032)
 g.item('table',.309,.066,.087,.342,2.047)
 g.pop()
 g.pop()
 chair(g,4.131,.0,1.545,-2.744,tin,vinyl)
 shipLocker(g,-4.588,0,.429,0,8)
 signed(g,-4.271,2.368,.237,1.657,.443,P.wetRoom)
 pipe(g,-1.657,1.719,.227,3.337,.068,zinc,3)
 electricBox(g,-2.08,1.436,.186,.473,.731)
 g.push(-6.731,0,2.716,half)
 desk(g,0,.771,.449,2.42,.72,cove,-1)
 deskLamp(g,.809,.773,.303,-.673)
 g.actor('helmet','siebe',.063,.776,.383,.113,.041,-.128,.94)
 g.item('brass',.1,.978,.548,.216,2.061)
 g.tube([[-.269,.779,.346],[-.331,.808,.487],[-.37,.824,.588],[-.473,.795,.647],[-.56,.794,.571]],.015,ink,7)
 for(let i=0;i<3;i++)glassBottle(g,-.748+i*.146,.778,.436,i%2===0?jar:green,1.027)
 signed(g,.316,1.876,.146,1.51,.44,P.helmetBay)
 g.rod([-1.219,1.652,.131],[1.151,1.652,.131],.026,zinc,12)
 for(let i=0;i<4;i++)g.push(-.888+.092*i,1.381,.149,0,.051).cyl(0,.141,0,.019,.268,contact,12).cyl(0,-.041,.0,.032,.148,oxide,12).pop()
 g.light(.0,1.771,.884,0xff9e47,.475,.179)
 g.pop()
 g.push(W-.108,0,2.811,-half)
 for(let i of [-1,0,1])fixture(g,i*.937,.791,.056)
 g.item('sink',.0,.883,.271,.43,2.09)
 g.block(.0,.253,2.53,.483,.937)
 strip(g,.0,2.238,.332,2.982,.0,0x87cdd2,1.893)
 g.pop()
 g.push(0,.0,5.303,PI)
 g.box(-1.72,1.346,.031,.848,.803,.036,timber,.013)
 g.box(-1.72,1.346,.06,.796,.751,.023,cove)
 for(let i=0;i<3;i++)for(let j of [-1,1]){
  let x=-1.989+.246*i,y=1.286+.138*j,k=i+3*Number(j<0),redSide=[0,1,3,5].includes(k)
  g.push(x,y,.101,.0,0,i===0?.071:-.03)
  g.box(.0,.0,.0,.149,.221,.023,tin,.008)
  g.box(0,-.041,.022,.114,.114,.016,bakelite)
  g.print(0,-.041,.032,.106,.106,redSide?P.lostDot:P.returnDry)
  g.print(0,.059,.014,.135,.071,P['dryTag'+k])
  g.push(0,.102,0,0,half).cyl(.0,.0,.0,.014,.068,gun,10).pop()
  g.pop()
 }
 g.item('tags',-1.766,1.361,.127,.432,2.291)
 g.print(-1.713,1.64,.078,.526,.16,P.wetReturn,X,Y,.272)
 g.light(-1.691,2.093,.25,0xffb769,.681,.168)
 g.push(-.368,.94,.073,-.098)
 photo(g,.0,.0,.0,P.diver,.11,.247)
 g.item('picture',0,.022,.012,.192,1.893)
 g.pop()
 snare(g,2.819,1.434,.0,.0,'firstBait')
 g.pin('switchStand',2.476,0,1.184)
 g.pop()
 g.pin('suit',0,1.63,10.018)
 g.pin('mask',.032,1.748,9.838)
}

// Empty oilskins hung by the collar. The rubber folds compress under each cuff.
function oilskin(g,x,z,yaw,shade=matte,s=1,crest=false,hat=false){
 g.push(x,.196,z,yaw,0,0,s).detail(9)
 const f=g.rng(.261,6.221)
 const rows=[[.886,.123,.077],[.921,.239,.124],[1.008,.215,.11],[1.041,.187,.122],[1.13,.241,.112],[1.239,.226,.111],[1.392,.261,.093],[1.46,.279,.077],[1.512,.174,.077],[1.523,.128,.067]]
 g.grid(38,rows.length-1,1.048,.687,shade,(u,v)=>{
  let [q,w,r]=rows[Math.round(v*(rows.length-1))]
  let a=u*TAU,t=.957+.093*sin(5*a+v*1.64+f)+.076*sin(a*11+f*.77+v*4.2)
  return [w*sin(a)*t,q+.012*cos(2*a+v*3),r*cos(a)*t+.043*sin(v*PI),sin(a)+.248*sin(8*a+f+v*1.18),-.146*sin(a*3+v*11+f),cos(a)+.244*cos(a*9+f)]
 })
 g.push(0,1.521,0,.0,0,0,[1,1,.79])
 g.cyl(0,-.029,0,.17,.091,oxide,16,.017)
 g.ring(0,.014,0,.183,.013,contact,20,6)
 g.cyl(0,.017,0,.15,.021,rubber,18)
 g.pop()
 for(let k of [-1,1]){
  g.push(.106*k,.0,.0,0,.046*k,-.019*k)
  g.lathe(0,0,0,[[.063,.144],[.087,.174],[.066,.267],[.093,.383],[.079,.412],[.095,.471],[.079,.509],[.102,.607],[.085,.831],[.107,.897],[.063,.996]],shade,14)
  g.cyl(0,.173,0,.083,.106,coalBlue,12)
  for(let s of [.581,.637])g.cyl(0,s,0,.106,.028,rubber,12)
  g.pop()
  g.push(.217*k,1.414,.0,0,-.042*k,.167*k+.072*cos(f))
  g.lathe(0,0,0,[[.051,-.719],[.066,-.613],[.048,-.548],[.083,-.399],[.073,-.338],[.098,-.16],[.093,-.068],[.084,.027],[.056,.077],[0,.091]],shade,14)
  g.cyl(.0,-.681,0,.069,.096,coalBlue,14)
  g.cyl(.0,-.616,0,.061,.052,oxide,14)
  g.cyl(0,-.164,0,.102,.089,ink,14)
  g.cyl(0,-.159,0,.103,.046,ivory,14)
  g.pop()
  g.beam([.18*k,1.49,.067],[.08*k,.963,.166],.043,.023,creamCord)
  g.beam([.18*k,1.493,-.037],[.08*k,.913,-.113],.039,.023,rubber)
  g.box(.158*k,1.326,.121,.057,.067,.019,contact,.004)
  g.box(.158*k,1.327,.134,.041,.041,.014,rubber,.004)
  for(let a of [1.081,1.122,1.187,1.26])bolt(g,k*(.103+.193*(a-1.112)),a,.173,.009,oxide)
  for(let j=-1;j<=1;j++)g.box(.143*k,.897+j*.018,.109,.121,.01,.023,ink,.002)
  g.box(.132*k,1.017,.139,.096,.172,.066,oxide,.009)
  g.box(.132*k,1.046,.174,.101,.041,.021,ink)
  g.box(.132*k,1.038,.187,.067,.034,.012,contact)
  g.cyl(.137*k,.965,.179,.016,.09,gun,8)
  g.box(.183*k,.473,.074,.094,.105,.066,creamCord,.012)
  g.box(.183*k,.496,.106,.103,.031,.018,coalBlue)
  g.box(.183*k,.471,.114,.024,.076,.023,buckle,.004)
  g.tube([[.151*k,1.417,.0],[.202*k,1.556,-.04],[.182*k,1.633,-.136],[.0,1.97,-.049]],.013,creamCord,6)
 }
 g.push(0,1.033,0,0,0,0,[1,1,.637])
 g.cyl(0,0,0,.226,.082,ink,20,0,0)
 g.box(0,.0,.234,.082,.063,.013,contact)
 g.pop()
 g.tube([[-.089,.991,.174],[-.049,.856,.153],[.038,.863,.16],[.114,.945,.174]],.009,rubber,6)
 g.tube([[.142,1.544,.095],[.217,1.47,.195],[.224,1.204,.207],[.187,1.154,.16]],.018,coalBlue,8)
 g.cyl(.188,1.151,.161,.027,.081,contact,10)
 g.box(.0,1.307,.148,.192,.098,.033,ink,.008)
 g.box(.0,1.311,.172,.152,.076,.023,creamCord,.005)
 g.print(.0,1.312,.186,.132,.071,P.seal)
 for(let j=-2;j<=2;j++)g.box(.0,1.115+j*.017,.136,.198,.011,.022,oxide,.004)
 if(crest)g.box(.073,1.302,.151,.14,.098,.031,cream,.007)
 if(hat)g.actor('assembly','siebe',0,1.533,.007,.077,-.167,.119,.86)
 g.push(0,2.002,0,0,half).ring(0,.0,.0,.088,.016,oxide,14,6).pop()
 g.pop()
 let top=s*2.072+.216
 g.rod([x,top,z],[x,3.067,z],.017,creamCord,7)
}
function gallery(g){
 const seq=rand(81121)
 g.push(0,.0,10.027)
 g.box(0,3.097,.0,8.363,.161,.131,cove)
 g.box(0,3.166,.0,8.418,.049,.318,hull)
 for(let i=-2;i<=2;i++){
  let x=i*1.727
  g.box(x,3.093,.0,.16,.254,.29,hull,.017)
  g.box(x,3.617,.0,.098,.894,.094,ink)
  g.box(x,4.083,.0,.216,.111,.211,zinc)
 }
 // The fifth hook casts no shadow. One pair of boots stands on the real floor.
 for(let i of [-3,-2,-1,1,2,3]){
  let x=i*1.04
  oilskin(g,x,.0,PI+seq(-.402,.352),i===3?cape:matte,seq(.932,1.031),i===-2,abs(i)===1)
 }
 g.actor('pendant','pendant',.0,3.031,.0)
 for(let i of [-1,1]){
  let x=2.514*i
  g.block(x,.0,2.831,.836,2.286)
  g.box(x,.103,0,2.916,.164,.857,hull,.014)
  g.box(x,.187,0,2.927,.041,.888,tin,.01)
  g.box(x,.191,-.417,2.924,.077,.057,tin)
  g.push(x,.072,-.438,PI);warn(g,0,0,0,2.918);g.pop()
  g.rod([3.942*i,.0,.0],[3.942*i,3.111,0],.056,hull,14)
 }
 g.pop()
 for(let i of [-1,1]){
  let q=i*5.778
  shipLocker(g,q,0,13.128,i*PI,4,-1,'',cove)
  shipLocker(g,i*2.417,0,13.128,PI,5,-1,'',tin)
  g.push(i*2.41,.0,12.666,PI)
  g.rod([-1.329,2.055,0],[1.325,2.055,0],.029,gun)
  g.rod([-1.329,2.196,0],[1.325,2.196,0],.027,chrome)
  g.box(.0,2.371,.03,2.681,.121,.729,tin,.017)
  if(i<0)toolbox(g,.44,1.895,-.491,.122,tin)
  else boots(g,.657,1.921,-.366,.136)
  g.pop()
  let v=i*4.457
  shutter(g,v,0,13.133,1.918,2.52,1.134,PI)
  g.push(i*2.41,0,13.492)
  g.box(.0,.927,0,2.314,1.844,.092,tin)
  for(let j of [-1,1])coil(g,j*.513,1.166,.104,.413,j===i?ink:creamCord)
  g.pop()
  g.block(i*2.41,13.561,2.384,.404,1.889)
 }
 g.box(0,2.361,13.127,1.817,.211,.711,tin)
 g.box(0,2.812,13.127,7.991,.743,.321,tin)
 g.push(0,2.437,13.126,PI)
 cage(g,0,-.201,-.421,0xff7842,1.131,.78)
 signed(g,.0,.364,.176,2.253,.49,P.gown)
 g.pop()
 g.box(-.091,1.113,13.162,.074,2.321,.116,ink)
 g.block(-.091,13.162,.092,.122,2.321)
 // Two empty arms of a wheeled rack. A sleeve has come off under one wheel.
 for(let k of [-1,1]){
  g.push(k*6.433,.0,8.086,-k*half).detail(18)
  g.block(0,.0,3.652,.716,1.843)
  g.box(.0,.271,.02,3.527,.191,.639,green)
  for(let j of [-1,1]){
   g.cyl(j*1.677,1.376,.0,.043,2.457,hull,14)
   g.cyl(j*1.677,.117,.0,.089,.237,rubber,14)
  }
  for(let j of [-1,0,1])gasBottle(g,j*.483,.376,0,1.581,.213,j===k?blue:green)
  g.rod([-1.703,1.262,.211],[1.721,1.262,.216],.041,gun)
  coil(g,1.172,1.593,.051,.409,creamCord)
  g.pop()
 }
 for(let i=0;i<13;i++){
  let r=seq(.233,.171)
  g.push(-.112+.11*(i%2)+.166*i,.012,10.559+.137*i,.272+sin(i)*.339)
  g.print(0,0,0,r,.363,P.boot,i%2?X:left,back)
  g.pop()
 }
 // A re-created hallway has compacted three different times into one.
 g.light(.271,1.541,7.655,0xe5be86,1.733,.627,1.43)
 g.light(-2.06,.871,10.86,0x60a7be,2.061,.362,.72)
 g.light(3.826,2.218,8.917,0x71a8be,1.693,.421)
 g.shaft([-6.792,3.379,7.257],[1.227,.211,10.367],.436,1.722,0x67dafa,.115,.065)
 g.shaft([6.769,3.361,11.68],[.118,.0,9.491],.416,1.429,0x7ce3ea,.134,.081)
 g.shaft([6.813,3.411,7.277],[1.271,.042,6.613],.451,1.071,0x81d3e5,.081,.092)
}
function bins(g,x,y,z,a=0){
 g.push(x,y,z,a).detail(16)
 g.block(0,0,2.297,.774,.908)
 g.box(0,.631,.0,2.247,.309,.741,skirting)
 g.box(0,.787,0,2.301,.068,.797,tin)
 g.box(0,.827,.0,2.173,.036,.684,pool)
 for(let i of [-1,0,1]){
  g.box(i*.728,.849,-.171,.407,.044,.123,fuse)
  g.box(i*.728,.31,.0,.097,.621,.117,tin)
  g.tube([[i*.728,.833,-.311],[i*.728,1.12,-.311],[i*.728,1.169,-.239],[i*.728,1.161,.019],[i*.728,1.099,.038]],.027,chrome,8)
 }
 for(let i of [-1,1]){
  g.box(i*1.09,.34,.0,.102,.679,.693,zinc)
  g.cyl(i*.747,.416,-.136,.034,.824,ink,10)
 }
 g.pop()
}
function changingRoom(g){
 g.push(-6.414,0,17.843,half)
 bins(g,-.796,0,.176)
 g.item('soap',-.572,.967,.213,.31,1.916)
 snare(g,1.271,1.317,.021,0,'secondBait')
 g.pin('backStand',1.271,0,1.181)
 g.block(1.275,.0,.529,.344,1.593)
 g.box(1.267,1.441,-.116,.527,2.926,.31,green,.017)
 g.pop()
 g.push(0,.0,20.878,PI)
 for(let k of [-1,1]){
  g.rod([3.447*k,0,.0],[3.454*k,4.67,.0],.112,green)
  for(let j of [-1,1])pipe(g,k*3.452+j*.208,2.041,0,4.078,.057,zinc,3)
 }
 shipLocker(g,0,0,.109,0,11,5,'fatherCase')
 signed(g,0,2.236,.248,1.373,.458,P.takaCase)
 strip(g,.0,2.871,.794,2.693,0,0xffdc9e,3.058)
 g.light(.143,1.083,.941,0xffa95c,1.157,.169,.827)
 g.shaft([-.309,2.677,.776],[.166,.382,.947],.141,.935,0xffc585,.135,.018)
 g.push(0,0,.109)
 g.box(0,.526,.319,.393,.093,.212,cape,.021)
 g.box(.0,.607,.334,.361,.098,.247,cloth,.021)
 g.box(.0,.679,.316,.381,.061,.224,matte,.021)
 g.push(-.006,.721,.388,.203,-.066,-.107)
 g.box(0,.017,0,.153,.048,.139,rind,.014)
 g.box(0,.039,0,.154,.022,.12,rubber,.008)
 g.print(.0,.054,0,.111,.072,P.seal,X,back)
 g.item('bag',.0,.037,.04,.139,1.879)
 g.pop()
 g.actor('helmet','siebe',.0,1.424,.354,-.349,.091,-.099,.671)
 g.pop()
 for(let k of [-1,1]){
  g.push(1.376*k,1.921,.16)
  toolbox(g,.017,0,.0,-.037,k===1?red:zinc,.969)
  g.pop()
 }
 g.push(4.878,0,.076)
 vent(g,0,3.312,.0,2.512,.717)
 coil(g,.0,1.627,.146,.591,rubber,.0,9)
 gasBottle(g,.893,.0,.297,1.291,.202,red)
 gasBottle(g,-.938,.0,.267,1.511,.147,tin)
 g.block(0,.281,2.931,.594,1.79)
 g.pop()
 g.push(-4.968,0,.196)
 desk(g,0,.76,.435,2.448,.826,cove)
 rack(g,.739,.769,.293,.597,.328,.392,2,tin)
 g.item('wind',.74,.942,.486,.316)
 switches(g,.059,1.316,.146,5)
 gearbag(g,-.391,.778,.463,-.171)
 g.item('combs',-.444,.914,.543,.274)
 g.pop()
 g.pop()
 for(let i of [-1,1]){
  let v=i*2.843
  g.push(v,0,17.02)
  g.box(.0,.456,.0,1.416,.087,3.203,timber,.027)
  for(let z of [-1.347,1.347])g.box(.0,.233,z,1.172,.477,.149,tin)
  g.block(.0,.0,1.389,3.194,.512,0,'vault')
  g.rod([0,.04,-1.489],[0,.04,1.484],.066,gun,10)
  if(i<0){
   toolbox(g,.056,.499,.865,.121,tin)
   boots(g,.484,.0,-.114,.222)
   g.item('boot',.011,.372,-.167,.287,1.703)
   glassBottle(g,-.21,.501,.496,tin,1.453)
   glassBottle(g,-.32,.5,.67,jar,1.061)
  }else{
   for(let j=0;j<3;j++)g.box(.19,.526+j*.081,-1.123,.618-j*.022,.075,.591,cape,.027)
   photo(g,.253,.504,.745,P.diver,.223,.197)
   g.actor('helmet','siebe',.314,.578,.018,.678,.616,.148)
   g.item('secondHelmet',.21,.697,.117,.223)
  }
  g.pop()
 }
 g.push(W-.331,0,16.817,-half)
 shipLocker(g,.177,.0,0,.0,12,-1,'',green)
 signed(g,-1.08,2.192,.111,1.717,.466,P.strongLoss)
 g.pop()
 for(let z of [7.813,15.722,19.019]){
  let facing=z<17?1:-1
  for(let i of [-1,1]){
   let h=2.94+.127*i
   const y=i===facing
   chain(g,i*3.124,H-.169,z,H-h-.28,.027,gun)
   cage(g,i*3.124,h,z,y?0x78dcdf:0xffa654,y?2.28:1.12)
  }
 }
 for(let j=-3;j<=3;j++){
  let v=1.027*j,q=18.067-.481*sin(j*1.072)
  g.rod([v,4.46,16.116],[v,4.46,20.862],.027,hull,10)
  if(abs(j)<1)continue
  for(let k=0;k<2;k++){
   let p=q+k*.909
   let bottom=2.71+sin(v+p)*.442
   g.tube([[v,4.46,p],[v,4.41,p+.109],[v,4.39,p+.16],[v,4.024,p+.189],[v+.191,3.611,p+.313],[v-.109,bottom+.177,p+.384],[v-.051,bottom,p+.386]],.029,k?creamCord:ink,6)
  }
 }
}
export function gearbag(g,x,y,z,a=0){
 g.push(x,y,z,a)
 g.box(0,.191,0,.606,.312,.371,matte,.071,2)
 g.box(.0,.279,.0,.628,.073,.381,matte,.018)
 g.box(.0,.159,.181,.331,.212,.068,cape,.014)
 for(let k of [-1,1]){
  g.box(.169*k,.188,.213,.043,.318,.022,creamCord,.006)
  g.box(.169*k,.214,.229,.054,.059,.024,contact,.007)
  g.tube([[-.193,.329,k*.146],[-.174,.376,k*.111],[-.12,.431,k*.069],[.0,.456,k*.074],[.106,.442,k*.073],[.178,.379,k*.121],[.193,.304,k*.148]],.017,creamCord)
 }
 g.pop()
}
export function drying(g){
 wallAndRoof(g)
 airlock(g)
 gallery(g)
 changingRoom(g)
 office(g)
 g.safe(.0,.0,1.957,.0,1.72,9.952,2.692)
 g.safe(.0,.0,4.336,.0,1.692,10.032,1.763)
 g.safe(.002,0,19.044,-.033,1.037,20.741,1.894)
 g.lesson(0,4.772,6.997,1.331,'<kbd>C</kbd> しゃがんで静かに進む','unhook !backAtDesk')
 g.lesson(0,13.123,12.746,2.661,'<kbd>C</kbd> 腰を落とす','unhook !backAtDesk')
 g.lesson(.0,18.43,3.414,1.224,'<kbd>Q</kbd> 入口の電話でおびき寄せる','unhook !backAtDesk !linked')
}
export function pendant(g){
 chain(g,.0,0,0,.854,.039)
 g.push(0,-.768,.0,.0,half).ring(0,.0,.0,.127,.023,oxide,16,5).pop()
 g.rod([0,-.733,-.021],[0,-.892,.027],.015,gun,8)
}
