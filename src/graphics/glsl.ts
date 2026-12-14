import { sunlight61 } from './refill61.ts'
import { switchRoom56 } from './frost56.ts'
import { townLight } from './townLight.ts'
import { beacon } from './beacon.ts'
import { oceanFetch, surfaceOptics } from './sea.ts'
export const objectVS = `#version 300 es
precision highp float;
precision highp sampler2D;
// A static mesh and a block of four measured corners use the same
// attribute locations. Attribute zero is always per-template-vertex.
layout(location=0)in vec3 p0;
layout(location=1)in vec4 p1;
layout(location=2)in vec4 p2;
layout(location=3)in vec4 p3;
layout(location=4)in vec4 p4;
layout(location=5)in vec4 p5;
layout(location=6)in vec4 p6;
layout(location=7)in vec4 p7;
layout(location=8)in vec4 p8;
layout(location=9)in vec4 chart;
layout(location=10)in vec4 pigment;
layout(location=11)in vec4 finish;
layout(location=12)in vec4 cut;
precision highp sampler2DArray;
uniform sampler2DArray heights;
uniform int refine;
uniform mat4 model,vp;
uniform vec2 atlas;
uniform vec3 fxTime,salute;
uniform float openDoor,stir,waveLift;
out vec3 P,N;
out vec2 U,T;
flat out vec3 color;
flat out vec4 K;
flat out int layer;
${oceanFetch}
vec4 patchValue(vec4 a,vec4 b,vec4 c,vec4 d,vec2 k){
 return mix(mix(a,b,k.x),mix(c,d,k.x),k.y);
}
float falloff(float boundary,float x){
 int mask=int(boundary+.1);
 if((mask&1)!=0&&x<.187)return smoothstep(.0,.187,x);
 if((mask&2)!=0&&x>.813)return smoothstep(.0,.187,1.-x);
 return 1.;
}
vec3 lift(vec3 q,vec3 n,vec3 p){
 return dot(q-p,n)*n;
}
void main(){
 if(refine!=0){
  vec2 k=p0.xy;
  vec4 corner=patchValue(p1,p2,p3,p4,k);
  vec4 facing=patchValue(p5,p6,p7,p8,k);
  vec3 n=normalize(facing.xyz);
  vec3 q=corner.xyz;
  U=vec2(corner.w,facing.w);
  T=mix(chart.xy,chart.zw,k)/atlas;
  color=pigment.rgb;
  layer=int(pigment.a+.01);
  K=finish;
  float edge=falloff(cut.z,k.x)*falloff(cut.w,k.y);
  // Project onto the tangent planes on convex surfaces. Suppress tangent
  // interpolation across deliberate creases or very long straight spans.
  vec3 li=mix(mix(lift(q,p5.xyz,p1.xyz),lift(q,p6.xyz,p2.xyz),k.x),
              mix(lift(q,p7.xyz,p3.xyz),lift(q,p8.xyz,p4.xyz),k.x),k.y);
  float safe=1.-smoothstep(.0028,.011,length(li));
  q-=.5*safe*li*edge;
  float depth=textureLod(heights,vec3(U,float(layer)),cut.y).r-.5;
  q+=n*(cut.x*edge*depth);
  P=(model*vec4(q,1.)).xyz;
  gl_Position=vp*vec4(P,1.);
  N=mat3(model)*n;
  return;
 }
 vec3 position=p0,normal=p1.xyz,base=p4.xyz;
 vec2 uv=p2.xy,uv2=p3.xy;
 float tex=p5.x;
 vec4 params=p6;
 vec4 p=model*vec4(position,1);
 if(params.w>66.97&&params.w<69.03){
  // A school shirt is pinned by the collar. Rotate the cut of each arm
  // around its own shoulder first, then billow the whole wet garment.
  float n=round(position.x/1.41);
  float c=1.41*n;
  float hang=16.896+.021*n*n;
  float wind=salute.y;
  float phase=fxTime.x*3.91+1.46*n;
  vec3 q=position-vec3(c,hang,53.88);
  float a=.31*n;
  mat2 seamBasis=mat2(cos(a),sin(a),-sin(a),cos(a));
  q.xz=seamBasis*q.xz;normal.xz=seamBasis*normal.xz;
  float wave=sin(phase+q.x*5.4-7.33*q.y)*.091+sin(phase*1.77-q.y*4.56)*.016;
  float wt=smoothstep(.0,.56,-q.y);
  if(params.w>67.5){
   float hand=params.w<68.5?1.:-1.;
   vec2 pivot=vec2(.178*hand,-.073);
   float pick=hand>0.&&n==2.?salute.z:0.;
   float u=clamp(length(q.xy-pivot)*3.91,.0,1.);
   float reach=smoothstep(.013,.155,length(q.xy-pivot));
   float bend=hand*reach*(.071+salute.x*(.53+.637*wind+.116*sin(phase))+.23*wind
        +pick*(2.553-.344*(1.-u))+wave*.483);
   mat2 rot=mat2(cos(bend),sin(bend),-sin(bend),cos(bend));
   q.xy=pivot+rot*(q.xy-pivot);
   normal.xy=rot*normal.xy;
   wt=mix(wt,u*.89,reach);
  }
  q.xz=transpose(seamBasis)*q.xz;normal.xz=transpose(seamBasis)*normal.xz;
  float billow=.222*wind+salute.x*.102+(.29+.73*wind)*wave;
  q.z+=wt*billow;
  q.y+=wt*billow*billow*.651;
  normal=normalize(normal+vec3(-.277*wt*wave,1.23*billow*wt,0.));
  p=model*vec4(q+vec3(c,hang,53.88),1.);
 }
 if(params.w>65.97&&params.w<66.03){
  // The cords are tied around the middle of each curtain, so only
  // the loose hem catches the wind coming up through the works.
  float v=1.-smoothstep(.82,1.512,position.y-9.086);
  float phase=position.z*3.741-fxTime.x*2.416;
  float puff=.35+.65*pow(max(.0,cos(phase*.234)),2.);
  float flap=sin(phase+v*2.401)+.27*sin(phase*3.144-3.165*v);
  float dx=.12*v*puff*(.733+flap);
  p.xyz+=mat3(model)*vec3(-dx,dx*dx*.89,.047*v*puff*cos(phase));
  normal=normalize(normal+vec3(.0,-.47*dx,.12*v*puff*cos(phase)));
 }
 if(params.w>58.94&&params.w<61.06){
  // The wave starts behind the operculum and travels toward the caudal fin.
  // Correct the normal with the inverse transpose of the local shear.
  float u=clamp((position.x+.058)/.236,0.,1.16);
  float h=fxTime.x*8.426-u*5.476;
  float spin=1.+.29*sin(2.31*fxTime.x);
  float z=u*u*.0411*spin;
  float slope=(.0822*u*spin*sin(h)-5.476*z*cos(h))/.236;
  vec3 flex=position;
  flex.z+=z*sin(h);
  if(params.w>60.5){
   // Paired pectorals continue sculling even at zero forward speed.
   float spread=smoothstep(.031,.094,abs(position.z))*.021;
   flex.z+=spread*sign(position.z)*sin(11.29*fxTime.x-u*3.9);
   flex.y+=spread*.574*cos(11.29*fxTime.x-u*3.9);
  }
  normal=normalize(normal-vec3(slope*normal.z,.0,.0));
  p=model*vec4(flex,1.);
 }
 if(params.w>64.94&&params.w<65.06){
  // The two perforated sluices reflect a travelling pulse with fixed
  // horizontal nodes at the walls. Both the normal and height use the
  // same phase. The finite stroke only peaks while the valve is open.
  float t=fxTime.x,front=.92-clamp(abs(waveLift)*.84,0.,.92);
  vec2 l=position.xz;
  float a=2.399*l.x,b=1.617*l.y-3.866*t,c=.63*l.x+4.57*l.y+6.882*t;
  float e=.026+.069*front, f=.008+.019*front;
  float h=e*cos(a)*sin(b)+f*sin(c);
  vec2 slope=e*vec2(-2.399*sin(a)*sin(b),1.617*cos(a)*cos(b))+f*cos(c)*vec2(.63,4.57);
  normal=normalize(vec3(-slope.x,1.,-slope.y));
  p.y+=waveLift+h;
 }
 bool swell=params.w>11.98&&params.w<12.02;
 if(swell){
  p=model*vec4(position+seaOffset(position.xz),1.);
  p.y+=waveLift;
 }
 if(params.w>12.97&&params.w<13.03){
  // A local pulse travels down the bell and sweeps the oral arms behind it.
  float phase=fxTime.x*2.172+model[3].x*.483+model[3].z*.271;
  vec3 s=position;
  float y=s.y,delay=clamp(-y/.733,0.,1.);
  float beat=cos(phase+y*1.884);
  float fill=beat*(.097+.072*pow(max(0.,beat),2.));
  float neck=mix(1.,1.-fill,smoothstep(-1.172,.142,y));
  s.xz*=neck;
  s.y+=fill*(.54+.43*y);
  s.x+=delay*(.106*sin(phase+2.384*y)-.11*y);
  s.z+=delay*.079*cos(phase*.92+y*3.112);
  p=model*vec4(s,1.);
 }
 if(params.w>51.97&&params.w<52.03){
  // Drying cotton. The top edge is clamped to the rail. Delay the
  // response along each panel and shorten the vertical drop on a gust.
  bool sock=p.z<19.47;
  float y0=sock?2.13-.041*sin((19.353-p.z)*3.446):2.458;
  float drop=max(.0,y0-p.y), len=drop*(sock?3.414:1.061);
  float a=fxTime.x*2.17+p.z*2.139;
  float gust=.25+.75*pow(.5+.5*cos(.631*a),2.);
  float k=a-3.31*len;
  float swing=(.169+.261*sin(k)+.096*sin(k*1.617))*gust;
  float tilt=drop*swing;
  p.xyz+=vec3(tilt,.5*swing*tilt,.076*tilt);
  normal=normalize(normal+vec3(0.,swing-.428*len*gust*cos(k),-.186*drop*gust*cos(k))*normal.x);
 }
 if(params.w>35.97&&params.w<36.03){
  // Forty-two blankets share a breath. A shallow lifting front moves
  // under each hem. The child's place never moves.
  float t=fxTime.x*1.268-(p.z*.118+.16*abs(p.x));
  float arc=.5+.5*sin(t);
  float lift=.024*arc+.039*arc*arc+openDoor*.139*(.211+.789*arc);
  vec2 s=uv-vec2(.546,.481);
  float pulse=exp(-dot(s*vec2(19.42,12.21),s));
  vec2 hems=sin(uv*3.14159);
  float distend=lift*hems.x*hems.y*pulse;
  p.y+=distend;
  vec2 deriv=vec2(38.84,24.42)*s*distend;
  normal=normalize(normal+vec3(deriv.x/.851,.002,-deriv.y/1.581));
  uv*=vec2(3.41,6.42);
 }
 if(params.w>34.97&&params.w<35.03){
  // Travelling gust on evergreen sprays. Keep the stem fixed, move the
  // tip with the outer crown. The lag is continuous across crossed fans.
  float a=dot(p.xz,vec2(.39,-.131))+.074*p.y-fxTime.x*1.84;
  float gust=.18+.82*pow(max(0.,sin(.79*a+.37)),2.);
  float len=smoothstep(.019,.944,uv.y);
  float w=gust*(.074+.115*smoothstep(-3.,11.,p.y));
  float wave=sin(a+2.19*len)+.321*sin(a*3.017+1.87*len);
  p.xyz+=w*len*vec3(.296+.747*wave,-.174-.213*wave,-.28+.471*cos(a));
  normal=normalize(normal+len*w*vec3(.449*wave,.81*cos(a+len),.311*wave));
 }
 if(params.w>33.97&&params.w<34.03){
  // Along the unheated ward, each curtain follows the pressure wave with
  // a delay. The pleats, stitched edges and ties move as a single sheet.
  float drop=1.-smoothstep(2.522,4.768,position.y);
  float a=position.z*.852+position.x*.384-fxTime.x*1.613;
  float gust=.11+.89*pow(max(0.,sin(a*.571+2.344)),2.);
  float f=drop*gust*(.081*cos(a+drop*2.516)+.027*sin(a*2.483+drop*5.373));
  vec3 pulse=vec3(-.38,.0,1.);
  p.xyz+=mat3(model)*(pulse*f+vec3(.0,f*f*.46,0.));
  normal=normalize(normal+vec3(.0,.157*drop*gust*cos(a+drop),.014*gust)*dot(normal,pulse));
 }
 if(params.w>44.97&&params.w<45.03){
  // Transverse wave on the cotton yarn. Fixed endpoints on both cups.
  float x=p.x/.316; float t=fxTime.x-4.0381;
  float node=max(0.,1.-x*x);
  float bump=sin(48.364*t)*sin(13.478*t-10.3*x);
  float twine=.0003*bump+.00216*bump*stir;
  p.xyz+=node*vec3(0.,twine+.018*stir,twine*.532);
 }
 if(params.w>45.97&&params.w<46.03){
  // Resolve shallow ripples around the submerged ear cups. Differentiate
  // the height and its envelope together so the first ring catches the lamp.
  float t=fxTime.x-4.0381;
  vec2 q=p.xz;
  float a=dot(q,vec2(15.81,6.77))-t*2.47,b=dot(q,vec2(-9.61,23.21))+t*3.181;
  float h=.0016*sin(a)+.0012*sin(b);
  vec2 slope=.0016*cos(a)*vec2(15.81,6.77)+.0012*cos(b)*vec2(-9.61,23.21);
  for(int i=0;i<6;i++){
   vec2 r=q-(i==0?vec2(-.132,1.16):i==1?vec2(.107,1.248):vec2(.332,1.308));
   float d=length(r);
   float elapsed=t-(i==0?43.451:i==1?48.824:i==2?51.543:i==3?53.96:i==4?54.478:54.94);
   float front=d-.352*elapsed;
   float k=(i==0?.0083:.0041)*smoothstep(.0,.047,elapsed)*exp(-front*front*103.-d*3.91);
   float phase=123.*front;
   h+=k*sin(phase);
   slope+=k*(123.*cos(phase)-(206.*front+3.91)*sin(phase))*r/max(.001,d);
  }
  p.y+=h;
  normal=normalize(vec3(-slope.x,1.,-slope.y));
 }
 if(params.w>31.97&&params.w<32.03){
  // A standing wave between three bell mouths. The free surface travels with
  // the gauge, but the reflected room stays still as the front passes.
  vec2 q=position.xz;
  float t=fxTime.x;
  float z=q.y<19.0715?12.497:q.y<32.4615?25.646:39.277;
  vec2 r=q-vec2(0.,z);
  float d=length(r);
  vec2 outward=r/max(.001,d);
  float fall=1.-smoothstep(2.91,6.331,d);
  float phase=d*6.731+t*4.963+.171*sin(4.11*q.x+t);
  float v1=dot(q,vec2(1.743,1.244))+t*2.17;
  float v2=dot(q,vec2(-1.146,2.861))-t*2.654;
  float v3=dot(q,vec2(-2.721,4.331))+t*3.126;
  float h=.036*sin(v1)+.025*sin(v2)+.011*sin(v3)+.063*sin(phase)*fall;
  vec2 slope=.036*cos(v1)*vec2(1.743,1.244)+.025*cos(v2)*vec2(-1.146,2.861)+.011*cos(v3)*vec2(-2.721,4.331)+.424*cos(phase)*outward*fall;
  p.y+=h;
  normal=normalize(vec3(-slope.x,1.,-slope.y));
 }
 gl_Position=vp*p;
 P=p.xyz;
 mat3 rot=mat3(model);
 N=rot*(normal/max(vec3(.0000001),vec3(dot(rot[0],rot[0]),dot(rot[1],rot[1]),dot(rot[2],rot[2]))));
 U=swell?position.xz:uv;T=uv2/atlas;color=base;K=params;layer=int(tex);
}`
const noise = `
float sat(float x){return clamp(x,0.,1.);}
float sq(float a){return a*a;}
float pow5(float a){return a*a*a*a*a;}
float hash(vec2 v){vec3 p=fract(v.xyx*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec2 p){
 vec2 q=floor(p),a=fract(p);a=a*a*(3.-2.*a);
 return mix(mix(hash(q),hash(q+vec2(1,0)),a.x),mix(hash(q+vec2(0,1)),hash(q+1.),a.x),a.y);
}
float fbm(vec2 p){return .54*noise(p)+.28*noise(p*2.02)+.13*noise(p*4.1)+.05*noise(p*8.1);}
`
export const objectFS = `#version 300 es
precision highp float;
precision highp sampler2D;
precision highp sampler2DArray;
precision highp sampler2DShadow;
in vec3 P,N;
in vec2 U,T;
flat in vec3 color;
flat in vec4 K;
flat in int layer;
uniform sampler2DArray sheets,details,prints;
uniform sampler2D lightMap,mirror;
uniform sampler2DShadow shadowMap;
uniform mat4 shadowVP,mirrorVP,wetVP;
uniform sampler2D wetMirror;
uniform int wetPass;
uniform vec4 lightPos[8],energy[8],air,hand,waterA,waterB;
uniform int lanterns;
uniform sampler2D filmGate;
uniform vec4 slide51,adult52,friend52,hall53,parent54,pupil54;
const vec2 rollSize52=vec2(4096.,2048.);
uniform vec4 lampStart[8],lampEnd[8],lampBleed[8];
uniform mat4 vp;
uniform vec3 eye,fxTime,spill,flashColor,cameraDir;
uniform vec2 size;
uniform int lights,kind,sea,dynamic,reflecting,useShadow,low,fromBelow,dollHouse;
uniform vec4 printLight;
uniform float tideY,cutPlane,openDoor,pulse,fadeLight,stir;
out vec4 outColor;
${noise}
${oceanFetch}
${surfaceOptics}
${beacon}
${townLight}
${switchRoom56}
${sunlight61}
// Intersect the ray with the finite shaft before integrating dust. A
// fixed step based on the far radius leaves rows of beads at the lens.
void cutAir(inout vec2 span, float distance0, float velocity) {
 if(velocity>.000001)span.x=max(span.x,-distance0/velocity);
 else if(velocity<-.000001)span.y=min(span.y,-distance0/velocity);
 else if(distance0<0.)span.y=-1.;
}
vec3 glowPath(vec3 origin,vec3 direction,float D,vec4 A,vec4 B,vec4 F){
 vec3 Y=B.xyz-A.xyz,X=origin-A.xyz;
 float L=length(Y);
 vec3 k=Y/max(.001,L);
 float b=dot(k,direction),h0=dot(X,k);
 vec2 span=vec2(0.,D);
 cutAir(span,h0,b);
 cutAir(span,L-h0,-b);
 if(span.y<=span.x)return vec3(0.);
 vec3 r=X-k*h0;
 vec3 v=direction-k*b;
 float cone=(B.w-A.w)/max(.001,L);
 float r0=A.w+cone*h0,dr=cone*b;
 bool film=F.w<0.;
 vec3 side=vec3(0.),up=vec3(0.);
 if(film){
  // Rectangular film gate. Four planes in the projector's basis.
  side=normalize(cross(vec3(0.,1.,0.),k));
  up=cross(k,side);
  float u=dot(X,side),du=dot(direction,side);
  float w=dot(X,up),dw=dot(direction,up);
  cutAir(span,r0+u,dr+du);
  cutAir(span,r0-u,dr-du);
  cutAir(span,r0*.75+w,dr*.75+dw);
  cutAir(span,r0*.75-w,dr*.75-dw);
 }else{
  // |r+v*t|^2 <= 1.26 (r0 + dr*t)^2 on the positive-radius nappe.
  float a=dot(v,v)-1.26*dr*dr;
  float d=dot(v,r)-1.26*r0*dr;
  float c=dot(r,r)-1.26*r0*r0;
  if(abs(a)<.000001)cutAir(span,-c,-2.*d);
  else {
   float disc=d*d-a*c;
   if(disc<0.&&a>0.)return vec3(0.);
   if(disc>=0.){
    float q=-d-(d<0.?-1.:1.)*sqrt(disc);
    vec2 roots=vec2(q/a,abs(q)<.000001?-d/a:c/q);
    if(a>0.||dr>0.)span.x=max(span.x,a>0.?min(roots.x,roots.y):max(roots.x,roots.y));
    if(a>0.||dr<0.)span.y=min(span.y,a>0.?max(roots.x,roots.y):min(roots.x,roots.y));
   }
  }
 }
 if(span.y<=span.x)return vec3(0.);
 float ripple=abs(F.w);
 float flicker=1.+ripple*(.038*sin(fxTime.x*151.)+.019*sin(fxTime.x*237.));
 vec3 T=vec3(0.);
 const int samples=7;
 for(int j=0;j<samples;j++){
  float depth=mix(span.x,span.y,(float(j)+.5)/float(samples));
  float h=(h0+b*depth)/L;
  float scale=mix(A.w,B.w,h);
  vec3 q=(r+v*depth)/max(.001,scale);
  float density=1.;
  if(low<1){
   vec3 point=X+direction*depth;
   density=.878+.223*noise(point.xz*1.651+point.y*1.379+fxTime.x*.08);
  }
  vec3 profile;
  if(film){
   vec2 card=vec2(dot(q,side),dot(q,up)*1.3333333);
   vec2 uv=card*vec2(-.5,-.5)+.5;
   vec3 projected=textureLod(filmGate,clamp(uv,.025,.975)*vec2(.375,.5625),5.41).rgb;
   if(slide51.x<0.)projected=vec3(.841,.771,.635);
   float blur=smoothstep(.84,1.,max(abs(card.x),abs(card.y)));
   float blocked=0.;
   if(h*adult52.z>=.98&&abs(adult52.x)<10.){
    vec2 coord=vec2(-card.x*1.891,1.873+card.y*1.41825);
    vec2 px=(coord-adult52.xy)*vec2(500.,-500.)/max(1.,adult52.z)+vec2(256.,20.);
    if(px.x>10.&&px.x<502.&&px.y>12.&&px.y<880.)blocked=textureLod(filmGate,(px+vec2(.0,1152.))/rollSize52,3.62).r;
   }
   profile=(.16+.89*projected)*(1.-blur)*(1.-.843*blocked);
  }else profile=vec3(1.-smoothstep(.337,1.237,dot(q,q)));
  float decay=1./(1.+mix(3.16,13.37,sat(ripple))*h*h);
  T+=profile*decay*density*smoothstep(.0,.021,h);
 }
 return F.rgb*(T*flicker*(span.y-span.x)/float(samples));
}
vec3 seaGlass(vec2 p,vec3 V){
 vec2 q=(p-.5)*2.;float t=fxTime.x;
 q+=V.xy*.042;q.x+=sin(q.y*8.+t)*.009;
 vec3 deep=vec3(.001,.014,.021),bright=vec3(.18,.84,1.11);
 float edge=sat(1.14-dot(q,q));
 float rays=fbm(vec2(q.x*10.-q.y*3.+.38*sin(t*.53),q.y*.89-t*.064));
 vec3 lit=mix(deep,bright,(.061+.92*pow(sat(q.y*.49+.49),5.))*(.52+1.1*rays));
 lit+=smoothstep(.51,.92,fbm(vec2(q.x*6.,q.y*18.+t*.39)))*smoothstep(.45,.96,q.y)*3.3*bright;
 for(int i=0;i<2;i++){
  float fi=float(i);
  vec2 g=vec2(31.,27.)*(q+vec2(.08*sin(t*.3+q.y*1.47),-t*(.049+.04*fi)))*(1.+fi*.82);
  vec2 a=floor(g);float r=hash(a);
  vec2 f=fract(g)-vec2(.27+hash(a+13.)*.46,.3+hash(a+7.)*.4);
  lit+=vec3(.64,1.,1.11)*step(.94,r)*(1.-smoothstep(.005,.032,dot(f,f)))*(.1+.42*r);
 }
 for(int i=0;i<5;i++){
  float f=float(i),s=i==1||i==3?-1.:1.;
  vec2 a=vec2(s*q.x,q.y)-vec2(mod(t*(.062+f*.009)+f*.5,2.5)-1.25,-.39+f*.175+.066*sin(t*.61+f));
  a.x*=.86+f*.09; a.y+=.26*a.x+.009*sin(a.x*32.+t*5.);
  float mask=max(1.-smoothstep(.94,1.07,length(a/vec2(.107,.032))),step(-.176,a.x)*step(a.x,-.069)*step(abs(a.y),(-.071-a.x)*.46));
  lit=mix(lit,vec3(.074,.159,.18)+smoothstep(.003,.033,a.y)*vec3(.31,.47,.46),mask*(.76-.079*f));
 }
 float speck=fbm(q*116.);
 return lit*(.4+.72*edge+speck*.16)+.011*smoothstep(.72,.9,speck);
}
uniform sampler2D envAtlas,lightMoment,candidates;
// Crop each silhouette before sampling: the transparent sides belong to
// another exposure. Defocus grows with distance from the projection screen.
float mask52(vec2 at, vec2 sheet, float lod) {
 vec2 clip=abs(at-vec2(256.,448.))-vec2(256.,448.);
 vec2 uv=clamp(at,vec2(12.),vec2(500.,884.));
 return textureLod(filmGate,(sheet+uv)/rollSize52,lod).r*(1.-smoothstep(-8.,0.,max(clip.x,clip.y)));
}
// Registered 16 mm cells. Do not sample the next frame when filtering
// an outstretched arm at a grazing angle.
float profile54(vec2 p,vec4 at,float hand,float row){
 vec2 uv=(p-at.xy)*vec2(hand,-1.)*(450./at.z)+vec2(112.,483.);
 vec2 d=abs(uv-vec2(128.,256.))-vec2(128.,256.);
 if(max(d.x,d.y)>0.)return 0.;
 vec2 cell=vec2(2048.+256.*mod(at.w,8.),512.*(row+floor(at.w/8.)));
 float grain=textureLod(filmGate,(cell+clamp(uv,vec2(4.),vec2(252.,508.)))/rollSize52,1.316).r;
 return smoothstep(.047,.856,grain)*(1.-smoothstep(-4.,.0,max(d.x,d.y)));
}
float shade52(vec2 p){
 float mag=max(1.,adult52.z);
 vec2 mat=(p-vec2(adult52.x,adult52.y))*vec2(500.,-500.)/mag;
 float actor=0.;
 if(abs(mat.x)<256.){
   float depth=clamp(log2(1.339+8.11*(1.-1./mag)),1.,3.136);
   float direction=adult52.w;
   float turn=smoothstep(.013,.99,abs(direction));
   // Interpolate the soft photographic edge, keeping the middle opaque.
   float a=mask52(mat+vec2(256.,20.),vec2(0.,1152.),depth);
   float b=mask52(vec2(mat.x*(direction<0.?-1.:1.),mat.y)+vec2(256.,20.),vec2(512.,1152.),depth);
   actor=smoothstep(.027,.842,mix(a,b,turn));
 }
 if(adult52.w>1.5)actor=profile54(p,vec4(.989,.706,1.838,15.),-1.,0.);
 if(friend52.x>.0001) {
   vec2 offset=p-vec2(-.173,1.49+friend52.z);
   vec2 little=offset*vec2(314.,-314.)+vec2(256.,20.);
   vec2 hinge=vec2(303.,178.);
   float a=friend52.y;
   vec2 wave=mat2(cos(a),-sin(a),sin(a),cos(a))*(little-hinge)+hinge;
   float friendBody=mask52(little,vec2(1536.,.0),2.293);
   float hand=mask52(wave,vec2(1536.,896.),2.374);
   float pupil=friend52.x*max(hand,friendBody);
   actor=max(actor,pupil);
 }
 if(parent54.z>.02){
   actor=max(actor,profile54(p,parent54,1.,0.));
   actor=max(actor,profile54(p,pupil54,-1.,2.));
 }
 return actor;
}

uniform int shortlist;
uniform int envCount,spheres;
uniform float handed;
uniform vec3 boxLo[8],boxHi[8],probePlace[8];
uniform vec4 occluder[6];
vec3 sampleProbe(int index,vec3 p,vec3 d,float lod){
 vec3 nearP=clamp(p,boxLo[index]+.016,boxHi[index]-.016);
 vec3 ext=(mix(boxLo[index],boxHi[index],step(0.,d))-nearP)/(d+mix(vec3(-.0001),vec3(.0001),step(0.,d)));
 vec3 R=nearP+d*min(ext.x,min(ext.y,ext.z))-probePlace[index];
 R*=1./max(.0001,dot(abs(R),vec3(1.)));
 vec2 uv=R.z<0.?(1.-abs(R.yx))*mix(vec2(-1.),vec2(1.),step(0.,R.xy)):R.xy;
 uv=uv*(.5-2./192.)+.5;
 vec2 center=vec2((uv.x+floor(lod))*.2,(uv.y+float(index))/float(envCount));
 vec3 a=textureLod(envAtlas,center,0.).rgb;
 vec3 b=textureLod(envAtlas,center+vec2(.2,.0),0.).rgb;
 return (exp2(10.*mix(a,b,fract(lod)))-1.)*(1./32.);
}
float volumeWeight(int i,vec3 p){
 vec3 delta=p-probePlace[i],outside=clamp(p,boxLo[i],boxHi[i])-p;
 return 1./(.78+dot(delta,delta)+21.*dot(outside,outside));
}
void rankVolume(int i,vec3 p,inout vec3 scores,inout ivec2 indices){
 float w=volumeWeight(i,p);
 if(w>scores.x){indices=ivec2(i,indices.x);scores=vec3(w,scores.xy);}
 else if(w>scores.y){indices.y=i;scores.yz=vec2(w,scores.y);}
 else scores.z=max(w,scores.z);
}
vec3 localRadiance(vec3 ref,float rough){
 vec3 xform=vec3(handed,1.,handed);
 vec3 p=P*xform,d=ref*xform;
 float m=clamp(rough*4.62963,0.,3.999);
 vec3 scores=vec3(0.);
 ivec2 indices=ivec2(0);
 ivec3 q=ivec3(floor((p+vec3(16.,4.,2.))*2.));
 ivec4 ids=ivec4(255);
 if(shortlist!=0&&all(greaterThanEqual(q,ivec3(0)))&&all(lessThan(q,ivec3(64,32,128)))){
  ivec2 address=ivec2(q.x+(q.y&7)*64,q.z+(q.y>>3)*128);
  ids=ivec4(texelFetch(candidates,address,0)*255.+.5);
 }
 if(ids.x==255){
  for(int i=0;i<8;i++){if(i>=envCount)break;rankVolume(i,p,scores,indices);}
 }else{
  if(ids.w==254)return sampleProbe(ids.x,p,d,m);
  rankVolume(ids.x,p,scores,indices);
  rankVolume(ids.y,p,scores,indices);
  rankVolume(ids.z,p,scores,indices);
  if(ids.w!=255)rankVolume(ids.w,p,scores,indices);
 }
 float w0=scores.x,w1=scores.y,w2=scores.z;
 int i0=indices.x,i1=indices.y;
 vec3 A=sampleProbe(i0,p,d,m);
 float k=(w1-w2)/max(.00001,w0-.67*w2);
 k=k*k;
 if(k<.012)return A;
 return mix(A,sampleProbe(i1,p,d,m),.5*smoothstep(.012,1.,k));
}
float objectShadow(vec3 n,vec3 l){
 float visibility=1.;
 for(int i=0;i<6;i++){
  if(i>=spheres)break;
  vec3 d=occluder[i].xyz-P;
  float r=occluder[i].w,L=max(.0001,length(d));
  float occlusion=(.26+.74*max(dot(d,n)/L,0.))*min(1.,r*r/(L*L));
  float away=dot(d,l),radial=length(d-l*away);
  float penumbra=.008+.369*max(.0,away);
  float shadow=(1.-smoothstep(r-penumbra,r+penumbra,radial))*step(0.,away);
  visibility*=1.-min(.972,occlusion*.826+shadow*.934*(1.-smoothstep(1.63*r,6.191*r,L)));
 }
 return visibility;
}
vec3 applyNormal(vec3 n,vec3 map,vec3 a,vec3 b,vec2 u,vec2 v){
 vec3 t1=cross(b,n),t2=cross(n,a);
 vec3 S=t1*u.x+t2*v.x,B=t1*u.y+t2*v.y;
 float inv=inversesqrt(max(1.e-12,max(dot(S,S),dot(B,B))));
 return normalize(n*map.z+inv*(map.x*S+map.y*B)+vec3(.000001));
}
float shine(vec3 N,vec3 H,float rough){
 float a2=sq(rough*rough),nh=sat(dot(N,H)),p=nh*nh*(a2-1.)+1.;
 return a2/max(.000012,3.14159*p*p);
}
vec3 spec(vec3 d,vec3 n,vec3 v,vec3 f,float rough){
 vec3 h=normalize(v+d);
 float a=sat(dot(n,d)),b=sat(dot(n,v));
 float k=sq(rough+1.)*.125;
 vec3 fres=f+(1.-f)*pow5(1.-sat(dot(h,v)));
 return a*fres*shine(n,h,rough)/max(.006,4.*mix(k,a,1.-k)*mix(k,b,1.-k));
}
float shadow(vec3 n){
 if(useShadow==0)return 1.;
 vec4 p=shadowVP*vec4(P+n*.006,1.);
 vec3 p1=p.xyz/p.w*.5+.5;
 if(p1.z>1.||min(p1.x,p1.y)<0.||max(p1.x,p1.y)>1.)return 1.;
 p1.z-=.00048;
 return (texture(shadowMap,p1)+texture(shadowMap,p1+vec3(.0014,0,0))+texture(shadowMap,p1+vec3(0,.0014,0))+texture(shadowMap,p1+vec3(.0014,.0014,0)))*.25;
}
// Condensation lives under the convex port glass: blotches of contact at
// each finger pad, a fainter palm and a wet trace below each sinking hand.
float digitContact(vec2 p,vec2 a,vec2 b,float radius){
 vec2 v=b-a;
 float s=clamp(dot(p-a,v)/dot(v,v),0.,1.);
 return length(p-a-s*v)-radius*(1.-.172*sin(s*6.283-2.02));
}
// A single shallow room, seen through its paper wall. Grain and the penumbra
// of each finger live in doorway coordinates; the player's occlusion does not.
float palmShadow(vec2 v,float breath){
 float pad=length((v+vec2(.002,.059))*vec2(1.,.802))-.123;
 float d=min(pad,digitContact(v,vec2(-.071,-.032),vec2(-.166,.094+.009*breath),.033));
 for(int j=0;j<4;++j){
  float k=float(j)-1.5;
  vec2 p=vec2(.054*k,.009-.021*k*k);
  vec2 tip=vec2(.089*k-.014+.006*sin(9.317*k+breath*2.9),.232-.036*(k+.247)*(k+.247));
  d=min(d,digitContact(v,p,tip,.024-.0011*k));
 }
 return min(d,digitContact(v,vec2(-.012,-.117),vec2(-.173,-.66),.094));
}
vec3 paperRoom(vec3 paper,vec2 q,float time,float footprint){
 float seed=paper.b*13.33+paper.g*5.93;
 float breath=sin(time*1.916+seed);
 float alarm=smoothstep(.08,.975,stir);
 float fibre=.862+.122*noise(q*10.81)+.052*noise(q*43.);
 fibre+=(noise(q*vec2(311.,179.))-.5)*.119*(1.-smoothstep(.0023,.0131,footprint));
 float lamp=.046+.191*exp(-1.477*dot(q-vec2(.193,-.694),q-vec2(.193,-.694)));
 vec2 v=q+vec2(.035*breath,.019*breath-.152);
 // Sloped shoulders, cheek, knot of hair and a child's forearm.
 float body=length((v+vec2(.838,.235))*vec2(.714,1.238))-.465;
 float brow=length((v+vec2(.475-.198*alarm,-.148))*vec2(1.,.845))-.258;
 float braid=length(v+vec2(.568-.211*alarm,-.342))-.127;
 float shoulder=min(min(brow,braid),body);
 float soft=.074+.096*(1.-alarm);
 float silhouette=1.-smoothstep(-soft,soft,shoulder);
 vec2 palm=q-vec2(.19+.152*breath,.164-.417*(1.-alarm));
 palm=mat2(.723,.691,-.691,.723)*palm;
 float penumbra=.005+.057*(1.-alarm)+footprint*.544;
 float touch=1.-smoothstep(-.007-penumbra,penumbra,palmShadow(palm,breath));
 float fibres=fibre*lamp*(1.+.054*breath);
 float nearPlayer=smoothstep(.074,.68,length((P-eye).xz));
 float backlight=1.-.62*silhouette;
 backlight*=1.-.881*touch;
 backlight*=.684+.316*nearPlayer;
 return mix(paper*vec3(1.533,1.217,.93),vec3(.89,.027,.011),alarm*.781)*fibres*backlight;
}
vec3 portBreath(vec2 g,float time,float frost,float mist,vec3 lamp){
 float hand=sign(g.x);
 float breath=sin(time*2.36+hand*.871);
 vec2 q=vec2(abs(g.x)-.374,g.y+.14+hand*.065-.023*breath);
 q=mat2(.992,-.125,.125,.992)*q;
 q+=.012*vec2(mist-.39,frost-.1);
 float pad=length((q+vec2(.0,.083))*vec2(1.,.779))-.221;
 float d=min(pad,length((q-vec2(-.114,-.11))*vec2(1.39,.798))-.123);
 d=min(d,digitContact(q,vec2(-.153,-.113),vec2(-.299,.083+.015*breath),.069));
 for(int j=0;j<4;++j){
  float k=float(j)-1.5;
  vec2 p=vec2(.113*k,.013-.029*k*k);
  vec2 tip=vec2(.167*k-.027+.009*sin(9.113*k+time*1.724),.444-.064*(k+.372)*(k+.372));
  d=min(d,digitContact(q,p,tip,.056-.0031*k));
 }
 float noiseFine=noise(q*64.)*.83+mist*.44;
 float printOn=1.-smoothstep(-.037,.016,d+.014*noiseFine);
 float damp=1.-smoothstep(-.092,.118,d);
 float rim=1.-smoothstep(.002,.017,abs(d+.005));
 float heel=1.-smoothstep(-.104,.043,pad);
 vec3 color=vec3(.081,.053,.038)+vec3(.109,.082,.069)*noiseFine;
 color*=1.-.384*heel+.216*breath;
 vec3 condensate=vec3( .031,.048,.059)*damp*(.64+noiseFine)+rim*vec3(.03,.047,.048);
 return lamp*(1.-damp*.527)+printOn*color+condensate;
}
void main(){
 vec3 a=dFdx(P),b=dFdy(P);vec2 uvX=dFdx(U),uvY=dFdy(U);
 if(reflecting==1&&(fromBelow==1?P.y>cutPlane:P.y<cutPlane))discard;
 float time=fxTime.x;
 vec3 v=eye-P;float D=length(v);v/=max(.00001,D);
 vec3 raw=normalize(N);
 vec3 n=dot(raw,v)<-.0001?-raw:raw;
 int mode=int(K.w+.01);
 vec3 c=color;float rough=K.x,metal=K.y;
 float transparency=1.;
 float grain=.5;
 float lacquer=0.;
 float beads=.0;
 vec2 st=U;
 float footprint=max(length(a),length(b));
 float pixelUV=max(length(uvX),length(uvY));
 float alignWave=1.-smoothstep(.008,.05,footprint);
 vec3 scattering=vec3(0.);
 // Curvature is measured on the unperturbed normal field in metres.
 // This separates actual worked edges from a scratch in the normal map.
 vec3 dnX=dFdx(raw),dnY=dFdy(raw);
 float curve=sqrt(max(dot(dnX,dnX)/max(dot(a,a),.00000001),dot(dnY,dnY)/max(dot(b,b),.00000001)));
 if(mode==33){
  // Pebbled glass in the old ward. The stipple belongs to the inner face.
  // Wind moves larger drips outside, the bluff and tree line are further away.
  float side=float(abs(n.x)>.707);
  vec2 tang=mix(P.xy,P.zy,side);
  float along=mix(v.x,v.z,side);
  float grain=1.-smoothstep(.003,.019,footprint);
  float stipple=(noise(tang*271.)-.5)*grain;
  float grime=fbm(tang*4.51);
  vec2 q=tang-vec2(along,v.y)*.232+stipple*.047;
  float lane=floor(q.x*89.);
  float drip=hash(vec2(lane,4.83));
  vec2 velocity=vec2(.071,1.)*time*(.191+drip*.61);
  vec2 film=vec2(q.x+.008*sin(q.y*15.6+drip*4.),q.y+velocity.y);
  float hair=noise(film*vec2(141.,6.7));
  float drop=smoothstep(.68,.977,hair)*(1.-smoothstep(.007,.016,footprint));
  float snow=smoothstep(.531,.97,noise(q*34.3+time*.1))*.083;
  float halo=sin(time*.559+q.x*.738)*.007;
  float ridge=noise(vec2(q.x*.65+halo,q.y*.53))*.381+.581*fbm(q*1.22)+snow;
  float shade=smoothstep(.244,.711,ridge+stipple*.17);
  float glare=pow(1.-sat(dot(n,v)),3.);
  float vgn=sin(q.y*3.91+.371*q.x)*.187+.67;
  float stretch=.91+sin(q.x*19.+.413*time)*.066+grime*.2;
  vec3 ice=c*K.z*mix(.156,1.29,shade)*vgn*stretch;
  vec3 glint=vec3(.14,.171,.19)*glare*(.21+.63*glare);
  vec3 light=(ice+.031*c+glint)*(1.+.376*stipple+drop*.326)*fadeLight;
  outColor=vec4(mix(light,air.rgb,1.-exp(-D*air.a)),1.);return;
 }
 if(mode==50){
  // Hurricane glazing. Vertical runs have independent velocities and pause
  // on the beads. The diagonal mesh integrates to its area in the distance.
  vec2 st=vec2(dot(P.xz,abs(raw.zx)),P.y);
  float edge=min(U.x,1.-U.x);
  float bed=min(U.y,1.-U.y);
  float rim=1.-smoothstep(.003,.104,min(edge,bed));
  vec2 warp=vec2(st.x+st.y,st.y-st.x)*14.765;
  vec2 wid=clamp(fwidth(warp),.001,1.);
  vec2 d=abs(fract(warp)-.5);
  vec2 wire=clamp((.019+.5*wid-d)/wid,0.,1.)*min(vec2(1.),.038/wid);
  float steel=mix(max(wire.x,wire.y),.061,smoothstep(.21,.75,max(wid.x,wid.y)));
  float col=floor(st.x*36.);
  float seed=hash(vec2(col,123.));
  float shift=sin(st.y*12.+seed*94.)*.074+.071*sin(st.y*28.+col);
  float progress=time*(.12+.27*seed)+seed*3.;
  vec2 track=vec2(st.x*36.+shift,st.y*5.7+progress-.039*sin(11.9*progress));
  vec2 bead=fract(track)-.5;
  bead.x+=.173*sin(col);
  float line=(1.-smoothstep(.009,.06+.5*footprint*36.,abs(bead.x)))*.57*max(bead.y,0.);
  float b=length(bead*vec2(1.,4.11));
  float power=smoothstep(.446,.891,seed)*(1.-smoothstep(.002,.017,footprint));
  float glint=(1.-smoothstep(.077,.123+footprint*34.,b))*power;
  float stain=pow(sat(.4*noise(st*17.7)+.77*noise(st*vec2(72.,4.75))+.426*rim),2.);
  float grazing=pow(1.-abs(dot(v,raw)),3.);
  float head=max(.0,reflect(-v,n).y);
  vec3 haze=mix(vec3(.022,.065,.073),vec3(.153,.257,.342),head);
  vec3 coat=mix(haze,vec3(.123,.149,.122),stain*.47)+line*power*.271;
  coat+=vec3(.441,.793,.972)*glint*(.248+sat(-bead.y*57.));
  coat*=1.-.81*steel;
  float alpha=.076+.146*stain+.317*steel+.224*rim+.344*glint+.432*grazing+.381*line*power;
  outColor=vec4(coat,min(.82,alpha));return;
 }
 if(mode==30){
  // Condensation moving down the glass. Use metric coordinates so adjacent
  // sliding panels share the same breath-cloud and the same drip lengths.
  vec2 st=P.xy;
  float breath=1.-smoothstep(.061,.41,length((st-vec2(.55,1.156))*vec2(1.05,1.39)));
  float thumb=length((st-vec2(.351,1.245))*vec2(1.,.793));
  float clean=1.-smoothstep(.033,.111,thumb);
  float curd=fbm(st*19.7)+.31*noise(st*146.1);
  vec2 beadUV=(st+vec2(.004*sin(37.*st.y),time*.023))*vec2(142.,32.8);
  float drip=smoothstep(.831,.993,noise(beadUV))*(1.-smoothstep(.077,.259,footprint*15.));
  float milk=(.051+.144*curd+.203*breath+.076*drip)*(1.-.739*clean);
  vec3 reflection=mix(vec3(.092,.063,.044),vec3(.457,.238,.127),curd*.9);
  if(st.y>6.&&stir>.0001){
   // The palm that remains in the moisture is much smaller than the glove.
   vec2 v=vec2(st.x*handed,st.y);
   vec2 nose=(v-vec2(.771,7.014))*vec2(.746,1.187);
   float plume=1.-smoothstep(.085,.174+stir*.484,length(nose)+.136*(curd-.54));
   vec2 mark=(v-vec2(.507,7.061))*2.418;
   mark=mat2(.982,-.191,.191,.982)*mark;
   float ridge=palmShadow(mark,.0);
   ridge=max(ridge,-mark.y-.195+.032*noise(mark*34.));
   // Pressure is greatest at the heel of the palm and the fingertips.
   // The inner arch, joints and heel leave separate islands on the pane.
   float hollow=length((mark+vec2(-.027,.008))*vec2(1.243,.806));
   float pressure=smoothstep(.008,.094,hollow+.016*noise(mark*43.));
   float joints=abs(sin(59.3*mark.y+.773*sin(mark.x*47.)));
   pressure*=1.-.41*smoothstep(.021,.062,mark.y)*smoothstep(.866,.98,joints);
   float touch=pressure*(1.-smoothstep(-.016,.008,ridge+.021*(noise(mark*175.)-.5)));
   float edge=1.-smoothstep(.001,.012,abs(ridge+.004));
   float wet=plume*stir;
   milk+=wet*((.297+.127*curd)*(1.-.911*touch)+.141*edge);
   reflection=mix(reflection,vec3(.314,.489,.583)*(.881+.242*curd),wet);
   reflection+=wet*vec3(.31,.493,.613)*(.064+.27*edge+.39*drip);
  }
  outColor=vec4(reflection*fadeLight+vec3(.1,.147,.197)*drip,milk);return;
 }
 if(mode==31){
  // Hard backlight from the gap between the two shops. Cotton and the red
  // hair slide still pick up some of the tungsten from inside.
  float facing=sat(dot(n,v));
  float edge=pow(1.-facing,2.677);
  float sky=pow(sat(dot(n,normalize(vec3(.12,.36,1.)))),1.54);
  float fuzz=pow(sat(dot(n,normalize(vec3(.721,.212,.478)))),3.63);
  float beam=sat(dot(n,normalize(vec3(-.257,.913,-.413))));
  float pupil=pow(sat(dot(n,normalize(vec3(.411,.739,-.512)))),71.)*(1.-rough);
  float rim=(.077*edge+.191*fuzz+.619*sky);
  float hand=(1.-smoothstep(8.783,8.878,P.z));
  float velvet=.061+noise(P.xy*413.)*.027;
  vec3 light=c*(vec3(.926,.772,.578)*(.079+.204*beam+.241*hand+velvet)+K.z);
  light+=vec3(1.12,.567,.306)*rim*(.626+.71*hand);
  light+=vec3(.391,.561,.717)*pupil*.279;
  light*=.942+.109*noise(P.xy*326.19);
  outColor=vec4(light*fadeLight,1.);return;
 }
 if(mode>=77&&mode<=79){
  if(mode!=77&&dot(raw,v)<=0.)discard;
  vec4 glass=soda61(mode,n,v,P,U,time,footprint,length(dnX)+length(dnY),c);
  if(kind==61&&reflecting==0){
   vec3 ray=refract(-v,n,mode==79?.7519:.658);
   float slab=mode==79?.00104:.00561;
   vec4 p=vp*vec4(P,1.);
   vec4 through=p+vp*vec4(ray*(slab/max(.39,-dot(ray,n))),0.);
   vec2 dir=(through.xy/through.w-p.xy/p.w)*.5;
   vec2 at=gl_FragCoord.xy/vec2(textureSize(wetMirror,0));
   float f=1.-smoothstep(.006,.017,footprint);
   vec2 warped=at+clamp(dir,vec2(-.037),vec2(.037))*f;
   vec3 bg=texture(wetMirror,warped).rgb;
   vec3 brine=vec3(.91,.964,.932)*bg;
   vec3 lit=mix(brine,glass.rgb*fadeLight,glass.a);
   outColor=vec4(lit,mode==79?.693:.972);return;
  }
  outColor=vec4(glass.rgb*fadeLight,glass.a);return;
 }
 if(mode==29){
  // Pressed soda glass in a wooden shop. The long highlights are individual
  // transoms of the sliding door in reflection, not a pre-painted rim.
  if(dot(raw,v)<=0.)discard;
  float bands=sin(P.y*177.+.037*sin(P.x*18.));
  vec3 R=reflect(-v,normalize(raw+vec3(.001,.0047*bands,-.001)));
  float fres=.041+.929*pow5(1.-sat(dot(v,raw)));
  vec2 r=R.xy/max(.211,R.z);
  float aa=.009+clamp(length(dnX)+length(dnY),.001,.333)*.668;
  float frame=1.-smoothstep(.853-aa,.873+aa,abs(r.x));
  float bar=smoothstep(.029,.031+aa,abs(fract(r.x*3.3+.5)-.5)*.31);
  float panes=smoothstep(-.294-aa,-.29+aa,r.y)*(1.-smoothstep(.519-aa,.557+aa,r.y))*frame*smoothstep(.26,.436,R.z);
  float rail=smoothstep(.021,.047+aa,abs(r.y-.073));
  float spot=pow(sat(dot(R,normalize(vec3(.276,.911,-.34)))),123.);
  float table=.27+.73*smoothstep(.21,.793,-R.y);
  vec3 bounce=vec3(.115,.047,.027)*table+vec3(.033,.039,.041);
  vec3 glint=vec3(1.,.797,.539)*(spot*3.46+panes*(.211+bar*rail*1.849));
  float spec=dot(glint,vec3(.21,.514,.227));
  vec3 light=bounce+glint*(.178+fres*.669)+c*(.017+.121*fres);
  outColor=vec4(light*fadeLight,clamp(.096+.943*fres+.239*spec,.056,.882));return;
 }
 if(mode==24){
  // A small convex-water lens, blue from above, warmer at its lower edge.
  vec3 R=reflect(-v,n);
  float f=.036+.95*pow5(1.-sat(dot(v,n)));
  float strip=exp(-pow(abs(R.y-.664)*16.,2.));
  float sky=smoothstep(.16,.74,R.y);
  float fire=pow(sat(dot(normalize(vec3(.81,.496,.342)),R)),11.);
  vec3 rim=vec3(.042,.079,.106)+sky*vec3(.226,.337,.426);
  rim+=vec3(.861,.445,.161)*fire+vec3(1.58,1.603,1.59)*strip;
  vec3 acc=vec3(.015,.032,.049)+rim*(.27+.74*f)+vec3(.47,.377,.26)*smoothstep(.791,.931,-R.y);
  outColor=vec4(mix(acc,air.rgb,1.-exp(-D*air.a)),1.);
  return;
 }
 if(mode==23){
  vec2 f=vec2(fract(U.x),U.y);
  float seed=hash(vec2(floor(.5*U.x),2.69));
  vec2 borders=min(f,1.-f);
  vec2 width=abs(uvX)+abs(uvY);
  float side=smoothstep(.0,.12,min(borders.x,borders.y));
  vec3 reflected=reflect(-v,n);
  float plane=pow(sat(.4+.58*reflected.y),3.2);
  float glancing=pow5(1.-sat(dot(n,v)));
  float roomLine=f.y+v.y*.28-.073*seed;
  float join=smoothstep(.269,.299+width.y,roomLine);
  float curtain=.16+.38*seed+.051*sin(f.y*3.7);
  float lace=1.-smoothstep(curtain-.033,curtain+.033+width.x,f.x+.098*v.x);
  float roll=.62+.152*sin(f.x*52.31+.89*f.y+seed*37.)*(1.-smoothstep(.041,.128,width.x));
  float folds=mix(1.,roll,lace);
  float small=pow(sat(1.-length((f-vec2(.29+seed*.45,.79))*vec2(1.52,2.54))),1.79);
  float drip=noise(f*vec2(81.,2.53))*noise(f*vec2(25.,11.61));
  vec3 room=c*K.z*mix(.174,.962,join)*folds*(.48+.52*side)*(1.39*small+.73+seed*.367);
  vec3 film=vec3(.017,.031,.053)+vec3(.167,.267,.315)*plane*(.335+.725*drip);
  vec3 lit=mix(room*fadeLight,film,.13+.71*glancing)+.63*film;
  outColor=vec4(mix(lit,air.rgb,1.-exp(-D*air.a*.88)),1.);
  return;
 }
 if(mode==22){
  float face=sat(dot(v,n));
  vec3 ref=reflect(-v,n);
  float q=2.*U.y-1.;
  float width=length(vec2(uvX.y,uvY.y));
  float offset=clamp(v.y*.31,-.21,.21);
  float W=abs(q-offset);
  float ribs=max(0.,abs(q)-.183)*7.1;
  float ring=cos(6.283185*ribs);
  float belt=1.-smoothstep(.116,.22+width,abs(q));
  float stripe=1.-smoothstep(.113,.481,width*14.);
  // Images of a warm filament refracted around the equator of the drum.
  float bent=(.415+.293*ring+.19*cos(ribs*12.566)) * stripe + .36*(1.-stripe);
  float depth=.138+.73*face*face;
  float reflectance=.146+.44*pow(1.-face,1.73);
  float transmission=.129+depth*(.584+mix(bent,1.,belt))*pow(max(.001,1.-q*q),.471);
  float spark=.31+3.72*exp(-37.*W*W)*pow(face,13.);
  vec3 warm=mix(c,vec3(1.,.792,.473),.518);
  vec3 shade=K.z*(c*transmission+warm*spark*.561)*fadeLight;
  float spec=pow(sat(.5+.5*dot(normalize(vec2(ref.x,ref.z)),vec2(-.706,-.707))),189.);
  shade+=reflectance*vec3(.321,.383,.422)*(1.+spec*13.)*(.7+.3*ring*stripe);
  outColor=vec4(mix(shade,air.rgb,1.-exp(-D*air.a)),1.);
  return;
 }
 if(mode==19||mode==20){
  float face=sat(dot(v,n));
  float edge=1.-face;
  vec3 shade;
  vec3 r=reflect(-v,n);
  if(mode==19){
   // Grey end bands and grazing absorption around the phosphor coating.
   float d=min(U.x,1.-U.x);
   float cap=smoothstep(.0,.032,d);
   float age=1.-.18*exp(-52.*d)-.44*exp(-277.*d);
   float lengthVar=.961+.039*sin(U.x*3.1416)+.043*(noise(U*vec2(142.,6.))-.5);
   float rim=pow(sat(.5+.5*dot(r,vec3(.0,.85,-.527))),94.);
   vec3 phosphor=mix(vec3(.61,.465,.345),c,cap);
   float band=.245+1.164*pow(face,1.63);
   shade=phosphor*(.067+age*lengthVar*band*K.z*fadeLight)+vec3(.61,.76,.89)*rim*.421;
  }else{
   // Prismatic amber dome. Fade the ridges before they fall below a pixel.
   float spacing=U.y*9.;
   float grooves=cos(6.283185*spacing);
   float weight=1.-smoothstep(.125,.513,9.*length(vec2(uvX.y,uvY.y)));
   float lathe=1.+(.53*grooves-.28*cos(spacing*12.56637))*weight;
   float amber=K.z*(.133+.984*smoothstep(.09,.83,U.y)+.861*pow(U.y,4.))*lathe;
   float spec=pow(sat(dot(r,normalize(vec3(.339,.74,-.46)))),28.);
   float second=pow(sat(dot(r,normalize(vec3(-.6,.568,.875)))),9.);
   float wall=pow(edge,3.);
   shade=c*(.096+amber*(1.-.71*wall)*fadeLight)+vec3(1.,.78,.42)*wall*.45+vec3(1.,.88,.7)*spec*2.11+vec3(.381,.671,.832)*second*.41;
  }
  outColor=vec4(mix(shade,air.rgb,1.-exp(-D*air.a)),1.);
  return;
 }
 if(mode==13){
  float fres=pow(1.-sat(dot(n,v)),1.728);
  float dome=sat(dot(n,normalize(vec3(.368,.683,-.12))));
  float glint=pow(sat(dot(n,normalize(v+vec3(0.,.963,-.263)))),51.);
  float near=1.-exp(-D*.037);
  float dye=abs(K.z);
  float rays=pow(sat(.51+.489*cos(U.x*50.265+U.y*1.42)),27.);
  float radiance=(.426+.431*fres+.52*rays)*(.121+.87*dome+.72*fres+.293*sin(P.y*2.2-time));
  outColor=vec4(mix(c*(.196+radiance)*dye+vec3(.43,.78,.842)*glint,air.rgb,near),min(.961,.114+fres*.638+.427*rays+.281*dye));
  return;
 }
 if(mode==14){
  vec2 g=U;
  // Salts collect slowly where the pressure glass meets the gasket.
  float rim=pow(1.-sat(dot(v,n)),3.91);
  float edge=1.-smoothstep(.001,.164,min(min(g.x,1.-g.x),min(g.y,1.-g.y)));
  float marbling=fbm(g*vec2(13.77,8.347)+vec2(13.11*P.z,0.));
  float salt=smoothstep(.632,.888,edge*marbling*1.279);
  float drops=smoothstep(.857,.99,noise(g*vec2(304.,239.)+.07*sin(g.y*311.+g.x*131.)))*(1.-smoothstep(.001,.004,pixelUV));
  float streak=pow(noise(g*vec2(53.,1.27)),6.)*sat(g.y+.2);
  vec3 refl=reflect(-v,n);
  float pipe=pow(sat(dot(normalize(vec3(.879,.417,-.305)),refl)),31.);
  vec3 sheen=vec3(.031,.073,.082)+vec3(.064,.112,.121)*rim+.082*salt+.091*drops+vec3(.025,.029,.058)*streak+vec3(.424,.213,.097)*pipe;
  outColor=vec4(mix(sheen,air.rgb,sat(.02*D)),min(.813,.056+.33*rim+.297*salt+.133*drops+.137*streak+.188*pipe));
  return;
 }
 if(mode==15){
  float th=smoothstep(-3.,18.,P.y);
  vec2 p=vec2((P.z-.381*P.y)*.316+.114*sin(.316*P.z+time*.079),P.y*.056);
  float lamp=fbm(p+time*vec2(.005,.042))*.96+.043;
  float bar=smoothstep(.396,.814,lamp);
  float blue=lamp*th*1.32+.11;
  float glow=pow(sat(dot(-v,normalize(vec3(-.761,.761,.28)))),6.);
  vec3 water=vec3(.003,.012,.018)+c*(.06+blue*.583+.301*glow+bar*th);
  vec2 q=P.zy*vec2(3.914,5.783)+vec2(.15*sin(P.y*.912+time*.651),time*.239);
  vec2 b=floor(q),local=fract(q)-.5;
  float dotting=smoothstep(.871,.983,hash(b))*(1.-smoothstep(.004,.029,dot(local,local)));
  water+=dotting*vec3(.021,.031,.041);
  outColor=vec4(water,1.);
  return;
 }
 if(layer>=0&&layer<32&&mode!=12){
  vec3 uvw=vec3(st,float(layer));
  // Limit directional under-sampling of fine gratings. Keep broad wear and
  // stains, attenuating only the frequency beyond the screen's Nyquist range.
  float grid=layer==7?30.:layer==17?102.:layer==22?21.:0.;
  float cutoff=smoothstep(.19,.68,pixelUV*grid);
  vec2 rx=uvX,ry=uvY;
  if(grid>0.){
   rx*=1.+.513*cutoff;ry*=1.+.513*cutoff;
  }
  vec3 albedo=textureGrad(sheets,uvw,rx,ry).rgb;
  vec3 normal=textureGrad(details,uvw,rx,ry).rgb;
  if(cutoff>.001){
   vec3 coarse=textureGrad(sheets,uvw,rx*2.85,ry*2.85).rgb;
   albedo=mix(albedo,coarse,cutoff*.913);
   normal.rg=mix(normal.rg,vec2(.502),cutoff*.961);
  }
  if(layer==11||layer==9||layer==8){
   // Offset a second field of salt wear in metres. Avoid a grid of repeated stains.
   vec2 site=P.xz+vec2(.631,1.428)*P.y;
   float weather=noise(site*.323+.171)*.576+noise(site*.923+43.2)*.339+noise(site*2.453)*.137;
   float fade=smoothstep(.32,.709,weather)*.737;
   if(low==0){
    vec3 uvb=vec3(uvw.xy*.713+vec2(.382,.671),uvw.z);
    vec3 layer2=textureGrad(sheets,uvb,rx*.713,ry*.713).rgb;
    vec3 detail2=textureGrad(details,uvb,rx*.713,ry*.713).rgb;
    albedo=mix(albedo,layer2,fade);
    normal=mix(normal,detail2,fade);
   }
   if(layer==11){
    vec3 under=textureGrad(sheets,vec3(uvw.xy*1.583,10.),rx*1.583,ry*1.583).rgb;
    float cover=.281+.483*(1.-smoothstep(.29,.713,weather));
    albedo=mix(albedo,under*vec3(.879,.871,.847),cover);
    normal.rg=mix(normal.rg,vec2(.502),cover*.619);
   }
   albedo*=.794+.373*weather;
  }
  if(layer==5&&sea==1){
   // Vary corrosion under the same coat of paint across adjacent steel doors.
   vec2 water=P.xz+vec2(1.316,.813)*P.y;
   float key=noise(water*.947)*.694+noise(water*3.053)*.206+noise(water*6.12)*.192;
   float salt=smoothstep(.272,.722,key);
   vec3 worn=textureGrad(sheets,vec3(uvw.xy*1.41+vec2(.518,.361),5.),rx*1.41,ry*1.41).rgb;
   vec3 iron=mix(albedo,worn,salt);
   float copper=smoothstep(.063,.423,iron.r-iron.g);
   vec3 top=vec3(.586,.722,.643);
   albedo=mix(mix(iron,top,.129),top,copper*(.79-.421*salt));
   albedo*=.877+.19*salt;
   normal.rg=mix(normal.rg,vec2(.503),.179+.392*salt);
  }
  if(layer==16&&sea==1){
   // Old washroom glaze. The wet and dried salt share a covering film,
   // instead of a depth-tested marbling on top of the tile and its grout.
   vec2 patchUV=P.xz+P.yy*vec2(1.51,.86);
   float film=noise(patchUV*.761)*.53+noise(patchUV*1.884)*.292+noise(patchUV*4.212)*.13;
   film+=(low==1?.047:noise(patchUV*28.114)*.103*alignWave);
   float traces=1.-smoothstep(.286,.493,film);
   float damp=smoothstep(.498,.637,film);
   albedo*=vec3(1.)-.182*damp-vec3(.138,.029,.009)*traces;
   rough=mix(rough,.131,damp);
   normal.rg=mix(normal.rg,vec2(.501),damp*.418);
   lacquer=.724*damp;
  }
  if(layer==7||layer==22){
   vec2 q=P.xz+.971*P.yy;
   float stain=noise(q*.713)+noise(q*1.731)*.61;
   albedo*=.773+.246*stain;
   rough+=.13*cutoff-.038*stain;
   if(layer==7&&low==0&&sea==1){
    // Mill scale, scratches and small islands of oxidation below the wet clear coat.
    float oxide=noise(q*1.14+17.34)*.77+noise(q*3.451)*.262+noise(q*23.76)*.19;
    oxide+=.23*(albedo.r-.57)+.11*noise(q*71.5)*alignWave;
    float oxidized=smoothstep(.861,1.095,oxide)*(1.-cutoff*.72);
    albedo*=mix(vec3(1.),vec3(.869,.593,.448),oxidized);
    rough+=.163*oxidized;
   }
  }
  if(mode==39){
   // Iron-rich seams in the basalt hold a dark band of wet kelp. On the
   // upper face, salt and flakes form a rim just above the high tide mark.
   vec2 loc=P.xz*handed+vec2(1.132,-2.364)*P.y;
   float fleck=.634*noise(loc*1.731)+.366*noise(loc*8.141);
   float rim=P.y-tideY+.332*fleck;
   float mineral=smoothstep(.441,1.122,rim)*(1.-smoothstep(1.421,1.917,rim));
   // Intersect two domains of non-periodic veins, not parallel contour bands.
   vec2 vein=P.xz*handed+vec2(.516,-.448)*P.y;
   float stratum=noise(vein*.816+.38*fleck)+.36*noise(vein*1.98);
   float fault=abs(noise(vein*.532+.079*stratum)-.358);
   float crack=(1.-smoothstep(.002,.024+.139*footprint,fault))*smoothstep(.35,.751,stratum);
   float stain=fbm(loc*.73);
   albedo*=mix(vec3(.618,.676,.742),vec3(1.197,1.12,.999),smoothstep(.23,.714,stain));
   // Project a broken mineral field in local metres. Cliffs stay sharp
   // above the tide and on the crests where a radial chart pinches closed.
   vec3 rockUVW=P*vec3(handed,1.,handed)*.616;
   vec3 rdx=dFdx(rockUVW),rdy=dFdy(rockUVW);
   vec3 a0=textureGrad(sheets,vec3(rockUVW.zy,8.),rdx.zy,rdy.zy).rgb;
   vec3 a1=textureGrad(sheets,vec3(rockUVW.xz,23.),rdx.xz,rdy.xz).rgb;
   vec3 a2=textureGrad(sheets,vec3(rockUVW.xy,8.),rdx.xy,rdy.xy).rgb;
   vec3 tr=abs(raw*raw);
   vec3 sediment=(a0*tr.x+a1*tr.y+a2*tr.z);
   albedo=mix(albedo,sediment,.677+.192*fleck);
   albedo=mix(albedo,vec3(.362,.403,.435),.166+.087*fleck);
   albedo*=.746+.37*stratum-.097*smoothstep(.62,.97,stain);
   albedo+=mineral*fleck*.111-.146*crack;
   albedo*=mix(vec3(.882,1.029,.847),vec3(1.),smoothstep(.711,1.233,rim));
   rough=mix(.184,.648,smoothstep(.453,1.913,rim));
  }
  if(mode==51){
   // Lime plaster exposed to a southwesterly sea. Salt lift at the sill,
   // warm bleed under rail bolts and charcoal streaks beneath the coping.
   vec2 run=vec2(P.x+P.z,P.y-.19);
   float base=fbm(run*2.17);
   float fine=1.-smoothstep(.002,.026,footprint);
   float pits=noise(run*238.)*fine+.5*(1.-fine);
   float cal=abs(run.y-.942);
   float line=noise(vec2(run.x*20.1,run.y*2.26)+.443*base);
   float thread=noise(vec2(run.x*93.1+.47*line,run.y*5.92));
   float underCoping=smoothstep(2.437,3.482,run.y+.165*base+.24*(line-.62));
   float underSill=(1.-smoothstep(.0,.347,cal))*step(run.y,1.);
   float foot=1.-smoothstep(.063,.41,run.y+.19*base-.11*line);
   float brow=max(underCoping,max(underSill,foot));
   float grain=fbm(run*10.+base);
   float soak=noise(vec2(run.x*.939,run.y*2.376))*.65+.27*base+.08*line;
   float chip=smoothstep(.716,.879,grain*.37+base*.23+.271*soak+.29*brow+.139*pits+.088*thread);
   float stain=smoothstep(.753,.943,line*.377+thread*.191+.127*base+.393*soak)*brow;
   float iron=smoothstep(.782,.953,line*.364+soak*.363+base*.31+.213*underCoping+.117*thread);
   vec3 old=vec3(.224,.236,.243)*(.717+.423*pits);
   vec3 bloom=vec3(.558,.217,.101)*(.63+.342*thread);
   vec3 paint=mix(albedo,old,chip*.833);
   paint*=.939+.234*base-.259*stain-.082*brow;
   paint*=mix(vec3(.481,.541,.508),vec3(1.),smoothstep(.004,.142,run.y+.071*base));
   paint=mix(paint,bloom,(.051+.551*stain+.109*brow)*iron);
   albedo=mix(albedo,paint,1.-smoothstep(.241,.681,abs(raw.y)));
   rough=.621+.133*base-.12*line;
  }
  if(mode==40){
   // The render is streaked by water in world space. Keep the metre scale
   // of both erosion and old mortar joints across the cylinder seam.
   vec2 wall=P.xz*handed;
   float y=P.y;
   vec2 coarseWall=wall+vec2(.312,.282)*y;
   float lichen=fbm(coarseWall*.474);
   float striation=noise(wall*7.722+.132*y)*.618+.382*noise(wall*23.94+.31*y);
   float crack=1.-smoothstep(.003,.009+.361*footprint,abs(fract(y*.451+.017*lichen)-.5));
   float salt=smoothstep(-7.8,1.07,y+.743*lichen+.631*striation);
   vec3 mixedWall=textureGrad(sheets,vec3(uvw.xy*.577,8.),rx*.577,ry*.577).rgb;
   albedo=mix(albedo,mixedWall,.253+.539*lichen);
   albedo=mix(albedo*vec3(.611,.719,.733),albedo*(1.172-.164*striation),salt);
   albedo*=1.-.149*crack-.173*smoothstep(.673,.846,striation);
   float brown=smoothstep(.631,.844,lichen*.817+.316*striation);
   albedo*=mix(vec3(1.),vec3(1.073,.717,.526),brown);
  }
  c*=albedo*albedo;
  if(mode==25){
   float lay=U.x*122.471+U.y*97.118+.257*noise(U*141.);
   float a=1.-smoothstep(.0034,.027,pixelUV);
   float bundle=sin(lay);
   c*=mix(1.,.81+.19*bundle+.086*sin(3.873*lay),a);
   normal.rg+=vec2(-.086,.077)*a*cos(lay);
  }
  vec2 d=(normal.rg*2.-1.);
  if(sea==1&&low==0&&D<4.1&&mode==0){
   vec2 uv=U*62.,cell=floor(uv);
   vec2 dxy=fract(uv)-.2-.6*vec2(hash(cell+8.),hash(cell-4.));
   float r2=dot(dxy,dxy);
   beads=(1.-smoothstep(.001,.017,r2))*smoothstep(.8,.9,hash(cell))*(1.-smoothstep(.0008,.0047,pixelUV))*(1.-smoothstep(3.1,4.1,D));
   d+=dxy*6.*beads;
  }
  d.x-=.005;d.y-=.005;
  n=applyNormal(n,vec3(d,1.),a,b,uvX,uvY);
  rough=clamp(rough*(.482+normal.b*.871),.151,.969);
  // Filter the specular lobe separately; trilinear colour alone can't
  // resolve a highlight on a one-pixel corrugation.
  vec3 dx=dFdx(n),dy=dFdy(n);
  float variance=min(.183,.153*(dot(dx,dx)+dot(dy,dy)));
  rough=sqrt(min(.998,rough*rough+variance));
  if(layer==7&&sea==1&&low==0&&abs(raw.y)>.95){
   vec2 q=P.xz+P.yy*.173;
   float pools=.75*noise(q*1.422)+.25*noise(q*3.631)+.109*noise(q*16.481)-.363*(albedo.r-.657);
   lacquer=smoothstep(.651,.838,pools);
   lacquer*=.99-.427*cutoff;
   rough=mix(rough,.194,lacquer);
   c*=1.-.415*lacquer;
   n=normalize(mix(n,raw,.844*lacquer));
  }
  if(low==0&&mode==0&&layer!=17&&layer!=18&&D<7.8){
   float workingEdge=smoothstep(36.,121.,curve)*(1.-smoothstep(3.6,7.8,D));
   vec2 xyz=P.xz+P.y*vec2(.746,-.931);
   float fleck=noise(21.41*xyz)+.46*alignWave*noise(xyz*133.72);
   float patina=smoothstep(.513,.968,fleck+.174*(albedo.r-.491));
   float metalEdge=workingEdge*(.12+.88*patina);
   if(layer<8||layer==22){
    vec3 worn=layer==1?vec3(.403,.351,.281):vec3(.326,.258,.211);
    float pol=metalEdge*(.12+.64*metal);
    c=mix(c,worn,pol);
    metal=mix(metal,.772,pol);
    rough=mix(rough,.257,pol);
   }else if(layer>=13&&layer<=15){
    c=mix(c,vec3(.347,.186,.083),metalEdge*.31);
    rough=mix(rough,.356,metalEdge*.39);
   }else{
    c*=1.+.213*metalEdge;
    rough+=.067*metalEdge;
   }
  }
  grain=albedo.r;
 }else if(layer>=32){
  vec4 texel=texture(prints,vec3(st.x,1.-st.y,float(layer-32)));
  if(mode==27){
   vec2 uvWash=vec2(st.x,1.-st.y);
   float flow=sin(st.x*8.+st.y*14.+printLight.z*5.);
   float lift=noise(st*9.+flow*.08)*.223+.006*flow;
   float level=printLight.w*1.58+lift;
   float fogEdge=smoothstep(.17,.89,level+st.x*.31-.51*st.y);
   float stepTwo=smoothstep(1.5,2.,printLight.y),stepThree=smoothstep(2.5,3.,printLight.y);
   float show=mix(0.,fogEdge,stepThree);
   vec3 latent=texture(prints,vec3(uvWash,printLight.x)).rgb;
   // The edge of the paper darkens first when submerged.
   float clear=printLight.y<.5?0.:mix(fogEdge,1.,stepTwo);
   float stain=(1.-stepThree)*stepTwo*fogEdge;
   vec3 image=mix(texel.rgb,latent,show+.344*stain);
   texel=vec4(mix(vec3(.934,.926,.858),image,clear),1.);
  }
  if(mode==26){
   // The yellow safelight remains on. Model defocus on a coarser mip
   // pyramid, then the print's short toe and long highlight shoulder.
   vec2 film=vec2(st.x,1.-st.y);
   float fog=printLight.y;
   vec3 q=vec3(film,printLight.x);
   vec3 src=textureLod(prints,q,log2(1.+fog*4.5)).rgb;
   float density=dot(src,vec3(.311,.565,.124));
   float s=exp2(printLight.z*.512);
   float emulsion=smoothstep(.039,1.,pow(max(.0,density),s));
   float dust=noise(floor(714.*film))*.081;
   float corner=1.-dot(st-.5,st-.5)*.397;
   texel=vec4((vec3(.144,.151,.174)+emulsion*vec3(.885,.822,.692)+dust)*corner,1.);
  }
  float cutout=mode==4?.623:.508;
  // Minified needles have sparse coverage. Keep the larger branch masses
  // in the fog while filtering away isolated subpixel twigs.
  if(mode==53){
   // Backscatter through wet patterned glass. The contact print has a
   // much softer penumbra than the wooden muntins in front of it.
   vec2 ripple=vec2(noise(st*34.7),noise(st.yx*47.6))-.5;
   vec3 spot=vec3(st.x,1.-st.y,float(layer-32));
   spot.xy+=ripple*.012;
   float fingers=textureLod(prints,spot,2.42).a;
   float halation=textureLod(prints,spot,3.83).a;
   transparency=sat(.756*fingers+.489*halation);
   cutout=.002;
   texel=vec4(vec3(.357,.334,.328)-.152*fingers+.116*ripple.x,transparency);
  }
  if(mode==35){
   cutout=mix(.479,.277,smoothstep(.003,.043,pixelUV));
   n=normalize(mix(n,vec3(.034,.96,.162),.46));
   scattering+=color*(.0024+.034*pow(sat(dot(v,vec3(-.37,-.55,.68))),3.));
  }
  if(texel.a<cutout)discard;
  c*=texel.rgb*texel.rgb;
  grain=texel.r;
  if(mode==16){
   // Broken twill on the face yarn. MIP gradients suppress the high frequencies as the blanket recedes.
   vec2 thread=U*2.379;
   vec2 dx=uvX*2.379,dy=uvY*2.379;
   vec3 fibre=textureGrad(details,vec3(thread,17.),dx,dy).rgb;
   float weft=textureGrad(sheets,vec3(thread,17.),dx,dy).g;
   float stop=1.-smoothstep(.0027,.019,pixelUV);
   float fade=noise(U*2.26)+.35*noise(U*11.4);
   c=mix(c,vec3(dot(c,vec3(.294,.582,.124))),.14+.169*fade);
   c*=.781+.237*fade+.594*(weft-.58)*stop;
   n=applyNormal(n,vec3((fibre.rg-.502)*1.91*stop,1.),a,b,dx,dy);
   rough=.882;
  }
 }else if(mode==3){
  outColor=vec4(seaGlass(U,v),1.);return;
 }
 if(mode==9)discard;
 float rainCoat=.0;
 bool pier=fxTime.z>0.&&raw.y>.211&&(mode==1||mode==18||abs(P.y-1.381)<.006);
 if(pier){
  vec2 grain=P.xz;
  float moss=noise(grain*1.439)*.53+noise(grain*2.981)*.277+noise(grain*13.333)*.193;
  float pool=smoothstep(.329,.611,moss-(c.x-.23)*.371+.073*noise(grain*47.21));
  pool=mix(pool,.3,1.-smoothstep(.776,.973,raw.y));
  rainCoat=.217+.779*pool;
  vec2 ripple=low==0&&fxTime.z>.5?rainRings(grain,time,footprint):vec2(0.);
  float sheet=.49+.47*pool;
  vec2 d=P.xz-waterA.xy,tail=P.xz-waterB.xy;
  vec2 feet=d/max(.01,length(d))*footRipple(length(d),waterA)+tail/max(.01,length(tail))*footRipple(length(tail),waterB);
  ripple+=.81*feet;
  n=normalize(mix(n,raw,sheet*.871)+.203*sheet*vec3(ripple.x,.0,ripple.y));
  c*=vec3(.861,.881,.91)-(.51*pool);
  rough=mix(.36,.104,pool);
  metal=mix(metal,.029,pool);
 }
 // Resolve a slow drip into concentric capillary waves. The radius stays
 // inside a cell, and the fade reaches zero before its period wraps.
 bool pumping=mode==65;
 if(pumping)mode=6;
 bool basin=pumping||(mode==6&&abs(tideY-P.y)<.046&&abs(raw.y)>.98);
 float wetLip=0.;
 bool counter=mode==46;
 bool reservoir=mode==32;
 bool storm=mode==12;
 vec4 swellHeight=vec4(0.),swellShape=vec4(0.);
 bool floorWet=mode==1&&!pier;
 if(storm||reservoir||counter){
  if(reflecting==1)discard;
  mode=6;
 }
 float depth=tideY-P.y;
 bool flooded=depth>.043&&sea!=2;
 float puddle=0.;
 if(floorWet||mode==5||mode==6){
  // A planar receiver must never draw over the objects it reflects.
  // The clip lip is slightly below the water to preserve submerged contacts.
  if(reflecting==1&&(floorWet||mode==6))discard;
  float f=fbm(P.xz*1.73);
  vec2 q=P.xz+vec2(.14*sin(P.x*4.2+time*.4),time*.1);
  float ripples=1.-smoothstep(.004,.046,footprint);
  vec2 wave=(vec2(noise(q*21.),noise(q*27.+6.))-.5)*ripples;
  wave+=(vec2(noise(q*4.438),noise(q*5.39+vec2(time*.053,2.)))-.5)*.64;
  wave+=vec2(cos(q.y*14.+time+q.x),sin(q.x*4.+time))*.19;
  if(mode==6){
   vec2 p=P.xz+q*.713;
   wave+=.61*vec2(cos(dot(p,vec2(.87,1.183))+time*.87),sin(dot(p,vec2(-.418,1.47))+time));
  }
  if(basin&&low<2&&D<32.){
   vec2 field=P.xz*.291,cell=floor(field);
   vec2 center=vec2(hash(cell*1.431),hash(cell+vec2(47.,6.)))*.354+.323;
   vec2 d=(fract(field)-center)*3.436;
   float dist=length(d),rate=.153+hash(cell+1.72)*.271;
   float t=fract(rate*time+hash(cell*1.91)) / rate;
   float front=dist-.417*t;
   float ripple=sin(front*58.)*exp(-sq(6.76*(front+.081)));
   float bloom=exp(-sq(dist*14.)-sq(t*10.));
   float weight=(1.-smoothstep(.232,1.052,t))*(1.-smoothstep(.018,.084,footprint));
   wave+=2.51*ripple*weight*d/max(dist,.039);
   wetLip=(.108*bloom+.046*pow(max(.0,ripple),4.))*weight;
  }
  vec2 d=P.xz-waterA.xy,d2=P.xz-waterB.xy;
  float r=length(d),r2=length(d2);
  wave+=d/max(.01,r)*sin(r*49.-time*6.)*exp(-sq((r-waterA.z*.62)*13.))*waterA.w;
  wave+=d2/max(.01,r2)*sin(r2*65.-time*7.)*exp(-sq((r2-waterB.z*.62)*13.))*waterB.w;
  puddle=mode==6?1.:sea==1?smoothstep(.24,.535,f):.254;
  if(mode==5)puddle=.595+.251*f;
  n=normalize(mix(n,vec3(wave.x*.066,1.,wave.y*.101),mode==5?.832:sea==1||mode==6?.9:.471));
  if(pumping||reservoir||counter)n=normalize(n+raw-vec3(.0,1.,.0));
  rough=mix(rough,.141,puddle);
  c*=1.-puddle*.43;
  if(storm){
   vec2 uv=oceanUV(U);
   swellHeight=textureLod(wavesMap,uv,0.);
   swellShape=textureLod(wavesDir,uv,0.);
   float deep=pastBreakwater(uv);
   swellHeight=mix(swellHeight,vec4(.5,.5,.5,0.),deep);
   swellShape=mix(swellShape,vec4(.5,.5,0.,0.),deep);
   vec2 tilt=swellShape.xy*2.-1.;
   if(morning && deep>.0){
    // Wind and backwash beyond the simulated patch. The longest waves
    // survive the transition to the offshore mesh without stretching UVs.
    vec2 k=vec2(-.308,.571),j=vec2(.78,.144);
    tilt+=deep*(.136*k*cos(dot(U,k)-2.52*time)+.094*j*cos(dot(U,j)-2.794*time));
   }
   vec2 crest=shortWaves(U,time,footprint)+.19*rainRings(P.xz,time,footprint);
   float up=sqrt(max(.014,1.-dot(tilt,tilt)));
   vec2 steep=(tilt+crest)*handed;
   n=normalize(vec3(steep.x,up,steep.y));
   rough=.115+.166*smoothstep(.02,.154,footprint);
   c=vec3(.021,.099,.113)*(.837+.74*swellHeight.y);
   metal=.03;
  }
 }
 vec4 chart=texture(lightMap,T);float opening=sq(max(0.,(chart.a*255.-64.)/191.));vec3 lm=chart.rgb;lm*=lm;
 vec3 indirect=lm*1.4/max(vec3(.016),1.-lm);
 if(dynamic!=0)indirect=air.rgb*1.15+.026;
 vec3 f0=mix(vec3(.043),c,metal*.909);
 vec3 incident=raw;
 float directFraction=.0,aoStatic=1.;
 if(envCount>0&&dynamic==0){
  vec4 moment=texture(lightMoment,T);
  vec3 signal=(moment.rgb*2.-1.)*vec3(handed,1.,handed);
  aoStatic=clamp((moment.a*255.-32.)/223.,0.,1.);
  float l=length(signal);
  directFraction=smoothstep(.043,.872,l);
  incident=normalize(raw*.06+signal);
  float lambert=max(.0,dot(raw,incident));
  float bump=max(.0,dot(n,incident));
  float scale=clamp((.131+bump)/(.131+lambert),.097,2.641);
  indirect*=mix(1.,scale,directFraction*.944)*(.64+.36*sqrt(aoStatic));
 }
 vec3 sp=vec3(0.);
 vec3 Hdir=vec3(0.);
 // N.H and V.H follow from N.L, N.V and V.L. Avoid forming and
 // normalizing a second half direction in every light iteration.
 float nvSigned=dot(n,v);
 float nv=sat(nvSigned);
 bool probed=envCount>0&&dynamic==0;
 float occlusionGain=.08+.92*smoothstep(.0,.42,aoStatic);
 for(int i=0;i<8;i++){
  if(i>=lights)break;
  vec3 d=lightPos[i].xyz-P;
  float d2=dot(d,d),along=dot(d,v);
  float invR=inversesqrt(max(1e-9,d2));
  vec3 l=d*invR;
  vec3 energyI=energy[i].rgb;
  float direct=energy[i].w;
  if(air.a>.008&&low==0&&i<5&&reflecting==0){
   vec3 radial=d-v*clamp(along,0.,D);
   float scatter=1./(.576+dot(radial,radial));
   float path=smoothstep(-1.,.221,along)*smoothstep(-.50,.58,D-along);
   scattering+=energyI*min(1.,direct)*scatter*air.a*path*.089;
  }
  float nl=sat(dot(n,l));
  if(nl<=0.)continue;
  vec3 power=energyI/(d2+.128);
  float r=lightPos[i].w;
  float s=min(.97,rough+r*.27*inversesqrt(d2+.0001));
  float mask=direct;
  if(probed){
   mask*=occlusionGain*(.291+.71*directFraction*smoothstep(.143,.976,dot(l,incident)));
  }else{
   Hdir+=power*(nl-.86*sat(dot(raw,l)));
  }
  float hh=max(.0000004,2.+2.*along*invR);
  float invH=inversesqrt(hh);
  float nh=sat((nl+nvSigned)*invH);
  float fres=pow5(1.-sat(.5*hh*invH));
  float k=sq(1.+s)*.125;
  float geom=max(.006,4.*mix(k,nl,1.-k)*mix(k,nv,1.-k));
  float a2=sq(s*s);
  float denom=sq(nh)*(a2-1.)+1.;
  float gain=nl*a2/max(.000012,3.14159*sq(denom))/geom;
  sp+=power*(mask*gain)*mix(f0,vec3(1.),fres);
 }
 if(dynamic==0){
  if(envCount==0)indirect*=clamp(vec3(.944)+Hdir*.158/(.12+indirect),.48,1.33);
  sp*=.26+min(vec3(.88),indirect*2.0);
 }else{
  for(int i=0;i<8;i++){
   if(i>=lights)break;
   vec3 d=lightPos[i].xyz-P;
   indirect+=energy[i].rgb*sat(dot(n,normalize(d)))/(.166+dot(d,d))*.69;
  }
 }
 float rel=abs(P.z);
 float aperture=smoothstep(1.4+rel*.57,.79+rel*.27,abs(P.x))*smoothstep(2.78,2.25,P.y);
 float portal=openDoor*(rel<.2?1.:aperture)*(.92+.08*sin(.42*time));
 if(openDoor>0.){
  vec3 l=vec3(0.,1.36,-sign(P.z)*1.3)-P;
  vec3 trans=spill*(portal/(1.+rel*rel*.214));
  float fro=sat(dot(n,normalize(l)));
  indirect+=trans*(.025+fro*.014);
  if(dynamic==0)indirect+=opening*openDoor*spill*4.23;
  else indirect+=trans*(.04+fro*.25);
  sp+=spec(normalize(l),n,v,f0,max(.32,rough))*trans*(.48+min(1.,opening*8.));
  sp+=pow(sat(dot(reflect(-v,n),normalize(l))),5.)*.026*trans;
  vec3 delta=vec3(.651,1.71,-sign(P.z)*4.83)-P;
  float gleam=sat(dot(reflect(-v,n),normalize(delta)));
  sp+=pow(gleam,127.)*trans*2.3*sat((.53-rough)*3.)*(sea==1?1.:.18);
  sp+=beads*trans*pow(gleam,24.)*3.67;
 }
 if(sea==1){
  vec2 q=P.xz+P.y*vec2(.76,.57);
  float bend=noise(q*.81+time*.179)+.51*noise(q*2.57-time*.227);
  float ray=sin(q.x*5.2+time*.61+bend*3.7+sin(q.y*3.245)*.6)+sin(q.y*5.3+time*.44+sin(q.x*4.18+time*.71)+bend*2.);
  float beam=pow(sat(ray*.559),4.)*(.113+.191*noise(q*1.28-time*.09));
  float rich=1.-smoothstep(.14,.47,footprint);
  indirect*=1.+beam*rich;
  indirect+=vec3(.002,.003,.004);
 }
 if(hand.w>0.){
  vec3 d=hand.xyz-P;
  float r=dot(d,d),cone=dot(normalize(d),-cameraDir);
  float beam=(smoothstep(.797,.984,cone)+.53*smoothstep(.942,.961,cone)+.055)*hand.w;
  if(beam>.002){
   vec3 f=flashColor*beam*shadow(raw)/(1.+r*.53);
   indirect+=f*(sat(dot(n,normalize(d)))+.075);
   sp+=f*spec(normalize(d),n,v,f0,max(.24,rough))*.47;
  }
 }
 vec3 fres=f0+(1.-f0)*pow5(1.-nv);
 vec3 light=c*indirect*(1.-metal*.296);
 light+=indirect*fres*(.068+.147*(1.-rough));
 if(envCount>0&&rough<.872&&mode!=2){
  vec3 rad=localRadiance(reflect(-v,n),rough);
  vec3 rim=f0+(max(vec3(1.-rough),f0)-f0)*pow5(1.-nv);
  float visible=mix(.154,1.,smoothstep(0.,.551,aoStatic));
  float clear=mix(.78,1.29,metal)*(1.-smoothstep(.593,.873,rough));
  light+=rad*rim*visible*clear;
 }
 light+=sp;
 // An open call is a single contiguous floor. Let shoes occlude wet
 // newsprint and rugs as well as the baked boards under them.
 if(spheres>0&&(dynamic==0||kind==53))light*=objectShadow(n,incident);
 if(mode==25){
  float facing=.54+.46*dot(n,vec3(.601,.687,.44));
  float rim=pow(1.-nv,2.18);
  vec3 cotton=mix(c,vec3(.357,.229,.133),.38);
  light=mix(light,light*.39+cotton*(.116+.552*facing)*vec3(.867,.896,1.04),.815);
  light+=rim*vec3(.087,.066,.043)*(.61+.48*facing);
 }
 if(mode==16||mode==17||layer==17)light+=indirect*(.034+.48*c)*pow(1.-nv,2.7);
 light*=fadeLight;
 float reflectAmount=0.;
 if((floorWet||mode==5||mode==6)&&reflecting==0&&low<2){
  vec4 p=mirrorVP*vec4(P,1.);
  vec2 uv=p.xy/p.w*.5+.5;
  vec2 distortion=n.xz*vec2(.107,.237)*min(1.,D*.28);
  uv+=distortion;
  if(storm){
   vec3 R=reflect(-v,n);
   vec3 ray=vec3(R.x,max(.014,R.y),R.z);
   vec4 target=mirrorVP*vec4(P+ray*min(4.7,1.51+D*.31),1.);
   vec2 refr=.5+.5*target.xy/max(.003,target.w);
   vec2 bend=clamp(refr-uv,vec2(-.19),vec2(.19));
   vec2 pos=uv+.891*bend;
   vec2 valid=smoothstep(vec2(0.),vec2(.082),min(pos,1.-pos));
   uv=mix(uv,pos,valid.x*valid.y);
  }
  vec3 refl=texture(mirror,clamp(uv,0.,1.)).rgb;
  if(basin){
   vec2 texel=.67/vec2(textureSize(mirror,0))+.00069*sat(.147*D);
   vec2 blur=vec2(texel.x,-texel.y);
   vec3 softened=.25*(texture(mirror,uv+texel).rgb+texture(mirror,uv-texel).rgb+texture(mirror,uv+blur).rgb+texture(mirror,uv-blur).rgb);
   refl=mix(refl,softened,.581);
   refl=refl/(1.+.141*refl);
   light*=vec3(.419,.734,.77);
  }
  if(counter){
   vec2 width=vec2(.0024,.0031)+.0057*abs(n.xz);
   vec3 side=.25*(texture(mirror,uv+width).rgb+texture(mirror,uv-width).rgb+
                    texture(mirror,uv+vec2(width.x,-width.y)).rgb+texture(mirror,uv-vec2(width.x,-width.y)).rgb);
   refl=mix(refl,side,.63);
   refl/=1.+.523*refl;
  }
  float shine=sq(1.-nv);
  reflectAmount=( .201+.715*shine)*(.16+.83*puddle);
  if(mode==5)reflectAmount=sea==1?.015:.039+.19*shine;
  if(mode==6)reflectAmount=basin?.407+.519*shine:.28+.61*shine;
  if(storm)reflectAmount=(.331+.632*pow(1.-nv,3.1))*(1.-.24*swellHeight.w);
  light=mix(light,refl,reflectAmount)+wetLip*vec3(.468,.746,.837);
 }
 if(storm){
  float white=whitewater(U,time,footprint,swellHeight,swellShape);
  float crest=smoothstep(-.12,.37,P.y-tideY);
  float up=sat(.864*n.y+.364*n.x*handed);
  float openness=sat(.331+dot(indirect,vec3(.66,.579,.337)));
  vec3 milk=vec3(.313,.474,.569)*(.416+.723*up)*(.322+.671*openness)*fadeLight;
  vec3 depthLight=vec3(.006,.069,.082)*(.092+.85*crest)*(.633+.541*up);
  light=light*vec3(.657,.742,.871)+depthLight*.52+vec3(.011,.042,.057)*swellShape.z;
  light*=1.-.672*pow(swellShape.z,1.442);
  vec3 highlight=vec3(.533,.719,.793)*pow(sat(dot(reflect(-v,n),normalize(vec3(.87,.27,.171)*vec3(handed,1.,handed)))),57.);
  light+=highlight*.128*up;
  light=mix(light,milk*(.696+.293*openness)+light*.17,white);
 }
 if(pumping){
  // A thin intermittent collar of entrained air follows a receding waterline.
  vec2 railUV=P.xz*handed;
  vec2 r=vec2(abs(railUV.x)-5.376,mod(railUV.y-3.838+5.55,11.099)-5.55);
  vec2 tangent=vec2(r.y,-r.x)/max(length(r),.19);
  float swirl=1.-smoothstep(1.21,3.11,length(r));
  vec2 uv=railUV*2.4+swirl*tangent*(.674+.36*cos(1.669*time))+.19*time;
  float shoal=1.-smoothstep(.01,.55,abs(length(r)-1.086));
  float wall=1.-smoothstep(.02,.49,abs(abs(railUV.x)-7.451));
  float stroke=1.-smoothstep(.53,1.13,abs(tideY+1.218));
  float white=smoothstep(.42,.736,fbm(uv*2.353)+.213*noise(uv*17.647+.18*time));
  float froth=max(wall,shoal)*white*(.487+stroke*.493);
  light=mix(light*vec3(.931,1.033,1.052)+vec3(.0006,.0037,.0042),
     light*.286+vec3(.086,.162,.183)*fadeLight,sat(froth));
 }
 if(reservoir){
  vec2 m=P.xz*handed;
  float z=m.y<19.0715?12.497:m.y<32.4615?25.646:39.277;
  vec2 local=m-vec2(0.,z);
  float d=length(local);
  float rim=2.247+.35*smoothstep(-.61,.74,tideY);
  float spill=1.-smoothstep(rim+.06,rim+2.441,d);
  vec2 outward=local/max(.001,d);
  vec2 vel=outward*.426+vec2(outward.y,-outward.x)*.149;
  vec2 advect=m+vel*mod(time,2.);
  vec2 advect2=m+vel*(mod(time+1.,2.)-1.);
  float f=abs(fract(time*.5)*2.-1.);
  float cells=mix(fbm(advect*6.72),fbm(advect2*6.72),f);
  float bubble=mix(noise(advect*48.),noise(advect2*48.),f);
  float tracer=cos(d*12.+time*4.823+cells*4.071)+.27*sin(m.x*7.739-time);
  float belt=1.-smoothstep(.0,.611,abs(d-rim-.26));
  float phase=smoothstep(.0,.321,P.y-tideY+.137);
  float foam=smoothstep(.36,.88,cells*.783+tracer*.156+.316*phase+.261*belt);
  float grains=mix(.66,.633+.344*bubble,1.-smoothstep(.002,.032,footprint));
  float bubbles=smoothstep(.747,.936,bubble)*.523;
  float whites=spill*grains*sat(foam+.236*belt+bubbles);
  vec3 pigment=vec3(.462,.673,.724)*(.473+sat(.22+.817*n.y))*(.683+.534*phase);
  light+=vec3(.0017,.022,.034)*(.628+spill);
  light=mix(light,pigment*fadeLight,whites);
 }
 if(pier&&wetPass==1&&P.y<.33){
  vec4 roof=wetVP*vec4(P,1.);
  vec2 uv=.5+.5*roof.xy/max(.01,roof.w);
  vec3 r=reflect(-v,n);
  vec4 target=wetVP*vec4(P+vec3(r.x,max(.06,r.y),r.z)*3.7,1.);
  vec2 delta=.5+.5*target.xy/max(.047,target.w)-uv;
  uv+=clamp(delta,vec2(-.119),vec2(.119));
  vec3 refl=texture(wetMirror,clamp(uv,.002,.998)).rgb;
  float sharp=smoothstep(.563,.906,n.y);
  float coat=(.061+.489*pow(1.-nv,1.76))*rainCoat*sharp;
  light+=refl*coat*(1.-.43*rough);
 }
 if(flooded&&!storm)light=mix(light*.48,vec3(.008,.054,.07),sat(depth*.56));
 if(mode==5){
  float spark=noise(P.xz*146.);
  light=light*.524+vec3(.018,.017,.014)+smoothstep(.703,.941,spark)*(.36*indirect+.26*sp);
  if(sea==1)light+=vec3(.012,.023,.013);
 }
 if(mode==35){
  // Triangular sprays in the lee of a branch get a fraction of the
  // incident light through the other side, even as they turn away.
  float vein=pow(sat(1.-dot(n,v)),2.41);
  float gust=1.-smoothstep(-7.,5.,P.y);
  light=mix(light,light*.36+vec3(.007,.014,.016)*(.61+grain),.512*gust);
  light+=vec3(.004,.008,.011)*(.86*grain+.592*vein);
 }
 if(optics.z>.5){
  vec3 mirrorSign=vec3(handed,1.,handed);
  vec3 P0=P*mirrorSign;
  light+=lightReceiver(P0,n*mirrorSign,v*mirrorSign,rough);
  if(mode==38){
   // Through the annular lenses a moving line of caustics surrounds the wick.
   vec3 center=lanternSpace(P0-beamOrigin);
   vec3 viewer=lanternSpace(v*mirrorSign);
   vec2 a=center.xy+.376*viewer.xy;
   float radial=length(a);
   float align=smoothstep(.319,.998,abs(viewer.z));
   float ring=sin(79.33*radial-.68*viewer.y);
   float lamp=pow(max(.0,align),6.);
   vec3 reflected=reflect(-v,n);
   float sky=pow(.5+.5*reflected.y,2.);
   float lip=pow(max(.0,1.-nv),2.2);
   float facet=.49+.51*sin(a.y*8.626+9.03*n.y);
   float well=exp(-16.3*radial*radial);
   float trace=pow(max(0.,dot(normalize(vec3(.41,.298,.396)),reflected)),7.);
   vec3 glassColor=vec3(.084,.277,.341)*(.3+2.021*sky+.743*lip+trace);
   vec3 sun=vec3(1.181,.826,.543)*(.16+.237*facet+well*.921);
   float opticalAxis=pow(abs(viewer.z),10.);
   light=min(light,vec3(2.))* .104+glassColor*.633+sun*(.366+.161*ring)+halide*lamp*
    (.152+.256*facet+.178*ring+2.161*well)*(.416+.584*opticalAxis);
  }
 }
 if(mode==4)light+=.11*c;
 if(mode==21){
  float band=pow(sat(dot(reflect(-v,n),normalize(vec3(.0,-1.,.0)))),17.);
  light+=vec3(.745,.681,.589)*(.137+band*.61)*fadeLight;
 } else if(mode==28){
  // A tiny tungsten filament lights the inside of each ribbed lantern.
  float y=abs(st.y-.49);
  float rib=sin(st.y*157.07963);
  float thread=(noise(st*vec2(108.,166.))-.5)*(1.-smoothstep(.002,.019,pixelUV));
  float lampFalloff=.247+.98*exp(-13.6*y*y);
  light+=c*K.z*lampFalloff*(1.-.192*rib*(1.-smoothstep(.01,.027,pixelUV))+.17*thread)
        *vec3(1.13,.817+.283*lampFalloff,.612+.221*lampFalloff);
 } else light+=c*K.z;
 if(mode==48){
  // Winking line selectors. Phase is continuous between switch banks.
  vec3 pos=vec3(handed,1.,handed)*P;
  float center=fract(time*.069+pos.z*.018);
  float s=smoothstep(.36,.481,.5-abs(center-.5));
  float address=dot(floor(pos*2.+.5),vec3(.419,.863,.257));
  float call=sin(time*(.313+fract(address))+.744)*sin(time*.724+address);
  float glow=.021+1.853*s+.782*smoothstep(.36,.89,call);
  light=light*.663+mix(vec3(1.,.343,.079),vec3(.21,.817,1.),openDoor)*glow;
 }
 if(mode==49){
  vec2 d=P.xz*handed-vec2(.0,24.84);
  float bulb=(1.475+.236*sin(time*4.61)+.04*sin(time*11.61));
  float pat=noise(P.xy*8.)*.21;
  float wire=pow(.5+.5*cos(atan(d.y,d.x)*36.),3.)*.28;
  float center=1.-smoothstep(.25,2.037,abs(P.y-7.354));
  float slice=1.-smoothstep(.0,.034,abs(P.y-6.013));
  light=light*.51+(bulb+pat+wire)*(.32+.68*center)*mix(vec3(1.,.214,.043),vec3(1.,.51,.17),nv);
  light+=vec3(.672,.159,.051)*slice;
 }
 if(mode==47){
  vec3 r=reflect(-v,n);
  float rim=pow(1.-sat(dot(n,v)),2.133);
  float key=pow(sat(dot(r,normalize(vec3(.412,.156,-.681)))),12.);
  float back=pow(sat(dot(r,normalize(vec3(-.167,.791,.61)))),17.);
  light=light*.514+vec3(.084,.133,.178)*(.531+rim*2.17)+vec3(.521,.813,1.)*key*1.927+vec3(1.,.728,.356)*back*.683;
 }
 if(mode==59) {
  // Countershading, a broken lateral line and rows of overlapping scales.
  // Dissolve the glints before a scale drops below the Nyquist limit.
  vec2 stp=vec2(U.x,cos(6.2831853*U.y));
  float h=smoothstep(-.82,.94,stp.y);
  float flank=sin(3.1415926*stp.x);
  vec3 dye=mix(vec3(.847,.734,.504),vec3(.248,.288,.201),h);
  dye=mix(dye,vec3(.121,.162,.144),smoothstep(.417,1.,stp.y));
  vec2 skin=vec2(U.x*67.,U.y*48.);
  float clear=1.-smoothstep(.137,.443,max(length(dFdx(skin)),length(dFdy(skin))));
  skin.x+=.094*sin(skin.y*.73);skin.y+=.28*sin(U.x*9.74);
  skin.x+=.5*mod(floor(skin.y),2.);
  vec2 cell=fract(skin)-.5;
  float arch=cell.x-.593*cell.y*cell.y+.104;
  float scale=hash(floor(skin));
  float dark=smoothstep(.07,.477,sin(U.x*34.1+.43*sin(stp.y*4.42)+2.34*noise(stp*8.)));
  dye*=.753+.401*noise(stp*32.18)-dark*.536*smoothstep(-.824,.043,stp.y);
  float streak=abs(stp.y-.174-.077*sin(U.x*3.1415926*1.744));
  dye+=vec3(.346,.243,.126)*(.42+.58*clear*scale)*(1.-smoothstep(.011,.028,streak))*flank;
  light=light*dye*vec3(.782,1.183,1.481)+vec3(.046,.079,.099)*dye;
  float sheen=pow(sat(dot(n,normalize(vec3(.01,.728,.361)+v))),11.);
  float crown=exp(-abs(arch-.211)*12.);
  light+=vec3(.263,.364,.339)*(.137+1.541*sheen)*mix(.097,scale*crown,clear)*flank;
  light*=1.+((.18*scale-.083)+.264*arch)*clear;
 }
 if(mode==73){
  // Contact under the two folding seats. The seats change between
  // setups, while the larger static room uses its eight probe volumes.
  vec2 pos=P.xz-vec2(1.073,5.805);
  vec2 seat=vec2(pos.x,abs(pos.y)-.393);
  if(slide51.y>.001&&dot(seat,seat)<1.84) {
   float edge=length(vec2(seat.x+.292,abs(seat.y)-.217));
   edge=min(edge,length(vec2(seat.x-.254,abs(seat.y)-.187)));
   float foot=.61*exp(-edge*20.)+.261*exp(-edge*59.);
   vec2 lengthwise=seat*vec2(1.869,2.967);
   float contact=.473*exp(-dot(lengthwise,lengthwise)*1.63);
   vec2 behind=(seat-vec2(.394,.006))*vec2(1.589,3.32);
   float longer=.243*exp(-dot(behind,behind)*1.51);
   light*=1.-slide51.y*min(.86,foot+contact+longer);
  }
  float cone=.177+(.341*(P.x+3.18));
  float escape=1.-smoothstep(.002,.331,abs(P.z-5.805)-cone);
  float cool=.091*exp(-abs(P.x+2.961)*1.18)*escape*slide51.z;
  float patina=noise(P.xz*vec2(2.263,1.437));
  light+=vec3(.279,.671,.802)*cool*(.351+.254*patina);
 }
 if(booth56.x>.5){
  vec3 sign56=vec3(handed,1.,handed);
  vec3 pos56=P*sign56;
  if(mode==75)light=relief56(pos56,v*sign56,light,fxTime.x);
  else if(mode==76)light=pearl56(pos56,v*sign56,light);
  else {
   float live=booth56.z;
   float front=max(.0,dot(n*sign56,vec3(-.232,.381,.896)));
   float warm=aperture56(pos56)*front;
   float dusk=1.-.364*booth56.w;
   light*=dusk;
   light+=c*vec3(1.046,.527,.196)*warm*dusk;
   light+=c*vec3(.923,.083,.019)*live*exp(-2.9*length(pos56-vec3(3.339,2.563,3.548)));
  }
 }
 if(mode==74){
  // Cast and rolled pattern glass. The hand is close to the textured face,
  // the head and shoulders are a few centimetres further back in the hall.
  vec2 d=vec2(4.592-P.x,1.871-P.y);
  vec2 st=d*vec2(96.,124.);
  vec2 footprint=fwidth(st);
  float reach=1.-smoothstep(.36,1.07,max(footprint.x,footprint.y));
  vec2 pits=vec2(noise(st*.413),noise(st.yx*.463+25.57))-.5;
  vec2 rings=sin(st*6.283185+3.91*pits);
  vec2 glass=vec2(noise(st*.941),noise(st.yx*1.26))-.5;
  float defect=noise(st*.0191);
  float gleam=reach*(.32*glass.y+.107*rings.x*rings.y+.091*pits.x);
  vec2 texel=512.*d+reach*(1.37*rings+3.32*glass)+pits*1.728;
  float visit=hall53.y;
  float press=hall53.z;
  vec2 shift=vec2(.101*(1.-visit)+hall53.w,.054*(1.-visit)+.38*hall53.w);
  vec2 torso=texel-512.*shift;
  vec2 wrist=texel;
  wrist-=512.*(vec2(.005,.932)*shift+vec2(.012,.018)*(1.-press));
  float r=.004*sin(3.74*hall53.w)-.038*press+.095*(1.-visit);
  wrist=vec2(258.,347.)+mat2(cos(r),sin(r),-sin(r),cos(r))*(wrist-vec2(258.,347.));
  vec2 pane=vec2(1024.,1152.);
  float lod=clamp(log2(max(.001,length(footprint)*3.38)),.0,4.7);
  vec3 here=textureLod(filmGate,(pane+clamp(texel,9.,503.))/rollSize52,max(lod,1.)).rgb;
  float head=textureLod(filmGate,(pane+clamp(torso,11.,501.))/rollSize52,max(lod,3.75-visit)).r;
  float hand=textureLod(filmGate,(pane+clamp(wrist,12.,500.))/rollSize52,max(lod,4.67-1.78*visit-2.03*press)).g;
  head*=smoothstep(1.,18.,torso.x)*(1.-smoothstep(480.,511.,torso.x));
  hand*=smoothstep(150.,179.,wrist.x)*(1.-smoothstep(470.,501.,wrist.x));
  float blocked=visit*max(head*.938,hand*(.828+.169*press));
  here.b*=step(.0,d.x)*step(d.x,.992)*step(.0,d.y);
  float dirt=sat(.82+.173*defect-.158*here.b);
  vec3 warm=vec3(1.32,.663,.226);
  vec3 twilight=vec3(.197,.374,.538);
  float arc=sat(1.-length((P.xy-vec2(4.38,1.747))*vec2(.947,.731)));
  vec3 amber=mix(twilight,warm,sat(arc*1.27+.104*defect));
  vec3 outside=(.196+.755*arc)*amber*(dirt+gleam);
  vec3 transmission=outside*(1.-blocked)+vec3(.014,.017,.025)*(1.03+gleam*2.11);
  vec3 leak=.063*here.b*vec3(1.,.627,.24);
  light=light*.246+mix(vec3(.0025,.004,.009)*(.93+gleam)+.021*here.b,transmission+leak,hall53.x);
 }
 if(mode==72){
  vec2 plane=vec2(5.805-P.z,P.y);
  vec2 card=(plane-vec2(0.,1.873))*vec2(.264410,-.352547)+.5;
  float ticking=slide51.w;
  float gate=hash(vec2(1.,ticking));
  card+=vec2(gate-.5,hash(vec2(ticking,8.01))-.5)*vec2(.00129,.00213)*slide51.x;
  vec2 cover=abs(card-.5);
  float inside=1.-smoothstep(.491,.501,max(cover.x,cover.y));
  float oval=1.-.617*dot(cover,cover);
  vec2 edge=clamp(card,.002,.998)*vec2(.375,.5625);
  vec3 print52=texture(filmGate,edge).rgb;
  float noise52=hash(floor(card*vec2(1015.,813.))+vec2(mod(ticking,191.),303.21));
  float occlusion=shade52(plane);
  float silver=(.965+.044*gate)*(.844+.218*noise52+.117*grain);
  vec3 image=print52*print52*vec3(1.22,1.051,.936)+vec3(.056,.051,.031);
  if(slide51.x<0.){
   float scratch=smoothstep(.000651,.0023,abs(card.x-.295-.00052*gate));
   float edgeDust=.612-.521*pow(sat(2.*cover.y),9.);
   image=vec3(.941,.894,.742)*(.614+.318*scratch)*edgeDust;
  }
  vec3 glow=(1.26*image+.012)*silver*inside*oval;
  float warp=dot(n,normalize(vec3(.97,-.124,.014)));
  light=light*.08+vec3(.009,.007,.0041)+glow*sat(warp)*(1.-.982*occlusion)*slide51.z*step(0.,raw.x);
 }
 if(mode==70){
  // The film is held by perforations in the gate. Do the optical movement
  // in projector space; the creases and the shadows stay on the cloth.
  vec2 xy=P.xy-vec2(6.25,14.729);
  float frame=slide51.w;
  float weave=.013*(hash(vec2(frame,31.61))-.5);
  vec2 windowP=(xy-vec2(slide51.x+weave,0.))*vec2(.09434,-.28302)+vec2(.49586,.9434);
  windowP.y+=.0014*(hash(vec2(23.67,frame))-.5);
  vec4 img=texture(filmGate,windowP);
  float nose=hash(floor(windowP*vec2(3471.,1963.))+mod(frame,113.)*1.271);
  float gate=1.-smoothstep(.485,.501,max(abs(windowP.y-.5),abs(windowP.x-.5)));
  float xfade=1.-smoothstep(2.901,3.177,abs(xy.x));
  vec2 centre=(xy-vec2(.0,1.461))*vec2(.201,.396);
  float edge=1.-.38*dot(centre,centre);
  float lamp=(.992+.015*hash(vec2(21.6,frame)))*gate*xfade*edge;
  float spark=1.-smoothstep(.0003,.00124+pixelUV,abs(windowP.x-.72-.00051*sin(windowP.y*18.+frame*.11)));
  vec3 silver=img.rgb*img.rgb*vec3(1.28,1.032,.774)+vec3(.039,.041,.042);
  silver*=.848+.288*nose+.136*grain;
  silver+=spark*.119;
  float crease=clamp(dot(n,normalize(vec3(-.46,.19,1.))),.0,1.);
  float surface=slide51.z;
  vec3 screen=min(light,vec3(.36))*.119+.009*vec3(.749,.637,.426);
  float pr=step(.001,surface)*step(.0,raw.z);
  light=screen+pr*(1.34+.373*surface)*silver*lamp*crease;
  // The passing index on the leader is the same mark the projectionist cut in the bridge.
  float yi=3.274-xy.y;
  float d=max(abs(xy.x-slide51.x)+yi*.49-.136,abs(yi-.189));
  float tri=1.-smoothstep(.137,.149,d);
  light+=pr*tri*mix(vec3(1.531,1.271,.831),vec3(1.123,2.63,1.373),slide51.y);
 }
 if(mode==71){
  vec3 amber=vec3(.347,.114,.073);
  vec3 ok=vec3(.257,2.274,.948);
  light+=mix(amber,ok,slide51.y);
 }
 if(mode==64){
  // Integrate two harmonics of the wire profile over this pixel. The
  // reflected line vanishes first, then the seam, then just the varnish.
  float rate=length(vec2(dFdx(U.y),dFdy(U.y)));
  float phase=U.y*6.2831853;
  float first=1.-smoothstep(.128,.492,rate);
  float second=1.-smoothstep(.072,.249,rate);
  float wire=-.276*first*cos(phase)+.127*second*cos(2.*phase+.847);
  vec3 spec=vec3(.116,.074,.047)*pow(sat(1.-abs(dot(n,v)-.839)),14.);
  light=(light+vec3(.046,.011,.003)+spec)*(1.+wire+.093*first*(hash(vec2(8.,floor(U.y)))-.5));
 }
 if(mode==63){
  // Backlit air under water. Most light goes straight through the centre.
  // The bright ring sits just inside the angle of total internal reflection.
  float f=sat(abs(dot(n,v)));
  if(dot(raw,v)<0.) discard;
  float rim=pow(max(0.,1.-f),1.382);
  float gleam=exp(-145.*sq(f-.649));
  float flare=pow(sat(dot(n,normalize(v+vec3(.117,.23,.941)))),88.);
  float ray=pow(sat(dot(n,normalize(v+vec3(-.617,-.693,.192)))),69.);
  vec3 lit=mix(vec3(.017,.092,.077),vec3(.731,.932,.936),sat(n.z*.74+n.x*.11+.28));
  outColor=vec4(lit*(.257+.469*gleam+.711*rim)+vec3(1.96,2.41,2.72)*(flare+ray*.433),sat(.026+.534*gleam+rim*1.36+flare+ray));return;
 }
 if(mode==62){
   float shine=pow(sat(.52+dot(n,normalize(vec3(-.27,.92,.044)+v))*.487),7.);
   float freckles=.6*noise(U*vec2(13.,33.))+.4*noise(U*vec2(62.,97.));
   float border=smoothstep(.741,.999,U.x);
   vec3 opal=mix(vec3(.236,.321,.239),vec3(.028,.123,.118),smoothstep(.097,.821,U.y));
   light=light*vec3(.534,.947,1.269)*(.741+freckles*.698)+opal*(.51+shine);
   light*=.813+.34*freckles-.141*border;
 }
 if(mode==60||mode==61){
  float mottled=noise(U*vec2(103.,83.));
  light=light*vec3(.54,.78,.93)*(.687+.614*mottled)+vec3(.006,.022,.021);
 }
 if(mode==58){
  // Quartz, mica, iron sand. Integrate the smallest flecks at a distance.
  vec2 p=P.xz+P.y*vec2(.378,.946);
  float rate=max(length(dFdx(p)),length(dFdy(p)));
  float grain=mix(noise(p*68.),noise(p*245.),.64*(1.-smoothstep(.002,.007,rate)));
  float shell=smoothstep(.712,.823,grain);
  light=light*.598+vec3(.334,.198,.094)*(.361+grain*.862);
  light+=shell*vec3(.477,.372,.259)*(1.-smoothstep(.004,.015,rate));
 }
 if(mode==57&&dollHouse==1&&P.y< -16.401){
  // Two sets of wet feet. Each heel, instep and toe has an analytic
  // boundary, so the tread fades to its mean under foreshortening.
  float pixel=clamp(max(length(dFdx(P.xz)),length(dFdy(P.xz))),.00042,.5);
  float edge=1.-smoothstep(-16.47,-16.4,P.y);
  vec2 cell=P.xz-vec2(0.,12.263);
  float j=floor(cell.y/1.596+.5);
  vec2 repeatP=cell-vec2(.756*mod(j,2.),0.);
  vec2 island=repeatP-round(repeatP/vec2(1.5232,1.596))*vec2(1.5232,1.596);
  float ring=(1.-smoothstep(.0,.032+pixel,abs(length(island)-.392)));
  float ao=1.-.111*ring*(1.-smoothstep(.01,.13,pixel))*float(abs(j)<=3.&&abs(cell.x)<10.);
  light*=mix(1.,ao,edge);
  float stripes=.0;
  float t=2.7-P.x;
  for(int f=0;f<2;f++){
   float stepLen=f==0?.837:.593;
   float id=round(t/stepLen);
   float x=t-stepLen*id;
   float wriggle=sin(id*.72+float(f)*.496);
   float even=mod(id,2.)*2.-1.;
   float r=2.7-stepLen*id;
   float y=P.z-(14.036+.175*(2.-r)+.315*sin(.357*r)-float(f)*.862+even*.133+.074*wriggle);
   x-=wriggle*.047;
   float angle=even*.154-.192+.086*cos(id*1.913);
   vec2 q=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*vec2(x,y);
   q.y*=even;
   if(f==1)q*=1.51;
   float aa=max(.002,pixel*1.13);
   float heel=length((q+vec2(.139,.018))*vec2(.791,1.));
   float fore=length((q-vec2(.071,.0))*vec2(.684,1.));
   float wet=1.-smoothstep(-aa,aa,min(heel-.082,fore-.113));
   if(f==1){
    wet=max(wet,1.-smoothstep(-aa,aa,length((q+vec2(.047,.037))*vec2(.741,1.))-.064));
    for(int i=0;i<5;i++){
     float u=float(i);
     wet=max(wet,1.-smoothstep(-aa*.696,aa*.696,length(q-vec2(.235-.0046*u*u,.071-u*.0395))-(.032-.004*u)));
    }
   }else{
    float a=1.-smoothstep(.002,.013,pixel);
    float ridge=sin((q.x-.59*abs(q.y))*151.);
    wet*=1.-a*.806*smoothstep(-.053,.48,ridge);
   }
   float show=smoothstep(-.6,.72,t)*(1.-smoothstep(11.68,12.59,t));
   stripes=max(stripes,wet*show);
  }
  float salt=noise(P.xz*57.)*.177+noise(P.xz*21.)*.195;
  float printWet=edge*stripes*(1.-.26*smoothstep(.001,.06,pixel));
  light*=1.-printWet*(.958-salt);
  light+=printWet*vec3(.174,.226,.193)*pow(1.-sat(dot(n,v)),4.);
  vec2 floorShade=P.xz-vec2(2.982,12.771);
  light*=1.-.512*edge*exp(-dot(floorShade,floorShade)*.89);
 }
 if(mode==57&&dollHouse==0){
  // Contact of two soles and the screw, down to the width of its head.
  // Only the lip and lining of the bath have this clearcoat.
  vec2 a=P.xz-waterA.xz,b=P.xz-waterB.xz;
  float c=cos(waterA.w),s=sin(waterA.w);
  vec2 q=vec2(a.x*c-a.y*s,a.y*c+a.x*s);
  float h=abs(waterA.y-P.y);
  vec2 toe=(vec2(abs(q.x)-.014,q.y-.0063))/vec2(.012,.0194);
  float sock=1.-smoothstep(.84,1.342+43.*h,length(toe));
  float smudge=exp(-dot(q,q)*1198.-h*14.);
  float contact=.677*sock*exp(-67.*h)+.511*smudge;
  vec2 w=vec2(sin(waterB.w),cos(waterB.w));
  float d=length(b-w*clamp(dot(w,b),-.002,.0175));
  float boltH=abs(waterB.y-P.y);
  contact+=exp(-d*d*28568.-82.*boltH)*1.22;
  light*=1.-min(.884,contact);
 }
 if(mode==54||mode==55){
  // Opposite faces in the bath. The exterior glass collects condensation.
  // A belt of dark wooden houses breaks up the reflected ceiling light.
  vec2 q=dollHouse==1?vec2(-P.x,P.y)/28.+vec2(.0,.7035):P.xy;
  float grain=noise(144.*q+noise(28.*q))-.5;
  float steam=fbm(q*vec2(6.15,3.46));
  float edgeDry=1.-smoothstep(.0,.039,abs(q.y-1.948+.013*sin(q.x*7.)));
  if(mode==54){
   float row=1.489+.117*sin(q.x*5.361)+.079*cos(q.x*9.312);
   float skyline=smoothstep(row-.067,row+.161,q.y+.047*grain);
   vec3 yard=mix(vec3(.034,.073,.098),vec3(.29,.643,.891),skyline);
   float street=length(q-vec2(-.216,1.56));
   yard+=vec3(.798,.395,.152)*exp(-street*11.);
   float trunk=abs(q.x-.44+.119*(q.y-1.6)+.046*steam);
   yard*=.551+.473*smoothstep(.019,.093,trunk);
   light=.062*light+yard*(.454+.538*steam+.142*grain-.053*edgeDry);
  }else{
   float at=fxTime.x-4.0381;
   float leave=smoothstep(59.62,64.091,at);
   float pass=smoothstep(62.48,70.17,at);
   vec2 rel=q-vec2(-.637+.527*leave+1.024*pass,1.51+.032*sin(at*9.42));
   float head=length(rel*vec2(1.06,.846))-.119;
   float body=length((rel+vec2(.011,.396))*vec2(1.,.442))-.212;
   float leg=length((rel+vec2(.051,.773))*vec2(1.,.445))-.217;
   float mom=(1.-smoothstep(-.058,.116,min(min(head,leg),body)))*leave;
   light=vec3(.849,.443,.197)*(.46+.389*steam+.152*grain)*(1.-.783*mom)+.046*light;
  }
 }
 if(mode==56){
  vec3 r=reflect(-v,n);
  float hilite=pow(max(.0,r.y),8.);
  light=vec3(.291,.344,.293)+.187*light+vec3(2.,1.786,1.554)*hilite+.127*vec3(.174,.56,.74)*smoothstep(.0,.6,r.z);
 }
 if(mode==43){
  vec2 q=U-vec2(1.75,0.);
  float time=fxTime.x-4.0381;
  float cotton=noise(q*54.)*.106+noise(q*242.)*.021;
  float pulse=.011*sin(time*4.731)+.007*sin(time*9.041);
  float pending=smoothstep(24.47,31.531,time);
  float dad=mix(2.321,.566,pending)-.201*smoothstep(30.,35.,time);
  vec2 rel=q-vec2(dad,1.434+.041*sin(.791*time)+pulse-.167*pending-.172*smoothstep(34.31,36.276,time));
  float d=length(rel*vec2(1.,.808))-.18;
  d=min(d,length((rel-vec2(-.027,.092))*vec2(.85,1.54))-.166);
  d=min(d,length((rel-vec2(-.157,-.033))*vec2(1.,1.71))-.053);
  d=min(d,length((rel-vec2(.075,-.238))*vec2(1.,.483))-.107);
  d=min(d,length((rel-vec2(.17,-.672))*vec2(1.,.553))-.383);
  d=min(d,digitContact(rel,vec2(-.042,-.39),vec2(-.322,-.631),.093));
  float shadow=1.-smoothstep(-.081,.154,d);
  float close=.221+.318*exp(-dot(q-vec2(.369,.724),q-vec2(.369,.724)));
  float barLight=1.-smoothstep(.011,.21,abs(q.x-1.33+.192*smoothstep(29.,31.,time)));
  float lamp=close*(1.+.18*barLight)*(.936+cotton+pulse)*(1.-.946*shadow);
  light=vec3(1.,.583,.261)*lamp+.041*light;
 }
 if(mode==42){
   vec3 rice=paperRoom(color,U-vec2(.8195,1.511),time,pixelUV);
   light=rice+light*.186;
 }
 float fog=1.-exp(-D*air.a);
 vec3 haze=air.rgb;
 if(fxTime.z>.5&&mode!=3){
  // Project the sightline through a moving bank of cold sea fog, with
  // warm forward scatter at the western opening in the breakwater.
  vec3 ray=-v;
  vec3 az=morning?vec3(.24159,.119,.97040):vec3(.885,.129,.624);
  float sunlit=pow(sat(dot(ray,normalize(az*vec3(handed,1.,handed)))),4.);
  float lowBank=exp(-.534*max(.0,P.y+.59));
  vec2 current=vec2(-.311,.136)*time;
  float wool=.5;
  if(D>4.&&low==0){
   float reach=min(36.,D);
   vec3 mid=eye+ray*reach*.78;
   vec2 fogUV=mid.xz*handed+vec2(.371,2.78)*mid.y+current;
   wool=.51*noise(fogUV*.154)+.311*noise(fogUV*.419)+.179*noise(fogUV*1.18);
  }
  float veil=.556+.631*wool+.71*lowBank+.142*sin(.027*time);
  float high=1.-smoothstep(3.2,13.7,P.y);
  float extinction=air.a*D*(.55+.358*high)*veil;
  fog=1.-exp(-extinction);
  haze=air.rgb*(.367+.312*wool+.371*lowBank);
  haze+=vec3(.273,.088,.029)*sunlit*(.327+.816*wool);
  haze+=vec3(.028,.064,.087)*smoothstep(29.,71.,D)*(.574+.531*wool);
  if(optics.z>.5){
   // Sea mists are densest near the water. Keep cliffs in front of
   // the distant town and leave a shadow under the rails even at night.
   float highWater=1.-smoothstep(-9.1,3.,P.y);
   float diffuse=air.a*D*(.498+.218*high+.245*highWater)*(.737+.362*wool+.079*sin(.03*time));
   fog=1.-exp(-diffuse);
   vec3 airlight=channelMist(ray*vec3(handed,1.,handed));
   haze=mix(airlight*(.531+.349*wool),airlight,smoothstep(38.,134.,D));
   if(!storm)haze*=.841;
   if(storm)haze*=.831+.131*wool;
   haze+=vec3(.011,.017,.019)*highWater*smoothstep(.343,.694,wool);
  }
  float rim=pow(sat(dot(raw,normalize(vec3(.85*handed,.19,.446*handed)))),1.561);
  light*=mix(vec3(.751,.859,.959),vec3(.976,.944,.885),rim);
 }
 if(sea==1)haze+=spill*.092*portal;
 if(sea==0&&mode!=3)light*=vec3(1.0,.944,.865);
 light=mix(light,haze,fog)+scattering*fadeLight;
 if(morning&&D>23.){
  vec3 veiled=seaAir(-v*vec3(handed,1.,handed));
  float height=smoothstep(-.61,11.,P.y);
  float shoreFade=mix(.641,.332,height);
  light=mix(light,veiled,shoreFade*smoothstep(17.,126.,D));
  light=mix(light,veiled,smoothstep(117.,167.,D));
 }
 if(optics.z>.5&&D>77.){
  light=mix(light,channelMist(-v*vec3(handed,1.,handed)),smoothstep(77.,153.,D));
 }
 if(reflecting==0&&lanterns>0){
  for(int j=0;j<8;j++){
   if(j>=lanterns)break;
   light+=glowPath(eye,-v,D,lampStart[j],lampEnd[j],lampBleed[j])*fadeLight;
  }
 }
 if(optics.z>.5&&reflecting==0){
  vec3 local=vec3(handed,1.,handed);
  light+=aerialLamp(local*eye,-local*v,D,fxTime.x);
 }
 if(kind==4){
  vec3 sn=normalize(vec3(.077,1.,-.351));
  light=max(light,c*vec3(.266,.36,.461))+.026*c+sat(dot(sn,raw))*(c*vec3(.308,.376,.45)+vec3(.018,.018,.012));
  light+=vec3(.063,.102,.13)*pow(1.-nv,4.)*sat(dot(n,sn));
 }
 if(kind==6){
  vec3 l=reflect(-v,n);
  float twist=sin(l.x*5.7+time*.51)*.105;
  float glass=1.-smoothstep(.172,.214,length(vec2(l.x+.183,l.y-.251)*vec2(1.,1.403)));
  float sky=smoothstep(-.11,.973,l.y+twist);
  float split=abs(fract(l.x*5.92+.3)-.5);
  float slats=smoothstep(.031,.057,split);
  float slit=1.-smoothstep(.016,.034,abs(l.y-.513+.39*l.x));
  float bar=1.-smoothstep(.03,.044,abs(l.y-.328+.23*l.x));
  vec3 sheen=vec3(.079,.154,.185)*sky+vec3(.196,.379,.412)*bar*slats;
  sheen+=vec3(.62,.74,.764)*slit*slats;
  sheen+=vec3(.38,.229,.156)*glass*(.17+.83*sky);
  if(mode==10||mode==41){
   vec2 g=(U*.097-.5)*2.;
   float r2=dot(g,g);
   float haze=fbm(g*13.19);
   float frost=smoothstep(.231,.976,haze+.153*r2)*(.091+.9*smoothstep(.263,1.,r2));
   float edge=smoothstep(.554,1.062,r2);
   float fog=smoothstep(.291,.946,haze+.17*sin(time*1.303))*edge;
   vec2 q=g*18.;
   vec2 grid=floor(q);
   vec2 drop=fract(q)-vec2(.16+.683*hash(grid),.27+.42*hash(grid*.329));
   drop.x*=1.184;
   float size=hash(grid+317.)*.055;
   float water=(1.-smoothstep(size*.55,size,dot(drop,drop)))*smoothstep(.573,.961,hash(grid))*(1.-smoothstep(.002,.005,footprint));
   float mist=fbm(g*64.)*.73+.192*noise(g*273.);
   float spot=pow(.297*frost+.426*edge,1.203)*(1.+mist);
   vec3 scatter=vec3(.028,.049,.052)*spot+.017*vec3(.6,.81,.92)*fog;
   float glitter=water*sat(dot(drop,vec2(-2.7,5.61))+.121);
   light=light*.524+scatter+.009*indirect*mist;
   if(mode==41)light=portBreath(vec2(g.x,-g.y),time,frost,mist,light);
   light+=sheen*(.133+.013*frost+.161*water+pow(1.-nv,3.))*(1.-.76*edge);
   light+=vec3(.257,.462,.586)*glitter*(.111+.934*sky);
   light*=.99-.469*edge-.29*water;
  }else{
   float rim=pow(1.-nv,3.);
   light=light*vec3(.872,.888,.913)+sheen*(.024+.143*metal)*(1.-rough)*(.313+rim*.932);
   light+=vec3(.061,.129,.149)*rim*(.127+.87*sat(dot(raw,vec3(.649,.331,-.665))));
   light+=c*.014*sat(n.y+.126);
  }
 }
 if(mode==11){
  if(dot(v,raw)<0.)discard;
  float prism=pow(1.-nv,1.57);
  float pin=pow(sat(dot(normalize(vec3(-.249,.773,.62)),n)),45.);
  vec3 col=vec3(.197,.458,.511)*(.116+prism*1.318)+vec3(1.29,1.69,1.816)*pin;
  outColor=vec4(col+min(sp,vec3(.72)),clamp(.071+1.857*prism+pin,.04,.786));return;
 }
 if(fxTime.y!=0.&&P.x*fxTime.y < -3.357){
  // Particles and attenuation beyond the observation gallery. This is measured
  // in the partial path under water, respecting the angle through each pane.
  float travel=max(.0,-3.355-P.x*fxTime.y)/max(.312,abs(v.x));
  float cloud=smoothstep(.2,14.,P.y);
  float ray=fbm(vec2((P.z-P.y*.297)*.316+.027*time,P.x*.083+P.y*.031));
  vec3 volume=vec3(.004,.034,.063)*(.65+ray+.496*cloud);
  vec2 q=P.xz+P.yy;
  float caustic=pow(sat((cos(q.y*6.471+time)+cos(q.x*4.1+1.17*time))*.5),8.);
  vec3 dye=exp(-travel*vec3(.121,.064,.046));
  vec3 path=vec3(.143,.139,.132)*max(.0,n.y)+vec3(.008,.019,.016);
  light=mix(volume,light+c*path*(.32+ray*.618+.733*caustic),dye);
 }
 if(kind==3)light=light*vec3(.52,.81,.96)+vec3(.05,.087,.12);
 // Centimetres deep at the change counter. Keep the coin edges, ink and
 // telephone visible under a thin film, even when planar reflection is off.
 float opacity=counter?.235+.513*pow(1.-nv,2.)+.184*smoothstep(.04,.127,tideY):1.;
 if(mode==53)opacity=transparency;
 outColor=vec4(min(vec3(29.),max(light,vec3(.0))),opacity);
}`
export const fullVS = `#version 300 es
out vec2 t;
void main(){
 t=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(t*2.-1.,0.,1.);
}`
export const bloomFS = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 t;
out vec4 frag;
uniform sampler2D source;
uniform vec2 stepUV;
uniform int threshold;
void main(){
 vec3 c=vec3(.0);
 if(threshold==1){
  vec2 s=stepUV;
  c=(texture(source,t+s).rgb+texture(source,t-s).rgb+texture(source,t+vec2(s.x,-s.y)).rgb+texture(source,t+vec2(-s.x,s.y)).rgb)*.25;
  c*=smoothstep(.24,1.32,max(c.r,max(c.g,c.b)));
 }else{
  c=texture(source,t).rgb*.171;
  c+=(texture(source,t+stepUV*1.42).rgb+texture(source,t-stepUV*1.42).rgb)*.249;
  c+=(texture(source,t+stepUV*3.4).rgb+texture(source,t-stepUV*3.4).rgb)*.128;
  c+=(texture(source,t+stepUV*5.25).rgb+texture(source,t-stepUV*5.25).rgb)*.0375;
 }
 frag=vec4(c,1.);
}`
export const finalFS = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 t;
out vec4 frag;
uniform sampler2D source,bloom,sceneDepth,occlusion;
uniform int aoEnabled;
uniform vec4 knobs,distress;
uniform vec2 stepUV;
${noise}
float luma(vec3 c){return sqrt(dot(c,vec3(.22,.68,.1)));}
vec3 aa(vec2 uv){
 vec3 m=texture(source,uv).rgb;
 vec2 d=stepUV;
 float M=luma(m),A=luma(texture(source,uv+vec2(d.x,0)).rgb),B=luma(texture(source,uv-vec2(d.x,0)).rgb);
 float C=luma(texture(source,uv+vec2(0,d.y)).rgb),D=luma(texture(source,uv-vec2(0,d.y)).rgb);
 float a=max(max(A,B),max(C,D)),b=min(min(A,B),min(C,D));
 vec2 R=vec2(D-C,A-B);
 float s=length(R);
 if(a-b<max(.036,.14*a)||s<.001)return m;
 R=R/s*stepUV;
 vec3 x=(texture(source,uv+R*.48).rgb+texture(source,uv-R*.48).rgb)*.5;
 vec3 y=(texture(source,uv+R*1.23).rgb+texture(source,uv-R*1.23).rgb)*.25+x*.5;
 return mix(m,luma(y)<b||luma(y)>a?x:y,.6);
}
vec3 film(vec3 c){
 c=max(vec3(.0),c);
 return clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
}
void main(){
 vec2 q=t-.5;
 float d=dot(q,q);
 vec2 u=t+distress.y*vec2(sin((t.y+knobs.x)*26.),cos(t.x*41.+knobs.x))*.004;
 float grain=hash(gl_FragCoord.xy+mod(knobs.x*27.,97.));
 vec3 c=aa(u);
 vec3 b=texture(bloom,u).rgb;
 float aberration=(.00021+distress.x*.0043)*d*3.3;
 c.r=mix(c.r,texture(source,u+aberration*q).r,.51);
 c.b=mix(c.b,texture(source,u-aberration*q).b,.51);
 if(aoEnabled==1){
  float focus=1./max(.0005,1.0005376-texture(sceneDepth,u).r);
  float vis=0.,wt=0.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec4 ao=texture(occlusion,u+vec2(float(i),float(j))*stepUV*1.581);
    float match=clamp(1.-8.*abs(1.-focus*ao.g),.015,1.);
    vis+=ao.r*match;wt+=match;
  }
  float occ=clamp(vis/wt,0.,1.);
  c*=pow(occ,2.02);
 }
 c+=b*knobs.z;
 c*=knobs.y*(1.-d*(.813+.5*distress.x));
 c=film(c);
 float y=dot(c,vec3(.241,.691,.068));
 c=mix(vec3(y),c,.965-distress.y*.6);
 c=pow(c,vec3(.4545));
 c=c*vec3(1.028,.996,.977)+vec3(.008,.012,.014)*(1.-c);
 c+=vec3(.12,.01,0.)*distress.x*d;
 c+=(grain-.5)*(.009+distress.x*.058);
 frag=vec4(c*knobs.w,1.);
}`
export const shineVS = `#version 300 es
layout(location=0)in vec3 p;
layout(location=1)in vec3 power;
layout(location=2)in vec2 attr;
uniform mat4 vp;
uniform vec2 proj;
out vec2 uv;
out vec3 C;
flat out float mode;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
 vec4 q=vp*vec4(p,1.);
 gl_Position=q+vec4(uv*attr.x*proj,0.,0.);
 C=power;
 mode=attr.y;
}`
export const shineFS = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
in vec3 C;
flat in float mode;
out vec4 frag;
void main(){
 float r=dot(uv,uv),v=1.-min(r,1.);
 if(r>1.)discard;
 float f=v*v*v*(.33+.72*exp(-18.*r));
 if(mode>.5)f+=.5*exp(-140.*r)+max(0.,1.-abs(uv.y)*31.)*v*v*.17;
 frag=vec4(C*f,1.);
}`
export const shadowVS = `#version 300 es
layout(location=0)in vec3 p;
layout(location=2)in vec2 tex;
layout(location=5)in float image;
layout(location=6)in vec4 params;
uniform mat4 model,vp;
void main(){
 gl_Position=params.w>=2.?vec4(0,0,2,1):vp*model*vec4(p,1.);
}`
export const shadowFS = `#version 300 es
precision highp float;
precision highp sampler2D;
void main(){}`
export const aoFS = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
in vec2 t;
out vec4 frag;
uniform sampler2D dmap;
uniform vec2 pixel,project,offset;
vec3 position(ivec2 p){
 // The sampled depth and its view-space ray must belong to the same pixel.
 // At half resolution, normalized UVs otherwise straddle two depth texels.
 p=clamp(p,ivec2(0),textureSize(dmap,0)-1);
 vec2 uv=(vec2(p)+.5)*pixel;
 float depth=.03601935/(1.000537596-texelFetch(dmap,p,0).r);
 return vec3((uv*2.-1.+offset)/project,-1.)*depth;
}
vec3 closest(vec3 a,vec3 b){return abs(a.z)<abs(b.z)?a:b;}
void main(){
 ivec2 at=ivec2(gl_FragCoord.xy)*2+ivec2(1);
 vec3 c=position(at);
 vec3 dx=closest(c-position(at-ivec2(1,0)),position(at+ivec2(1,0))-c);
 vec3 dy=closest(c-position(at-ivec2(0,1)),position(at+ivec2(0,1))-c);
 vec3 n=normalize(cross(dx,dy)+vec3(0.,0.,1.e-12));
 float ao=0.;
 float angle=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec2 v=vec2(cos(angle),sin(angle));
 vec2 prad=project/(pixel*(-2.*c.z));
 float radius=clamp(-c.z*.031,.124,.446);
 float thickness=max(.0008,-.0005*c.z);
 for(int i=0;i<16;i++){
  float d=(float(i)+.91)/16.;
  float r=thickness*3.+radius*d*d;
  ivec2 index=at+ivec2(round(v*min(prad*r,vec2(127.))));
  vec3 delta=position(index)-c;
  float L=length(delta);
  float angle=(dot(n,delta)-thickness)/max(.0001,L);
  ao+=max(0.,angle-.062)*(1.-smoothstep(.06*radius,radius,L));
  v=mat2(-.737369,.67549,-.67549,-.737369)*v;
 }
 float visibility=clamp(1.-ao*(1.41/16.),.29,1.);
 frag=vec4(visibility,.03601935/-c.z,0.,1.);
}`

