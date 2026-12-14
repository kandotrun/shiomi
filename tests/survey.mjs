import {layout,insideView,visible,walkAt,gridOf,canStand,playerAt,hit} from '../src/play/space.js'
import {sets} from '../src/place/index.js'
import {min,max,abs,dist,round,lookAt,sin,cos} from '../src/core/math.ts'
export function audience(g,a,child=false){
 let h=child?1.023:1.574,k=null,n=0
 for(let y of (child?[h]:[h,.901])){
  for(let i=0;i<44;i++){
   let u=2*Math.PI*i/44
   for(let d=.38;d<a.reach+.5;d+=.118){
    let x=a.p[0]+d*cos(u),z=a.p[2]+d*sin(u)
    const ceiling=a.p[1]+.461
    if(!canStand(g,x,z,.204,false,'traverse',y+.035,y<1.15,ceiling))continue
    let l=walkAt(g,x,z,ceiling)
    let p=[x,l.y+y,z]
    if(!insideView(p,a)||dist(p,a.p)>a.reach||!visible(g,p,a.p,a.r*.98+.109))continue
    let b=lookAt(p,a.p)
    if(abs(b[1])>1.434)continue
    n++
    let ratio=abs(d-(a.reach-.63))+abs(b[1])*.731+(y<h?1:0)
    if(!k||k.rank>ratio)k={p,stand:[x,l.y,z],look:b,low:y<h,rank:ratio}
   }
  }
  if(n>8)break
 }
 return k?{...k,n}:null
}
if(process.argv[1].endsWith('/survey.mjs')){
 let ids=process.argv.slice(2)
 for(let id of ids.length?ids:Object.keys(sets)){
  let g=layout(id)
  if(g.def.macro)continue
  if(g.def.mini){
   if(g.things.length||g.checks.length)throw Error('A film miniature cannot include a gameplay checkpoint')
   console.log(id,'film miniature')
   continue
  }
  let fail=[],bad=[]
  let places=new Set()
  let points=0
  for(let x of g.things){
   if(places.has(x.id))bad.push('duplicate '+x.id)
   places.add(x.id)
   let a=audience(g,x)
   if(!a)fail.push('unreachable: '+x.id+' '+JSON.stringify(x.p))
   else if(a.n<20)bad.push(x.id+' small '+a.n)
   if(id==='home'&&!audience(g,x,true))bad.push(x.id+' child unreachable')
   if(process.env.VERBOSE)console.log(x.id,x.p.map(n=>n.toFixed(2)).join(','),a?.stand.map(n=>n.toFixed(2)).join(','),a?.low?'duck':'',a?.n)
   points++
  }
  for(let [j,c] of g.checks.entries()){
   if(!canStand(g,c.p[0],c.p[2],.184,false,null,1.56,true,c.p[1]+.27)||abs((walkAt(g,c.p[0],c.p[2],c.p[1]+.27)?.y||0)-c.p[1])>.21)fail.push('unsafe checkpoint '+j+' at '+c.p)
  }
  // A direct cut through a closed door has a different landing from
  // an open cable portal. Verify the full clearance around either one.
  const [entryX,entryZ]=g.def.arrival??[0,.064]
  for(let q of [-.73,0,.73])if(!canStand(g,entryX+q,entryZ,.19,!g.def.arrival))fail.push('no passage '+q)
  if(fail.length)process.exitCode=1
  console.log(id,points+' hotspot(s)',g.checks.length+' checkpoint(s)',fail,bad)
 }
}
