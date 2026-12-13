import {sashLight} from './lamps.ts'
import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {plant,bowl} from './house.js'
// A hillside town, late summer. Reusable carpentry and fixtures. Everything is
// built at human scale so the player can lean over a sill or land on an eave.
export const earth=M(9,0xe6d5b2,2.54,.766),stucco=M(11,[1.353,1.396,1.351],2.867,.638),
 mortar=M(8,[1.051,1.122,1.139],1.693,.49,.126),ash=M(3,[1.4,1.461,1.49],1.54,.385,.357),
 wet=M(20,[1.128,1.142,1.216],2.379,.435,.129,0,1),tar=M(20,[1.07,1.062,1.174],1.658,.436,.114),
 plank=M(15,[1,1.081,1.271],1.26,.347,.06),post=M(14,[1.568,1.691,2.006],1.68,.459,.146),
 brick=M(21,0xdbc8b2,1.361,.616),bone=M(10,0xf5efe1,1.42,.496),skyline=M(11,0x5d6668,4.27,.965),
 sash=M(0,0xbcb5a7,.656,.387,.62),tile=M(0,0xa0a6a5,.568,.302,.451),
 sod=M(11,0x6a7d43,.81,.79),navy=M(17,0x375567,.552,.751),salmon=M(17,0xde5740,.542,.733)
