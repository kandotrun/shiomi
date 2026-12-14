// Offline angular radiance for dawn at the last transmission mast.
// One panorama is shared by the left and right links, the main camera,
// and the reflected views. Values are cube-root encoded, linear range 0..4.
// Integration distances in kilometres. Keep the solar disc analytical.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <vector>
#include <omp.h>

namespace {
using std::min;
using std::max;
constexpr float pi=3.14159265359f;
constexpr float altitude=.119f;

struct V {
  float x,y,z;
  V operator+(V a) const {return {x+a.x,y+a.y,z+a.z};}
  V operator-(V a) const {return {x-a.x,y-a.y,z-a.z};}
  V operator*(V a) const {return {x*a.x,y*a.y,z*a.z};}
  V operator*(float a) const {return {x*a,y*a,z*a};}
};
float sat(float a){return min(1.f,max(0.f,a));}
float mask(float a,float b,float t){t=sat((t-a)/(b-a));return t*t*(3-2*t);}
template<class T>T blend(T a,T b,float k){return a+(b-a)*k;}
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
float sq(float a){return a*a;}
V rotate(V p){
 return {.80f*p.y+.60f*p.z,-.80f*p.x+.36f*p.y-.48f*p.z,-.60f*p.x-.48f*p.y+.64f*p.z};
}
constexpr int side=64;
float field[side+1][side+1][side+1];
uint32_t scramble(uint32_t a){
 a=(a^(a>>16))*0x7feb352d;
 a=(a^(a>>15))*0x846ca68b;
 return a^(a>>16);
}
void initialise(){
 for(int k=0;k<=side;k++)for(int j=0;j<=side;j++)for(int i=0;i<=side;i++)
   field[k][j][i]=scramble(57913+((k%side)*side+j%side)*side+i%side)*(1.f/4294967296.f);
}
float n(V p){
 float x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);
 int i=int(x)&(side-1),j=int(y)&(side-1),k=int(z)&(side-1);
 float a=p.x-x,b=p.y-y,c=p.z-z;
 a=a*a*(3-2*a); b=b*b*(3-2*b); c=c*c*(3-2*c);
 auto line=[&](int r,int q){auto* f=&field[r][q][i];return blend(f[0],f[1],a);};
 return blend(blend(line(k,j),line(k,j+1),b),blend(line(k+1,j),line(k+1,j+1),b),c);
}
const V sun{0.f,sinf(altitude),cosf(altitude)};
constexpr float earth=517.f;
constexpr float low=.866f,high=5.33f;
float depth(float y,float h){
 // Distance to the atmospheric shell. Rational form avoids cancellation
 // for a steep upward ray.
 return (2*earth+h)*h/(sqrtf(earth*earth*y*y+h*(2*earth+h))+earth*y);
}
float height(V p){return p.y+(p.x*p.x+p.z*p.z)*(.5f/earth);}

