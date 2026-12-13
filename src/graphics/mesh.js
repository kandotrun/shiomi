// Authoring units are metres. Positive z faces the observer, positive y points up.
// Each surface grid has its own continuous, non-overlapping light chart.
import {mat4,mat,pose,pt,dir,dist,sin,cos,PI,TAU,half,zero,X,Y,Z,max,min,norm,cross,sub,add,mul,dot,mad,mix,clamp,round,ceil,floor,hypot,length,linear,abs} from '../core/math.js'
import {physical} from '../place/type.js'
export const stride=18
export const M=(id,c=0xffffff,tile=1,r=.5,m=0,emit=0,fx=0)=>({id,c:linear(c),tile,r,m,emit,fx})
export const solid=(c,r=.5,m=0)=>M(-1,c,1,r,m)
export const lamp=(c,e=4)=>M(-1,c,1,.3,.05,e)
export const trace=(material,fx)=>({...material,fx})
export const decal=(id,r=.55,e=0)=>M(32+id,0xffffff,1,r,0,e,2)
export function tint(m,color,amount=1){return {...m,c:linear(color).map((t,i)=>t*m.c[i]*amount)}}
const faces=[ [0,1,2],[1,2,0],[2,0,1] ]
const axes=[X,Y,Z]
const patchMax=640
export class Mesh {
 constructor(density=32){
  this.buf=new Float32Array(stride*8192);this.indices=new Uint32Array(24576)
  this.charts=[];this.count=0;this.n=0;this.matrix=mat();this.density=density
  this.stack=[];this.seed=5;this.shadow=true;this.physicalUV=false
 }
 push(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1){
  this.stack.push([this.matrix,this.density,this.shadow])
  this.matrix=pose([x,y,z],ry,rx,rz,s,mat4.clone(this.matrix));return this
 }
 pop(){[this.matrix,this.density,this.shadow]=this.stack.pop();return this}
 detail(n){this.density=this.density?n:0;return this}
 nocast(){this.shadow=false;return this}
 at(x,y,z){return pt(this.matrix,x,y,z)}
 reserve(vertices,indices){
  if((this.count+vertices)*stride>this.buf.length){
   const b=new Float32Array(max((vertices+this.count)*stride,this.buf.length*2));b.set(this.buf);this.buf=b
  }
  if(this.n+indices>this.indices.length){
   const b=new Uint32Array(max(indices+this.n,this.indices.length*2));b.set(this.indices);this.indices=b
  }
 }
 // callback returns [x,y,z,nx,ny,nz,u,v] in local space. The last two values are optional.
 grid(nx,ny,w,h,m,fn,res=1,rim=0){
  let M=this.matrix,b=this.count,C=m.c,D=this.density*res,dt=m.tile
  const limit=this.physicalUV&&D>48?2048:patchMax
  let sx=min(limit,max(1,round(abs(w)*D+1e-6)+1)),sy=min(limit,max(1,round(abs(h)*D+1e-6)+1))
  if(!this.physicalUV)rim=0
  // A millimetre bevel shouldn't use as many light texels as the rest of a wall.
  // Each side keeps space for at least one filtered sample where the footprint allows.
  let aL=rim&&min(.279,1.182/max(sx-1,1)),aH=rim&&min(.279,1.182/max(sy-1,1))
  if(D>0)this.charts.push({b,nx,ny,sx,sy,rim,shadow:this.shadow&&m.fx!==2&&m.fx!==3&&m.emit<=0,first:this.n})
  this.reserve((nx+1)*(ny+1),nx*ny*6)
  let buf=this.buf,I=this.indices,off=this.n
  let l0=1/(M[0]*M[0]+M[1]*M[1]+M[2]*M[2]),l1=1/(M[4]*M[4]+M[5]*M[5]+M[6]*M[6]),l2=1/(M[8]*M[8]+M[9]*M[9]+M[10]*M[10])
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   let u=i/nx,v=j/ny,P=fn(u,v,i,j),A=P[3]*l0,B=P[4]*l1,F=P[5]*l2
   let x=M[0]*A+M[4]*B+M[8]*F,y=M[1]*A+M[5]*B+M[9]*F,z=M[2]*A+M[6]*B+M[10]*F,k=1/(sqrt(x*x+y*y+z*z)||1)
   let a=this.count++,o=a*stride,p=P[0],q=P[1],r=P[2]
   buf[o]=M[0]*p+M[4]*q+M[8]*r+M[12];buf[o+1]=M[1]*p+M[5]*q+M[9]*r+M[13];buf[o+2]=M[2]*p+M[6]*q+M[10]*r+M[14]
   buf[o+3]=x*k;buf[o+4]=y*k;buf[o+5]=z*k
   buf[o+6]=(P[6]??u*w)/dt;buf[o+7]=(P[7]??v*h)/dt
   buf[o+8]=!rim?u:i<=rim?aL*i/rim:1.-aL*(nx-i)/rim
   buf[o+9]=!rim?v:j<=rim?aH*j/rim:1.-aH*(ny-j)/rim
   buf[o+10]=C[0];buf[o+11]=C[1];buf[o+12]=C[2];buf[o+13]=m.id
   buf[o+14]=m.r;buf[o+15]=m.m;buf[o+16]=m.emit;buf[o+17]=m.fx
   if(i&&j){let c=a-nx-2
    I[off++]=c;I[off++]=c+1;I[off++]=a;I[off++]=c;I[off++]=a;I[off++]=a-1
   }
  }
  this.n=off
  return this
 }
 // Face normal is U cross V. Optional offset lets two panels share the same grain.
 plane(x,y,z,w,h,m,U=X,V=Y,du=0,dv=0){
  let n=norm(cross(U,V))
  return this.grid(1,1,w,h,m,(u,v)=>{
   let a=(u-.5)*w,b=(v-.5)*h
   return [x+U[0]*a+V[0]*b,y+U[1]*a+V[1]*b,z+U[2]*a+V[2]*b,...n,u*w+du,v*h+dv]
  })
 }
 print(x,y,z,w,h,id,u=X,v=Y,e=0){
  let N=cross(u,v),m=typeof id==='number'?decal(id,.52,e):id
  const native=physical[m.id-32]
  if(native){
   let tu=length(dir(this.matrix,...u)),tv=length(dir(this.matrix,...v))
   let ratio=native*tv/tu
   w=min(w,h*ratio)
   h=w/ratio
  }
  return this.grid(1,1,w,h,m,(a,b)=>[...mad(mad([x,y,z],u,(a-.5)*w),v,(b-.5)*h),...N,a,b])
 }
 // Rounded boxes use tangent continuous normals. Additional rows are concentrated at the edges.
 box(x,y,z,w,h,d,m,rad=0,quality=1,mask=63){
  let a=[w/2,h/2,d/2],p=[x,y,z],r=min(rad,...a.map(t=>t*.99))
  let c=r>0?quality:0,L=1+2*c
  const value=(i,e)=>c===0?(i?e:-e):i<=c?-e+r*i/c:e-r*(L-i)/c
  for(let k=0;k<3;k++){
   let [i,j,f]=faces[k]
   for(let s=-1;s<=1;s+=2){
    if(!(mask&(1<<(k*2+(s>0?1:0)))))continue
    this.grid(L,L,a[i]*2,a[j]*2,m,(_,__,iu,iv)=>{
     let b=[0,0,0],n=[0,0,0];b[i]=value(iu,a[i])*s;b[j]=value(iv,a[j]);b[f]=s*a[f]
     if(c){
      let o=b.map((v,t)=>clamp(v,-a[t]+r,a[t]-r))
      n=norm(sub(b,o));b=mad(o,n,r)
     }else n[f]=s
     return [b[0]+x,b[1]+y,b[2]+z,...n,b[i]*s+a[i]+p[i]*s,b[j]+a[j]+p[j]]
    },1,c)
   }
  }
  return this
 }
 // A path of [radius,height,optional radial/vertical normal] around the y axis, bottom to top.
 lathe(x,y,z,rings,m,n=20,arc=TAU,offset=0){
  let ds=[0],R=0,F=rings.length-1
  rings.forEach(([r,h],i)=>{R=max(R,r);if(i)ds[i]=ds[i-1]+hypot(r-rings[i-1][0],h-rings[i-1][1])})
  let xy=rings.map(([r,h,nr,nh],i)=>{
   let a=rings[max(0,i-1)],b=rings[min(F,i+1)]
   return [r,h,nr??(b[1]-a[1]),nh??(a[0]-b[0])]
  })
  return this.grid(n,F,R*arc,ds[F],m,(u,v,i,j)=>{
   let a=u*arc+offset,si=sin(a),co=cos(a),[r,h,b,c]=xy[j]
   return [x+si*r,y+h,z+co*r,b*si,c,b*co,R*a,ds[j]]
  })
 }
 cyl(x,y,z,r,h,m,n=20,bevel=0,cap=3){
  let t=h/2,b=min(h*.48,r*.95,bevel)
  let rings=b?[[r-b,-t,.28,-.96],[r,-t+b,1,0],[r,t-b,1,0],[r-b,t,.28,.96]]:[[r,-t,1,0],[r,t,1,0]]
  this.lathe(x,y,z,rings,m,n)
  if(cap&1)this.disc(x,y-t,z,r-b,m,n,-1)
  if(cap&2)this.disc(x,y+t,z,r-b,m,n,1)
  return this
 }
 disc(x,y,z,r,m,n=20,s=1,id=false){
  return this.grid(n,1,r*4,r,m,(u,v)=>{
   let a=u*TAU,dx=sin(a)*s*r*(1-v),dz=cos(a)*r*(1-v)
   return [x+dx,y,z+dz,0,s,0,id?dx/(2*r)+.5:dx,id?.5-s*dz/(2*r):-s*dz]
  },.85)
 }
 ring(x,y,z,r,t,m,n=24,f=6,arc=TAU,start=0){
  const rings=[]
  for(let j=0;j<=f;j++){let a=j*TAU/f;rings.push([r+t*cos(a),t*sin(a),cos(a),sin(a)])}
  return this.lathe(x,y,z,rings,m,n,arc,start)
 }
 ball(x,y,z,rx,ry,rz,m,n=16,f=8){
  return this.grid(n,f,TAU*max(rx,rz),PI*ry,m,(u,v)=>{
   let a=TAU*u,b=PI*(v-.5),i=sin(a)*cos(b),j=sin(b),k=cos(a)*cos(b)
   return [x+rx*i,y+ry*j,z+rz*k,i/rx,j/ry,k/rz]
  })
 }
 // Pipe/cable uses parallel transport to avoid twisting near elbows.
 tube(path,r,m,n=8){
  const K=path.length-1
  let L=0,U,V
  const frames=path.map((p,i)=>{
   if(i)L+=dist(path[i-1],p)
   let W=norm(sub(path[min(K,i+1)],path[max(0,i-1)]))
   if(!V)V=abs(W[0])<.8?X:Z
   U=norm(cross(W,V));V=cross(U,W)
   return [U,V,L]
  })
  return this.grid(n,K,r*TAU,L,m,(u,v,i,j)=>{
   let [A,B,l]=frames[j],a=u*TAU
   let N=mad(mul(A,sin(a)),B,cos(a)),p=path[j]
   return [...mad(p,N,p[3]??r),...N,a*r,l]
  })
 }
 rod(a,b,r,m,n=10){return this.tube([a,b],r,m,n)}
 beam(a,b,w,d,m,bevel=0){
  let v=sub(b,a)
  this.push(...mul(add(a,b),.5),Math.atan2(v[0],v[2]),Math.atan2(hypot(v[0],v[2]),v[1]))
  this.box(0,0,0,w,length(v),d,m,bevel)
  return this.pop()
 }
 quad(A,B,C,D,m){
  let N=norm(cross(sub(B,A),sub(D,A)))
  return this.grid(1,1,max(dist(A,B),dist(C,D)),max(dist(A,D),dist(B,C)),m,(_,__,i,j)=>[...(j?i?C:D:i?B:A),...N])
 }
 pack(width=1536){
  if(this.stack.length)throw new Error('Unbalanced mesh stack '+this.stack.length)
  let H=0,rows=new Map(),slots=new Map(),x=0
  // Shelves are grouped by exact height for micro charts, decreasing height for large ones.
  const queue=this.charts.sort((a,b)=>b.sy-a.sy||b.sx-a.sx)
  for(let c of queue){
   let {sx,sy,b,nx,ny}=c
   let height=sy<=12?sy:sy<=64?ceil(sy/3)*3:ceil(sy/6)*6
   let row=rows.get(height)
   if(!row||row.x+sx>width){
    row={x:0,y:H}
    H+=height
    rows.set(height,row)
    // Avoid a partially empty shelf per height for uncommon large charts.
    if(height>12){
     let best
     for(let [h,r] of rows)if(h>=height&&r!==row&&r.x+sx<=width&&(!best||h<best[0]))best=[h,r]
     if(best){rows.delete(height);H-=height;row=best[1]}
    }
   }
   c.x=row.x;c.y=row.y;row.x+=sx
   let end=(b+(nx+1)*(ny+1))*stride
   for(let o=b*stride;o<end;o+=stride){
    this.buf[o+8]=(c.x+.5+this.buf[o+8]*(sx-1))
    this.buf[o+9]=(c.y+.5+this.buf[o+9]*(sy-1))
   }
  }
  this.size=[width,max(1,H)]
  return this
 }
 finish(){
  return {buf:this.buf.subarray(0,this.count*stride),indices:this.indices.subarray(0,this.n),size:this.size||[1,1]}
 }
}
const {sqrt}=Math
