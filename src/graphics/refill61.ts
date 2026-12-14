// Centimetre-scale effects for the two 200 ml bottles. U carries
// circumference and height in metres even at the rolled glass neck.
// Keep the tiny moving beads out of the temporal history of the set.
export const sunlight61 = `
// A stratified column of rising bubbles, resolved against the projected
// footprint. Vertical coordinates wrap continuously for a travelling lens.
float fizz61(vec2 arc, float t, float mm, float rate, float m) {
 float lane=floor(arc.x);
 float r=hash(vec2(31.792+lane,m));
 float x=arc.x+.027*sin(t*7.9+r*103.81+arc.y*1.27);
 float y=arc.y-rate*(.23+r*r*.84)*t;
 vec2 square=vec2(lane,floor(y));
 vec2 centre=vec2(.18+.64*hash(square+m),.17+.66*hash(square+91.9));
 float rad=.054+.089*hash(square+152.);
 vec2 q=vec2(x,y)-square-centre;
 float edge=length(q)-rad;
 float bead=1.-smoothstep(-mm,.001+mm,edge);
 float spark=1.-smoothstep(0.,rad*.48+mm,length(q+rad*vec2(.2,.49)));
 float ring=1.-smoothstep(.0,.039+mm,abs(edge));
 return (1.-smoothstep(.077,.299,mm))*(.49*ring+spark*1.327-bead*.386);
}
vec4 soda61(int style,vec3 N0,vec3 V,vec3 pos,vec2 arc,float time,float mm,float aa,vec3 tint) {
 float h=arc.y;
 float angle=max(0.,dot(N0,V));
 float F=.041+.958*pow5(1.-angle);
 float mullion=sin(arc.x*805.+.061*sin(78.*h)+arc.x*102.);
 vec3 normal=normalize(N0+vec3(.0024*mullion,.0021*sin(491.*h),.0027*mullion));
 vec3 r=reflect(-V,normal);
 vec2 W=vec2((r.x+.41*r.z),r.y)/max(.153,.911*r.z-.413*r.x);
 float pixel=min(.477,.005+1.021*aa);
 float pane=smoothstep(-.17,-.05,r.z)*(1.-smoothstep(.531-pixel,.538+pixel,abs(W.y-.263)))*(1.-smoothstep(.923-pixel,.948+pixel,abs(W.x)));
 float rail=smoothstep(.024,.04+pixel,abs(W.y-.36))*smoothstep(.016,.023+pixel,abs(fract(W.x*2.61+.5)-.5)*.382);
 float point=pow(sat(dot(r,normalize(vec3(-.713,.349,-.71)))),223.);
 float point2=pow(sat(dot(r,normalize(vec3(.271,.489,-.77)))),78.);
 vec3 warm=vec3(1.61,.949,.469)*point+vec3(.363,.523,.981)*point2;
 vec3 glint=vec3(1.,.881,.738)*pane*(.157+rail*1.644);
 float horizon=smoothstep(.114,.46,r.y);
 float nick=smoothstep(.411,.91,sin(h*1639.+2.29))*smoothstep(.183,.191,h);
 vec3 dome=vec3(.294,.417,.471)*horizon +vec3(.092,.054,.028)*(1.-horizon);
 if(style==77){
   // Path length through the cylinder contracts towards its silhouette.
   float reach=angle*2.05+.122;
   vec3 amber=mix(vec3(1.077,.176,.005),vec3(.792,.086,.004),smoothstep(.0,.236,h));
   float thin=exp(-5.1*reach)+.3*pow(1.-angle,2.);
   float light=pow(sat(dot(normal,normalize(vec3(-.581,.872,.235)))),.9);
   float sub=.178+.428*light+.101*noise(arc*vec2(178.,6.));
   float back=smoothstep(.081,.174,h);
   float bottom=1.-smoothstep(.007,.023,h);
   float crown=smoothstep(.952,.988,h/tint.r);
   float rim=1.-smoothstep(.00018,.00076+mm,tint.r-h);
   float fine=fizz61(arc*244.23,time,mm*244.23,6.71,17.43);
   float coarse=fizz61((arc+.013)*110.12,time,mm*110.12,4.29,14.67);
   float fizz=(.141*fine+.347*coarse)*smoothstep(.013,.024,h);
   vec3 liquid=amber*(sub+thin*.56+.246*back-.221*bottom);
   liquid+=vec3(1.02,.471,.064)*(crown*.36+rim*.377);
   liquid+=vec3(1.,.519,.136)*(fizz+.011*pow(abs(sin(h*421.+.25)),2.));
   liquid+=dome*.126+glint*.072+warm*.31;
   return vec4(max(vec3(.017,.008,.005),liquid)*(.674+.326*smoothstep(.007,.017,h)),1.);
 }
 float edge=1.-smoothstep(.09,.408,angle);
 vec3 shiny=glint+warm*5.4;
 float glimmer=dot(shiny,vec3(.215,.711,.074));
 if(style==79){
   // Pearls on the outside of the glass bend the transom upside down.
   float bead=pow(sat(dot(r,normalize(vec3(-.671,-.209,.66)))),6.67);
   return vec4(.125*tint+.55*dome+vec3(1.26,1.022,.836)*(2.4*bead+.41*F)+shiny*.825,clamp(.374+.388*F+.47*bead+.162*glimmer,.1,.941));
 }
 float sea=smoothstep(.16,.94,-V.z);
 float coast=r.y+.036*sin(9.74*r.x)+.051*sin(2.612*r.x);
 float white=1.-smoothstep(.133,.203+pixel,abs(coast-.535));
 float ledge=1.-smoothstep(.034,.114+pixel,abs(coast+.069));
 float sun=1.-smoothstep(.001,.024+.34*pixel,abs(r.x+.723));
 float skyglow=.123+.473*horizon+.089*white+.226*sun;
 float bands=.051+.341*nick+(1.-smoothstep(.005,.011,h));
 vec3 rim=mix(vec3(.211,.419,.398),vec3(.334,.461,.421),horizon);
 vec3 outL=.13*dome+rim*(.156+.663*F+.222*bands)+(.211+.428*F)*shiny;
 vec3 quay=vec3(.311,.506,.611)*skyglow+vec3(1.38,.819,.543)*(.186*white+sun*.641)+warm;
 quay=mix(quay,vec3(.032,.051,.049),sat(ledge*.69+.479*(1.-horizon)));
 float gl=pow(1.-sat(angle),2.);
 vec3 wall=mix(quay,.23*vec3(.166,.268,.223),gl);
 wall+=vec3(1.,.812,.637)*pow(sat(dot(r,normalize(vec3(.243,.119,.970)))),96.)*1.946;
 outL=mix(outL,wall,sea);
 return vec4(outL,clamp(.113+F*.813+.208*edge+.344*glimmer+.55*bands+sea*(.151+.226*white+.169*ledge+.22*sun),.074,.967));
}
`