float density(V p,bool fine){
 const float h=height(p);
 if(h<low||h>high) return 0;
 // The distant face is lifted by a band of sea wind. The ragged holes in
 // front of the sun are part of the volume, so they shade the lower decks.
 V u{p.x+.147f*h, p.y+.002f*(p.x*p.x+p.z*p.z),p.z+.286f*h};
 V w=V{.207f,.091f,.233f}*u+V{2.565f,1.714f,.363f};
 float broad=n(w);
 float mass=n(V{.553f,.373f,.521f}*u+V{.128f,2.495f,5.19f});
 float lane=expf(-sq((p.x+.176f*p.z)/5.228f)-sq((p.z-13.114f)/9.711f));
 float cover=.52f*broad+.48f*mass-.363f*lane;
 float base=1.038f+.333f*(1-broad)+.221f*mass;
 float head=2.01f+1.293f*broad+1.831f*cover;
 float shape=mask(base-.268f,base+.861f,h)*mask(head+.615f,head-.767f,h);
 if(shape<=0) return 0;
 V q=V{.938f,1.022f,.919f}*u+V{1.492f,7.331f,3.332f};
 float a=n(q);
 float b=n(q=rotate(q)*2.083f);
 float core=cover*.859f+.416f*a+.218f*b+.439f*shape-.999f;
 if(core<-.184f)return 0;
 // Billows and fine erosions. Use a coarser kernel only for the
 // non-local irradiance. The camera ray always gets the detailed shape.
 q=rotate(q)*2.164f;
 core+=.147f*(n(q)-.5f);
 if(fine&&core<.266f){
   q=rotate(q)*2.195f;
   core+=.112f*(n(q)-.499f);
   q=rotate(q)*2.078f;
   core+=.068f*(n(q)-.496f);
   q=rotate(q)*2.107f;
   core+=.041f*(n(q)-.493f);
   core+=.021f*(n(rotate(q)*2.231f)-.5f);
 }
 return mask(.004f,.286f,core)*shape;
}
float lightRay(V p){
 float path=0,dist=.015f,step=.026f;
 for(int j=0;j<12;j++){
   path+=density(p+sun*dist,false)*step;
   if(path>1.86f)break;
   dist+=step;step*=1.562f;
 }
 return path;
}
float hg(float ct,float g){const float h=1+g*g-2*g*ct;return (1-g*g)/(h*sqrtf(h));}
V ray(V d,int steps,float jitter){
 const float ct=dot(d,sun);
 const float angle=sqrtf(max(0.f,2-2*ct));
 const float haze=expf(-d.y*3.236f);
 const float halo=expf(-angle*3.266f);
 const float glint=expf(-angle*16.111f);
 const float band=expf(-sq((d.y-.09f)*5.67f));
 const V sky=blend(V{.022f,.065f,.129f},V{.294f,.378f,.479f},haze)
   +V{.485f,.167f,.038f}*(band*(.512f+.371f*ct))
   +V{1.234f,.46f,.133f}*halo+V{3.311f,1.911f,.659f}*glint;
 const V mist=blend(V{.154f,.156f,.182f},V{.366f,.216f,.147f},.43f+.53f*ct)
    +V{.917f,.357f,.097f}*(halo*1.203f);
 const float phase=.636f*hg(ct,.564f)+.213f*hg(ct,-.268f)+.151f*hg(ct,.827f);
 const float broad=.623f*hg(ct,.337f)+.377f*hg(ct,-.214f);
 const float t0=depth(d.y,low);
 const float tend=depth(d.y,high);
 const float step=(tend-t0)/steps;
 float trans=1.f;
 V result{};
 for(int i=0;i<steps;i++){
   const float t=t0+step*(i+jitter);
   V p=d*t;
   const float rho=density(p,true);
   if(rho<.00003f)continue;
   float tau=rho*step*5.584f;
   const float scatter=trans*(1-expf(-tau));
   const float beta=lightRay(p);
   const float extinction=beta*5.544f;
   const float direct=expf(-extinction)*(.24f+.76f*phase);
   const float bounced=.433f*expf(-.327f*extinction)*broad+.218f*expf(-.088f*extinction);
   const float e=mask(1.214f,4.7f,height(p));
   V source=blend(V{.013f,.023f,.043f},V{.111f,.152f,.206f},e)
     +V{.726f,.316f,.17f}*(.334f*direct)
     +V{.279f,.132f,.105f}*bounced;
   const float fog=1-expf(-t*.0413f);
   source=blend(source,mist,fog);
   result=result+source*scatter;
   trans-=scatter;
   if(trans<.002f)break;
 }
 return result+sky*trans;
}
uint8_t encode(float light,float noise){
 return uint8_t(min(255.f,max(0.f,255.f*cbrtf(sat(light*.25f))+noise)));
}
}
int main(int argc,char **argv) {
 if(argc!=6 && argc!=8)return 2;
 const int W=atoi(argv[1]),H=atoi(argv[2]),steps=atoi(argv[3]),samples=atoi(argv[4]);
 if(W<64||H<16||steps<4||samples<1)return 3;
 const int first=argc==8?atoi(argv[6]):0,stop=argc==8?atoi(argv[7]):H;
 if(first<0 || first>=stop || stop>H)return 4;
 initialise();
 std::vector<uint8_t> dst(size_t(W)*(stop-first)*3);
 const double start=omp_get_wtime();
 #pragma omp parallel for schedule(dynamic,1)
 for(int j=first;j<stop;j++){
  for(int i=0;i<W;i++){
   uint32_t seed=scramble(j*W+i+6179);
   auto rnd=[&](){seed=scramble(seed);return (seed>>8)*(1.f/16777216.f);};
   V rgb{};
   float phase=rnd();
   for(int s=0;s<samples;s++){
    float az=((i+rnd())/W-.5f)*(2*pi);
    float el=(1-(j+rnd())/H)*(.5f*pi);
    V d{sinf(az)*cosf(el),sinf(el),cosf(az)*cosf(el)};
    rgb=rgb+ray(d,steps,(phase+s)/samples)*(1.f/samples);
   }
   uint8_t *p=&dst[(size_t(j-first)*W+i)*3];
   float dither=rnd();
   p[0]=encode(rgb.x,dither);p[1]=encode(rgb.y,dither);p[2]=encode(rgb.z,dither);
  }
  if(j%128==0)fprintf(stderr,"dawn %d / %d %.1fs\n",j,H,omp_get_wtime()-start);
 }
 FILE* f=fopen(argv[5],"wb");
 if(!f)return 4;
 if(fwrite(dst.data(),1,dst.size(),f)!=dst.size())return 5;
 if(fclose(f))return 6;
 fprintf(stderr,"finished in %.1fs\n",omp_get_wtime()-start);
}
