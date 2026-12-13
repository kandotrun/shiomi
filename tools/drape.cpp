// Offline cloth solver. Material lives in the undisplaced rest coordinates on the sewing table.
// Gravity, fibre stretch, bias shear, short and long-range flexion constraints, mattress and side guard.
#include <algorithm>
#include <array>
#include <cstdlib>
#include <iostream>
#include <vector>
#include <cmath>
#include <cstdio>
#include <cstdint>
using namespace std;
struct P {
 float x=0,y=0,z=0;
 P operator*(float k)const{return{x*k,y*k,z*k};}
 P operator+(P q)const{return{x+q.x,y+q.y,z+q.z};}
 P operator-(P q)const{return{x-q.x,y-q.y,z-q.z};}
 float dot()const{return x*x+y*y+z*z;}
 float len()const{return sqrtf(dot());}
};
struct Vertex{ P p,old; };
struct Pair{int a,b;float len,stiff;};
constexpr int N=80,M=72, stride=N+1;
constexpr float W=1.548f,L=1.387f;
int main(int argc,char**argv){
 const int versions=6;
 vector<int16_t> out((N+1)*(M+1)*3*versions);
 #pragma omp parallel for
 for(int seed=0;seed<versions;seed++){
  float id=seed*2.731f;
  vector<Vertex> cloth((N+1)*(M+1));
  vector<Pair> sticks;
  for(int i=0;i<=N;i++)for(int j=0;j<=M;j++){
   float u=float(i)/N,v=float(j)/M,dx=(u-.5f)*W,dz=(.5f-v)*L;
   int k=j*stride+i;
   float f=sin(id+dx*10.f+dz*7.f);
   float g=cos(id*1.2f+dz*18.f-6.f*dx*dx+sin(9.f*dz));
   float r=cosf(dz*6.f+dx*12.f-id);
   P p={.158f+dx*.929f+.013f*g+.034f*cosf(dz*3.f+id)+.092f*dz*sinf(id-1.2f),.174f+.037f*f+.035f*g+.031f*r+.019f*dz, dz-.029f*sinf(id)-.038f*r};
   cloth[k]={p,p};
   auto link=[&](int a,int b,float stiffness){
    if(i>=a&&j>=b&&j<=M+b)sticks.push_back({k,k-(a+b*stride),hypotf(a*W/N,b*L/M),stiffness});
   };
   link(1,0,.862f);link(0,1,.868f);
   link(1,1,.446f);link(1,-1,.446f);
   link(2,0,.293f);link(0,2,.293f);
   link(3,0,.134f);link(0,3,.134f);
   link(3,3,.031f);link(3,-3,.031f);
  }
  for(int step=0;step<206;step++){
   for(auto &q:cloth){
    P p=q.p,d=p-q.old;
    float t=step*.0125f;
    float f=expf(-powf((p.x-.43f)*6.8f,2.f)-powf((p.z-.231f*cos(id))*9.1f,2.f));
    float pull=expf(-160.f*(t-.35f)*(t-.35f));
    q.p=p+d*(step>146?.72f:.912f)+P{0,-.00153281f,0}+P{-.0067f,.0112f*float(.61f+.46f*cos(id)),.00043f}*(f*pull);
    q.old=p;
   }
   for(int iter=0;iter<8;iter++){
    bool dir=(step+iter)&1;
    for(int j=0;j<(int)sticks.size();j++){
     auto &edge=sticks[dir?j:sticks.size()-1-j];
     auto &a=cloth[edge.a].p,&b=cloth[edge.b].p;
     P delta=b-a;
     float d=delta.len();
     P shift=delta*(edge.stiff*.5f*(1.f-edge.len/max(1.e-6f,d)));
     a=a+shift;b=b-shift;
    }
    for(auto&q:cloth){
     P p=q.p;
     // A crumpled sheet on a rounded mattress. Two different nights and a pressed knee.
     float x=p.x,z=p.z;
     float h=.0051f*sinf(x*9.7f+id+z*11.f)+.0061f*sinf(x*16.f-z*5.f+id);
     float knee=expf(-powf((x+.162f-.083f*sin(id))/.246f,2.f)-powf((z-.033f-.132f*cos(id))/.151f,2.f));
     float foot=expf(-powf((x-.674f)/.162f,2.f)-powf((z-.162f*sin(id))/.133f,2.f));
     h+=(seed==0?.118f:seed==1?.071f:.022f)*knee+.047f*foot;
     float ridge=expf(-powf((x-.522f-.127f*sinf(id)-z*.118f-.06f*sinf(z*6.f-id))*25.f,2.f)-powf((z+.233f)/.377f,2.f));
     float ridge2=expf(-powf((z+.266f-.041f*sinf(id)-x*.294f-.025f*cosf(x*12.f+id))*16.f,2.f)-powf((x+.219f)/.283f,2.f));
     h+=.057f*ridge+.059f*ridge2;
     h+=.045f*clamp((-x-.374f)*6.f,0.f,1.f);
     P closest={clamp(x,-.997f,.997f),min(h-.047f,p.y),clamp(z,-.407f,.407f)};
     P r=p-closest;
     float d=r.len();
     if(d<.059f){
      P v=(d>.0001f)?r*(1.f/d):P{0,1,0};
      p=p+v*(.059f-d);
      q.old=q.old+(p-q.old)*.291f;
     }
     float bar=.484f+.013f*clamp((-p.y-.074f)*24.f,0.f,1.f);
     if(p.y<-.058f&&fabs(p.z)<bar)p.z=copysignf(bar,p.z);
     if(step<50) {
      const float bumper=.846f-.053f*cosf(7.f*z+id)-.019f*cosf(10.36f*z+id); if(p.x>bumper&&step<38)p.x=bumper;
      const float back=-.543f+.066f*sinf(z*7.8f+id)+.031f*sinf(z*13.f-id); if(p.x<back)p.x=back;
     }
     if(p.x>.978f)p.x=.978f;
     q.p=p;
    }
   }
  }
  for(int j=0;j<(int)cloth.size();j++){
   auto p=cloth[j].p;
   int n=(seed*cloth.size()+j)*3;
   for(int i=0;i<3;i++)out[n+i]=int16_t(roundf((&p.x)[i]*16000));
  }
 }
 fwrite(out.data(),2,out.size(),stdout);
}
