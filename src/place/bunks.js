import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.js'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.js'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.js'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.js'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {aqua,bare,oxide,chalky,contact,creamCord,tin,jar,vinyl,cementGreen,rind,signed,cage,coil,chain,wallSeam,handwheel,switches,breaker,snare,toolbox,boots,glassBottle,gasBottle,shipLocker} from './deepsea.js'
import {stool,receiver} from './objects.js'
import {plant,curtain,cupboard,sink,bowl,pot,bench} from './house.js'
import {mix,smooth,pose,mat4,dist,pt} from '../core/math.js'
import {point,width,height} from './drapes.js'
const plum=M(2,0xa33f29,.624,.47,.18)
const alloy=M(3,[.872,.819,.716],2.816,.587,.321)
const wash=M(12,[1.2,1.024,.83],1.39,.627)
const yellowPaint=M(10,[1.092,.994,.71],1.374,.451,.13)
const greenPaint=M(2,[.298,.432,.359],.831,.397,.283)
const brownPaper=M(18,[1.168,.861,.541],.338,.537)
const cedar=M(14,[1.362,1.098,.891],1.591,.487)
const quilt=M(32+P.plaid,[1.17,1,.919],.42,.697)
const felt=M(17,[.587,.644,.663],.428,.726)
const lining=M(17,[.736,.479,.347],.436,.753)
const rime=M(11,[1.29,1.38,1.46],.134,.439,.112,.187),rime2=M(8,[1.354,1.364,1.439],.058,.276,.061,.417)
const wrap=M(18,[1.176,1.28,1.436],.086,.627,.141,.126),paperYellow=M(18,[1.146,.868,.366],.111,.491,.019,.067)
const foam=M(17,[1.162,1.171,1.213],.821,.693)
const star=M(1,0xed9435,.186,.407,.028)
const cups=M(18,[1.301,1.39,1.224],.114,.692,.0)
const frame=M(2,[.318,.614,.526],.816,.246,.377)
const rib=M(5,[.761,.81,.831],.963,.439,.253)
const side=6.268,long=23.644,H=3.475
const inch=.001
// The light from the oval windows skims the low beds and the folds in the blanket.
function flexible(g,w,h,n,v,m,point){
 if(g.layoutOnly)return
 const dd=.0002
 g.grid(n,v,w,h,m,(u,s)=>{
  let a=point(u,s),b=point(u+dd,s),c=point(u,s+dd)
  const N=norm(cross(sub(b,a),sub(c,a)))
  return [...a,...N]
 })
}
// A pillow is pressed in the middle when occupied. The four corners keep their seams.
function pillow(g,x,y,z,a=.013,dimple=0){
 g.push(x,y,z,a)
 for(let k of [-1,1])flexible(g,.391,.651,13,19,foam,(u,v)=>{
  let h=(u-.5)*2,t=(v-.5)*2,ft=1-Math.min(1,abs(h))**2
  let delta=Math.max(0,ft*(1-t*t))
  return [.19*h+.008*sin(8*t)*h*h,k*(.011+.096*delta**.627-dimple*Math.exp(-7*h*h-9*t*t)),.323*t*(-k)+.013*sin(4*h)]
 })
 for(let s of [-1,1])g.tube(Array.from({length:19},(_,i)=>{
  let t=(i/18-.5)*2
  return [.19*s+.008*sin(8*t),-.001,.323*t+.013*sin(4*s)]
 }),.0038,cloth,5)
 g.pop()
}
// Woven quilt, pre-settled using the local mattress and rail position.
// Keep long edges in the original UV space. Pinning the stripes to world space would slide the plaid at the creases.
function blanket(g,id,y,heat=1){
 if(g.layoutOnly)return
 const version=id===3?0:id===14?1:2+id%4
 const special=version<2
 const tint=[[.816,.738,.667],[.971,.871,.851],[.244,.364,.437],[.592,.579,.463],[.911,.898,.867],[.429,.529,.556]][version]
 const mat=special?M(32+P.plaid,tint,.558,.974,0,0,16):M(17,tint,.31,.773,0,0,17)
 let scale=special?1:2
 const nx=width/scale,ny=height/scale
 const verts=Array.from({length:ny+1},(_,j)=>Array.from({length:nx+1},(_,i)=>{
  let s=i/nx,t=j/ny,[x,h,z]=point(version,i*scale,j*scale)
  // Overlock hem at the head and a loose return on the other three edges.
  let m=h<-.024?.0:smooth(-.024,.011,h)
  let selvedge=.011*Math.exp(-s*s/.001)
  let a=x*21.17-z*17.33+cos(11.3*z-3.75*x)
  let b=.22*sin(27*x-14*z)+.7*cos(8*z-7*x)
  let crease=.0034*cos(41.7*x+sin(23.8*z)+b)+.0044*sin(2.1*a+2*b)+.0017*cos(85.73*z+31*x+2.976*b)
  let ripple=.0037*sin(x*88+sin(1.6*z)+6*h)+.0033*cos(x*61+9*h+cos(x*11.27))
  if(version===1&&z<-.2)h+=smooth(.23,.53,-z)*smooth(.3,.015,abs(x+.177))*smooth(-.041,-.23,h)*.082
  return [x,h+y+.006+m*(crease+selvedge),z+(1-m)*ripple]
 }))
 function p(i,j){return verts[min(ny,max(0,j))][min(nx,max(0,i))]}
 g.push().detail(special?76:31)
 g.grid(nx,ny,1.637,1.431,mat,(u,v,i,j)=>{
  let a=sub(p(i+1,j),p(i-1,j)),b=sub(p(i,j+1),p(i,j-1))
  return [...p(i,j),...norm(cross(a,b))]
 })
 for(let s of [0,ny])g.tube(verts[s],.0048,special?lining:cloth,6)
 let hem=special?M(17,[.381,.146,.084],.063,.78):felt
 for(let col of [0,nx]){
  let selvedge=Array.from({length:ny+1},(_,j)=>p(col,j))
  g.tube(selvedge,col===0?.0112:.0044,hem,special?9:5)
 }
 if(special){
  let row=ny-1
  let knots=Array.from({length:nx-1},(_,i)=>add(p(i+1,row),[0,.0,-.0027]))
  g.tube(knots,.0012,creamCord,4)
 }
 g.pop()
}
function crib(g,cx,cz,id){
 let zSign=id%2?1:-1
 let low=id===1||id===4
 g.push(cx,0,cz,zSign>0?PI:0)
 const special=id===3
 for(let s of [-1,1]){
  for(let d of [-1,1]){
   g.cyl(1.078*s,1.253,.485*d,.028,2.473,frame,11,.007)
   g.cyl(1.078*s,.058,.485*d,.053,.116,rubber,10,.006)
   g.ball(1.078*s,2.476,.485*d,.028,.033,.028,contact,8,5)
   for(let h of [.351,1.564,2.244])g.cyl(1.078*s,h,.485*d,.036,.088,frame,10,.005)
  }
  for(let h of [.393,1.14,1.593,2.233])g.rod([s*1.079,h,-.485],[s*1.079,h,.485],.024,frame,9)
  for(let h of [.763,1.914])for(let i of [-1,0,1])g.cyl(1.078*s,h,i*.224,.012,.668,frame,8)
  g.rod([1.077,2.482,.609*s],[-1.077,2.482,.609*s],.016,gun,9)
  g.push(1.092*s,1.134,0,s*half)
  g.box(0,0,0,.339,.197,.024,gun,.009)
  g.print(0,0,.014,.322,.177,P['berth'+id],X,Y,.129)
  g.pop()
 }
 for(let i=low?1:0;i<2;i++){
  let y=.353+i*1.185
  g.box(0,y-.056,0,2.139,.129,.951,frame,.027)
  g.box(0,y+.068,0,2.107,.158,.903,cloth,.059,3)
  for(let k of [-1,1])g.box(0,y+.08,.452*k,2.031,.007,.011,creamCord,.002)
  g.push(.0,y+.147,.0)
  pillow(g,-.784,.097,.0,.096*sin(1+i+id),special?.036:.0)
  blanket(g,id+11*i,.0,i?.61:special?1.022:.789)
  g.pop()
  if(i)for(let s of [-1,1]){
   for(let x of [-.96,.433])g.cyl(x,y+.279,.578*s,.014,.416,frame,8)
   g.rod([-.983,y+.474,.578*s],[.462,y+.474,.578*s],.016,frame,10)
  }
 }
 // Ladder, webbing, personal effects. Beds two and five have no lower bed.
 for(let x of [.577,.939])g.cyl(x,.928,.593,.021,1.839,frame,9)
 for(let y=.272;y<1.81;y+=.278)g.rod([.575,y,.593],[.943,y,.593],.017,chrome,11)
 for(let d of [-1,1]){
  let w=low?.485:special?.519:1.09+.677*cos(.91*id+d*.83)
  curtain(g,-1.044+w*.489,1.511,.619*d,w,1.876,false,low?cloth:id%3?felt:lining,id)
  for(let i=0;i<8;i++){
   g.push(-1.044+w*(.059+.12*i),2.471,.609*d,0,0,half)
   g.ring(0,0,0,.039,.0036,brass,10,4);g.pop()
  }
 }
 if(low){
  g.block(0,0,2.312,1.158,1.263,1.372)
  g.block(-.769,0,.756,1.133,1.539)
  g.block(.834,0,.611,1.141,1.63)
  g.print(.0,.004,.512,.521,.514,P.towards,X,back,.068)
  g.lesson(0,0,1.833,3.46,'<kbd>C</kbd> ベッドの下をくぐる')
 }else{
  g.block(0,.0,2.251,1.162,2.698)
  g.box(.011,.138,.024,.976,.221,.634,id%2?ink:greenPaint,.061)
  for(let s of [-1,1])g.box(.298*s,.141,.024,.063,.227,.649,brownPaper,.009)
  boots(g,.771,.0,-.109,-.891,.747)
 }
 if(special){
  // Two cream paper cups and the taut strand that once joined them.
  g.actor('wirePair','whisperPot',0,.0,0)
  g.item('lowCup',.321,.699,-.488,.217,2.044)
  g.item('highCup',.32,1.854,-.473,.22,2.142)
  g.pin('lowDown',.391,.643,-.234)
  g.actor('hisPhoto','hisPhoto',-.19,1.313,-.592)
  g.item('palm',-.196,1.319,-.616,.157,1.863)
  g.light(.809,1.248,-.354,0xffc581,.374,.139)
  g.light(.403,2.309,.28,0xffa15c,.091,.142)
  g.light(.718,.908,.013,0xffbe89,.127,.082)
 }else{
  if(id===0){
   g.tube([[-1.017,1.136,.166],[-1.186,.704,.134],[-1.217,.271,.26],[-1.018,.06,.893]],.011,rubber,7)
   g.item('gum',-1.142,.472,.241,.304,1.927)
  }
  if(id===5){
   g.box(.189,.654,.087,.368,.104,.593,blue,.041)
   g.item('screen',.314,.687,.395,.276,2.056)
  }
  if(id===4)g.item('bareBed',1.079,1.171,.09,.326,1.984)
 }
 g.pop()
}


