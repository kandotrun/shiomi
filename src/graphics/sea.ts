import { lineSea } from './lineSea.ts'
import { coveDistance } from './cove.ts'
import { cutwater, quayDistance, quayUniforms } from './quay.ts'
import { escarpment, gridFrame } from './reef.ts'
import { windPosts, fairway, surgeAmplitude } from './squall.ts'
// Sea space uses metres. Each end of a call sees the same water.
type Pile = readonly [x: number, z: number, radius: number]
type Wave = readonly [wavelength: number, amplitude: number, bearing: number, phase: number, steepness: number]
export const seaState: readonly Wave[] = [
  [11.812, 0.142, 2.007, 3.669, 0.78],
  [7.034, 0.089, 2.284, 1.802, 0.81],
  [5.147, 0.074, 1.89, 0.504, 0.908],
  [4.538, 0.042, -1.27, 1.189, 0.87],
  [3.981, 0.03, 2.739, 4.731, 0.89],
  [3.164, 0.046, 2.21, 2.105, 0.814],
  [2.397, 0.046, 1.583, 5.571, 0.913],
  [2.038, 0.023, 0.988, 3.863, 0.69],
  [1.746, 0.022, 2.207, 1.999, 0.814],
  [1.46, 0.02, -1.128, 5.88, 0.6],
  [1.317, 0.016, 2.73, 0.766, 0.761],
  [1.214, 0.018, 1.851, 5.916, 0.739],
  [1.095, 0.014, 1.48, 0.424, 0.824],
  [0.856, 0.01, 1.681, 1.446, 0.672],
  [0.787, 0.009, -0.795, 4.313, 0.847],
  [0.708, 0.008, 2.203, 0.96, 0.739],
  [0.617, 0.009, 1.931, 1.562, 0.606],
  [0.534, 0.006, 0.843, 5.34, 0.735],
  [0.477, 0.004, 2.911, 2.03, 0.733],
  [0.369, 0.005, 1.533, 1.17, 0.64],
  [0.327, 0.004, 2.33, 4.64, 0.67]
]
const fixed = (x: number): string => x.toFixed(8)
const waves = seaState.map(([length, a, b, phase, chop]) => {
  const k = (2 * Math.PI) / length
  const omega = Math.sqrt(9.81 * k * Math.tanh(k * 6.5))
  return `swell(s,q,t,vec2(${fixed(Math.sin(b))},${fixed(Math.cos(b))}),${fixed(k)},${fixed(omega)},${fixed(a)},${fixed(phase)},${fixed(chop)});`
})
const piers: Pile[] = [
  [3.003, 19.934, 0.171],
  [7.521, 19.934, 0.171],
  [-7.843, 17.128, 0.218],
  [-3.755, 17.128, 0.218]
]
for (const [x, z, w, d] of [
  [5.116, 12.73, 3.974, 5.519],
  [-5.811, 23.232, 3.68, 4.174],
  [-5.81, 11.499, 3.721, 3.044]
]) {
  for (const dx of [-1, 1])
    for (const dz of [-1, 1]) piers.push([x + dx * (w / 2 - 0.063), z + dz * (d / 2 - 0.197), 0.104])
}
export const piles: ReadonlyArray<Pile> = piers
const columns = piers.map(([x, z, r]) => `vec3(${fixed(x)},${fixed(z)},${fixed(r)})`)
const windColumns = windPosts.map(([x, z, r]) => 'vec3(' + fixed(x) + ',' + fixed(z) + ',' + fixed(r) + ')')
const harbor = `
uniform bool gale,reef;
${lineSea}
${quayUniforms}
${escarpment}
const int pierCount=${windPosts.length};
const vec3 dolphins[pierCount]=vec3[pierCount](${windColumns.join(',')});
const int total=${piers.length};
const vec3 mooring[total]=vec3[total](${columns.join(',')});

struct Swell{
 vec3 move;
 vec3 dx;
 vec3 dz;
 vec3 velocity;
};
void swell(inout Swell s,vec2 q,float t,vec2 d,float k,float w,float a,float f,float qa){
 float phase=dot(q,d)*k-w*t+f;
 vec2 cs=vec2(cos(phase),sin(phase));
 s.move+=vec3(qa*d.x*cs.x,cs.y,qa*d.y*cs.x)*a;
 vec3 g=vec3(-qa*d.x*cs.y,cs.x,-qa*d.y*cs.y)*a;
 s.dx+=k*d.x*g;
 s.dz+=k*d.y*g;
 s.velocity-=g*w;
}
Swell surface(vec2 q,float t){
 Swell s=Swell(vec3(0.),vec3(1,0,0),vec3(0,0,1),vec3(0.));
 ${waves.slice(0, 12).join('\n ')}
 #if !SPRAY
 if(fine==1){
  ${waves.slice(12).join('\n  ')}
 }
 #endif
 if(gale){
   s.move*=${fixed(surgeAmplitude)};
   s.velocity*=${fixed(surgeAmplitude)};
   s.dx=mix(vec3(1,0,0),s.dx,${fixed(surgeAmplitude)});
   s.dz=mix(vec3(0,0,1),s.dz,${fixed(surgeAmplitude)});
 }
 return s;
}
`
export const oceanVS = `#version 300 es
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,.0,1.);
}`
export const oceanFS = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform int fine;
uniform bool nightQuay,floodedStreet;
uniform float t,dt;
uniform sampler2D history;
in vec2 uv;
layout(location=0) out vec4 displace;
layout(location=1) out vec4 shape;
#define SPRAY 0
${harbor}
// Return distance to the closest obstruction and its outward vector.
vec3 boxWake(vec2 q,vec2 size){
 vec2 r=max(abs(q)-size,vec2(0.))*sign(q);
 float d=length(r);
 return vec3(d,r/max(.001,d));
}
${coveDistance}
vec3 lanternShore(vec2 p){
 vec2 q=vec2(abs(p.x),p.y);
 vec3 m=boxWake(q-vec2(.0,6.0),vec2(6.11,6.023));
 vec3 h=boxWake(q-vec2(.0,40.445),vec2(6.147,7.336));
 if(h.x<m.x)m=h;
 vec2 xy=q-vec2(6.471,26.32);
 float d=length(xy);
 if(d-.14<m.x)m=vec3(d-.14,xy/max(.001,d));
 if(q.y>17.&&q.y<32.){
  vec2 pts[4]=vec2[4](vec2(4.78,p.x<.0?22.174:20.457),vec2(4.78,24.331),vec2(4.78,27.174),vec2(4.78,29.193));
  for(int i=0;i<4;i++){
   vec2 v=q-pts[i];
   v.x-=sign(v.x)*(i==0?1.242:1.066);
   float r=length(v);
   if(r-.137<m.x)m=vec3(r-.137,v/max(.001,r));
  }
 }
 m.y*=sign(p.x);
 return m;
}