export function skyLights(g,bearing=.16,force=3.62,alt=.244,hemi=.406,color=0xffb270){
 const sun=[sin(bearing),alt,cos(bearing)]
 g.light(...sun,color,force,.041,.671,1)
 g.light(.05,1,-.037,0xaac8fc,hemi,.773,.151,1)
 g.light(-sun[0],.48,-sun[2],0x9bb4db,hemi*.731,.82,.123,1)
}
export function facade(g,x,y,z,w,h,a=0,lit=true,div=3,m=sash,slide=false){
 g.push(x,y,z,a)
 g.box(0,0,0,w+.098,h+.098,.06,ink)
 for(let v of [-1,1]){
  g.box(0,v*h*.5,.026,w+.11,.062,.152,m)
  g.box(.5*w*v,0,.026,.055,h,.152,m)
 }
 for(let j=0;j<div;j++){
  let W=w/div,dx=W*(j+.5-div*.5)
  if(j>0)g.box(dx-W*.5,0,.069,.044,h,.066,m)
  let k=g.rng()
  if(slide&&j===div-1)continue
  let shine=lit===true?g.rng(.217,.64):lit||0
  let front=shine?M(17,[1.31,.923,.547],.72,.673,.023,shine):M(1,0x303f48,.78,.132,.669)
  if(k<.25&&lit)front=M(17,[1.07,1.141,1.061],.67,.655,.023,.762*shine)
  sashLight(g,dx,0,.029,W-.047,h-.041,.035,front,j+Math.floor(k*171))
  for(let l of [-1,1]){
   g.box(dx+(W/2-.037)*l,0,.061,.015,h-.053,.047,m)
   g.box(dx,l*(h*.5-.044),.061,W-.048,.023,.055,m)
  }
  if(k>.71&&!slide)for(let i=0;i<7;i++)g.box(dx-.428*W+W*i/7,0,.113,.02,h,.03,m)
  else g.box(dx,-.18*h,.073,W-.037,.041,.047,m)
  if(lit&&k>.56)g.box(dx,h*.174,.064,.056,h*.611,.031,cloth)
 }
 g.box(0,-h*.5-.049,.029,w+.148,.073,.269,m)
 g.pop()
}
export function canopy(g,x,y,z,w,d,a=0,col=salmon,n=10,marks=0){
 g.push(x,y,z,a)
 const W=w/n
 for(let i=0;i<n;i++){
  let q=W*(i+.5)-w/2,m=i%2?M(17,[1.31,1.21,1.03],.532,.62):col
  let u=q-W/2,v=q+W/2,k=.114
  g.quad([u,0,0],[u,-k*d,d],[v,-k*d,d],[v,0,0],m)
  g.quad([u,-k*d-.18,d+.008],[v,-k*d-.18,d+.008],[v,-k*d,d],[u,-k*d,d],m)
  g.push(q,-k*d-.161,d+.01,0,half)
  g.grid(10,1,W,.1,m,(p,r)=>{
   const u=p*2-1
   return [u*W*.5,-.018*(1-r),r*Math.sqrt(Math.max(.00001,1-u*u))*.081,0,1,0]
  });g.pop()
 }
 for(let s of [-1,1]){
  let b=s*(w*.5-.041)
  g.rod([b,-.861*d,.016],[b,-.114*d,d],.018,zinc,7)
  g.rod([b,-.035,.016],[b,-.114*d-.03,d],.029,zinc,7)
 }
 g.rod([-w*.5,-.114*d-.031,d-.058],[w*.5,-.114*d-.031,d-.058],.028,sash,7)
 if(marks)g.print(0,-.114*d-.108,d+.029,min(2.55,w),.186,marks)
 g.pop()
}
export function rooftop(g,x,y,z,w,d,rise=1.33,a=0,detail=false,m=tile){
 g.push(x,y,z,a)
 let q=d*.5+.416,t=d*.5
 for(let sign of [-1,1]){
  g.push(0,rise*.5,sign*q*.5,sign>0?0:PI)
  let r=Math.atan2(rise,q),L=hypot(rise,q)
  g.push(0,0,0,0,r)
  g.box(0,0,0,w+.714,.082,L,m)
  if(detail){
   let n=ceil(L/.241),K=ceil((w+.695)/.267)
   for(let j=0;j<n;j++)g.box(0,.052,L*((j+.51)/n-.5),w+.694,.028,.056,m,.006)
   for(let j=0;j<=K;j++){
    let x=(w+.671)*(j/K-.5)
    g.rod([x,.052,-L*.5],[x,.052,L*.5],.051,m,7)
   }
  }
  g.pop()
  g.box(0,-rise*.5-.069,q*.5-.027,w+.769,.142,.14,post)
  if(detail){
   g.rod([-.5*w-.346,-rise*.5-.076,q*.5+.056],[w*.5+.347,-rise*.5-.076,q*.5+.056],.083,sash,9)
   g.rod([w*.448,-rise*.5-.074,q*.5+.056],[w*.448,-rise*.5-.151,q*.5-.451],.041,sash,9)
  }
  g.pop()
  let A=[sign*w*.5,-.162,-t],B=[sign*w*.5,-.162,t],C=[sign*w*.5,rise-.056,0],E=[sign*w*.5,rise-.056,.003]
  g.quad(A,B,E,C,earth)
 }
 g.rod([-w*.5-.377,rise+.061,0],[w*.5+.377,rise+.061,0],.101,m,9)
 g.pop()
}
export function ac(g,x,y,z,angle=0,w=.93,old=false){
 g.push(x,y,z,angle,0,0,w/.93).detail(11)
 const m=old?M(11,[1.17,1.236,1.17],.68,.514,.226):cream
 g.box(0,.348,0,.939,.581,.414,m,.019)
 g.box(0,.649,0,.958,.032,.428,m,.006)
 for(let n of [-1,1]){
  g.box(.322*n,.032,0,.131,.067,.519,mortar)
  g.box(.321*n,.074,0,.057,.028,.451,gun)
  for(let j=0;j<6;j++)g.box(.47*n,.373,-.14+j*.052,.009,.381,.023,sash)
 }
 g.push(-.134,.347,.207,0,half)
 g.cyl(0,.011,0,.255,.024,sash,39)
 g.cyl(0,.024,0,.236,.006,rubber,39)
 for(let j=0;j<5;j++)g.push(0,.029,0,j*1.257).push(.027,0,.128,-.31).ball(.009,0,0,.064,.017,.099,gun,10,6).pop().pop()
 g.cyl(0,.044,0,.044,.023,m,17)
 for(let j=0;j<6;j++)g.ring(0,.057,0,.071+.031*j,.004,m,29,4)
 for(let j=0;j<4;j++)g.push(0,.061,0,j*.786).box(0,0,0,.009,.009,.477,m).pop()
 g.pop()
 g.box(.271,.361,.21,.018,.527,.012,sash)
 g.box(.373,.524,.214,.111,.046,.015,navy)
 for(let i=0;i<4;i++)g.box(.383,.181+.032*i,.214,.101,.012,.014,gun)
 g.tube([[.469,.189,-.04],[.518,.178,-.046],[.559,.091,-.198],[.593,.061,-.231],[.664,.062,-.319],[.761,.063,-.518]],.031,ivory,8)
 g.pop()
}
export function aerial(g,x,y,z,h=2.081,a=.412){
 g.push(x,y,z,a)
 g.cyl(0,h*.5,0,.023,h,sash,7)
 for(let n=0;n<3;n++)g.push(0,0,0,n*TAU/3).rod([0,h*.32,0],[0,.009,.331],.012,zinc,6).pop()
 g.rod([0,h-.172,-1.173],[0,h-.17,.882],.017,sash,7)
 for(let j=0;j<9;j++){
  let l=.677-j*.037
  g.box(0,h-.146,-.992+j*.208,l*2,.024,.017,zinc)
 }
 for(let i of [-1,1])g.rod([0,h-.18,-.663],[0,h-.182+i*.232,-1.086],.017,fuse,6)
 g.tube([[0,h-.18,-.339],[.05,h-.481,-.424],[.11,h-.715,-.148],[.052,h-.841,0],[0,.481,0],[-.224,.051,.131]],.009,rubber,5)
 g.pop()
}
export function shopfront(g,x,y,z,w,h,a=0,style=0,front=P.store){
 g.push(x,y,z,a).detail(10)
 g.box(0,h*.489,-.167,w,h,.276,style?stucco:plank)
 for(let k of [-1,1]){
  g.box(k*(w/2-.068),h*.5,.041,.114,h,.162,post)
  facade(g,k*w*.303,1.286,.008,w*.312,1.654,0,style!==3,3,style?gun:post)
 }
 g.box(0,1.19,.007,w*.287,2.38,.095,ink)
 g.push(0,1.209,.069)
 if(style===3){
  for(let j=0;j<20;j++)g.box(0,-1.11+j*.112,.119,w*.287,.104,.093,zinc)
 }else{
  facade(g,0,0,0,w*.269,2.266,0,false,2)
  g.box(w*.017,0,.135,.023,.249,.036,copper)
 }
 g.pop()
 canopy(g,.002,2.58,.107,w-.18,1.02,0,[salmon,navy,marine,faded][style%4],max(8,ceil(w/.436)))
 if(front!=null){
  let v=w*.79
  g.box(0,3.271,.226,v,1.163,.251,green)
  g.print(0,3.279,.359,v-.03,1.154,front,X,Y,style===3?.038:.328)
  for(let k of [-1,1]){
   g.rod([k*v*.347,3.744,.231],[k*v*.347,4.103,.721],.031,coal,7)
   g.box(k*v*.347,4.122,.761,.371,.083,.171,gun)
   g.box(k*v*.347,4.081,.763,.327,.021,.106,style===3?zinc:lamp(0xffdd92,2.45))
  }
 }
 if(h>5.54){
  facade(g,-.231,4.883,.016,w*.711,1.652,0,style===1,4,post)
  for(let j of [0,1])g.box(0,4.186+.32*j,.473,w*.779,.051,.055,post)
  for(let j of [-1,0,1])g.box(w*.36*j,4.201,.479,.062,.811,.058,post)
 }
 g.box(0,.187,.021,w,.411,.204,cement)
 g.cyl(w*.474,h*.495,.17,.053,h,sash,7)
 g.pop()
}
export function power(g,x,y,z,H=8.8,angle=0,short=false){
 g.push(x,y,z,angle).detail(6)
 g.lathe(0,0,0,[[.198,0],[.127,H]],M(8,[1.22,1.19,1.154],1.67,.673),12)
 for(let n=0;n<3;n++){
  let h=H-.322-n*1.016
  g.box(0,h,0,2.46-n*.394,.077,.098,sash)
  g.cyl(0,h,0,.18,.138,zinc,9)
  for(let k of [-1,1]){
   let m=k*(1.066-n*.181)
   g.beam([0,h-.485,0],[m,h,0],.047,.049,gun)
   g.cyl(m,h+.195,0,.067,.313,chalk,9)
   for(let r=0;r<3;r++)g.cyl(m,h+.114+r*.085,0,.101,.047,fuse,9)
  }
 }
 for(let n=0;n<3;n++)g.cyl(0,1.376+.186*n,0,.193,.094,ink,13,0,0)
 if(!short){
  g.cyl(.293,H-2.487,.188,.286,.838,hull,13)
  g.cyl(.293,H-2.041,.188,.317,.049,sash,13)
  g.tube([[.391,H-2.818,.39],[.421,H-2.961,.372],[.276,H-3.244,.291],[0,H-3.227,.169],[0,4.221,.16]],.039,rubber,7)
  for(let j=0;j<13;j++)g.box(.102*(j%2?-1:1),H-.847-j*.464,.023,.432,.032,.028,gun)
  g.print(0,2.488,.177,.239,.418,P.highStreet)
 }
 g.pop()
}
export function drops(g,path,sw=.98,lines=5){
 for(let k=0;k<path.length-1;k++){
  let p=path[k],q=path[k+1]
  for(let j=0;j<lines;j++){
   let dx=(j%2?1:-1)*(1.066-.181*(j>>1)),dy=-(j>>1)*1.016
   festoon(g,add(p,[dx,dy,0]),add(q,[dx,dy,0]),sw+(j%3)*.176,j===2?2:1)
  }
 }
}
export function stack(g,x,y,z,w,d,h,a=0,logo=P.boxLetter,seal=true){
 g.push(x,y,z,a)
 g.box(0,h/2,0,w,h,d,M(18,[.874,.894,.818],.82,.882),.007)
 if(seal){
  g.box(0,h+.001,0,w+.005,.003,d*.106,bark)
  for(let k of [-1,1])g.box(k*w*.5,h*.898,0,.007,h*.221,d*.106,bark)
 }
 if(logo!=null)g.print(0,h*.53,d/2+.0019,w*.722,h*.551,logo)
 g.pop()
}
export function scooter(g,x,y,z,a=0){
 g.push(x,y,z,a).detail(14)
 const paint=M(2,[.58,.817,1.129],.212,.248,.241)
 for(let k of [-1,1]){
  g.push(.431*k,.222,0,0,half)
  g.ring(0,0,0,.176,.047,rubber,26,8)
  g.cyl(0,0,0,.149,.047,gun,22)
  g.cyl(0,0,0,.093,.069,ash,20)
  g.cyl(0,0,0,.04,.131,zinc,11)
  g.pop()
  g.beam([k*.431,.219,.048],[k*.321,k>0?.687:.434,.052],.057,.067,sash)
 }
 g.box(.036,.293,0,.513,.093,.311,paint,.031,2)
 g.box(-.268,.461,0,.563,.218,.346,paint,.074,2)
 g.box(-.285,.611,-.003,.505,.113,.321,coal,.044,2)
 g.beam([.219,.232,.036],[.329,.718,.036],.091,.21,paint,.021)
 g.cyl(.326,.718,.016,.033,.21,chrome,9)
 g.rod([.33,.843,-.32],[.33,.843,.32],.029,rubber,9)
 g.push(.357,.833,.01,half,half)
 g.cyl(0,.027,0,.103,.14,paint,22,.019)
 g.cyl(0,.103,0,.074,.02,lamp(0xffd07f,2.631),20,.004)
 g.pop()
 g.box(-.641,.583,0,.304,.054,.298,gun)
 stack(g,-.676,.613,0,.309,.348,.219,.054,P.produce)
 for(let k of [-1,1]){
  g.rod([.341,.858,.134*k],[.216,1.095,.26*k],.009,chrome,5)
  g.ball(.211,1.104,.251*k,.016,.057,.048,coal)
 }
 g.rod([-.218,.367,0],[-.21,.02,.179],.016,sash,5)
 g.pop()
}
