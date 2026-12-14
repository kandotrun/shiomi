// A relief glass partition. Near and far objects in the booth have different
// parallax and penumbra widths. Use the same tick for the hand and its shadow.
export const switchRoom56 = `
uniform vec4 booth56;
float rod56(vec2 p,vec2 a,vec2 b) {
 vec2 ap=p-a,ab=b-a;
 return length(ap-ab*clamp(dot(ap,ab)/dot(ab,ab),.0,1.));
}
float oval56(vec2 q,vec2 a,vec2 r) {
 vec2 x=(q-a)/r;
 return (length(x)-1.)*min(r.x,r.y);
}
vec3 relief56(vec3 pos,vec3 eyeDir,vec3 reflection,float t){
 vec2 s=vec2(pos.z-3.548,pos.y-1.694);
 vec2 tex=s*vec2(65.,103.);
 vec2 pix=fwidth(tex);
 float resolve=1.-smoothstep(.32,1.18,max(pix.x,pix.y));
 vec2 coarse=vec2(noise(tex*.21),noise(7.48+tex.yx*.22))-.5;
 vec2 glass=(vec2(noise(tex),noise(tex.yx+23.1))-.5);
 vec2 pits=sin(6.283185*tex+coarse*2.14);
 vec2 dirt=coarse*.024+resolve*(glass*.037+pits*.006);
 float glint=resolve*(.142*glass.x-.093*glass.y+.022*pits.x+.074*pits.y);
 // The operator faces the microphone. Her head comes forward when she
 // speaks and a crumpled script moves with her hand.
 vec2 deeper=-eyeDir.zy/max(.594,-eyeDir.x);
 vec2 behind=s+dirt+deeper*.212;
 vec2 q=behind+vec2(.192,.201);
 float breath=.009*cos(t*1.51);
 float turn=-.036+.033*sin(t*.626)+.016*cos(t*.306)+booth56.z*.034;
 vec2 head=q-vec2(turn+.02*sin(t*1.72),.076+breath+.017*cos(t*.948)-booth56.z*.046);
 float face=oval56(head,vec2(-.013,.008),vec2(.135,.154));
 face=min(face,oval56(head,vec2(.058,-.042),vec2(.065,.092)));
 face=min(face,rod56(head,vec2(.109,.029),vec2(.142,-.011))-.0106);
 face=min(face,oval56(head,vec2(-.142,-.024),vec2(.061,.067)));
 face=min(face,rod56(head,vec2(-.125,.042),vec2(-.142,-.132))-.037);
 float neck=rod56(q,vec2(turn-.051,.008),vec2(-.064,-.132))-.066;
 float jacket=oval56(q,vec2(-.054,-.308-breath),vec2(.234,.238));
 jacket=min(jacket,rod56(q,vec2(.083,-.172-breath),vec2(.151,-.326))-.077);
 float hand=rod56(q,vec2(.132,-.352),vec2(.339,-.242-.012*cos(t*1.14)))-.043;
 float shade=1.-smoothstep(-.012,.026,min(min(face,neck),min(jacket,hand)));
 vec2 near=s+deeper*.11+dirt*.66;
 vec2 f=near+vec2(.192,.201);
 vec2 script=f-vec2(.351,.015*sin(t*.911)-.142);
 script=mat2(.953,-.303,.303,.953)*script;
 float page=1.-smoothstep(-.01,.019,max(abs(script.x)-.058,abs(script.y)-.128));
 float wire=rod56(f,vec2(.559,-.446),vec2(.497,-.127));
 wire=min(wire,rod56(f,vec2(.497,-.127),vec2(.323,.011)));
 float mic=min(rod56(f,vec2(.262,-.003),vec2(.37,.021))-.041,wire-.011);
 float boom=1.-smoothstep(-.006,.011,mic);
 vec2 far=s+dirt*1.26+deeper*.367;
 float lamp=exp(-2.61*length((far-vec2(.297,.128))*vec2(1.,.821)));
 vec2 fraction=fract(far*vec2(3.21,1.117)+vec2(.053,-.271))-.5;
 float shelf=max(1.-smoothstep(.0,.13,abs(fraction.x)),1.-smoothstep(.0,.088,abs(fraction.y)));
 float shadow=clamp(.819*shade+.486*page+.829*boom,.0,.934);
 vec3 day=mix(vec3(.136,.109,.068),vec3(2.287,1.126,.368),lamp);
 day*=1.-.223*shelf;
 day=mix(day,vec3(.033,.029,.026),shadow);
 day+=vec3(1.,.138,.033)*booth56.z*.29*exp(-7.*abs(s.y-.581));
 return day*(.963+glint+.071*coarse.y)+min(vec3(.22),reflection*.137)+.012;
}
float aperture56(vec3 pos) {
 // Register the light on the *back* of the dial, including the minute
 // hand's counterweight. Angular penumbra widens with distance.
 float travel=max(.0,7.234-pos.z);
 vec2 d=pos.xy-vec2(-.407,2.27)+vec2(-.259,.425)*travel;
 float r=length(d),w=.006+travel*.0094;
 float aperture=1.-smoothstep(1.917-w,1.917+w,r);
 float edge=min(abs(r-1.66)-.016,abs(r-1.26)-.011);
 edge=min(edge,abs(r-.612)-.013);
 vec2 wheel=vec2(abs(d.x),d.y);
 float hand=rod56(d,vec2(.0),vec2(-.164,1.59))-.051;
 hand=min(hand,rod56(d,vec2(.0),vec2(.008,-1.22))-.063);
 vec2 v=vec2(sin(booth56.y),cos(booth56.y));
 float sweep=rod56(d,-v*.532,v*1.723)-.021;
 float ring=abs(length(d+v*.517)-.123)-.026;
 float spoke=min(abs(d.y),abs(wheel.x*.866-abs(d.y)*.5))-.014;
 float spokeShadow=smoothstep(-w,w,min(edge,spoke));
 float notch=abs(sin(6.*atan(d.x,d.y+.00001)))*.242;
 float hourShadow=smoothstep(-w,w,max(abs(r-1.456)-.139,notch-.041));
 float secondsShadow=smoothstep(-w,w,min(sweep,ring));
 float inner=smoothstep(.267-w,.267+w,r);
 float handsShadow=smoothstep(-w,w,hand);
 float shaded=spokeShadow*hourShadow*secondsShadow*handsShadow*inner;
 // The fold-down board, table and two side posts occlude the beam in the aisle.
 float h=5.582-pos.z;
 vec2 table=pos.xy+vec2(-.259,.425)*h;
 float castWall=max(abs(table.x+.584)-1.38,abs(table.y-.526)-.426);
 float tower=max(abs(table.x+.584)-.546,abs(table.y-1.094)-.34);
 float tableShadow=mix(1.,smoothstep(-.121,.118,min(castWall,tower)),smoothstep(.056,.475,h));
 return tableShadow*shaded*aperture*smoothstep(.211,1.,travel);
}
vec3 pearl56(vec3 p,vec3 v,vec3 light){
 vec2 q=p.xy-vec2(-.407,2.27);
 vec2 skew=vec2(q.x+q.y*.16,q.y-q.x*.16);
 float stain=noise(skew*5.45)*.312+noise(skew*13.611)*.162+noise(skew*71.)*.067;
 float edge=smoothstep(1.32,1.952,length(q));
 float frost=1.035-stain+edge*.387;
 float grains=1.-smoothstep(.001,.028,length(fwidth(q)));
 float age=1.-.052*grains*noise(skew*327.);
 float dawn=length((q+vec2(1.081,-.924))*vec2(.681,.831));
 vec3 sky=mix(vec3(3.671,2.169,1.048),vec3(.86,.502,.241),smoothstep(.04,2.313,dawn));
 sky+=vec3(.142,.314,.422)*smoothstep(.062,1.821,q.y);
 float fres=pow(clamp(1.-abs(v.z),.0,1.),4.);
 return sky*age*mix(1.,.617,edge)*frost+min(vec3(.334),light*.418)+.092*fres;
}
`