${quayDistance}
vec3 westJetty(vec2 p){
 vec3 nearest=boxWake(p-vec2(0.,3.8),vec2(11.72,3.8));
 vec3 by=boxWake(p-vec2(5.848,43.136),vec2(4.328,4.693));
 if(by.x<nearest.x)nearest=by;
 by=boxWake(p-vec2(-6.31,43.136),vec2(3.69,4.693));
 if(by.x<nearest.x)nearest=by;
 // Rounded flare at the bow. Sample the same horizontal displacement as
 // the boat; the bright fringe must stay at the hull, even during a roll.
 vec2 pos=p-vec2(${fixed(fairway.ship[0])}+.102*sin(.526*t-.32),${fixed(fairway.ship[1])}+.135*cos(.814*t-.714));
 float z=clamp((2.35-pos.y)*.104,0.,1.);
 float b=abs(pos.x)-1.86+max(.0,2.25*pow(z,3.91));
 float stern=pos.y-6.462;
 float bow=-7.18-pos.y;
 float dx=max(b,max(stern,bow));
 if(dx<nearest.x)nearest=vec3(dx,dx==b?normalize(vec2(sign(pos.x)+.0001,-.902*z*z*z)):vec2(.0,dx==bow?-1.:1.));
 for(int i=0;i<pierCount;i++){
  vec3 post=dolphins[i];
  vec2 delta=p-post.xy;
  float r=length(delta);
  if(r-post.z<nearest.x)nearest=vec3(r-post.z,delta/max(r,.001));
 }
 return nearest;
}
vec3 clearance(vec2 p){
 vec3 m=vec3(p.y-10.,0.,1.);
 vec2 q=p-vec2(5.252,19.931);
 vec2 by=max(vec2(0.),abs(q)-vec2(1.767,2.201))*sign(q);
 float edge=length(by);
 if(edge<m.x)m=vec3(edge,by/max(.001,edge));
 float bow=max(0.,abs(p.x)-8.364);
 float cut=27.731+.091*bow*bow-p.y;
 if(abs(cut)<abs(m.x))m=vec3(abs(cut),normalize(vec2(.182*sign(p.x)*bow,-1.))*sign(cut));
 for(int k=0;k<total;k++){
  vec3 post=mooring[k];vec2 delta=p-post.xy;
  float r=length(delta);
  if(r-post.z<m.x)m=vec3(r-post.z,delta/max(r,.001));
 }
 return m;
}
void main(){
 float width=reef?oceanFrame.z:60.;
 vec2 q=(uv-.5)*width+(reef?oceanFrame.xy:vec2(.0,27.));
 Swell s=surface(q,t);
 vec3 coast;
 if(choir)coast=edge46(q+s.move.xz);
 else if(floodedStreet){
   const float shelter=.248;
   s.move*=shelter;s.velocity*=shelter;
   s.dx=mix(vec3(1,0,0),s.dx,shelter);s.dz=mix(vec3(0,0,1),s.dz,shelter);
   coast=streetEdge(q+s.move.xz);
   if(fine==1)streetRipples(s,q,t);
 }else if(nightQuay){
  s.move*=.739;s.velocity*=.739;
  s.dx=mix(vec3(1,0,0),s.dx,.739);
  s.dz=mix(vec3(0,0,1),s.dz,.739);
  coast=lanternShore(q+s.move.xz);
 }else if(reef)coast=tidepool(q+s.move.xz);
 else if(waiting){
  vec2 local=q+s.move.xz*.5;
  float flood=smoothstep(-.219,.597,overwash.x);
  vec2 inRoom=waitingHull-abs(local-waitingCentre);
  float damp=1.-.727*flood*smoothstep(-.17,.337,min(inRoom.x,inRoom.y));
  s.move*=damp;s.velocity*=damp;
  s.dx=mix(vec3(1.,.0,.0),s.dx,damp);s.dz=mix(vec3(.0,.0,1.),s.dz,damp);
  if(flood>.999)coast=wallWake(local);
  else{
   coast=terminalDistance(q+s.move.xz);
   if(flood>.0)coast=mix(coast,wallWake(local),flood);
  }
 }
 else if(gale)coast=westJetty(q+s.move.xz);
 else coast=clearance(q+s.move.xz);
 float nearWall=max(coast.x,0.);
 float bounce=exp(-1.966*nearWall);
 float inward=max(0.,dot(-coast.yz,s.velocity.xz));
 float surge=clamp(.44+s.move.y*1.8+.32*s.velocity.y+.51*inward,.0,1.49);
 if(floodedStreet)surge*=.191;
 float curl=nearWall*19.47-t*6.+s.move.y*3.56;
 float ring=bounce*surge*(.107+.027*sin(curl));
 s.move.y+=ring;
 vec2 gradient=bounce*surge*coast.yz*(.5257*cos(curl)-.21);
 s.dx.y+=gradient.x;
 s.dz.y+=gradient.y;
 vec3 n=cross(s.dz,s.dx);
 // Area contraction in the horizontal plane predicts the folding front.
 float J=n.y;
 n.y=max(.193,n.y);
 n=normalize(n);
 float breakage=(1.-smoothstep(.56,.843,J))*smoothstep(-.094,.193,s.move.y);
 float impact=exp(-4.12*nearWall)*clamp(surge*1.34+.28,.0,1.6);
 vec2 current=vec2(.264,-.114)+s.velocity.xz*.252+coast.yz*(max(.0,inward)*.711+.15)*bounce;
 vec2 pre=uv-current*(dt/width);
 float born=max(breakage*.99,impact);
 float old=texture(history,pre).a;
 float white=dt<0.?born:max(born,old*exp(-dt*(1.861-.354*bounce))-.061*dt);
 // Encoded for RGBA8 too. Normals use their horizontal projection.
 displace=vec4(.5+s.move*.64,min(1.,white));
 shape=vec4(.5+.5*n.xz,bounce,smoothstep(.911,1.492,surge)*bounce+.6*breakage);
}`

export const oceanFetch = `
uniform sampler2D wavesMap,wavesDir;
uniform bool reef,morning;
vec2 oceanUV(vec2 p){return reef?.5+(p-vec2(${gridFrame[0]}.,${gridFrame[1]}.))/${gridFrame[2]}.:.5+(p-vec2(.0,27.))/60.;}
float pastBreakwater(vec2 uv){
 vec2 d=abs(uv-.5);
 return reef||morning?smoothstep(.433,.499,max(d.x,d.y)):0.;
}
vec3 seaOffset(vec2 p){
 vec2 uv=oceanUV(p);
 return (textureLod(wavesMap,uv,.0).xyz-.5)*((1.-pastBreakwater(uv))/.64);
}
`
export const sprayVS = `#version 300 es
precision highp float;
uniform mat4 vp;
uniform vec3 eye,right;
uniform float clock,signZ,seaLevel;
out vec2 c;
out float alpha,glint;
#define SPRAY 1
${harbor}
float hash(float a){return fract(15.133*fract(a*.0667)*(a*.0471+7.613));}
void main(){
 int id=gl_InstanceID%total;
 vec3 post=choir?posts46[gl_InstanceID%count46]:waiting?fenders[gl_InstanceID%wharfJets]:reef?skerries[gl_InstanceID%rocks]:gale?dolphins[gl_InstanceID%pierCount]:mooring[id];
 float who=float(gl_InstanceID)+1.;
 float dice=hash(who*1.013);
 float span=.497+.261*hash(who+.126);
 float crest=waiting?smoothstep(-.117,.482,seaLevel):0.;
 float relative=1.;
 if(crest>.001){
  // Transfer the spray jets from the quay edges to wall strikes. A few
  // droplets cling to the moving figure as the suit comes out of the sea.
  if(dice<crest){
   if(overwash.w>.004&&mod(who,5.)<.5){
    post=vec3(overwash.yz,overwash.w+.042);
    relative=.54;
   }else{
    float rail=mod(who,4.);
    vec2 axis=rail<1.?vec2(0.,-1.):rail<2.?vec2(1.,0.):rail<3.?vec2(-1.,0.):vec2(0.,1.);
    vec2 unit=axis+vec2(-axis.y,axis.x)*(hash(who+.545)*2.-1.);
    post=vec3(waitingCentre+waitingHull*unit+axis*.14,.105);
    relative=.624;
   }
  }
 }
 float age=mod(clock+dice,span);
 float time=clock-age;
 float seed=who*1.775+floor((clock+dice)/span)*.282;
 float angle=6.2831*hash(seed+42.37);
 vec2 away=vec2(cos(angle),sin(angle));
 if(reef)post.z+=grit(post.xy+away*post.z)+.103;
 Swell s=surface(post.xy+away*post.z,time);
 float rising=max(0.,s.velocity.y);
 float against=max(0.,dot(-away,s.velocity.xz));
 float shove=clamp(.192+1.891*s.move.y+.676*rising+.701*against,0.,1.);
 float power=smoothstep(.357,.94,shove);
 float speed=(1.38+2.631*hash(seed+.721))*(.413+.625*power);
 vec2 v=away*(.192+1.368*hash(seed+.07))+.068*s.velocity.xz;
 vec2 p=post.xy+away*post.z+age*v+vec2(.809,-.436)*age*age;
 if(gale){v*=1.18;speed*=1.171;p+=age*age*vec2(.672,-.114);}
 speed*=relative;
 float h=seaLevel+s.move.y+.054+age*(speed-4.905*age);
 vec3 a=vec3(p.x*signZ,h,p.y*signZ);
 float distance=length(eye-a);
 vec3 trajectory=vec3((v.x+1.618*age)*signZ,speed-age*9.81,(v.y-.872*age)*signZ);
 vec3 across=normalize(cross(trajectory,eye-a)+right*.01);
 float size=(.0024+.0158*pow(hash(seed+6.761),3.))*(reef?1.493:1.);
 c=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
 vec3 tilt=trajectory*(.004+.38*size);
 a+=across*c.x*size+tilt*c.y;
 gl_Position=vp*vec4(a,1.);
 float falling=1.-smoothstep(.831,1.,age/span);
 alpha=power*falling*(.213+.756*dice)*(1.-smoothstep(11.1,reef?44.:24.,distance));
 glint=.23+1.91*hash(seed+5.472)*hash(seed+8.412);
}`
export const sprayFS = `#version 300 es
precision highp float;
in vec2 c;
in float alpha,glint;
out vec4 frag;
void main(){
 float d=dot(c,c);
 if(d>1.||alpha<.008)discard;
 vec2 r=c-vec2(-.26,.37);
 float y=.48+1.25*exp(-11.*dot(r,r));
 frag=vec4(vec3(.404,.618,.697)*y*glint*alpha*(1.-smoothstep(0.,1.,d)),1.);
}`

type GL = WebGL2RenderingContext
type SimulationProgram = { prog: WebGLProgram; u: Record<string, WebGLUniformLocation> }
type Field = { f: WebGLFramebuffer; move: WebGLTexture; normal: WebGLTexture }
function field(gl: GL, res: number, hdr: boolean): Field {
  const f = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, f)
  const t = gl.TEXTURE_2D
  function data(channel: number) {
    const tex = gl.createTexture()
    gl.bindTexture(t, tex)
    gl.texStorage2D(t, 1, hdr ? gl.RGBA16F : gl.RGBA8, res, res)
    gl.texParameteri(t, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(t, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, channel, t, tex, 0)
    return tex
  }
  const move = data(gl.COLOR_ATTACHMENT0),
    normal = data(gl.COLOR_ATTACHMENT1)
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1])
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('Sea field')
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  return { f, move, normal }
}
export class Breakwater {
  private front: Field
  private back: Field
  private clock = -Infinity
  private nightQuay = false
  private reef = false
  private choir = false
  private waiting = false
  private floodedStreet = false
  private raised: readonly number[] = []
  private level: number = cutwater.water
  private gale = false
  private readonly gl: GL
  private readonly program: SimulationProgram
  readonly res: number
  constructor(gl: GL, program: SimulationProgram, hdr: boolean, quality: number) {
    this.gl = gl
    this.program = program
    this.res = quality === 0 ? 896 : quality === 1 ? 576 : 304
    this.front = field(gl, this.res, hdr)
    this.back = field(gl, this.res, hdr)
  }
  release() {
    const gl = this.gl
    for (const f of [this.front, this.back]) {
      gl.deleteFramebuffer(f.f)
      gl.deleteTexture(f.move)
      gl.deleteTexture(f.normal)
    }
  }
  advance(
    t: number,
    nightQuay = false,
    gale = false,
    reef = false,
    waiting = false,
    surge: number[] = [cutwater.water, 0, 0, 0],
    floodedStreet = false,
    eaves: readonly [number, number, number, number] = [-2, -2, 1, -2],
    choir = false
  ): Field {
    const same =
      nightQuay === this.nightQuay &&
      gale === this.gale &&
      reef === this.reef &&
      waiting === this.waiting &&
      choir === this.choir &&
      floodedStreet === this.floodedStreet &&
      this.level === surge[0]
    if (this.clock === t && same && (!floodedStreet || eaves.every((v, i) => v === this.raised[i]))) return this.front
    const gl = this.gl,
      { prog, u } = this.program
    const dt = same ? t - this.clock : -1
    this.choir = choir
    this.waiting = waiting
    this.floodedStreet = floodedStreet
    this.raised = eaves
    this.level = surge[0]
    this.gale = gale
    this.reef = reef
    this.nightQuay = nightQuay
    gl.useProgram(prog)
    gl.bindVertexArray(null)
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.back.f)
    gl.disable(gl.DEPTH_TEST)
    gl.viewport(0, 0, this.res, this.res)
    gl.activeTexture(gl.TEXTURE8)
    gl.bindTexture(gl.TEXTURE_2D, this.front.move)
    gl.uniform1i(u.history, 8)
    gl.uniform4f(u.raised, ...eaves)
    gl.uniform1i(u.floodedStreet, floodedStreet ? 1 : 0)
    gl.uniform1i(u.nightQuay, nightQuay ? 1 : 0)
    gl.uniform1i(u.gale, gale ? 1 : 0)
    gl.uniform1i(u.reef, reef ? 1 : 0)
    gl.uniform1i(u.choir, choir ? 1 : 0)
    gl.uniform1i(u.waiting, waiting ? 1 : 0)
    gl.uniform4fv(u.overwash, surge)
    gl.uniform1f(u.dt, dt > 0 && dt < 0.21 ? dt : -1)
    gl.uniform1f(u.t, t)
    gl.uniform1i(u.fine, this.res > 480 ? 1 : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.enable(gl.DEPTH_TEST)
    this.clock = t
    const ready = this.back
    this.back = this.front
    this.front = ready
    return ready
  }
}
// Uncompressed short waves overlap the resolved spectral field. Keep
// their gradients below the sampling limit when looking at a grazing angle.
export const surfaceOptics = `
vec2 shortWaves(vec2 q,float t,float foot){
 vec2 a=q+vec2(1.13,.963)*noise(q*1.714+t*.24)*.096;
 vec2 b=vec2(.68*a.x+.73*a.y,.73*a.x-.68*a.y);
 vec3 k=vec3(dot(a,vec2(35.21,-12.96)),dot(a,vec2(20.13,25.31)),dot(a,vec2(48.13,17.52)));
 vec3 c=cos(k-t*vec3(18.98,17.8,22.31)+3.4*noise(a*2.13));
 vec2 slope=vec2(dot(c,vec3(.68,.28,.48)),dot(c,vec3(-.33,.38,.17)))*.076;
 float coarse=1.-smoothstep(.025,.156,foot);
 float small=1.-smoothstep(.008,.069,foot);
 vec2 micro=vec2(noise(b*28.74+vec2(.0,t*3.9)),noise(b*32.8-t*3.331))-.5;
 vec2 fine=vec2(cos(a.x*138.+b.y*98.-t*41.),sin(a.y*178.+b.x*127.-t*37.4));
 return slope*coarse+.239*micro*small+.027*fine*(1.-smoothstep(.002,.021,foot));
}
float footRipple(float r,vec4 strike){
 float age=strike.z;
 float x=r-age*1.117;
 float front=exp(-x*x*178.);
 float tail=exp(-105.*(x+.089)*(x+.089));
 float envelope=(1.-smoothstep(.049,.806,age))*smoothstep(.012,.071,age);
 return strike.w*envelope*(front*sin(x*64.)+.381*tail*sin((x+.091)*83.));
}
vec2 rainRings(vec2 q,float time,float foot){
 vec2 vec=vec2(0.);
 for(int i=0;i<2;i++){
  float j=float(i);
  vec2 cell=q*(3.911+j*.653)+6.713*j;
  vec2 grid=floor(cell);
  float d=hash(grid+93.017);
  float age=fract(d+time*(1.47+1.121*j));
  vec2 p=fract(cell)-.5+(vec2(d,hash(grid))-.5)*.324;
  float dist=length(p);
  float ring=dist-age*.461;
  float crest=cos(ring*81.4);
  float amplitude=exp(-ring*ring*519.)*smoothstep(.0,.129,age)*(1.-smoothstep(.16,.721,age));
  vec+=p/max(.008,dist)*crest*amplitude;
 }
 return vec*(1.-smoothstep(.004,.023,foot));
}
// Cell lifetime and wall thickness vary. Advection is in the field,
// finer detail is evaluated on the moving parcel to avoid skating.
float aeration(vec2 p,float foot){
 vec2 a=floor(p);
 vec2 f=fract(p)-.5;
 vec2 o=vec2(hash(a+.1725),hash(a+17.63))-.5;
 float r=hash(a+41.05);
 f+=vec2(.037*sin(13.*f.y+r),.069*cos(f.x*12.19))*r;
 float size=.042+.326*r*r+.043*o.y;
 float d=length(f+o*(.47-size));
 float edge=smoothstep(-.036-foot,.014+foot,d-size*.87);
 float rim=1.-smoothstep(.037,.116+foot,abs(d-size));
 return .62*(edge-.537)+rim*.27;
}
float whitewater(vec2 q,float time,float foot,vec4 height,vec4 detail){
 float layer=height.a;
 vec2 current=vec2(.271,-.128);
 vec2 xy=q-current*time;
 vec2 delta=vec2(noise(xy*1.216+.121*time),noise(xy*1.741-.162*time));
 vec2 p=xy+delta*.26;
 p+=.043*vec2(noise(p*6.93-time*.23),noise(p*8.81+time*.37));
 vec2 wake=p*vec2(3.762,6.493);
 float m=noise(wake)*.53+noise(wake*1.933+.219*time)*.29+noise(wake*4.424-.257*time)*.18;
 float sharp=1.-smoothstep(.022,.113,foot);
 float granules=noise(p*69.17)*.5+noise(p*93.41)*.5-.5;
 vec2 parcels=p+vec2(.011*noise(p*11.),.029*noise(p*18.));
 float cells=aeration(parcels*16.41,foot*1.91)*sharp;
 cells+=.79*aeration((parcels+.026*delta)*34.1,foot*3.43)*(1.-smoothstep(.007,.029,foot));
 float crush=(noise(p*11.71)+noise((delta+p)*22.349)*.547-.756);
 float hole=smoothstep(.486,.661,m+.246*crush+.191*cells);
 float porous=.68+cells*.668+.517*granules*sharp+.164*hole;
 float edge=smoothstep(.421,.751,m+.371*(layer-.473)+.043*detail.w+.291*cells+.319*crush);
 float net=abs(m-.369+crush*.179);
 float lacy=(1.-smoothstep(.012,.096,net))*smoothstep(.083,.391,layer);
 float cover=smoothstep(.065,.642,layer)*(.878*edge+.094*layer)+.437*lacy;
 cover+=detail.b*.111+detail.w*.042*sharp;
 return sat(cover*porous);
}
`
