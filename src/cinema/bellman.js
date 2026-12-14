import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from '../place/stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from '../place/fittings.js'
import {P} from '../place/type.ts'
import {pose,mat4,mat,clamp,dist,pt,dir,dot,mix,smooth,rand as seeded} from '../core/math.ts'

const bronze=M(4,[1.673,1.337,.811],.387,.286,.688)
const gold=M(1,0xe4a457,.273,.277,.706)
const dead=M(3,[.682,.573,.469],.361,.43,.45)
const hemp=M(17,[.68,.511,.291],.312,.761,.048)
const drift=M(17,[.414,.451,.413],.141,.596,.06)
const straps=M(17,[.267,.259,.19],.071,.629,.04)
const tape=M(17,[1.94,1.77,1.351],.128,.371,.127)
const rind=M(19,[2.58,1.317,1.017],.387,.43,.128)
const seal=M(1,0x222222,.134,.28,.291)
const visor=M(1,[.083,.126,.134],.097,.096,.676,0,10)
const edge=M(4,[1.63,1.579,1.423],.238,.317,.616)
const blank=M(8,0x161b1d,.281,.241,.728)
const amber=M(4,[1.964,1.214,.318],.483,.517,.211)
const coating=M(3,[.711,.69,.521],.377,.312,.573)
const pin=M(0,[1.49,1.17,.819],.263,.328,.713)
const stripe=M(17,[1.757,.746,.241],.087,.5,.11)
const sign=M(32+P.seal,0xc1a366,1,.529,.182,.111,2)
// The silhouette of an empty seven-bolt helmet echoes the shape of a dial.
// World +Z is forwards. Faceplate is shallow domed glass held by a real rim.
function aperture(g,x,y,z,r,ry=0,rx=0,front=false,breath=false){
 g.push(x,y,z,ry,rx)
 g.push(0,0,0,0,half)
 g.cyl(0,.003,0,r*1.291,.044,bronze,56,.006)
 g.cyl(0,.024,0,r*1.242,.018,edge,56,.002)
 g.ring(0,.035,0,r*1.181,.0045,gold,58,7)
 g.ring(0,.037,0,r*1.081,.006,seal,56,9)
 g.ring(0,.046,0,r*1.05,.0053,bronze,56,8)
 g.ring(0,.047,0,r*1.013,.00161,gold,56,5)
 g.cyl(0,.035,0,r,.008,blank,55)
 // A convex spherical cap; normals point upwards in disk space.
 g.grid(62,16,TAU*r,r,breath?trace(visor,41):visor,(u,v)=>{
  let a=TAU*u,rad=r*(1-v),t=rad/r,n=norm([sin(a)*t*.273,1,cos(a)*t*.273])
  return [rad*sin(a),.0396+(1-t*t)*r*.1443,rad*cos(a),...n,.462*t*sin(a)+.5,.462*t*cos(a)+.5]
 })
 g.pop()
 for(let j=0;j<(front?12:8);j++){
  let a=(j+.5)*TAU/(front?12:8)
  bolt(g,1.164*r*sin(a),1.164*r*cos(a),.036,r*.057,j%4===1?dead:brass,6)
 }
 if(front){
  for(let i of [-1,1]){
   let yy=.064*i
   g.box(-.151,yy,.019,.033,.089,.023,bronze,.007)
   g.push(-.134,yy,.029,0,0,i*.437)
   g.cyl(0,0,0,.012,.074,edge,16,.0015)
   g.cyl(0,.035,0,.0127,.014,pin,16,.001)
   g.pop()
  }
  g.push(.137,-.007,.033,0,half)
  g.cyl(0,.022,0,.013,.024,gold,17,.002)
  g.push(0,.02,0,-.391).box(0,.017,0,.012,.017,.067,bronze,.004).pop()
  g.pop()
  g.push(0,-.141,.002,0,PI*.36)
  g.box(0,0,0,.153,.007,.037,bronze,.002)
  g.print(0,.004,0,.119,.029,P.tender,X,back,.211)
  g.pop()
 }else{
  for(let n of [-1,1]){
   g.rod([n*r*.41,-.93*r,.061],[n*r*.41,.93*r,.061],.0057,edge,8)
   g.rod([-.93*r,n*r*.41,.059],[.93*r,n*r*.41,.059],.0058,edge,8)
  }
 }
 g.pop()
}
export function helmet(g,unseal=false,breath=false){
 if(unseal)hollow(g)
 else g.ball(.0,.169,-.018,.204,.221,.211,bronze,46,31)
 g.lathe(0,0,-.025,[[.142,-.041],[.186,-.024],[.19,.004],[.178,.009],[.164,.053],...(unseal?[[.136,.061]]:[[.178,.124],[.178,.177]])],bronze,48)
 for(let [h,w,d,m] of [[.002,.183,.016,gold],[.018,.187,.007,edge],[.038,.168,.009,dead]])g.ring(0,h,-.021,w,d,m,48,8)
 // Dark, worn saddle strap over the crown
 g.grid(9,22,.071,.632,straps,(u,v)=>{
  let a=(v-.5)*2.707-(unseal?.221:0),b=(u-.5)*.088,k=Math.sqrt(1-b*b/.042)
  return [b,.171+cos(a)*.224*k,-.018+sin(a)*.212*k,b/.203,cos(a),sin(a)]
 })
 if(!unseal)aperture(g,0,.174,.151,.106,0,-.028,true,breath)
 for(let s of [-1,1]){
  aperture(g,.172*s,.193,-.007,.067,s*1.348,-.073,false)
  g.push(.102*s,.318,.089,s*.746,-.817)
  g.cyl(0,0,0,.009,.061,bronze,14)
  g.box(0,.012,.006,.037,.047,.049,edge,.007)
  bolt(g,0,.017,.031,.008)
  g.pop()
  g.push(s*.149,.044,.081,s*1.03,.124)
  g.push(0,0,0,0,half)
  g.cyl(0,.021,0,.046,.065,gold,18,.003)
  for(let j=0;j<4;j++)g.cyl(0,.03+j*.009,0,.049,.005,edge,19)
  g.cyl(0,.071,0,.036,.048,seal,20,.006)
  for(let j=-2;j<=2;j++)g.box(j*.008,.094,0,.005,.006,.034,gun)
  g.pop().pop()
 }
 // Telescopic coupling on the back. A circular gasket visible in profile.
 g.push(-.021,.154,-.196,0,-half)
 g.cyl(0,.021,0,.081,.067,edge,24,.007)
 g.cyl(0,.069,0,.058,.037,gold,21,.004)
 g.ring(0,.086,0,.036,.008,seal,22)
 for(let k=0;k<7;k++)g.push(0,0,0,k*TAU/7).cyl(0,.049,.069,.008,.024,gun,6).pop()
 g.pop()
 g.push(0,.353,.098,0,-1.016)
 g.push(0,0,0,0,half).cyl(0,.008,0,.036,.022,bronze,34,.002).pop()
 g.print(0,0,.0193,.065,.065,sign)
 g.pop()
}
function drape(g,contour,m,spans=30,phase=6){
 const rnd=rand(215)
 function point(a,t){
  let [y,w,d,z=0,x=0,r=.024]=contour[t]
  let fold=.63*cos(13*a+t*.24+phase)+.46*sin(9*a-t*.57)+cos(3*a-t*.89)*.251
  let sag=.039*sin(a*3+phase)*r*(2+sin(t))+r*.162*sin(a*2+t*.5)
  return [sin(a)*w*(1+r*fold)+x,y+sag,z+cos(a)*d*(1+r*fold)]
 }
 g.grid(spans,contour.length-1,contour[1][1]*TAU,abs(contour.at(-1)[0]-contour[0][0]),m,(u,v,i,j)=>{
  let a=TAU*u,t=point(a,j)
  let n=norm(cross(sub(point(a+.006,j),point(a-.006,j)),sub(point(a,min(contour.length-1,j+1)),point(a,max(0,j-1)))))
  return [...t,...n]
 })
}
const trunk=[
 [-.231,.119,.082,.001,0,.006],[-.201,.185,.117],[-.152,.223,.148,.005],[-.081,.241,.179,.011],
 [-.043,.239,.179,.012],[-.036,.213,.158],[.038,.221,.151],[.059,.236,.167,.005],
 [.08,.232,.165,.006],[.118,.201,.143],[.146,.23,.167,.01,0,.038],[.169,.241,.158,.009],[.198,.221,.142],
 [.252,.254,.167,.013],[.319,.26,.166,.026],[.392,.267,.153,.018],[.447,.271,.146,.009],[.491,.244,.122],[.527,.166,.102],[.56,.129,.117]
]
function tunic(g){
 drape(g,trunk,drift,44)
 g.push(0,.502,-.005,0,0,0,[1,.82,.881])
 g.lathe(0,0,0,[[.211,-.086],[.269,-.069],[.251,-.02],[.226,.019],[.205,.064],[.184,.084],[.183,.144],[.114,.171]],coating,44)
 g.ring(0,.085,0,.194,.019,bronze,44)
 g.ring(0,-.054,0,.258,.013,gold,44)
 for(let n=0;n<7;n++){
  g.push(0,0,0,n*TAU/7,0)
  g.box(0,.049,.194,.037,.111,.061,bronze,.006)
  g.cyl(0,.116,.191,.017,.023,gun,6)
  g.pop()
 }
 g.pop()
 g.push(0,-.011,.005,0,0,0,[1,1,.744])
 g.cyl(0,0,0,.244,.088,hemp,44,.006)
 for(let z of [-.035,.035])g.ring(0,z,0,.243,.004,straps,41)
 g.pop()
 for(let n=0;n<10;n++){
  g.push(.252*sin(.18+n*TAU/10),-.02,.179*cos(.18+n*TAU/10),.18+n*TAU/10)
  g.box(0,0,.008,.126,.107,.061,dead,.016)
  g.box(0,0,.023,.033,.116,.048,straps,.007)
  g.pop()
 }
 for(let s of [-1,1]){
  g.push(s*.159,.16,0,0,0,-s*.073)
  let path=[[0,-.192,.131],[0,-.067,.134],[0,.002,.151],[.006*s,.15,.164],[.014*s,.19,.168],[.035*s,.246,.141],[.044*s,.311,.099],[.043*s,.332,.001],[.036*s,.291,-.116],[.007*s,.144,-.141],[0,-.158,-.129]]
  for(let i=0;i<path.length-1;i++)g.beam(path[i],path[i+1],.053,.018,hemp)
  for(let j of [-1,1])g.tube(path.map(([x,y,z])=>[x+j*.025,y,z]),.0028,brass,6)
  g.box(0,.029,.149,.069,.061,.028,bronze,.007)
  g.box(0,.029,.164,.053,.036,.007,straps,.003)
  g.box(0,.028,.177,.013,.053,.008,gun)
  g.pop()
  g.push(.136*s,.256,-.169,-s*.014)
  g.cyl(0,.038,-.021,.074,.457,marine,23,.022)
  g.cyl(0,.286,-.021,.051,.046,gun,13)
  for(let n of [-.144,.043,.231])g.cyl(0,n,-.021,.079,.031,straps,23,.004)
  g.pop()
 }
 g.box(0,.276,.187,.234,.253,.066,dead,.028)
 g.box(0,.29,.218,.191,.153,.016,bronze,.009)
 g.box(0,.29,.228,.176,.14,.01,seal,.009)
 g.push(-.047,.328,.231,0,half)
 g.cyl(0,.006,0,.039,.018,brass,26,.003)
 g.disc(0,.017,0,.033,decal(P.meter,.18,.119),26,1,true)
 g.pop()
 g.box(.04,.321,.248,.061,.049,.04,ink,.003)
 for(let j=0;j<4;j++)g.box(.04,.307+.009*j,.275,.053,.004,.018,gun)
 g.print(.011,.257,.236,.121,.044,P.canvasTag,X,Y,.156)
 g.tube([[.101,.209,.195],[.158,.224,.183],[.2,.295,.172],[.213,.413,.156],[.237,.507,.03],[.24,.487,-.16],[.167,.394,-.213]],.018,rubber,12)
 g.tube([[-.083,.169,.208],[-.097,.121,.268],[-.178,.093,.23],[-.211,.131,.144]],.013,rind,11)
}
function flexible(g,lower=false,arm=false){
 // In limb space Y runs from zero to -one. The animator sets the individual length.
 let r=arm?lower?.076:.096:lower?.092:.119,n=arm?lower?.063:.081:lower?.081:.096
 const rows=[]
 for(let [q,s] of [[0,.73],[.074,.91],[.171,1.039],[.224,.981],[.261,1.023],[.301,.917],[.348,.99],[.443,1.107],[.5,1.074],[.56,.981],[.61,1.014],[.7,.957],[.77,.927],[.802,1.099],[.861,1.037],[.933,.913],[1,.846]]){
  let S=s*mix(r,n,q)
  rows.unshift([-q,S,S*.964,-sin(q*PI)*.009,.004*cos(q*PI),.062])
 }
 drape(g,rows,drift,24,lower?1:4)
 g.ball(0,-.044,0,r*.972,.193,r*.923,drift,18,10)
 g.ball(0,-.931,0,n*.851,.243,n*.902,drift,18,10)
 let root=lower?-.799:-.312
 g.cyl(0,root,0,mix(n,r,lower?.316:.768)*1.075,lower?.199:.108,straps,24)
 for(let a of [-1,1])g.cyl(0,root+.033*a,0,mix(n,r,lower?.316:.768)*1.084,.011,hemp,24,0,0)
 if(arm&&!lower)g.cyl(0,-.328,0,r*1.067,.048,tape,24,0,0)
 if(arm&&lower){
  g.cyl(0,-.921,0,n*1.088,.119,bronze,24)
  for(let j of [-.038,.038])g.cyl(0,-.921+j,0,n*1.105,.022,gold,24)
 }
 if(!arm&&lower){
  g.push(0,-.144,.061)
  g.ball(0,0,0,.081,.229,.042,rind,16,10)
  for(let i=-2;i<=2;i++)g.box(0,i*.063,.041,.113,.022,.014,gun)
  g.pop()
 }
}
function shoe(g){
 g.box(0,-.078,.032,.171,.058,.34,dead,.016,2)
 for(let k=-3;k<4;k++)g.box(0,-.111,.034+.044*k,.169,.017,.026,rubber,.004)
 g.box(0,-.028,.049,.166,.095,.336,rind,.034,2)
 g.ball(0,.036,-.016,.086,.129,.121,rind,18,10)
 g.box(0,.018,.145,.171,.08,.146,bronze,.031,2)
 for(let j=0;j<4;j++)g.box(0,.063,.054-j*.014,.169,.012,.028,hemp,.006)
 g.cyl(0,.092,-.024,.096,.062,sashBoot(),19,.013)
 g.cyl(0,.107,-.024,.097,.02,gun,19)
}
function sashBoot(){return dead}
export function skipperCap(g){
 const salt=M(16,[1.224,1.079,.842],.14,.728,.01), navy=M(16,[.163,.188,.247],.139,.579,.036)
 g.push(.0,.0,.005,0,.0,0,[1,1,1.132])
 g.lathe(0,0,0,[[.122,0],[.128,.009],[.132,.044],[.163,.059],[.175,.081],[.177,.093],[.17,.1],[.128,.113],[.061,.124],[.013,.126],[.0,.125]],salt,64)
 g.cyl(0,.022,0,.134,.044,navy,53,.005)
 g.ring(0,.041,0,.134,.0035,gold,51,9)
 g.ring(0,.012,0,.134,.0038,gold,51,9)
 g.ring(0,.095,0,.174,.0037,cream,54,8)
 g.pop()
 g.push(0,0,.107,0,.14,0,[.725,.722,1])
 g.ball(0,0,0,.182,.013,.103,ink,48,17)
 g.pop()
 g.push(0,.045,.165,0,half)
 g.cyl(0,0,0,.032,.018,navy,36,.004)
 g.ring(0,.012,0,.029,.003,gold)
 g.ring(0,.013,-.012,.0061,.002,gold)
 g.rod([0,.013,-.006],[0,.013,.018],.0027,gold)
 g.rod([-.011,.013,-.003],[.011,.013,-.003],.0027,gold)
 g.tube([[-.017,.013,.009],[-.011,.013,.014],[0,.013,.019],[.013,.013,.014],[.018,.013,.008]],.003,gold,8)
 g.pop()
}
export const diverMeshes={breathGlass:g=>helmet(g,false,true),skipperCap,siebe:helmet,load:tunic,sole:shoe,
 quad:g=>flexible(g,false,false),calf:g=>flexible(g,true,false),
 bicep:g=>flexible(g,false,true),fore:g=>flexible(g,true,true)}