// Low cabins under a welded deck. Each doorway has its own trim and threshold.
function panelled(g,x,z,angle,w,h=H){
 g.push(x,0,z,angle)
 g.box(0,h/2,-.069,w,h,.133,wash,.006)
 g.block(0,-.071,w,.162,h)
 let n=ceil(w/.846)
 for(let i=0;i<n;i++){
  const a=-w/2+(i+.5)*w/n
  g.box(a,.544,.0,w/n-.014,1.086,.049,cedar)
  g.box(a-w/n*.5,1.721,.002,.012,h-.068,.019,bark)
  if(i%4===1&&w>7)g.print(a,2.642,.008,w/n*.723,.782,P.rust)
 }
 g.box(0,.086,.013,w,.153,.071,walnut)
 g.box(0,1.042,.022,w,.078,.081,wood,.007)
 g.box(0,h-.163,.019,w,.257,.06,alloy)
 g.pop()
}
function jamb(g,x,z,w,h){
 g.push(x,0,z)
 for(let s of [-1,1]){
  g.box(s*(w*.5+.043),h/2,0,.109,h,.279,greenPaint,.021)
  g.box(s*(w*.5+.078),h/2,0,.024,h,.33,gun)
  g.box(0,.009,s*.048,w,.021,.062,brass)
 }
 g.box(0,h+.034,0,w+.198,.092,.282,greenPaint,.01)
 g.box(0,h+(H-h)*.5,0,w+.01,H-h,.263,wash)
 g.block(0,0,w,.322,H-h,h)
 g.pop()
}
function passage(g,z,frames){
 let prev=-side
 for(let [x,w,h] of [...frames,[side,.0,0]]){
  let a=x-w/2
  if(a>prev){
   panelled(g,(a+prev)*.5,z+.079,.0,a-prev)
   panelled(g,(a+prev)*.5,z-.079,PI,a-prev)
  }
  if(w>0)jamb(g,x,z,w,h)
  prev=x+w/2
 }
}
function steps(g){
 const floor=M(14,[.846,.736,.693],2.184,.419,.028)
 threshold(g,-side,side,H,true,wash)
 g.floor(0,long/2,side*2,long,0,'wood')
 g.plane(0,0,long/2,2*side,long,floor,X,back)
 for(let i=0;i<35;i++){
  let z=i*.678
  g.box(.0,.0003,z,side*2,.0009,.009,ink)
  for(let x=-4.7+(i%2)*2.142;x<side;x+=4.07)g.box(x,.0003,z+.339,.007,.0008,.678,ink)
 }
 g.box(0,H+.06,long/2,2*side,.12,long,yellowPaint)
 panelled(g,.0,long,PI,side*2)
 for(let s of [-1,1]){
  panelled(g,s*side,long/2,-s*half,long)
  for(let j=0;j<3;j++)pipe(g,s*(5.729-.261*j),H-.207,long/2,long,.081,j===1?oxide:alloy,8,1)
  for(let j=0;j<6;j++){
   let z=1.571+3.507*j
   g.box(s*(side-.137),1.691,z,.244,3.387,.187,rib,.029)
   g.beam([s*(side-.123),2.676,z],[s*(side-.813),H-.146,z],.121,.164,alloy)
   g.box(.0,H-.076,z,12.473,.151,.193,alloy,.023)
   g.block(s*(side-.07),z,.416,.21,3.169)
  }
  for(let z of [8.781,13.41,16.99,20.662]){
   let y=1.839+.11*sin(z)
   porthole(g,s*(side-.053),y,z,.554,-s*half)
   const key=s===1&&z===13.41
   const bright=key?1.216:z===8.781?.38:z===16.99?.814:.683
   g.light(s*5.887,y+.173,z,0x8fdff3,8.742*bright,[.049,.343,.312],1.12)
   g.glow(s*5.988,y,z,0x9ddfff,.934,.236*bright)
   g.shaft([s*6.09,y,z],[s*1.047,.0,z-(key?1.761:.526)],.423,.83,0x94ceea,.073*bright,.0171)
  }
 }
 passage(g,6.371,[[-3.827,1.692,2.236],[0,2.183,2.341],[4.787,1.432,1.273]])
 passage(g,18.093,[[-4.323,1.569,1.262],[1.13,2.312,2.227]])
 signed(g,0,2.748,6.226,1.488,.445,P.curfew,PI)
 signed(g,.0,2.94,.176,1.734,.532,P.restName)
 signed(g,1.137,2.671,17.917,1.559,.488,P.onWatch,PI)
 signed(g,-3.828,2.6,6.517,1.218,.487,P.galley)
 signed(g,-4.336,1.942,17.917,1.109,.414,P.guard,PI)
 g.push(4.787,1.24,6.158,PI);warn(g,0,.111,0,1.563);g.pop()
 g.push(-4.323,1.226,18.297);warn(g,0,.114,0,1.525);g.pop()
 for(let z of [4.506,6.795,8.944,12.226,16.217,19.426,22.139]){
  let x=z>18?-1.831:z<6?-1.283:0
  let r=z===6.795?.23:z===16.217?.04:z===8.944?.181:z===12.226?.842:.637
  g.cyl(x,H-.283,z,.012,.569,ink,8)
  g.lathe(x,H-.697,z,[[.29,.01],[.272,.031],[.073,.168],[.072,.219],[0,.229]],greenPaint,20)
  g.ring(x,H-.683,z,.294,.011,brass,24)
  g.ball(x,H-.694,z,.074,.104,.074,lamp(0xffcc88,3.12*r),12,8)
  g.glow(x,H-.752,z,0xffc88a,.534,.459*r)
  g.light(x,H-.831,z,0xffc488,1.329*r,.157)
  if(z===12.226||z===22.139)g.shaft([x,H-.823,z],[x-.26,.023,z+.17],.073,1.964,0xffdeb5,.043,.0)
 }
 g.lesson(-4.329,18.092,2.316,3.77,'<kbd>C</kbd> くぐる')
 g.lesson(4.757,6.371,2.022,3.788,'<kbd>C</kbd> くぐる')
}
export function iceCup(g,x,y,z,tag,spin=0,s=1,detailed=false){
 g.push(x,y,z,spin,.0,.0,s)
 const n=detailed?64:21
 g.lathe(0,0,0,[[.037,.0],[.037,.007],[.041,.008],[.054,.073],[.052,.075]],cups,n)
 g.ring(0,.043,0,.048,.001,tag?greenPaint:plum,n)
 g.ring(0,.029,0,.046,.002,star,n)
 for(let i=0;i<7;i++){
  g.push(0,.033,0,TAU*i/7)
  g.ball(.0,.0,.044,.013,.012,.003,star,10,7)
  g.ball(.003,.011,.045,.006,.002,.002,greenPaint,8,4)
  g.pop()
 }
 g.ring(0,.072,0,.054,.0028,ivory,n,9)
 g.cyl(0,.071,0,.053,.005,star,n)
 g.disc(0,.0738,0,.0527,decal(tag?P.frostA:P.frostB,.513,.031),n,1,true)
 g.box(.041,.074,.033,.012,.0007,.015,ivory,.0002)
 if(detailed){
  const rng=rand(tag?19122:4291)
  for(let j=0;j<63;j++){
   let a=rng(0,TAU),r=rng(.0516,.055),s=rng(.00021,.00089)
   g.ball(r*sin(a),.0748,r*cos(a),s,s*.72,s,rime2,5,3)
  }
 }
 g.pop()
}
function coldStorage(g){
 g.push(-5.572,0,1.679,half)
 g.box(0,.46,0,1.717,.892,1.03,cups,.059)
 g.block(0,0,1.724,1.071,.964)
 g.box(0,.917,0,1.736,.118,1.087,alloy,.039)
 for(let d of [-1,1]){
  g.box(.837*d,.913,.0,.064,.161,1.083,ivory,.009)
  g.box(.0,.92,.478*d,1.697,.136,.099,ivory,.013)
 }
 g.box(-.308,.977,-.017,.876,.026,.847,glass,.014)
 g.box(-.709,1.003,-.011,.041,.054,.427,gun,.011)
 for(let i=0;i<4;i++)g.box(.363,.946,-.311+i*.212,.654,.09,.202,rime,.021)
 iceCup(g,.291,1.003,.117,false,.236,1.48)
 iceCup(g,.487,1.013,.129,true,-.26,1.48)
 g.item('ice',.406,1.093,.153,.33,2.119)
 g.print(.0,.567,.517,.638,.237,P.iceLabel)
 g.push(-.653,.358,.518)
 for(let j=0;j<8;j++)g.box(0,.023*j,0,.228,.007,.008,ink)
 g.pop()
 g.light(.226,1.241,-.032,0xbfeeff,.25,.102)
 g.pop()
}
function tea(g){
 coldStorage(g)
 g.push(-6.181,0,4.091,half)
 bench(g,0,0,0,3.198,5)
 sink(g,.562,.893,.301,1.021)
 cupboard(g,-.104,1.637,0,2.641,.746,.356,wood,4)
 strip(g,-.146,1.524,.427,1.321,0,0xfff8d8,1.186)
 pot(g,-.562,.867,.368,true)
 g.item('rice',-.571,1.038,.394,.247,1.823)
 bowl(g,-.901,.865,.39,.104,enamel)
 for(let j=0;j<5;j++)mug(g,-1.337+j*.143,.865,.137,.05,j%2?green:ivory)
 g.item('peel',1.188,.931,.37,.226,1.784)
 for(let j=0;j<4;j++)glassBottle(g,1.159+.091*j,.868,.157+j*.05,jar,.697+j*.071)
 g.pop()
 g.push(-3.294,0,3.888,.067)
 desk(g,0,.764,0,1.233,1.936,bark,0)
 for(let k of [-1,1]){
  chair(g,.821*k,.0,.467*k,k*1.446+.339,wood,lining)
  bowl(g,.316*k,.779,.41*k,.087,enamel,true)
  mug(g,.0,.771,.623*k,.046)
 }
 pot(g,-.132,.769,.163)
 book(g,.127,.768,-.401,.281,.033,.373,yellowPaint,-.316,true)
 g.item('serving',.112,.839,-.411,.24,1.918)
 g.pop()
 g.push(-3.91,1.952,.166)
 poster(g,0,0,0,1.41,.914,P.cyclePath,-.017)
 g.item('cycle',0,0,0,.633,2.791)
 g.pop()
 g.push(-2.434,0,.517,.227)
 plant(g,0,0,0,.289,31,3)
 g.pop()
 toll(g,2.136,0,.609,-.298,P.phone)
 g.push(5.932,0,2.986,-half)
 shipLocker(g,.0,.0,.0,0,7,2,'cap',greenPaint)
 g.item('word',1.151,1.516,.364,.303,1.887)
 g.pop()
 g.push(3.217,0,3.521,-.178)
 desk(g,.0,.784,0,2.131,1.017,walnut,-1)
 deskLamp(g,.679,.781,-.212,-.42,true)
 book(g,.063,.786,.013,.268,.025,.343,marine,.167,true)
 g.item('register',.046,.823,.034,.308,2.212)
 cassette(g,.493,.786,.241,-.074)
 g.item('order',.499,.817,.222,.144,1.917)
 chair(g,-.391,0,.869,.334,wood,greenPaint)
 plant(g,-.861,.796,-.148,.12,16)
 g.pop()
 porthole(g,4.134,1.939,.085,.577)
 g.push(2.888,1.351,6.191,PI)
 poster(g,.0,.322,.011,.847,.621,P.summer,.04);g.pop()
 snare(g,2.227,1.371,6.55,.0,'sleepCall')
 g.pin('galleyLure',-4.443,1.711,1.857)
 g.pin('goToIce',-4.982,1.349,2.216)
 g.pin('before',.0,1.312,8.443)
 g.safe(.0,.0,2.132,-1.221,1.449,6.358,1.263,'宿直棟')
}


