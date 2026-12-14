// An isolated volume of still water. Trace a refracted ray against the
// pre-water depth field. Keep depth intact for the focus pull past the rim.
// Measurements inside this function are metres, even in the oversize bath.
export const tubOptics = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 t;
out vec4 result;
uniform sampler2D room,zMap,bright;
uniform mat4 vp,inv;
uniform vec3 camera;
uniform vec4 basin,edge,dropA,dropB;
uniform vec3 watch;
uniform float clock;
uniform int reflecting;
float sat(float x){return clamp(x,0.,1.);}
vec3 scene(vec2 q,float z){
 vec4 p=inv*vec4(q*2.-1.,z*2.-1.,1.);
 return p.xyz/p.w;
}
float rand(vec2 q){
 vec3 n=fract(q.xyx*vec3(.1031,.11369,.13787));
 n+=dot(n,n.yzx+19.19);
 return fract((n.x+n.y)*n.z);
}
float noise(vec2 q){
 vec2 a=floor(q),f=fract(q);f=f*f*(3.-2.*f);
 return mix(mix(rand(a),rand(a+vec2(1.,0.)),f.x),mix(rand(a+vec2(0.,1.)),rand(a+vec2(1.,1.)),f.x),f.y);
}
float rim(vec2 p){
 vec2 h=abs(p)-edge.xy+edge.z;
 return min(max(h.x,h.y),0.)+length(max(h,vec2(0.)))-edge.z;
}
// A circular packet disperses as it reaches the wall. Slope is the
// derivative of the displaced surface, not an independent texture.
vec3 ring(vec2 p,vec4 drop){
 float a=drop.z;
 vec2 delta=p-drop.xy;
 float r=max(.0001,length(delta)),f=r-a*.395;
 float g=.013+.015*max(0.,a);
 float w=.00186*drop.w*smoothstep(.0,.089,a)*exp(-min(47.,abs(a)*2.54+f*f/g));
 float phase=113.*f+4.79*a;
 float y=w*sin(phase);
 return vec3(delta/r*(w*113.*cos(phase)-y*2.*f/g),y);
}
vec3 lift(vec2 p){
 vec3 m=ring(p,dropA)+ring(p,dropB);
 vec2 d=p-watch.xy;
 float r=max(length(d),.0004),q=131.*r-6.39*clock;
 float a=.000651*watch.z*exp(-r*9.1);
 m+=vec3(d/r*a*(131.*cos(q)-9.1*sin(q)),a*sin(q));
 vec2 ph=p*vec2(27.3,36.4)+vec2(clock*1.67,-clock*2.375);
 m+=.00038*vec3(vec2(27.3,36.4)*cos(ph),sin(ph.x)+sin(ph.y));
 // Two short capillary trains move over the lip after the bulk wave.
 // Heights and gradients stay in the same units as the spreading ring.
 vec2 c1=vec2(195.4,-261.7),c2=vec2(341.2,190.3);
 float a1=dot(p,c1)+clock*4.226+.64*sin(ph.x);
 float a2=dot(p,c2)+clock*5.313+.49*cos(ph.y);
 m+=.000047*vec3((c1+vec2(17.472*cos(ph.x),0.))*cos(a1),sin(a1));
 m+=.000033*vec3((c2-vec2(0.,17.836*sin(ph.y)))*cos(a2),sin(a2));
 return m;
}
float foam(vec2 p,float rate,float strength,float px){
 p*=rate;
 vec2 cell=floor(p);
 vec2 hash=vec2(rand(cell),rand(cell+vec2(.35,7.)));
 float r=mix(.095,.401,rand(cell+4.)),f=length(fract(p)-.389-.217*hash);
 float k=abs(r-f);
 float sharp=1.-smoothstep(.011,.044+rate*px*.7,k);
 return smoothstep(.005,.291,strength)*(1.-smoothstep(.61,1.5,rate*px))*smoothstep(hash.x-.31,hash.x+.16,strength)*(.8*sharp+.07*(1.-step(r,f)));
}
void main(){
 float depth=texture(zMap,t).r;
 vec3 cam=(camera-basin.xyz)/basin.w;
 vec3 farHit=(scene(t,depth)-basin.xyz)/basin.w;
 bool top=cam.y>0.;
 if(!top&&rim(cam.xz)>0.)discard;
 if(top&&farHit.y>0.)discard;
 if(!top&&farHit.y<=.0){
  vec2 q=farHit.xz-.23*farHit.y;
  q+=.017*sin(q.yx*33.+clock*.81);
  float beam=.053/(.084+abs(.48*sin(q.y*53.+clock)+.4*cos(q.x*42.-.61*clock)+.12));
  vec3 tr=exp(-length(cam-farHit)*vec3(1.824,.623,.451));
  result=vec4(mix(vec3(.037,.167,.171),texture(room,t).rgb*(1.+.92*beam),tr),1.);
  return;
 }
 vec3 v=normalize(farHit-cam);
 float d=-cam.y/v.y;
 // Do not let a grazing ray wrap onto the back of the surface.
 if(abs(v.y)<.000001||d<=0.)discard;
 vec3 p=cam+d*v;
 vec3 w=lift(p.xz);
 d+=w.z/v.y;
 p=cam+d*v;
 vec2 q=p.xz;
 float lip=-rim(q);
 if(lip<-.002)discard;
 float px=max(.00001,d*edge.w);
 vec2 db=abs(q)-edge.xy+edge.z;
 vec2 outDir=(db.x<0.&&db.y<0.?(db.x>db.y?vec2(1.,.0):vec2(.0,1.)):normalize(max(vec2(1e-5),db)))*sign(q);
 vec2 slope=lift(q).xy+outDir*.48*exp(-max(0.,lip)*271.);
 vec3 normal=normalize(vec3(-slope.x,1.,-slope.y))*(top?1.:-1.);
 float cosV=max(.0,-dot(normal,v));
 vec3 b=refract(v,normal,top?.75018:1.333);
 float fresnel=.02037+.97963*pow(1.-cosV,5.);
 if(dot(b,b)<.001){fresnel=1.;b=v;}
 // Binary refinement after the first depth crossing. Rays that run out of
 // the image fall back to the undistorted sample, never to the near lip.
 float start=.0,stop=.0,found=0.;
 vec2 source=t;
 float direct=max(0.,length(farHit-cam)-d),path=direct;
 for(int i=1;i<=19;i++){
  // A long first step used to jump from one side of an immersed
  // boot to the other. Spend seven of the samples in the first 5 cm
  // at normal scale, retaining the full diagonal for the far rim.
  float n=float(i);
  float a=n*(.000617+n*(.000174+n*.000124));
  vec3 at=p+b*a;
  vec4 x=vp*vec4(basin.xyz+at*basin.w,1.);
  vec3 uv=.5+.5*x.xyz/x.w;
  if(any(greaterThan(abs(uv.xy-.5),vec2(.4999))))break;
  float z=texture(zMap,uv.xy).r;
  if(z<uv.z){
   stop=a;
   vec3 check=(scene(uv.xy,z)-basin.xyz)/basin.w;
   if(top==(check.y<.0)&&length(check-at)<.011+2.65*(a-start)){
    source=uv.xy;
    found=1.;
   }
   break;
  }
  start=a;
 }
 if(found>.5){
  for(int j=0;j<6;j++){
   float a=(start+stop)*.5;
   vec4 u=vp*vec4(basin.xyz+(p+b*a)*basin.w,1.);
   vec3 uv=.5+.5*u.xyz/u.w;
   if(texture(zMap,uv.xy).r<uv.z){stop=a;source=uv.xy;}else start=a;
  }
  vec2 pad=min(source,1.-source);
  float gate=smoothstep(.0,.069,min(pad.x,pad.y));
  vec3 landing=(scene(source,texture(zMap,source).r)-basin.xyz)/basin.w;
  // At a foreground silhouette the depth may belong to the wall
  // behind the prop. Discard that crossing rather than stretch it.
  gate*=1.-smoothstep(.006+.033*stop,.021+.12*stop,length(landing-(p+b*stop)));
  path=mix(direct,stop,gate);source=mix(t,source,gate);
 }
 vec2 refr=clamp(source,vec2(.001),vec2(.999));
 vec3 through=texture(room,refr).rgb;
 float travel=top?min(1.12,path):min(.877,d);
 float deep=1.+1.55*smoothstep(3.,28.,basin.w)*(1.-smoothstep(.0,.235,abs(cam.y)));
 vec3 trans=exp(-vec3(2.359,.918,.848)*travel*deep);
 vec2 glass=(p+b*travel).xz;
 glass+=.018*sin(glass.yx*24.+clock*1.174);
 float pool=.37+.29*sin(56.*glass.x+clock)+.24*cos(73.*glass.y-1.831*clock);
 float caustic=.023/(.043+abs(pool-.443));
 through=through*trans*(1.+caustic*min(1.,travel*3.84))+vec3(.061,.177,.189)*(1.-trans);
 vec3 r=reflect(v,normal);
 vec4 m=vp*vec4((p+vec3(r.x,-r.y,r.z)*1.7)*basin.w+basin.xyz,1.);
 vec2 mirror=.5+.5*m.xy/m.w;
 vec3 reflected=reflecting==1?texture(bright,clamp(mirror,.003,.997)).rgb:vec3(.17,.298,.332);
 float bulb=pow(max(.0,dot(normalize(vec3(.44,1.294,.221)-p),r)),284.);
 float window=pow(max(.0,dot(normalize(vec3(-.24,.764,-.661)-p),r)),67.);
 reflected+=vec3(3.82,2.075,1.054)*bulb+vec3(.312,.593,.89)*window;
 float skim=1.-smoothstep(.0002,.0024,max(.0,direct*abs(v.y)));
 vec3 light=mix(through,reflected,top?.045+.943*fresnel:fresnel);
 light+=skim*vec3(.082,.105,.097)*(.37+.63*noise(174.*q+clock*.27));
 float width=.0032+.046*pow(noise(q*17.+.047*clock),2.);
 float packing=1.-smoothstep(.002,width,lip);
 packing+=watch.z*.48*(1.-smoothstep(.026,.062,length(q-watch.xy)));
 vec2 suds=q+.008*sin(q.yx*19.+.731*clock);
 float film=foam(suds,137.,packing,px)+foam(suds+1.29,239.,packing*.89,px);
 light+=vec3(.731,.809,.789)*(film*.413+.052*packing);
 result=vec4(max(vec3(0.),light),1.);
}
`
