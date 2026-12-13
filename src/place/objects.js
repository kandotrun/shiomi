import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial} from './fittings.js'
import {P} from './type.ts'
const japan=M(1,0x231d17,.35,.23,.07)
export function receiver(g,b=bakelite,hero=false){
 const edges=hero?114:28
 // Carved ear and mouth pieces on a slightly bowed, flared Bakelite grip.
 g.grid(hero?80:32,hero?85:18,.29,.102,b,(u,v)=>{
  let q=2*u-1,t=TAU*v,r=.018+.016*q*q*q*q
  return [.135*q,.006-.042*q*q+r*.89*cos(t),r*1.04*sin(t),.63*q*cos(t),cos(t),sin(t)]
 })
 for(let j of [-1,1]){
  g.push(.126*j,-.035,0,0,0,-j*.247)
  g.ball(0,.002,0,.042,.031,.043,b,hero?94:26,hero?47:12)
  g.lathe(0,0,0,[[.043,-.043,0,-1],[.048,-.041,.76,-.66],[.049,-.038,1,0],[.049,-.03,1,0],[.047,-.027,1,.4],[.044,-.025,.68,.4],[.039,.01,1,.25],[.031,.021,.4,.6]],b,edges)
  g.ring(0,-.027,0,.045,.0012,gun,edges,hero?11:5)
  g.disc(0,-.043,0,.043,b,edges,-1)
  g.ring(0,-.043,0,.042,.0018,b,edges,hero?16:6)
  for(let k=0;k<(j===1?20:12);k++){
   let R=k<12?.021:.011,a=k*TAU/(k<12?12:8)
   g.disc(R*sin(a),-.0434,R*cos(a),.0027,solid(0x010102),hero?32:7,-1)
  }
  g.pop()
 }
}
function cord(g,path,turns,r=.009,wire=.0033){
 let [p0,p1,p2,p3]=path,A=[],s=turns*9
 function bez(t){
  let u=1-t
  return p0.map((x,i)=>x*u**3+3*p1[i]*t*u*u+3*p2[i]*u*t*t+p3[i]*t**3)
 }
 for(let i=0;i<=s;i++){
  let t=i/s,a=turns*t*TAU,p=bez(t)
  let T=norm(sub(bez(t+.001),bez(t-.001))),X=norm(cross(T,[0,1,0])),Y=cross(X,T)
  let k=min(1,t*30,(1-t)*30)
  A.push(mad(mad(p,X,r*k*cos(a)),Y,r*k*sin(a)))
 }
 g.push().detail(12).tube(A,wire,coal,6).pop()
}
/** @param {boolean|null} active null for a detached receiver */
export function phone(g,active=true,loose=true,macro=false,colour=bakelite,face=P.dial){
 g.push().detail(macro?392:91)
 let b=colour
 g.box(0,.017,0,.23,.027,.231,rubber,.011,2)
 let sections=[[.248,.25,.019,.015,0,0],[.257,.26,.021,.023,0,0],[.255,.258,.023,.046,0,0],[.232,.235,.025,.098,0,.34],[.22,.219,.024,.136,-.003,.55],[.214,.212,.024,.139,-.006,.55]]
 let rings=sections.map(([w,d,r,y,z,t])=>archPath(w,d,r,0,6).map(([x,q,nx,nz])=>[x,y+q*t,z-q,nx,-nz]))
 for(let i=0;i<rings.length-1;i++){
  let h=sections[i+1][3]-sections[i][3],U=rings[i],V=rings[i+1]
  g.grid(U.length-1,1,.78,h,b,(_,__,k,j)=>{
   let [x,y,z,dx,dz]=(j?V:U)[k]
   return [x,y,z,dx,i===0?-.2:i===4?1:.22,dz]
  })
 }
 let A=rings.at(-1)
 g.grid(A.length-1,1,.69,.12,b,(_,__,k,j)=>{
  let [x,y,z]=A[k]
  return [j?0:x,j?.139:y,j?-.006:z,0,1,.55,x,z]
 })
 g.box(0,.163,-.077,.216,.067,.077,b,.018,2)
 for(let i of [-1,1]){
  g.box(i*.081,.198,-.077,.052,.021,.109,b,.01,2)
  for(let j of [-1,1])g.box(i*.082,.211,-.077+j*.039,.043,.052,.023,b,.009,2)
  g.cyl(i*.079,.211,-.078,.009,.023,gun,12,.001)
 }
 g.push(0,.131,.021,0,.504)
 g.cyl(0,.002,0,.085,.014,b,44,.003)
 g.cyl(0,.011,0,.079,.013,brass,44,.003)
 g.ring(0,.018,0,.077,.0024,gun,40)
 if(!macro){
 g.disc(0,.0181,0,.076,decal(P.exchange),48,1,true)
 g.ring(0,.025,0,.0735,.0031,chrome,44)
 g.ring(0,.025,0,.043,.0031,brass,40)
 for(let i=0;i<10;i++){
  // 0–9 finger stops, laid over the printed number ring.
  let a=half-(i-1.6)*TAU/12
  g.push(sin(a)*.060,.0241,cos(a)*.060)
  g.cyl(0,-.0024,0,.013,.005,brass,16,0,0)
  g.ring(0,.0003,0,.013,.0029,brass,20,5)
  g.pop()
 }
 g.cyl(0,.022,0,.041,.007,gun,36,.001)
 g.disc(0,.0257,0,.037,decal(face),macro?123:42,1,true)
 g.ring(0,.026,0,.037,.0018,chrome,44)
 g.push(.062,.026,.047,-.6).box(0,0,0,.011,.015,.043,chrome,.002).pop()
 }else{
  g.disc(0,.0181,0,.076,decal(P.fingerstop,.453,.386),88,1,true)
  g.ring(0,.0214,0,.0749,.0017,brass,84,9)
  g.cyl(0,.023,0,.039,.009,bakelite,80,.002)
  g.ring(0,.028,0,.038,.00191,brass,75,8)
  g.disc(0,.0281,0,.0365,decal(face===P.dial?P.memoDial:face,.369,.157),73,1,true)
  g.push(.053,.029,.051,-.398).box(0,.003,0,.013,.009,.043,chrome,.003,3)
  g.box(0,-.003,.017,.012,.016,.018,brass,.0016)
  g.cyl(0,.0079,.013,.003,.0021,gun,14).pop()
  g.actor('dial','disc',0,.0197,0)
 }
 g.pop()
 g.push(-.125,.052,-.042,0,0,half).cyl(0,0,0,.012,.029,b,14,.001).pop()
 for(let i=0;i<4;i++)g.cyl(-.141-i*.004,.05-i*.003,-.042,.004,.013,gun,9)
 if(macro){
  cord(g,[[-.14,.053,-.042],[-.217,.013,.009],[-.26,.02,.246],[-.203,.162,.371]],49)
 }else if(active){
  g.actor('hook','receiver',0,.211,-.079)
  g.actor('cord',loose?'cord':'shortcord',0,0,0)
 }else if(active!==null){
  g.push(0,.211,-.079);receiver(g,b);g.pop()
  cordOn(g)
 }
 g.pop()
}
export function cordOn(g){
 cord(g,[[-.14,.055,-.042],[-.282,.008,.082],[-.24,.056,-.146],[-.162,.157,-.076]],24)
}
export function cordOff(g){
 cord(g,[[-.14,.055,-.042],[-.34,.039,.093],[-.404,.011,.482],[-.208,.084,.411]],65)
}
export function boat(g){
 // One folded receipt. The doubled tips are separate leaves, with thin
 // cream edges and the graphite crease still pressed into the reverse.
 let a=M(18,[1.66,1.52,.473],.237,.629,.018,.069)
 let b=M(18,[1.697,1.66,.687],.181,.686,.053,.067)
 let d=M(18,[1.278,1.099,.373],.162,.501,.019,.047)
 let k=M(18,[1.581,1.621,1.561],.162,.719,.011,.04)
 for(let s of [-1,1]){
  g.push(0,0,0,s===1?0:PI)
  let left=[-.128,.058,.00042],right=[.124,.054,.0004]
  let A=[-.084,.0,.031],B=[.081,.0,.031],C=[-.003,.041,.047],D=[-.001,.036,.046]
  g.quad(A,B,D,D,d)
  g.quad(A,D,C,left,b)
  g.quad(C,D,B,right,a)
  // narrow fold and inside lining
  for(let [u,v] of [[left,C],[C,right],[A,D],[D,B]]){
   g.rod(u,v,.000561,b,5)
  }
  g.rod(left,A,.00053,d,6)
  g.rod(B,right,.00045,b,6)
  g.rod(left,C,.00021,k,5)
  let F=[-.002,.103,.00241],Q=[-.015,.001,.023]
  g.quad([-.085,.001,0],Q,F,F,d);g.quad(F,Q,[.081,.001,0],[.081,.001,0],b)
  g.quad(F,[-.081,.002,0],[-.001,.096,.0013],[-.001,.096,.0013],a)
  g.rod(F,Q,.000381,b,6)
  g.rod(F,[.081,.001,0],.000589,b,6)
  g.rod(F,[-.085,.001,0],.00053,d,6)
  // A ragged fibre lip on the flaps.
  for(let j=0;j<6;j++){
   let p=blend(C,right,.39+j*.079)
   g.rod(p,[p[0]+.00141,p[1]+.00076,p[2]+.00071],.000149,k,3)
  }
  g.pop()
 }
}
export function stool(g){
 let m=M(2,0xffcc54,.46,.39,.06)
 g.cyl(0,.297,0,.165,.043,m,30,.008)
 g.ring(0,.307,0,.159,.005,ivory,30)
 g.disc(0,.319,0,.151,decal(P.bunny,.34),36,1,true)
 g.tube([[.083,.277,.09],[.141,.28,.132],[.14,.246,.137],[.141,.225,.142]],.0026,red,7)
 g.ball(.141,.221,.142,.015,.014,.015,brass,13,8)
 g.box(.141,.22,.157,.014,.003,.001,ink)
 for(let i of [-1,1])for(let j of [-1,1]){
  g.beam([i*.119,.014,j*.119],[i*.078,.299,j*.078],.031,.031,m,.006)
  g.push(i*.118,.019,j*.118,half,0,half)
  g.box(0,0,0,.024,.027,.028,rubber,.003)
  g.cyl(0,0,0,.019,.024,gun,14,.002)
  g.ring(0,0,0,.016,.005,rubber,16,6)
  g.pop()
  if(i===1)g.box(0,.115,j*.104,.21,.021,.019,fire,.003)
  if(j===1)g.box(i*.106,.097,0,.019,.023,.212,m,.003)
 }
}
export function desk(g,x,y,z,w=1.45,d=.736,m=cream,drawers=1){
 g.push(x,0,z)
 g.block(0,0,w,d,y)
 g.box(0,y-.035,0,w,.07,d,m,.019,2)
 g.box(0,y-.06,0,w+.004,.012,d+.002,gun,.005)
 g.box(0,y-.123,0,w-.053,.104,d-.031,m,.012)
 g.box(0,y*.59,.026-d/2,w-.1,y*.55,.024,m)
 for(let i of [-1,1])for(let j of [-1,1]){
  g.box(i*(w/2-.062),y*.435,j*(d/2-.061),.065,y*.828,.065,m,.009)
  g.box(i*(w/2-.062),.026,j*(d/2-.061),.076,.052,.076,ink,.007)
 }
 if(drawers){
  let x=drawers*(w/2-.27)
  g.box(x,y*.502,0,.428,y-.16,d-.049,m,.008)
  for(let j=0;j<3;j++){
   let h=(y-.19)/3
   g.box(x,.1+h*(j+.5),d/2-.016,.399,h-.004,.036,m,.009)
   g.box(x,.135+h*(j+.5),d/2+.007,.159,.044,.016,gun,.006)
   g.box(x,.134+h*(j+.5),d/2+.013,.116,.021,.016,ink,.004)
   g.box(x,.173+h*(j+.5),d/2+.008,.093,.02,.005,paper)
  }
 }
 g.print(.27*w,y-.091,d/2-.014,w*.323,.12,P.rust)
 g.print(-w*.24,y+.0005,.018,w*.217,d*.27,P.rust,X,[0,0,-1])
 g.pop()
}
export function book(g,x,y,z,w=.19,h=.022,d=.255,m=blue,a=0,page=false){
 g.push(x,y,z,a)
 g.box(0,h*.51,0,w-.006,h-.006,d-.008,paper)
 for(let s of [.002,h])g.box(0,s,0,w,.0038,d,m)
 g.box(-w/2,h*.5,0,.008,h+.003,d,m,.002)
 if(page)g.print(0,h+.0026,0,w*.98,d*.98,P.ledger,X,[0,0,-1])
 g.pop()
}
export function photo(g,x,y,z,id,angle=0,w=.154){
 g.push(x,y,z,angle)
 g.box(0,.001,0,w+.012,.002,w*.667+.014,ivory)
 g.print(0,.0022,0,w,w*.667,id,X,[0,0,-1]).pop()
}
export function cassette(g,x,y,z,a=0,style=0){
 g.push(x,y,z,a).detail(65)
 g.box(0,.009,0,.116,.018,.074,style?ivory:coal,.003)
 g.print(0,.0186,-.016,.096,.023,P.reel,X,[0,0,-1])
 g.box(0,.019,.006,.076,.002,.024,gun)
 for(let s of [-1,1]){
  g.cyl(s*.023,.02,.005,.008,.002,ivory,10)
  g.cyl(s*.023,.021,.005,.005,.002,ink,7)
 }
 g.pop()
}
export function rack(g,x,y,z,w=.48,h=.286,d=.35,style=0,m=hull){
 g.push(x,y,z).detail(41)
 g.box(0,h/2,-d/2,w,h,d,m,.021)
 panel(g,0,h/2,.003,w-.018,h-.018,.028,style?gun:zinc,.009)
 for(let i of [-1,1]){
  if(style!==2){
   g.box(i*w*.192,h*.688,.023,w*.298,h*.349,.024,ink,.008)
   g.print(i*w*.192,h*.689,.036,w*.25,h*.292,P.meter,X,Y,.16)
  }else{
   for(let j=0;j<7;j++)g.box(i*w*.206,h*(.55+j*.052),.022,w*.357,.006,.01,ink)
  }
  for(let j of [.214,.363]){
   g.push(i*w*j,h*.262,.029,0,half)
   let r=min(w,h)*(j>.3?.109:.072)
   g.cyl(0,.021,0,r,.046,ink,14,.003)
   g.ring(0,.024,0,r*.997,.0015,chrome,14,4)
   g.box(.001,.046,-r*.45,.003,.003,r*.74,ivory)
   g.pop()
  }
 }
 g.print(0,h*.276,.018,w*.172,h*.176,P.calls)
 if(style!==2)bulb(g,w*.399,h*.796,.027,.012,style?0xffc976:0xff2309,style?1.3:6)
 for(let j=0;j<8;j++)g.box(.012,h+.002,-d*.3-j*.016,w*.54,.003,.007,ink)
 g.pop()
}
export function mug(g,x,y,z,r=.042,m=ivory){
 g.push(x,y,z).detail(36)
 g.lathe(0,0,0,[[r*.72,0],[r,r*.17],[r,r*2.1],[r*.9,r*2.11],[r*.88,r*.24]],m,16)
 g.disc(0,r*.73,0,r*.883,japan,16)
 g.push(r,r*1.06,0,0,half).ring(0,0,0,r*.59,r*.12,m,16,6,PI).pop()
 g.pop()
}
export function deskLamp(g,x,y,z,a=.12,on=true){
 g.push(x,y,z,a)
 g.cyl(0,.011,0,.108,.022,gun,24,.008);g.cyl(0,.037,0,.061,.036,zinc,18,.01)
 g.tube([[0,.022,0],[0,.31,.012],[0,.391,.073],[0,.447,.154],[0,.462,.214]],.014,gun,10)
 g.push(0,.431,.22,0,-.37)
 g.cyl(0,.021,0,.036,.062,brass,16,.006)
 g.lathe(0,0,0,[[.119,-.104],[.12,-.098],[.104,-.041],[.061,-.009],[.026,0]],zinc,26)
 g.ring(0,-.1,0,.118,.004,brass,24)
 g.disc(0,-.081,0,.109,on?lamp(0xffd686,2):ivory,24,-1)
 g.ball(0,-.083,0,.033,.039,.033,lamp(0xffd18b,on?3:.05),14,6)
 if(on)g.light(0,-.14,0,0xffd792,.172,.045,1).glow(0,-.136,0,0xffb675,.216,.166)
 g.pop().pop()
}
export function chair(g,x,y,z,a=0,m=walnut,leather=red,block=true){
 g.push(x,y,z,a).detail(26)
 if(block)g.block(0,0,.41,.421,.76)
 for(let s of [-1,1]){
  g.beam([s*.195,.01,.195],[s*.177,.441,.174],.039,.044,m,.005)
  g.beam([s*.19,.01,-.189],[s*.189,.889,-.223],.042,.046,m,.004)
  g.box(s*.184,.207,0,.019,.029,.363,m,.005)
 }
 g.box(0,.413,0,.409,.056,.408,m,.006)
 g.box(0,.453,.01,.415,.05,.411,leather,.019,2)
 g.box(0,.858,-.22,.428,.078,.055,m,.013)
 g.box(0,.534,-.211,.371,.056,.032,m,.005)
 for(let j=-2;j<=2;j++)g.beam([j*.062,.541,-.21],[j*.068,.84,-.22],.025,.309*.061,m,.004)
 g.box(0,.178,0,.367,.021,.024,m,.004)
 g.pop()
}