function instruments(g,x,z){
 g.push(x,.0,z,PI)
 desk(g,0,.812,0,3.164,1.176,cedar,-1)
 deskLamp(g,-1.267,.812,.06,.169,true)
 g.push(-.501,.825,.0,.055)
 panel(g,0,.378,-.072,.976,.769,.616,alloy,.029)
 g.box(0,.363,.236,.912,.681,.032,greenPaint,.008)
 for(let s of [-1,1]){
  let x=.217*s
  dial(g,x,.535,.263,.147,gun,P.tagDial)
  g.push(x,.236,.269,0,half)
  g.cyl(0,.0,.0,.072,.031,brass,15,.014)
  g.cyl(0,.043,.0,.054,.079,bakelite,15,.015)
  g.pop()
  g.box(x,.114,.257,.286,.048,.018,brass)
  g.print(x,.114,.267,.247,.045,P.curfew)
 }
 g.item('echoTest',0,.369,.379,.402,2.116)
 g.pin('coin',.027,.557,.472)
 g.pop()
 g.push(.543,.813,.213,-.121)
 phone(g,false,true,false,plum)
 g.item('alarum',0,.187,.08,.211,2.151)
 g.pop()
 photo(g,.327,.814,.438,P.palm,-.099,.236)
 book(g,1.182,.811,.294,.294,.028,.341,tealBook,.109,true)
 g.item('diary',1.173,.883,.268,.212,1.827)
 chair(g,.0,.0,1.149,-.089,walnut,frame)
 g.pop()
}
const tealBook=M(10,[.119,.248,.237],.511,.392,.189)
function lounge(g){
 instruments(g,-2.912,22.866)
 g.push(5.96,.0,21.109,-half)
 shipLocker(g,-.328,.0,0,0,7,5,'leftCoat',alloy)
 boots(g,.919,.0,.663,-.381)
 g.pop()
 g.push(.242,.0,23.181,PI)
 panel(g,.0,1.641,.012,2.481,1.486,.09,cedar,.03)
 g.box(.0,1.641,.066,2.311,1.326,.019,brownPaper)
 poster(g,-.493,1.653,.081,.761,1.118,P.helmetLog,.078)
 poster(g,.317,1.91,.079,.717,.481,P.fairPair,.049)
 poster(g,.713,1.48,.093,.347,.228,P.palm,-.179)
 poster(g,.219,1.226,.081,.517,.379,P.father,-.039)
 g.item('catchBoard',.347,1.849,.137,.307,2.161)
 g.item('volunteer',-.511,1.658,.117,.307,2.161)
 strip(g,.0,2.416,.242,1.897,0,0xffdda4,1.393)
 g.pop()
 g.push(3.541,0,21.721,-.148)
 desk(g,0,.43,0,2.14,1.29,cedar,0)
 for(let s of [-1,1]){
  g.box(.474*s,.198,-1.016,.779,.393,.616,lining,.059)
  g.block(.474*s,-1.016,.781,.613,.397)
  mug(g,.499*s,.437,-.179,.047,green)
  g.box(.129*s,.436,.19,.134,.012,.231,brownPaper)
 }
 bowl(g,-.356,.436,.0,.148,ivory)
 g.item('persimmon',-.356,.559,.0,.303,2.203)
 g.pop()
 porthole(g,3.64,1.637,23.532,.681,PI)
 g.push(-5.934,.0,19.697,half)
 snare(g,0,1.221,.061,0,'loungeBell')
 g.pop()
 g.pin('dormLure',-4.91,1.223,19.724)
 g.safe(.0,.0,20.219,1.849,1.279,15.385,2.313,'当直日誌')
 g.pin('searching',.0,1.481,13.271)
}
export function bunks(g){
 steps(g);tea(g)
 for(let i=0;i<6;i++)crib(g,i%2?2.43:-2.43,8.936+3.427*(i>>1),i)
 // Make the fourth bed look toward the window side, matching the light in the photo.
 g.pin('fourth',2.427,1.161,12.341)
 g.pin('first',.0,1.349,9.186)
 g.safe(-.09,.0,11.138,1.634,1.281,12.212,1.121,'仮眠室')
 g.lesson(.0,13.628,8.414,2.361,'<kbd>C</kbd> しゃがむと足音を抑えられる','bunkChase !bunkFree')
 cage(g,4.412,2.711,10.993,0xffb666,0,1.421)
 cage(g,-3.431,2.682,14.081,0xffa156,.328,1.189)
 snare(g,5.837,1.162,12.023,-half,'midBell')
 g.pin('middleLure',5.162,1.583,12.419)
 g.push(-5.863,.0,10.463,half)
 shipLocker(g,0,0,0,0,4,3,'pocket',alloy)
 g.pop()
 lounge(g)
}