// Temporal resolve in bounded luminance space. Reproject the previous
// neighbourhood to current pixels. Edges, hands and reveals reject history.
export const temporalFS = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
in vec2 t;
out vec4 frag;
uniform sampler2D currentColor,depthImage,prev;
uniform mat4 toPrevious;
uniform vec2 size;
uniform float valid;
vec3 compress(vec3 col){
 float y=dot(col,vec3(.25,.5,.25));
 return vec3(y,.5*(col.r-col.b),col.g-y)/(1.+y);
}
vec3 decompress(vec3 q){
 float x=q.x-q.z;
 return max(vec3(x+q.y,q.x+q.z,x-q.y)/max(.016,1.-q.x),vec3(0.));
}
float linearize(float x){return .03601935/(1.000537596-x);}
void main(){
 float z=texture(depthImage,t).r;
 float linear=linearize(z);
 vec3 center=texture(currentColor,t).rgb;
 vec4 at=toPrevious*vec4(t*2.-1.,z*2.-1.,1.);
 vec3 last=at.xyz/at.w*.5+.5;
 float stepScale=length((t-last.xy)*size);
 if(valid<.01||at.w<0.||z<.27||max(abs(last.x-.5),abs(last.y-.5))>.498){
  frag=vec4(center,linear);return;
 }
 vec4 history=texture(prev,last.xy);
 float relative=abs(history.a/linearize(last.z)-1.);
 float threshold=1.-smoothstep(.009,.137,relative);
 vec3 base=compress(center),mean=base,variance=base*base,mi=base,ma=base;
 vec3 axis=vec3(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
  if(i==0&&j==0)continue;
  vec3 q=compress(texture(currentColor,t+vec2(float(i),float(j))/size).rgb);
  mean+=q;variance+=q*q;
  mi=min(mi,q);ma=max(ma,q);
  if(i==0||j==0)axis+=q;
 }
 mean*=1./9.;
 vec3 dev=sqrt(max(vec3(0.),variance/9.-mean*mean));
 float trans=smoothstep(.42,11.,stepScale);
 float bounds=mix(1.79,1.117,trans);
 mi=max(mi,mean-bounds*dev);ma=min(ma,mean+bounds*dev);
 vec3 old=compress(history.rgb),median=(mi+ma)*.5;
 vec3 radius=max((ma-mi)*.5,vec3(.004,.002,.002));
 vec3 ratios=abs(old-median)/radius;
 float reject=max(max(ratios.x,ratios.y),ratios.z);
 old=median+(old-median)/max(1.,reject);
 float alpha=mix(.873,.681,trans)*(.16+.84*threshold);
 alpha*=1.-.51*smoothstep(1.2,4.,reject);
 alpha*=1.-.37*smoothstep(.15,.49,abs(old.x-base.x));
 vec3 result=mix(base,old,alpha);
 result+=clamp((base-axis*.25)*.091,-dev*.146,dev*.146);
 frag=vec4(decompress(result),linear);
}`

// An optical path used only for the directed camera. Depth is measured in metres.
// Near foreground samples may spill across the focal plane, never the reverse.
export const opticalFS = `#version 300 es
precision highp float;
precision highp sampler2D;
precision highp sampler2DShadow;
in vec2 t;
out vec4 frag;
uniform sampler2D source,bloom,sceneDepth,occlusion;
uniform sampler2DShadow beamMask;
uniform mat4 inverseVP,beamVP;
uniform vec2 stepUV;
uniform vec3 eye,torch,lampColor;
uniform vec4 knobs,glass,grade,flash;
uniform float printFilm;
uniform int aoEnabled,quality;
// glass = focus distance, iris blur scale, fisheye amount, outer aperture radius
// grade = warmth, pressure, silver retention, edge bruise
// flash = headlamp intensity, air, pigment, halation
${noise}
float eDepth(vec2 uv){return .03601937/max(.00054,1.0005376-texture(sceneDepth,uv).r);}
float calcCoc(float r){return clamp(glass.y*(1.-glass.x/r),-.031,.022);}
vec3 film(vec3 x){
 x=max(x,vec3(.0000001));
 return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);
}
float shadow(vec3 p){
 vec4 u=beamVP*vec4(p,1.);
 vec3 r=u.xyz/u.w*.5+.5;
 if(r.z>=1.||r.z<0.||u.w<=0.)return 0.;
 float spread=dot(r.xy-.5,r.xy-.5);
 return (1.-smoothstep(.034,.174,spread))*texture(beamMask,r);
}
vec3 haze(vec2 p,vec3 v,float grain){
 if(flash.x<.001||flash.y<.001)return vec3(0.);
 float L=min(24.,length(v)),j=grain*.65+.164;
 vec3 a=normalize(v);
 float accum=0.;
 // Integrate in the inverse-square source's angular coordinate. A close
 // light gets the same number of samples in a corridor and on the seafloor.
 float centre=dot(a,torch-eye);
 float away=sqrt(.6+dot(eye+a*centre-torch,eye+a*centre-torch));
 float start=atan(-centre/away),angle=atan((L-centre)/away)-start;
 float glare=dot(a,normalize(torch-eye));
 float shift=1./(1.5-glare);
 int count=quality==0?28:12;
 for(int i=0;i<28;i++){
  if(i>=count)break;
  float frequency=(float(i)+j)/float(count);
  vec3 ray=eye+a*(centre+away*tan(start+frequency*angle));
  accum+=shadow(ray);
 }
 return lampColor*accum*flash.x*flash.y*(angle/away)/float(count)*(.136+.29*shift*shift*shift);
}
// Depth-aware sampling of the round aperture, with a second ring for
// foreground spill. A bounded blur radius keeps the point spread stable.
vec3 bokeh(vec2 uv,vec3 centre,float z,float radius,float grain,vec2 shape){
 float R=abs(radius);
 if(quality>=2||glass.y<.0001)return centre;
 bool nearBlur=R>=stepUV.y*1.193;
 float count=quality==0?(nearBlur?25.:7.):(nearBlur?13.:4.);
 float stepAngle=2.3999632;
 float angle=grain*1.661;
 vec2 axis=vec2(cos(angle),sin(angle));
 mat2 spin=mat2(cos(stepAngle),sin(stepAngle),-sin(stepAngle),cos(stepAngle));
 float scale=max(.0068,R);
 float sum=1.;
 vec3 rgb=centre;
 for(int i=0;i<25;i++){
  if(float(i)>=count)break;
  axis=spin*axis;
  float r=sqrt((float(i)+.31)/count);
  vec2 q=uv+axis*(r*scale)*shape;
  float depth=eDepth(q);
  float coc=calcCoc(depth);
  float nearCast=sat((-coc/scale-r)*6.+1.)*sat((z-depth)/(.051*z));
  float same=sat((R/scale-r)*8.+.61)*sat(2.-abs(coc-radius)/(.002+R*.66));
  float weight=max(nearCast,same);
  if(weight<.001)continue;
  vec3 col=texture(source,q).rgb;
  vec3 color=clamp(col,0.,12.);
  float luminance=dot(color,vec3(.299,.586,.114));
  weight*=1.+.84*smoothstep(.226,2.1,luminance);
  sum+=weight;rgb+=color*weight;
 }
 return rgb/sum;
}
float ao(vec2 uv,float z){
 if(aoEnabled==0)return 1.;
 float v=0.,w=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  vec4 s=texture(occlusion,uv+vec2(float(i),float(j))*1.58*stepUV);
  float weight=clamp(1.-8.*abs(1.-s.g*z/.03602),.0196,1.);
  v+=weight*s.r;w+=weight;
 }
 return pow(sat(v/w),1.91);
}
float dust(vec2 q,float t,float layer){
 q*=vec2(51.,42.)*layer;
 q.y-=t*(.911+layer*1.047);
 q.x+=sin(t*.917+q.y*.24)*.71;
 vec2 cell=floor(q);
 float r=hash(cell);
 vec2 p=fract(q)-vec2(.23+hash(cell+3.)*.54,.217+.566*hash(cell+17.));
 p.y*=.72;
 return step(.904,r)*(1.-smoothstep(.0002,.008,dot(p,p)))*r;
}
void main(){
 float time=knobs.x;
 vec2 shape=vec2(stepUV.x/stepUV.y,1.);
 vec2 q=(t-.5)*2./shape;
 float radius=length(q);
 float r2=radius*radius;
 float grain=hash(gl_FragCoord.xy+mod(floor(time*24.),97.));
 vec2 p=q*(1.+(r2-.91)*glass.z*.294);
 float tide=grade.y;
 p+=tide*.0027*sin(vec2(p.y,p.x)*vec2(37.6,7.2)+time*vec2(1.91,1.97));
 float R=glass.w;
 float gate=1.-smoothstep(R-.027-.039*glass.z,R+.007,radius);
 float iris=1.-smoothstep(R-.121,R,radius);
 if(gate<.0001){frag=vec4(0.,0.,0.,1.);return;}
 vec2 uv=clamp(p*.5*shape+.5,vec2(.0),vec2(1.));
 float z=eDepth(uv);
 vec3 sharp=texture(source,uv).rgb;
 float blur=calcCoc(z);
 vec3 rgb=bokeh(uv,sharp,z,blur,grain,shape);
 vec2 ab=q*shape*(.000346+.00413*glass.z)*r2;
 float aberration=.41*(1.-smoothstep(.001,.016,abs(blur)));
 rgb.r=mix(rgb.r,texture(source,uv+ab).r,aberration);
 rgb.b=mix(rgb.b,texture(source,uv-ab).b,aberration);
 rgb*=ao(uv,z);
 vec3 flare=texture(bloom,uv).rgb;
 rgb+=flare*knobs.z;
 if(flash.w>.0001){
  vec3 ghost=texture(bloom,.5-(uv-.5)*.719).rgb;
  rgb+=vec3(.79,.15,.073)*flare*.19*flash.w+vec3(.063,.114,.182)*ghost*flash.w;
 }
 vec4 wp=inverseVP*vec4(uv*2.-1.,texture(sceneDepth,uv).r*2.-1.,1.);
 vec3 v=wp.xyz/wp.w-eye;
 rgb+=haze(uv,v,grain);
 if(tide>.001){
  float fog=fbm(5.*q+vec2(-time*.147,time*.067));
  float rays=fbm(vec2(q.x*9.731+q.y*4.184+sin(time*.51),q.y*1.747));
  float s=sat(.72+.471*q.y-.21*q.x);
  rgb=mix(rgb,rgb*vec3(.499,.877,.865),tide);
  rgb+=vec3(.047,.118,.146)*(s*s*fog*(.19+.727*rays)+.136)*tide;
  rgb+=vec3(.144,.214,.226)*tide*(dust(q,time,.63)+.421*dust(q,time,1.19));
 }
 float vignette=1.-.453*pow(sat(radius*.772),2.72);
 float brightness=knobs.y*mix(vignette,1.-.61*r2,glass.z);
 float sun=grade.x;
 vec3 warm=vec3(1.638,1.016,.47);
 vec3 ice=vec3(.593,1.024,1.28);
 rgb*=brightness*mix(vec3(1.),sun>.0?warm:ice,abs(sun));
 float y=dot(rgb,vec3(.261,.619,.12));
 rgb=mix(vec3(y),rgb,grade.z);
 rgb=film(rgb*vec3(1.039,.988,.98));
 rgb=pow(rgb,vec3(.458));
 rgb=mix(rgb,rgb*vec3(1.016,1.024,1.019),smoothstep(.186,.926,y));
 rgb=rgb*vec3(1.012,.989,.969)+vec3(.012,.018,.023)*(1.-rgb);
 float scratch=fbm(vec2(q.x*31.,q.y*21.));
 rgb*=1.+grade.w*(.14*scratch-.106)*r2;
 rgb+=grade.w*(1.-iris)*scratch*vec3(.118,.102,.083);
 rgb+=pow(1.-iris,1.349)*vec3(.107,.046,.014)*glass.z;
 rgb+=vec3(.291,.017,.021)*flash.z;
 rgb+=(grain-.5)*(.027+.014*grade.w);
 if(printFilm>.0){
  float frame=floor(24.*time);
  // A dragged scratch stays on a reel for many frames. Emulsion dirt and
  // hairs in the gate don't travel with the camera or the puppets.
  float gateX=hash(vec2(floor(frame/74.),.141));
  float mark=abs(t.x-.007*sin(time*3.21)-.003*t.y-gateX);
  float strength=.041+hash(vec2(frame,.7))*.09;
  float density=.4+noise(vec2(t.y*37.,frame));
  float scratch=(1.-smoothstep(.0001,.0011,mark))*strength*density;
  vec2 point=t*vec2(24.,18.)+hash(vec2(frame,4.394));
  vec2 cell=floor(point);
  vec2 w=fract(point)-.5;
  float panel=hash(cell+frame*7.143);
  float dust=(1.-smoothstep(.002,.014+.04*panel,length(w)))*smoothstep(.986,1.,panel);
  vec2 aperture=abs(t-.5)-vec2(.485,.482);
  float d=length(max(vec2(.0),aperture))+min(0.,max(aperture.x,aperture.y))-.016;
  rgb=mix(rgb,rgb*vec3(.968,.938,.874)+vec3(.026,.024,.041)+scratch-.33*dust+(grain-.5)*.036,printFilm);
  rgb*=1.-smoothstep(-.003,.003,d);
 }
 frag=vec4(rgb*knobs.w*gate,1.);
}`