import {quat,length} from '../core/math.ts'
diverMeshes.hoistTape=g=>{
 g.cyl(0,-.5,0,.0228,1.021,rubber,16)
 g.cyl(0,-.036,0,.027,.071,bronze,18,.004)
 g.cyl(0,-.925,0,.028,.146,chrome,18,.006)
 g.cyl(0,-.897,0,.029,.021,rust,17,.003)
}
diverMeshes.reed=g=>{
 g.cyl(0,-.5,0,.033,1.112,rubber,14)
 g.cyl(0,-.51,0,.0362,.287,dead,16)
}
function twoBones(A,B,guide,upper,lower){
 const v=sub(B,A),l=length(v),d=norm(v),f=norm(mad(guide,d,-dot(guide,d)))
 const z=min(upper,(l*l+upper*upper-lower*lower)/(2*max(.001,l)))
 return mad(mad(A,d,z),f,Math.sqrt(max(.00013,upper*upper-z*z)))
}
function part(root,a,v){
 const pivot=mat4.fromRotationTranslation(mat(),quat.rotationTo(quat.create(),[0,-1,0],norm(v)),a)
 const m=mat4.multiply(mat(),root,pivot)
 return mat4.scale(m,m,[1,length(v),1])
}
function offset(m,p,y=0,x=0,z=0,s=1){return pose(p,y,x,z,s,mat4.clone(m))}
export function suitPose(o,t=0){
 let walk=clamp(o.walk||0),cycle=o.cycle??t*.714,ang=cycle*TAU
 let s=sin(ang),c=cos(ang),heel=cos(2*ang),effort=sin(t*2.4)*.006
 let sink=o.sink||0,h=.994+effort*.29-heel*.017*walk-sink
 const base=pose(o.p,o.yaw||0,o.pitch||0,o.roll||0,o.size||1)
 const chest=pose([-.042*s*walk,h,.0],-.081*c*walk+(o.twist||0),.032+walk*(.099+.023*heel)+(o.lean||0)+effort,.053*s*walk+(o.slump||0))
 const mask=offset(chest,[0,.551+effort*.501,-.014],(o.turn||0)+c*.053*walk,(o.nod||0)-.04-.062*walk+effort+.026*heel*walk,(o.tilt||0)-.083*s*walk)
 const face=mat4.multiply(mat(),base,mask)
 return {base,chest,mask,face,walk,cycle,s,c,heel,
  inlet:pt(face,0,.174,.202),eyes:pt(face,0,.172,.065),look:dir(face,0,.026,1)}
}
export function bellman(record,o,t){
 const {base,chest,mask,walk,cycle,s,c}=suitPose(o,t)
 const show=(id,m)=>record(id,mat4.multiply(mat(),base,m),{kind:6,translucent:id==='bubble',noShadow:id==='bubble'})
 if(o.unseal!=null){
  show('hollow',mask)
  let frame=offset(mask,[-.143,.174,.201],-clamp(o.unseal)*1.878)
  show('latch',frame)
  if(o.child14){
   // Both hands come out through the same 21 cm opening. Place the
   // wrists behind the bronze so the gasket covers the joint.
   for(const f of [-1,1]){
    const k=smooth(f>0?.169:0,1,o.child14)
    if(k<.003)continue
    const slip=sin(t*3.816+f*1.154)*.047
    const wrist=offset(mask,[.044*f,.146+.011*f,.009+.197*k],.193*f,.863-.471*k+slip*2,-f*(.19+.136*k+slip),[-f*.958,.958,.958])
    const base=pt(wrist,0,.003,0)
    const v=norm(dir(mask,.089*f,.519+.051*f,.869))
    const arm=mat4.fromRotationTranslation(mat(),quat.rotationTo(quat.create(),Y,v),mad(base,v,-.196))
    show('guestArm',arm)
    show('guestHand',wrist)
   }
  }
  const sway=o.bail?.184*sin(t*3.122+.356)+.03*sin(t*8.6):0
  let call=offset(mask,[-.011+.051*sway,.19-.022*sway,.058],-.097,.31*sway,.721+sway)
  show('whisper',offset(call,[0,0,0],0,-1.563,0,.598))
  const seeded=rand(919)
  if(o.unseal>.29)for(let j=0;j<24;j++){
   let phase=o.unseal<.91?(o.unseal-.3)*1.71:1.031+(o.wash||0)
   let tt=(phase*1.79+j*.131)%1,k=j>6?.7:1
   let X=seeded(-.051,.056),Y=seeded(-.041,.059)
   let wet=pt(mask,X+sin(tt*7.25+j)*.014,.109+Y+tt*tt*seeded(.257,.608),.184+tt*.197)
   show('bubble',pose(wet,0,0,0,seeded(.0017,.0127)*sin(PI*tt)*k*smooth(.29,.71,o.unseal)))
  }
 }else show(o.smallHands?'breathGlass':'siebe',mask)
 if(o.skippersHat)show('skipperCap',offset(mask,[-.011,.353,.012],.094,-.093,.191,1.144))
 show('load',chest)
 for(let f of [-1,1]){
  const gait=(cycle+(f===1?.5:0)+1)%1
  let stride=o.stride||.99,pass=clamp((gait-.553)/.447),rise=sin(pass*PI),a=gait*TAU
  let x=f*(.162-.039*walk+.012*rise),z=mix(.032*f,(.269-gait+smooth(0,1,pass))*stride,walk)
  let foot=o.foot?.[f]||[x,.120+rise*.135*walk,z]
  show('sole',pose(foot,.153*f,o.toes?.[f]??(.424*sin(1.51*PI*pass+.406)*rise*walk),-.052*f*rise))
  if(o.bail){
   const q=pt(chest,f*.239,.419,-.053)
   const hook=pt(mat4.invert(mat(),base),o.bail[0],o.bail[1]-.397,o.bail[2]-f*.303)
   show('hoistTape',part(mat(),hook,sub(q,hook)))
  }
  let hip=pt(chest,f*.113,-.069,.002),knee=twoBones(hip,foot,[(o.knees??.124)*f,0,1],.431,.428)
  show('quad',part(mat(),hip,sub(knee,hip)))
  show('calf',part(mat(),knee,sub(foot,knee)))
  let shoulder=pt(chest,.262*f,.388,-.004)
  let swing=-cos(a+.208)*.166*walk
  let reach=clamp(o.reach?.[f]||0)
  let wrist=blend(pt(chest,f*(.341+.018*walk*sin(a)),-.196+abs(swing)*.387,.076+swing),o.hands?.[f]||[f*.163,1.506,.532],reach)
  let limit=sub(wrist,shoulder)
  if(length(limit)>.636)wrist=mad(shoulder,norm(limit),.636)
  let elbow=twoBones(shoulder,wrist,[f*(.41+.059*walk),-.142-.772*reach,-.884+reach*.471],.327,.307)
  show('bicep',part(mat(),shoulder,sub(elbow,shoulder)))
  show('fore',part(mat(),elbow,sub(wrist,elbow)))
  let roll=mix(-f*1.343,f*.03,reach)
  // rotate -Z down then forward as the palm turns toward the glass.
  show(reach>.572?'reach':'cup',pose(wrist,PI+f*(.059-.276*reach),mix(-1.337+swing,.474,reach),roll,[f*1.31,1.31,1.31]))
 }
 const a=pt(mask,-.021,.154,-.283),b=pt(mask,-.054,.058,-.499),c0=pt(chest,-.236,.577+.05*c*walk,-.371),d=pt(chest,-.136,.52,-.19)
 let last=a
 for(let j=1;j<=29;j++){
  const u=j/29,i=1-u,v=add(mul(add(mul(a,i),mul(b,u*3)),i*i),mul(add(mul(c0,3*i),mul(d,u)),u*u))
  show('reed',part(mat(),last,sub(v,last)));last=v
 }
}