// Frost is wiped in display space exactly over the two printed lids.
export function icebox(g){
 g.push(.0,.0,1)
 g.box(.0,-.062,.0,.483,.101,.384,alloy,.015)
 g.plane(.0,-.01,.0,.47,.38,gun,X,back)
 const fleck=rand(3511)
 for(let k=0;k<16;k++)g.box(.0,-.007,-.15+.02*k,.389,.011,.019,rime,.003)
 for(let k of [-1,1]){
  g.box(k*.192,.0,0,.024,.212,.373,alloy,.009)
  g.box(.0,.0,k*.164,.394,.212,.035,washed,.006)
  g.box(.0,.108,k*.171,.473,.028,.051,gun,.011)
  for(let j=0;j<4;j++){
   g.push((j-1.5)*.089,.026,k*.123,fleck(-.31,.28),0,.061)
   g.box(.0,.0,.0,.078,.071,.054,j===2&&k===1?paperYellow:wrap,.016)
   g.box(.0,.0,.0,.018,.074,.058,j===1?paperYellow:ink,.003)
   g.box(-.012,.0378,.014,.045,.001,.018,wrap)
   g.print(-.012,.0386,.014,.042,.015,P.seal,X,back)
   g.pop()
  }
  iceCup(g,k*.069,.0,0,k>0,k*.031,1,true)
 }
 // Wooden pudding spoon wrapped in split cellophane.
 g.push(.0,.087,.098,.119,.0,.046)
 g.box(-.017,0,.0,.104,.0025,.013,wood,.006)
 g.ball(-.066,.0,.0,.008,.0014,.0066,wood,17,7)
 g.ball(.049,.0,.0,.027,.0017,.014,wood,28,7)
 g.pop()
 for(let i=0;i<439;i++){
  let x=fleck(-.182,.182),z=fleck(-.09,.09)
  if(Math.hypot(abs(x)-.069,z)<.052)continue
  let s=fleck(.0005,.0059),y=fleck(.0,.007)
  g.push(x,y,z,fleck(0,PI),fleck(-.281,.255)).ball(.0,.0,.0,s,s*.722,s*fleck(.843,1.59),rime2,8,5).pop()
 }
 g.light(-.151,.144,-.054,0xffe0bb,.058,.057)
 g.light(.12,.163,.013,0x9fe7ff,.069,.073)
 g.light(.013,.211,.116,0xffebc6,.081,.067)
 g.pop()
}
const washed=M(3,[1.29,1.38,1.413],.267,.286,.212)

