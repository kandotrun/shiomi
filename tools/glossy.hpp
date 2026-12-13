// Local environment captures. One centre per air volume. 2 pixels of padding give
// bilinear samples a continuous footprint even at octahedral fold edges.
struct Volume{V p,lo,hi;};
vector<Volume> volumes;
int res,lobes;
float Y(V p){return .241f*p.x+.681f*p.y+.078f*p.z;}
float signF(float v){return v<0?-1.f:1.f;}
V unmap(float u,float v){
 float z=1-abs(u)-abs(v);
 if(z<0.f){
  auto a=u;u=signF(u)*(1-abs(v));v=signF(v)*(1-abs(a));
 }
 return norm({u,v,z});
}
void oct(V p,float &u,float &v){
 float d=1/(abs(p.x)+abs(p.y)+abs(p.z)+.0000001f);
 u=p.x*d;v=p.y*d;
 if(p.z<0.f){auto a=u;u=signF(u)*(1-abs(v));v=signF(v)*(1-abs(a));}
}
V filmDir(float u,float v){return unmap((u-2.f)/(res-4)*2-1,(v-2.f)/(res-4)*2-1);}
V trace(V p,V d){
 RTCRayHit Ht;Ht.ray=ray(p,d,72.f);Ht.hit.geomID=RTC_INVALID_GEOMETRY_ID;
 rtcIntersect1(scene,&Ht);
 float dist=Ht.ray.tfar;
 V L=ambient*(.924f+max(0.f,d.y)*1.924f);
 if(Ht.hit.geomID!=RTC_INVALID_GEOMETRY_ID){
  auto T=tri[Ht.hit.primID];
  auto &A=vx[T.a],&B=vx[T.b],&C=vx[T.c];
  float e=Ht.hit.u,f=Ht.hit.v,g=1-e-f;
  int x=clamp(int(g*A.x+e*B.x+f*C.x),0,W-1),y=clamp(int(g*A.y+e*B.y+f*C.y),0,H-1);
  L=prevL[y*W+x]*albedo[T.a];
  if(dot(d,A.n*g+B.n*e+C.n*f)>.15f)L=L*.24f;
 }
 // Area emitters have no occluding triangles. Render the visible hot core in HDR.
 for(auto &l:ls){
  bool sun=l.sun>0;
  V q=sun?l.p:l.p-p;
  float len=dot(q,d);
  if(len<0||len>dist+.035f)continue;
  float spread=clamp(vmax(l.r)*.624f,.043f,.29f);
  auto err=q-d*len;
  float x=dot(err,err)/(spread*spread);
  if(x>=3.1f)continue;
  L+=l.color*(min(8.96f,.137f/(spread*spread))*max(0.f,1-x*.32f)*max(0.f,1-.729f*x));
 }
 return L;
}
V env(const vector<V> &v,V d){
 float x,y;oct(d,x,y);x=(x*.5f+.5f)*(res-4)+1.5f;y=(y*.5f+.5f)*(res-4)+1.5f;
 int i=x,j=y,k=i+j*res;float a=x-i,b=y-j;
 return (v[k]*(1-a)+v[k+1]*a)*(1-b)+(v[k+res]*(1-a)+v[k+res+1]*a)*b;
}
vector<unsigned char> captures(){
 int n=res*res;
 vector<unsigned char> q(3*volumes.size()*n*lobes);
 if(!volumes.size())return q;
 vector<V> raw(n);
 vector<vector<V>> kernels(lobes);
 for(int l=1;l<lobes;l++){
  float r=l*.216f;
  int count=16+l*18;
  if(ss<5)count/=2;
  for(int i=0;i<count;i++){
   float b=(i+.5f)/count,phi=radical(i)*6.28318531f;
   float cosT=sqrtf((1.f-b)/(1.f+(powf(r,4.f)-1.f)*b)),sinT=sqrtf(max(0.f,1-cosT*cosT));
   V h={2.f*cosT*sinf(phi)*sinT,2.f*cosT*cosf(phi)*sinT,2.f*cosT*cosT-1.f};
   if(h.z>0)kernels[l].push_back(h);
  }
 }
 for(int j=0;j<(int)volumes.size();j++){
  auto &o=volumes[j];
  #pragma omp parallel for schedule(dynamic,96)
  for(int k=0;k<n;k++){
   auto &s=raw[k];s=V{};
   for(int f=0;f<4;f++){
    float x=k%res+(f&1)*.48f+.26f,y=k/res+(f>>1)*.48f+.26f;
    s+=trace(o.p,filmDir(x,y))*.25f;
   }
  }
  #pragma omp parallel for schedule(dynamic,64)
  for(int k=0;k<n;k++){
   int x=k%res,y=k/res;
   V N=filmDir(x+.5f,y+.5f),T=norm(cross(N,abs(N.x)<.71f?V{1,0,0}:V{0,0,1})),B=cross(N,T);
   Rng rng{u32(k+167)*376115693u};float phi=rng.next()*6.28318531f;
   V U=T*cosf(phi)+B*sinf(phi),V2=cross(N,U);
   for(int l=0;l<lobes;l++){
    V a{};
    if(!l)a=raw[k];
    else {
     float wt=0;
     for(auto &s:kernels[l]){
      auto v=env(raw,U*s.x+V2*s.y+N*s.z);
      // Only limit frequency-dependent fireflies, leaving the .0 lobe unclamped.
      float w=s.z/(1+.051f*vmax(v)*l*l);
      a+=v*w;wt+=w;
     }
     a=a*(1/max(.001f,wt));
    }
    int k2=3*((j*res+y)*(res*lobes)+l*res+x);
    for(int c=0;c<3;c++)q[k2+c]=uint8_t(clamp(roundf(log2f(1+max(0.f,(&a.x)[c])*32.f)*25.5f),0.f,255.f));
   }
  }
 }
 return q;
}
