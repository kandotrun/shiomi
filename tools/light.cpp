// Offline diffuse transport. High-energy or small light sources are sampled explicitly,
// then two diffuse bounces are gathered from the preceding atlas with cosine-weighted rays.
#include <embree4/rtcore.h>
#include <algorithm>
#include <cassert>
#include <cmath>
#include <vector>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <omp.h>
using namespace std;
using u32=uint32_t;
struct V{
 float x,y,z;
 V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}
 V operator*(float s)const{return{x*s,y*s,z*s};}
 V operator*(V b)const{return{x*b.x,y*b.y,z*b.z};}
 void operator+=(V b){*this=(*this)+b;}
};
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
float length(V a){return sqrtf(dot(a,a));}
float vmax(V a){return max(a.x,max(a.y,a.z));}
V norm(V a){return a*(1/max(.0000001f,length(a)));}
V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-b.x*a.y};}
V sat(V v,float s){return{min(s,v.x),min(s,v.y),min(s,v.z)};}
struct Vertex{V p,n;float u,v,x,y;V color;float id,r,m,e,fx;};
struct Chart{int base,nx,ny,x,y,w,h,rim;};
struct Light{V p,color,r;float sun;};
struct Sample{V p,n;};
struct Hit{u32 a,b,c;};
struct Rng{
 u32 id;
 float next(){id^=id<<13;id^=id>>17;id^=id<<5;return(id&0x00ffffff)*(1.f/16777216.f);}
 float signedf(){return next()*2-1;}
};
RTCScene scene;
vector<Vertex> vx;
vector<Hit> tri;
vector<Chart> charts;
vector<Light> ls;
vector<Sample> pts;
vector<V> direct,prevL,nextL,albedo,temp,door;
int W,H,spp,ss,bb;
V ambient;
void load(auto &dest,size_t n=1){
 if(fread((void*)&dest,sizeof(dest),n,stdin)!=n){fprintf(stderr,"Broken bake file.\n");exit(1);}
}
void io(auto& v){
 int n;load(n);v.resize(n);if(n)load(v[0],n);
}
float chartFraction(float u,int n,int r,int count){
 float a=min(.279f,1.182f/max(1,count-1));
 return u<a?u*r/a:u>1-a?n-(1-u)*r/a:r+(u-a)/(1-2*a);
}
Sample eval(Chart c,float u,float v){
 int l=c.nx+1;
 float fu=min(float(c.nx)-1.e-5f,c.rim?chartFraction(u,c.nx,c.rim,c.w):u*c.nx),fv=min(float(c.ny)-1.e-5f,c.rim?chartFraction(v,c.ny,c.rim,c.h):v*c.ny);
 int i=fu,j=fv;
 auto a=&vx[c.base+i+l*j],b=a+l+1,d=a+((fu-i)>(fv-j)?1:l);
 float wb=min(fu-i,fv-j),wd=fabsf(fu-i-fv+j),wa=max(0.f,1-wb-wd);
 V n=norm(a->n*wa+b->n*wb+d->n*wd);
 V p=a->p*wa+b->p*wb+d->p*wd+n*.0022f;
 return {p,n};
}
inline RTCRay ray(V p,V d,float end){
 return {p.x,p.y,p.z,.0002f,d.x,d.y,d.z,0.f,end,0xffffffff,0,0};
}
// Stratified solid angles for luminous apertures. The converged result must not depend on the size of a light chart.
float radical(u32);
vector<V> direction;
vector<float> openness;
V shade(Sample s,Rng &rng,V *D=nullptr){
 V L{};
 for(auto &l:ls){
  bool sun=l.sun>0;
  V delta=sun?l.p:l.p-s.p;
  float d=dot(delta,delta),r=length(l.r);
  if(dot(delta,s.n)<-r||(!sun && vmax(l.color)<.001f*d))continue;
  int count= r<.0001f?1:ss;
  if(!sun&&vmax(l.color)<.012*d)count=max(1,count/3);
  bool port=!sun&&vmax(l.color)>.36f&&vmax(l.r)>.181f&&min(l.r.x,min(l.r.y,l.r.z))<.084f;
  if(port&&d<7.f)count=max(count,ss<8?24:ss<17?64:144);
  if(port&&d<1.28f&&ss>4)count=ss>16?224:144;
  float total=0;
  float phase=rng.next(),jitter=rng.next(),dz=rng.next();
  for(int i=0;i<count;i++){
   float x=(i+phase)/count,y=radical(i)+jitter,z=(i*.7548776662f+dz);
   V offset{x*2.f-1.f,2.f*(y-floorf(y))-1.f,2.f*(z-floorf(z))-1.f};
   if(port){
    float radius=sqrtf(x),a=6.28318531f*y;
    if(l.r.x<l.r.z)offset={offset.z,radius*cosf(a),radius*sinf(a)};
    else offset={radius*cosf(a),radius*sinf(a),offset.z};
   }
   V a=delta+l.r*offset;
   float D=length(a),c=dot(a,s.n);
   if(c<=0.f||D<.0001f)continue;
   RTCRay R=ray(s.p,a*(1/D),sun?80:D-.005f);
   rtcOccluded1(scene,&R);
   if(R.tfar>=0.f)total+=c/(D*(sun?1.f:(D*D+.12f+r*r*.15f)));
  }
  L+=l.color*(total/count);
  if(D&&total>0)*D+=norm(delta)*((.241f*l.color.x+.681f*l.color.y+.078f*l.color.z)*total/count);
 }
 return L;
}
float radical(u32 v){
 v=(v<<16)|(v>>16);
 v=((v&0x55555555u)<<1)|((v&0xAAAAAAAAu)>>1);
 v=((v&0x33333333u)<<2)|((v&0xCCCCCCCCu)>>2);
 v=((v&0x0F0F0F0Fu)<<4)|((v&0xF0F0F0F0u)>>4);
 v=((v&0x00FF00FFu)<<8)|((v&0xFF00FF00u)>>8);
 return v*2.3283064365386963e-10f;
}
V indirect(Sample s,Rng &rng,int pass,int k){
 V X=norm(cross(s.n,fabsf(s.n.x)<.8f?V{1,0,0}:V{0,0,1})),Y=cross(s.n,X);
 float angle=rng.next(),u=rng.next();
 int count=pass?spp/2:spp;
 V L{};float occ=0;
 for(int i=0;i<count;i++){
  float a=(angle+radical(i))*6.28318531f,b=(i+u)/count,r=sqrtf(b);
  V d=X*(cosf(a)*r)+Y*(sinf(a)*r)+s.n*sqrtf(1-b);
  RTCRayHit Ht;Ht.ray=ray(s.p,d,28.f);Ht.hit.geomID=RTC_INVALID_GEOMETRY_ID;
  rtcIntersect1(scene,&Ht);
  if(Ht.hit.geomID==RTC_INVALID_GEOMETRY_ID){occ+=1;continue;}
  float depth=Ht.ray.tfar;
  occ+=min(1.f,depth*2.f);
  auto T=tri[Ht.hit.primID];
  auto &P=vx[T.a],&Q=vx[T.b],&R=vx[T.c];
  float e=Ht.hit.u,f=Ht.hit.v,g=1-e-f;
  if(dot(d,P.n*g+Q.n*e+R.n*f)>.05f)continue;
  int x=int(g*P.x+e*Q.x+f*R.x),y=int(g*P.y+e*Q.y+f*R.y);
  V li=prevL[y*W+x]*albedo[T.a];
  // Soft firefly suppression keeps pin-pricks of exterior sun from becoming sparkles.
  L+=li*(1/(1+.08f*vmax(li)));
 }
 float ao=occ/count;
 if(!pass&&openness.size())openness[k]=ao;
 return L*(.91f/count)+ambient*(.08f+.82f*ao+.1f*ao*ao);
}
void filter(vector<V>& L,bool indirect){
 #pragma omp parallel for schedule(dynamic,8)
 for(int i=0;i<(int)charts.size();i++){
  auto c=charts[i];
  bool flat=!indirect&&c.w>33&&c.h>31&&c.nx<=3&&c.ny<=3;
  int radius=flat?3:(indirect?2:1);
  for(int y=c.y;y<c.y+c.h;y++)for(int x=c.x;x<c.x+c.w;x++){
   int k=y*W+x;Sample p=pts[k];V sum{};float wt=0;
   for(int j=max(c.y,y-radius);j<=min(c.y+c.h-1,y+radius);j++){
    for(int u=max(c.x,x-radius);u<=min(c.x+c.w-1,x+radius);u++){
     int l=j*W+u;
     float dist2=(u-x)*(u-x)+(j-y)*(j-y);
     float q=max(0.f,dot(p.n,pts[l].n));
     float w=q*q*q/(1+dist2*(indirect?.37f:2.25f));
     if(flat){
      // Filter large coplanar receivers in linear light; stop at the rim or a major shadow discontinuity.
      float f=length(L[l]-L[k])/(.094f+length(L[k])+length(L[l]));
      w=q*q*q*q*expf(-.248f*dist2-3.67f*f*f);
     }else if(!indirect)w/=1+9.f*length(L[l]-L[k])/(.1f+length(L[k]));
     sum+=L[l]*w;wt+=w;
    }
   }
   temp[k]=sum*(1/max(.00001f,wt));
  }
 }
 swap(L,temp);
}
void report(const char *s,double&t){
 double now=omp_get_wtime();fprintf(stderr," %s %.2fs",s,now-t);fflush(stderr);t=now;
}
#include "glossy.hpp"
int main(int argc,char**argv){
 auto t=omp_get_wtime();
 load(W);load(H);load(ss);load(spp);load(bb);load(ambient);
 vector<V> tex;io(tex);io(ls);io(vx);io(tri);io(charts);io(volumes);load(res);load(lobes);
 fprintf(stderr,"%d x %d, %zu tris, %zu charts, %zu lights",W,H,tri.size(),charts.size(),ls.size());
 RTCDevice device=rtcNewDevice(nullptr);scene=rtcNewScene(device);
 RTCGeometry geom=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(geom,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,vx.data(),0,sizeof(Vertex),vx.size());
 rtcSetSharedGeometryBuffer(geom,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,tri.data(),0,sizeof(Hit),tri.size());
 rtcCommitGeometry(geom);rtcAttachGeometry(scene,geom);rtcReleaseGeometry(geom);rtcCommitScene(scene);
 int N=W*H;
 if(volumes.size()){direction.resize(N);openness.resize(N);}
 nextL.resize(N);temp.resize(N);prevL.resize(N);pts.resize(N);direct.resize(N);albedo.resize(vx.size());
 for(int i=0;i<(int)vx.size();i++){
  auto &v=vx[i];int k=v.id;
  auto c=v.color*(k>=0&&k<(int)tex.size()?tex[k]:V{1,1,1});
  albedo[i]=sat(c*(1-.56f*v.m),.86f);
 }
 report("scene",t);
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<(int)charts.size();j++){
  auto c=charts[j];
  for(int y=0;y<c.h;y++)for(int x=0;x<c.w;x++){
   int k=(c.y+y)*W+c.x+x;
   Rng rng{u32(k+1)*71359331u};
   auto s=eval(c,(x+.14f)/(c.w-.72f),(y+.14f)/(c.h-.72f));
   pts[k]=s;
   direct[k]=shade(s,rng,volumes.size()?&direction[k]:nullptr);
  }
 }
 filter(direct,false);
 prevL=direct;
 report("direct",t);
 for(int p=0;p<bb;p++){
  #pragma omp parallel for schedule(dynamic,768)
  for(int k=0;k<N;k++){
   auto s=pts[k];
   if(dot(s.n,s.n)<.001f)continue;
   Rng rng{u32(k+1)*71359331u+u32(p*2791)};
   nextL[k]=indirect(s,rng,p,k);
  }
  filter(nextL,true);
  #pragma omp parallel for
  for(int k=0;k<N;k++)prevL[k]=nextL[k]+direct[k];
  report("bounce",t);
 }
  // A basis response for the live caller. Store the open aperture separately.
 auto envmaps=captures();
 if(volumes.size()){filter(direction,true);report("ibl",t);}
 ls.clear();
 ls.push_back({{.68f,1.78f,-2.48f},{1,1,1},{.59f,.51f,.17f},0});
 ls.push_back({{-.31f,1.1f,-.62f},{.19f,.19f,.19f},{.75f,.89f,.07f},0});
 door.resize(N);
 #pragma omp parallel for schedule(dynamic,768)
 for(int k=0;k<N;k++){
  if(dot(pts[k].n,pts[k].n)<.001f)continue;
  Rng rng{u32(k+1)*3539371u};
  door[k]=shade(pts[k],rng);
 }
 filter(door,false);
 vector<unsigned char> dst(4*N);
 for(int k=0;k<N;k++){
  auto v=prevL[k];
  for(int c=0;c<3;c++){
   float a=(&v.x)[c];dst[4*k+c]=(unsigned char)min(255.f,roundf(255*sqrtf(a/(a+1.4f))));
  }
  dst[k*4+3]=64+min(191.f,roundf(191*sqrtf(max(0.f,door[k].x))));
 }
 fwrite(dst.data(),4,N,stdout);
 if(volumes.size()){
  // Energy-weighted dominant lobe in object space. Length preserves directionality in bounced light.
  for(int k=0;k<N;k++){
   V dir=direction[k]*(1.f/max(.012f,Y(prevL[k])+.052f));
   dir=dir*(1/max(1.f,length(dir)));
   for(int c=0;c<3;c++)dst[k*4+c]=uint8_t(roundf(127.5f*(1.f+(&dir.x)[c])));
   dst[k*4+3]=uint8_t(32+roundf(223.f*clamp(openness[k],0.f,1.f)));
  }
  fwrite(dst.data(),4,N,stdout);
  fwrite(envmaps.data(),1,envmaps.size(),stdout);
 }
 rtcReleaseScene(scene);rtcReleaseDevice(device);
 report("pack",t);fputs("\n",stderr);
}