export const bunkParts={
 whisperPot(g){
  g.lathe(0,0,0,[[0,-.067],[.044,-.067],[.063,.078],[.059,.078],[.041,-.063],[0,-.063]],cups,29)
  g.ring(0,.076,0,.063,.0025,red,24,6)
  g.ring(0,.027,0,.057,.0033,blue,24,6)
  g.ring(0,-.059,0,.045,.0028,ivory,19,5)
  g.cyl(.0,-.065,.0,.008,.009,red,12)
 },
 whisperLine(g){g.cyl(.0,.5,.0,.0027,1.006,creamCord,6)},
 hisPhoto(g){
  g.push(.0,.0,-.021,PI,0,.013)
  g.box(.0,.0,.017,.318,.239,.004,brownPaper,.002)
  g.print(.0,.0,.0198,.303,.2,P.palm)
  g.pop()
  g.box(.0,.121,.0,.026,.049,.067,wood,.006)
  g.rod([.0,.117,-.036],[.0,.117,.037],.003,gun,6)
 }
}
export function talkThrough(obj,m,opt){
 let u=opt.thread||{},t=u.t||0
 let lift=smooth(.12,1.711,t),tilt=smooth(.628,1.87,t)
 let off=opt.flags?.cupOther
 let slack=u.shake||0
 let rise=slack*(sin(34*t)*.004+.006*cos(23*t))
 // The bottom cup slides to the rail and turns as tension comes on the thread.
 let b=pose([.286-lift*.11,.607+lift*.135+rise,-.17-.452*lift],-.675*tilt,-tilt*1.116,.159+.141*lift,.968)
 let a=pose([.286-.047*lift,1.786+rise*1.4,-.17-lift*.16],.017,-.16*lift,.126+slack*.12*cos(32*t),.968)
 const place=q=>mat4.multiply(mat4.create(),m,q)
 if(!off){
  const link=(p,b)=>{
   let [dx,dy,dz]=sub(b,p),l=dist(b,p)
   obj('whisperLine',place(pose(p,atan2(dx,dz),atan2(hypot(dx,dz),dy),0,[1,l,1])))
  }
  let chain=[pt(a,0,-.067,0),[.391-.146*lift,1.737,-.521],[.397-.152*lift,1.588,-.648]]
  for(let i=1;i<10;i++){
   const s=i/10,f=sin(PI*s)
   chain.push([.397-.152*lift+f*(.101*(1-lift)+rise*2.211),mix(1.588,.728,s),-.648-f*(.097*(1-lift)+.011+rise)])
  }
  chain.push([.397-.152*lift,.729,-.648],pt(b,0,-.067,0))
  for(let i=1;i<chain.length;i++)link(chain[i-1],chain[i])
 }
 obj('whisperPot',place(a),{occluder:[0,-.017,0,.055]});obj('whisperPot',place(b),{occluder:[0,-.019,0,.055]})
}