// A physical inside for the reveal: the hinged face swings clear in a single shot.
// The shell and its lining share an aperture, with no black sphere behind it.
import {receiver} from '../place/objects.js'
function hollow(g){
 for(let r of [1,.948]){
  g.grid(62,37,1.026,.572,r==1?bronze:dead,(u,v)=>{
   let t=.604+(PI-.604)*v,phi=TAU*u
   let x=sin(t)*sin(phi),y=sin(t)*cos(phi),z=cos(t),k=r==1?1:-1
   return [.204*x*r,.172+.221*y*r,-.018+.211*z*r,x*k,y*k,z*k]
  })
 }
 g.push(0,.174,.164,0,half)
 g.lathe(0,0,0,[[.124,-.049],[.138,-.017],[.14,.005],[.126,.013],[.119,.011],[.109,.013],[.108,-.029],[.116,-.056]],bronze,57)
 g.ring(0,.014,0,.1158,.005,rubber,51)
 g.ring(0,.012,0,.136,.0031,brass,61)
 for(let j=0;j<15;j++){
  g.push(0,0,0,TAU*j/15)
  g.cyl(0,.011,.127,.0054,.0062,seal,8)
  g.cyl(0,.015,.127,.0034,.004,gun,6)
  g.pop()
 }
 g.pop()
 g.push(0,.181,-.135,0,half)
 g.cyl(0,.007,0,.087,.028,dead,28,.005)
 for(let j=0;j<6;j++)g.ring(0,.022,0,.026+j*.0097,.0026,j%4?rubber:brass,33)
 g.pop()
 // The earphone takes up the head cavity, wired to green cloth and a contact switch.
 g.tube([[.022,.224,-.069],[.058,.204,-.06],[.111,.242,-.023],[.094,.313,.011],[.037,.326,.006],[-.037,.285,.026],[-.081,.195,.054],[-.051,.125,.076],[-.019,.136,.028],[-.028,.138,-.052]],.0068,coating,9)
 g.tube([[-.069,.174,-.121],[-.089,.262,-.064],[-.034,.268,.022],[.012,.263,.017],[.049,.228,.063],[.058,.174,.072],[.032,.151,.037],[.024,.201,-.083]],.0039,red,7)
 for(let n of [-1,1]){
  g.push(n*.128,.116,-.04,n*-.272,.128)
  g.cyl(0,.057,0,.0264,.197,seal,14,.007)
  for(let k=0;k<6;k++)g.cyl(0,k*.019,0,.029,.006,brass,18)
  g.pop()
 }
 g.push(0,.115,.084)
 g.box(0,-.005,0,.102,.031,.032,seal,.006)
 g.box(.026,-.003,.017,.046,.018,.007,dead,.002)
 g.ball(-.021,.001,.021,.006,.006,.006,lamp(0xff380b,4),19,8)
 for(let k=0;k<3;k++)g.box(.015+k*.009,-.003,.021,.0041,.014,.007,ink)
 g.pop()
}
diverMeshes.hollow=g=>helmet(g,true)
diverMeshes.latch=g=>aperture(g,.143,0,-.05,.106,0,-.028,true)
diverMeshes.whisper=g=>{
 receiver(g)
 const brassLid=M(1,[1.563,1.309,1.091],.065,.241,.618)
 const iron=M(3,[1.216,1.259,1.314],.131,.483,.515)
 for(let k of [-1,1]){
  g.push(k*.126,-.035,0,0,0,-k*.247)
  g.cyl(0,-.043,0,.038,.003,iron,32,.001)
  g.ring(0,-.045,0,.037,.00147,brassLid,38,7)
  g.ring(0,-.045,0,.0294,.00074,brassLid,34,6)
  for(let n of [7,14])for(let j=0;j<n;j++){
   let a=TAU*j/n,r=.00149*n
   g.cyl(sin(a)*r,-.045,cos(a)*r,.0031,.003,ink,8)
  }
  g.pop()
 }
 g.cyl(0,-.015,0,.011,.013,brassLid,13)
 for(let i=0;i<3;i++)g.box(.029-i*.017,-.012,0,.009,.004,.023,gold,.001)
 let path=[]
 for(let j=0;j<=164;j++){
  let t=j/164,a=t*TAU*15
  path.push([-.154+.014*sin(a)+.164*t*t,.014+t*.132+.014*cos(a),.009+.101*t])
 }
 g.tube(path,.0043,rubber,7)
}
diverMeshes.bubble=g=>g.ball(0,0,0,1,.819,1,M(1,0x62888b,2.7,.148,.79,.24,11),14,8)
