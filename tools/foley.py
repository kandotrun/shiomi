"""Physical and acousmatic foley for the optical reels.

No media from other films or games. All the non-verbal sounds and the
score are synthesized here. Use a new fixed seed per reel so cuts can
be printed in any order. Separate stems in game preserve audio settings.
"""
from score import piano,space,chime,hz,drone,times,envelope,butter,S
import numpy as np
import soundfile as sf
import subprocess,sys
from math import pi as p
from scipy import signal
from pathlib import Path
import json
dest=Path('assets/sounds')
out=Path('.work/film');out.mkdir(exist_ok=True)
def low(a,f):return butter(a,f)
def high(a,f):return butter(a,f,'highpass')
def smooth(a,n=96):
 return signal.fftconvolve(a,signal.windows.hann(n)/(n*.5),'same')
def norm(a,k=1):return k*a/(.0000001+np.amax(np.abs(a)))
def unit(a,v=.5):
 level=np.sqrt(np.mean(a*a)+1e-10)
 return np.tanh(a*(v/level))
def rattle(t,F,cut=220):
 n=rng.standard_normal(len(t))
 f=signal.sosfilt(signal.butter(2,[F,F+cut],btype='bandpass',fs=S,output='sos'),n)
 return f/(np.sqrt(np.mean(f**2))+.00001)
def metal(f,k=1,life=1,hard=.54):
 t=times(life)
 a=0
 for i,ratio in enumerate([1,1.009,1.842,2.631,2.782,4.154,6.1483,7.537,9.6394,10.771]):
  freq=f*ratio*(1+r(-.001,.001))
  if freq>15410:continue
  a+=np.sin(2*p*t*freq+r(-.2,.2))*envelope(t,(6.637+i*.55)/life,980)*hard**(i*.43)
 a+=high(rng.standard_normal(len(t)),1723)*envelope(t,171,1003)*.321
 return norm(a,k)
def air(L,band=426,strength=.64):
 t=times(L);w=rng.standard_normal(len(t))
 x=low(w,band)
 x=high(x,53)
 pulse=low(rng.standard_normal(len(t)),4)
 a=(norm(x)*.819+norm(low(w,band*3.7))*.171)*(.827+.897*norm(pulse))
 return a*np.sin(p*t/L)**strength
def slap(x,delay=.177,atten=.41,count=4):
 y=np.zeros(len(x)+int(delay*S*count+1))
 for i in range(count+1):
  j=int(i*S*delay);y[j:j+len(x)]+=x*atten**i
  x=low(x,3214/(1+i))
 return y
def gear(L=.371):
 a=times(L)*0
 for i in range(17):
  x=i/17
  j=int((x**.746)*L*S)
  k=metal(r(570,1263),r(.26,.88),.068,.786)
  a[j:j+len(k)]+=k[:len(a)-j]
 return a
def clang(note,L=3.15):
 t=times(L);b=metal(note,.441,L)
 return b+.117*envelope(t,4/L,170)*np.sin(2*p*t*note*(1.011-.036*t/L))
def boom(L=3.1,f=53):
 t=times(L)
 a=np.sin(2*p*(f*t*.761+1.077*(1-np.exp(-t*43))+.084*np.sin(2*p*3.16*t)))
 b=np.sin(2*p*(f*1.219*t+t*np.exp(-t*7.74)*58))
 return (a*.519+.273*b)*envelope(t,6.18/L,142)+norm(low(rng.standard_normal(len(t)),373))*envelope(t,35,519)*.539
def breath(L=1.2,interior=True,inhale=True):
 t=times(L)
 period=t/L
 q=period if inhale else 1-period
 key=np.sin(p*(q**1.172))**.735
 n=rattle(t,370 if interior else 641,417)
 w=rattle(t,1672 if interior else 2250,1696)
 mod=norm(low(rng.standard_normal(len(t)),8))*.169+1+.014*np.sin(t*70)
 sound=.328*key*mod*((.636+.423*q)*n+(.313+.458*q**1.022)*w)
 sound+=.047*envelope(t,5.32,25)*np.sin(t*2*p*(114+t*3))
 if interior:sound=slap(sound,.018,.622,4)
 return norm(sound)
def beads(L=.9,N=37,deep=False):
 a=times(L+.32)*0
 for i in range(N):
  j=int(S*r(0,L))
  f=r(86,314) if deep else r(305,2281)
  t=times(.18);v=2*p*(f*(t+1.897*t*t))
  k=(np.sin(v)+.33*np.cos(2*v))*envelope(t,r(53,168),1567)
  a[j:j+len(k)]+=k*r(.056,.669)
 return norm(a)
def hush(L=2.4):
 t=times(L)
 return norm(np.sin(t*2*p*(26+52*(t/L)**3))*.37+low(rng.standard_normal(len(t)),384)*1.793)*np.sin(p*t/L)**1.143
def grind(L=.53,f=96):
 t=times(L)
 h=rattle(t,f,2.4*f)
 k=np.cos(2*p*t*(f*.931+f*.083*np.sin(5.141*t)))*np.sin(t*2*p*f*.082)
 a=h*.211+rattle(t,1513,1683)*.067+k*.569
 return norm(a*np.sin(p*t/L)**.717)
def swell(L=4.68,base=141):
 t=times(L)
 y=0
 for j in range(9):
  f=base*r(.878,1.146)
  y+=np.cos(2*p*f*t*(.613+.16*(t/L)**1.351+.000671*np.sin(t*6.143)))
 y*=np.sin(p*t/L)**1.861
 return norm(y)
def ping(f=411,life=1.61):
 t=times(life)
 return np.sin(2*p*f*t+.346*np.sin(3.63*t))*envelope(t,7/life,72)
def call(L=1.39):
 # Two uneven bells, each with separately damped partials.
 y=times(L+.884)*0
 for j in range(int(17*L)):
  a=int((j/17+r(.001,.005))*S)
  x=metal(876 if j%2==0 else 1227,.793 if j%2==0 else .654,.86,.896)
  y[a:a+len(x)]+=x
 return norm(y)
class Dub:
 def __init__(self,id,d,seed):
  global rng,r
  rng=np.random.default_rng(seed);r=rng.uniform
  import score
  score.rng=np.random.default_rng(seed+11);score.rnd=score.rng.uniform
  self.id=id
  self.d=d
  self.buses={k:np.zeros((2,int(S*d))) for k in ('scene','play','cast')}
  self.verb=np.zeros((2,int(S*d)))
  self.autom=[]
 def put(self,at,wave,v=1,pan=0,echo=.0,bus='scene'):
  N=int(at*S)
  if N>=int(S*self.d):return
  a=wave[max(0,-N):max(0,int(S*self.d)-N)]*v
  N=max(0,N)
  for c in range(2):
   # Small ITD and equal power pan.
   p=(2*c-1)*pan
   m=N+int(S*abs(min(0,p))*.00053)
   l=min(int(S*self.d)-m,len(a))
   if l<1:continue
   self.buses[bus][c,m:m+l]+=a[:l]*np.sqrt(1+p)
   if echo>0:self.verb[c,m:m+l]+=a[:l]*echo
 def score(self,t,a,v=.27,p=0,echo=.316):
  self.put(t,a,v,p,echo,'play')
 def vocal(self,t,id,v=1,pan=0,wire=.1,echo=.2,delay=0):
  k,sr=sf.read(dest/'lines'/(id+'.mp3'))
  n=signal.resample_poly(k,S,sr)
  w=high(low(n,3741),251)
  n=n*(1-wire)+1.08*w*wire
  n+=.153*wire*high(low(np.tanh(6*w),2761),853)
  n=low(n,7421-wire*1197)
  self.put(t,n,v,pan,0,'cast')
  # Separate voice echo so turning speech off is silence.
  ir=space(1.44)
  room=signal.fftconvolve(n,ir)
  self.put(t+.071,room,echo*v,-pan*.789,0,'cast')
  if delay>0:self.put(t+.349,slap(low(w,1160),.298,.394,2),delay*v,-pan,0,'cast')
 def step(self,t,p,v=.689,wet=True):
  self.put(t,boom(1.332,97),v,p,.472)
  self.put(t+.041,metal(147,v*.957,.331,.71),.564,p,.859)
  self.put(t+.069,grind(.163,481),v*.36,p,.47)
  if wet:
   self.put(t-.023,air(.262,2216,.436),v*.66,p,.634)
   self.put(t+.013,beads(.31,62),v*.317,p,.636)
 def ring(self,t,l=1.218,v=.325,p=.0,f=6648):
  self.put(t,low(call(l),f),v,p,.49)
 def automate(self,track,keys):self.autom.append((track,keys))
 def end(self,level=.903):
  irs=[space(2.538),space(2.821)]
  for i in range(2):self.buses['scene'][i]+=signal.fftconvolve(self.verb.mean(0),irs[i])[:self.verb.shape[1]]*.826
  for track,keys in self.autom:self.buses[track]*=np.interp(np.arange(self.verb.shape[1])/S,*zip(*keys))
  mix=0
  for k,b in self.buses.items():
   x=signal.sosfilt(signal.butter(2,31,btype='highpass',fs=S,output='sos'),b)
   l=int(S*.062);x[:,:l]*=np.linspace(0,1,l);x[:,-l:]*=np.linspace(1,0,l)
   x=.936*np.tanh(x*level*1.147)
   print(k,20*np.log10(np.sqrt((x*x).mean())+1e-11),abs(x).max())
   if abs(x).max()<.0001:continue
   mix+=x
   save(str(dest/('reel-'+self.id+'-'+k+'.mp3')),x,'144k' if k!='play' else '112k')
  save(str(out/(self.id+'.wav')),.944*np.tanh(mix*1.177))
def save(name,arr,rate=None):
 args=['-codec:a','libmp3lame','-b:a',rate] if rate else ['-codec:a','pcm_s16le']
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(S),'-ac','2','-i','-','-map_metadata','-1',*args,name],input=arr.T.astype('float32').tobytes(),check=True)


def eye():
 d=Dub('eye',38.5,1024)
 fx=d.put
 music=d.score
 fx(.027,air(6.8,237,.665),.507,-.092)
 d.ring(1.196,1.062,.257,.284,964)
 fx(.229,breath(1.764),.292,.135,.353)
 fx(.093,beads(4.991,36,True),.123,-.677,.381)
 fx(1.811,slap(low(beads(.774,23),782),.383,.421,3),.067,-.511,.386)
 fx(2.13,metal(144,.117,1.639),.786,.324,.381)
 d.vocal(2.678,'knock',.969,.071,.42,.171,.046)
 music(.298,drone([26,33,44],8.319,True),.288,.0,.56)
 fx(4.918,air(.74,1854),.113,.322)
 fx(5.624,gear(1.36),.237,-.171,.221)
 fx(7.036,metal(508,.27,.53),.812,-.029,.33)
 fx(6.974,boom(.611,107),.261,-.228,.23)
 fx(7.333,air(3.615,2732),.071,.356)
 d.vocal(7.516,'through',.891,-.112,.68,.136)
 music(7.618,piano(62,.691),.274,-.126,.381)
 music(8.728,piano(69,.561),.236,.124,.36)
 fx(9.063,clang(849,1.18),.059,.316,.471)
 fx(9.797,air(.63,1621),.083,-.481)
 music(10.611,piano(67,.583),.136,.231,.734)
 fx(10.878,high(beads(.733,9),703),.136,.425,.417)
 fx(10.885,slap(metal(287,.531,1.341),.167,.488,4),.329,.57,.33)
 fx(10.883,boom(3.347,59),.281,.062,.417)
 fx(11.159,beads(2.42,43,True),.163,-.41,.27)
 music(11.71,chime(64,.419),.21,-.236,.986)
 d.vocal(13.318,'blind',1,-.056,.222,.124)
 fx(14.053,metal(471),.131,-.217,.041)
 fx(14.124,metal(171,.67,.36),.146,.166,.218)
 fx(14.35,breath(1.676),.334,.132,.222)
 # A breath is cut off by pressure. No compressor release across the cut.
 for k in ('scene','play','cast'):
  d.automate(k,[(0,1),(15.147,1),(15.189,0),(16.37,0),(16.611,1),(26.841,1),(26.876,0),(28.135,0),(28.346,1),(38.252,1),(38.423,0)])
 fx(16.669,boom(4.736,62),.841,-.057,.482)
 fx(16.716,slap(low(metal(93,.687,2.421),1251),.213,.512,3),.539,-.241,.717)
 fx(16.718,beads(.762,62,True),.296,.211,.62)
 fx(16.664,air(4.93,332,.412),.498,-.166,.412)
 music(16.616,drone([27,34,53],10.436,True),.446,-.116,.418)
 d.step(17.889,.46,.45)
 d.step(18.61,.391,.39)
 fx(19.033,gear(.7),.153,-.043,.21)
 for j in range(10):fx(19.043+.0698*j,metal(684,.532,.212),.158,-.366,.211)
 d.step(19.598,.388,.679)
 d.step(20.351,-.131,.783)
 d.step(21.082,.053,.821)
 fx(20.08,breath(1.097,True,False),.169,.264,.314)
 fx(21.581,slap(metal(688,.839,.28),.066,.463),.281,-.34,.774)
 fx(21.971,metal(936,.82,.132),.219,-.311,.517)
 music(21.703,piano(62,.713),.201,-.287,.47)
 d.vocal(22.312,'inside',1.02,.105,.181,.426,.116)
 fx(22.916,air(3.112,351),.317,.392,.137)
 music(22.871,swell(4.346,87),.289,.089)
 fx(23.78,grind(1.912,87),.365,-.051,.428)
 fx(24.016,metal(612,.6,2.81,.656),.152,-.21,.37)
 fx(25.586,gear(.584)[::-1],.443,.227,.199)
 fx(26.183,gear(.414),.378,-.366,.116)
 fx(26.213,metal(851,.67,.244),.287,-.591,.184)
 fx(26.179,breath(1.29),.524,.116)
 fx(26.612,metal(342,.683,.576),.651,.24,.122)
 fx(28.226,breath(1.429,True,False),.196,-.07,.211)
 fx(27.811,air(4.591,289,.96),.439,.041,.226)
 fx(28.424,beads(2.419,14,True),.119,-.331,.418)
 music(28.01,hush(4.722),.39,.013,.82)
 for at,f in [(29.659,261),(29.956,318),(30.551,271)]:
  fx(at,slap(low(metal(f,.511,1.137),1641),.267,.41,3),.395,-.16,.284)
  fx(at,boom(.63,171),.186,.044,.211)
 fx(30.463,air(.989,2282),.239,.119,.241)
 d.ring(31.502,.961,.53,-.032,6021)
 fx(31.51,boom(3.948,55),.836,.021,.363)
 fx(31.624,metal(93,.641,2.327,.72),.431,.041,.32)
 fx(32.27,air(5.153,516,.494),.682,-.092,.266)
 for j in range(3):
  start=32.352+j*1.307
  fx(start,low(air(.962,2374,.673),1542),.251,j*.54-.562,.18)
  fx(start+.212,beads(.712,23),.049,j*.56-.532,.271)
 music(30.19,drone([26,33,38,45],8.73,True),.636,.0,.719)
 fx(33.958,boom(2.455,72),.384,.211,.43)
 fx(34.996,metal(182,.679,2.138),.411,-.123,.897)
 fx(35.137,slap(gear(.663),.171,.286),.176,-.337,.531)
 fx(35.438,breath(1.144,False,True),.224,.118,.173)
 d.ring(36.085,.781,.264,-.62,1761)
 fx(37.574,boom(.571,77),.556,.026,.097)
 fx(37.554,grind(.236,64),.249,.097,.171)
 d.end()

def glass():
 d=Dub('glass',46.125,38112)
 fx=d.put;music=d.score
 fx(.041,air(15,513),.153,-.326,.126)
 fx(.216,metal(361),.16,.091,.424)
 fx(.697,gear(.663),.11,-.06,.18)
 fx(.807,grind(2.612,241),.113,.152)
 for t in np.arange(.963,3.563,.343):fx(t,gear(.334)[::-1],.186,.123,.17)
 fx(3.679,metal(223),.381,.078,.419)
 fx(3.784,beads(1.241,34,True),.138,-.264,.216)
 fx(3.823,breath(1.548),.169,.025,.296)
 d.vocal(4.596,'knock',.923,.071,.42,.171,.046)
 d.vocal(9.336,'through',.862,-.112,.68,.136)
 d.vocal(13.844,'blind',1,-.056,.222,.117)
 d.vocal(17.011,'here',1.016,.104,.071,.183,.053)
 d.vocal(21.125,'diver',1,-.246,.891,.228,.017)
 d.vocal(25.282,'deny',1.01,.181,.672,.472,.116)
 music(.332,drone([26,33,49],11.181,True),.238,.021,.493)
 music(7.647,piano(62,.753),.235,-.15)
 music(8.937,piano(69,.691),.234,.181)
 music(10.7,piano(67,.578),.195,.006)
 music(12.086,chime(64,.51),.173,.243)
 fx(8.904,gear(2.489),.231,.163,.027)
 fx(11.52,metal(317),.136,.29,.284)
 fx(11.89,low(slap(metal(917),.362,.44),833),.319,.25,.876)
 fx(11.426,air(6.532,199),.228,-.167,.276)
 fx(12.07,beads(3.497,77,True),.129,.292,.216)
 music(12.018,hush(5.697),.314,-.081,.369)
 fx(15.718,boom(3.79,46),.764,.057,.591)
 fx(15.897,clang(114,4.371),.648,-.221,.491)
 fx(16.274,breath(1.671),.261,.017,.277)
 for at,f in [(16.34,261),(16.637,318),(17.232,271)]:
  fx(at,slap(low(metal(f,.511,1.137),1641),.267,.41,3),.331,-.16,.184)
  fx(at,boom(.63,171),.169,.044,.137)
 fx(19.869,air(9.422,441),.349,.291,.179)
 fx(20.271,beads(5.329,139,True),.133,-.52,.23)
 fx(20.757,gear(.439),.14,-.321,.374)
 music(19.697,drone([21,33,47,53],9.384,True),.416,.029,.571)
 fx(23.971,breath(1.322,True,False),.138,-.26,.29)
 fx(25.974,grind(2.718,83),.248,.216,.492)
 fx(26.948,slap(metal(162,.817,1.441,.93),.334,.378),.358,.217,.627)
 fx(27.631,beads(1.162,41),.114,.472,.344)
 fx(28.276,boom(.61,51),.397,-.034,.867)
 music(29.491,drone([23,36,48],8.842,True),.287,.06,.619)
 fx(29.782,breath(1.361),.237,.027,.382)
 fx(30.21,air(12.174,261,.724),.366,.164,.68)
 for at,f in [(31.615,261),(31.912,318),(32.507,271)]:
  fx(at,slap(metal(f,.542,1.137),.267,.451,3),.479,.311,.512)
  fx(at,boom(.63,171),.371,.063,.281)
 music(33.152,swell(4.211,119),.279,.026,.466)
 fx(33.482,boom(2.416,96),.265,-.117,.523)
 fx(34.373,breath(2.263),.352,.129,.162)
 fx(36.723,slap(metal(422,.94,.431,.873),.197,.26),.763,-.142,.41)
 fx(37.118,grind(2.819,54),.531,-.179,.431)
 fx(37.226,air(3.02,1621,.339),.379,.22,.361)
 fx(38.113,beads(5.812,136,True),.257,-.311,.327)
 fx(38.869,beads(5.314,39),.171,.347,.142)
 fx(39.668,slap(metal(152),.313,.281),.717,-.403,.467)
 fx(40.049,low(breath(1.491),1112),.186,.053,.313)
 music(37.461,drone([27,34,37,56],9.018,True),.396,-.016,.514)
 d.ring(41.411,.691,.29,.021,2311)
 fx(42.349,breath(2.116,True,False),.416,-.051,.361)
 fx(44.426,gear(.287),.317,.135,.274)
 fx(44.694,metal(397),.188,.063,.27)
 fx(44.72,boom(1.113,73),.379,.019,.416)
 d.end(.873)


def rabbit(d,start,v=.291):
 # Matching rhythm, uneven axle and both partials of the wonky bell
 # in the home telephone scene (src/audio/mix.js).
 def tick(dt,f,L,a):
  t=times(L)
  u=2*p*np.cumsum(f*(97/f)**np.minimum(t/L,1))/S
  sig=signal.sawtooth(u,.5)*envelope(t,16,741)+norm(rattle(t,237,195))*envelope(t,37,1120)
  d.put(start+dt,sig,a,0,.114)
  d.put(start+dt+.017,norm(rattle(t,1849,876))*envelope(t,67,1637),a*.64,.05,.012)
 for j,t in enumerate([0,.063,.129,.21,.31,.446]):
  tick(t,184-t*72,.147,v*(1-.042*j))
 for at,f,lv in [(.515,1538,.429),(.518,1544,.254),(.521,3414,.142)]:
  t=times(.476)
  d.put(start+at,np.sin(t*2*p*f)*envelope(t,14,672),v*lv,.051,.133)

def bird():
 d=Dub('bird',52,415)
 fx=d.put
 t=times(52)
 # Old optical soundtrack, machine wheel running and fluttering under threshold
 v=np.cumsum(24*(1+.0021*np.cos(t*17.38)+.0026*np.sin(t*3.143)-.213*np.exp(-t*7)))/S
 wheel=(.321*np.sin(2*p*v*4)+.191*np.cos(2*p*v*8)+.329*rattle(t,97,149))*(.497+.503*np.cos(2*p*v)**6)
 core=wheel+rattle(t,2600,1587)*.237*np.power(.5+.5*np.sin(v*2*p),9)+rattle(t,221,559)*.07
 fx(.0,norm(core),.109,-.171)
 fx(.0,norm(core),.078,.073)
 fx(.033,gear(.27),.23,.11,.413)
 # Cutout percussion is part of the melody. The four notes match the lesson.
 def pop(at,n,l=.7,v=.239,bell=True):
  t=times(l)
  f=hz(n)
  u=2*p*f*t+.0093*np.sin(t*7*p)+.167*np.sin(t*.7*p)
  z=np.sin(u)+np.sin(2*u)*.247+np.sin(3*u)*.067
  if bell:
   z+=.617*np.sin(u*2.005)*np.exp(-t*17)+.316*np.sin(3.89*u)*np.exp(-t*11)
  else:z+=np.sin(u*.502)*.33
  z*=envelope(t,5.31/l,448 if bell else 76)
  z+=norm(rattle(t,1093,1142))*envelope(t,96,967)*.238
  d.score(at,norm(z),v,(n-70)*.007,.173)
 def jingle(at,b=0):
  for i,(n,l) in enumerate([(72,1),(69,1),(67,1),(64,2),(67,2),(69,2),(72,4)]):
   u=at+[0,.25,.5,.75,1.19,1.72,2.26][i]
   pop(u,n+b,.45*l,.201)
   if i in [0,3,4,6]:pop(u,n+b+12,.31*l,.066)
  for i,n in enumerate([48,55,53,55,48]):
   u=at+i*.563
   pop(u,n+b,.899,.112,False)
   pop(u+.242,n+12+b,.483,.077,False)
 jingle(.326)
 for i,n in enumerate([(72,64),(69,65),(67,64),(64,60),(59,55),(60,55)]):
  for j in [0,1]:pop(3.722+i*.244,n[j],1.41,.105-.044*j)
 fx(.823,grind(.781,146),.163,-.118,.133)
 fx(1.252,metal(401,.6,.47,.57),.117,.047,.163)
 fx(4.987,air(1.67,746,.39),.212,-.139,.146)
 # Wooden heels on the miniature floor
 for i in range(7):
  a=5.869+i*.466
  fx(a,boom(.21,266),.221,-.116,.179)
  fx(a+.012,metal(918,.5,.117,.33),.116,-.091,.07)
 # Storm on a tin tray. A harmless stage thunder-sheet.
 fx(5.57,air(8.741,716,.431),.306,.117,.231)
 fx(7.5,air(7.037,1396,.46),.231,-.23,.211)
 fx(8.856,clang(71,1.417),.217,.171,.314)
 fx(9.488,grind(.64,411),.113,-.2,.231)
 fx(10.641,boom(1.924,141),.167,.142,.323)
 for i,n in enumerate([64,67,72,69,76,79]):
  pop(10.049+i*.443,n,.79,.111,False)
 fx(12.811,air(3.549,1321,.853),.261,.321,.387)
 for i in range(4):
  fx(13.503+i*.569,air(.641,271,.737),.289-i*.03,.116,.2)
 jingle(15.168)
 d.ring(19.024,.837,.238,.111,3811)
 fx(20.087,gear(.196),.171,-.089,.123)
 fx(20.349,metal(418,.87,.461),.113,.12,.091)
 fx(23.766,metal(211,.52,.151),.147,-.12,.1)
 rabbit(d,23.914,.131)
 fx(27.864,gear(.25),.095,.0,.3)
 # The character exits without her footsteps.
 fx(28.382,grind(1.45,211),.197,-.229,.33)
 fx(29.457,air(4.841,783),.281,.244,.197)
 for j in range(5):pop(29.838+j*.763,[69,65,64,60,54][j],1.838,.072,False)
 fx(31.635,grind(2.778,521),.111,.166,.161)
 fx(32.309,air(5.861,1026),.439,-.061,.215)
 fx(33.995,beads(2.49,214,True),.24,.073,.239)
 fx(34.718,boom(2.647,73),.374,.117,.34)
 fx(35.1,air(3.736,246,.284),.317,.0,.124)
 fx(38.285,grind(.291,154),.213,.0,.13)
 fx(38.527,boom(.735,121),.423,.061,.26)
 fx(38.59,metal(569,.811,.35,.671),.153,.039,.273)
 fx(39.556,air(1.354,1621),.103,-.117,.109)
 fx(40.654,gear(.239),.121,.041,.124)
 fx(41.104,metal(519,.673,.64),.146,-.151,.212)
 jingle(41.784)
 for j,n in enumerate([67,72,74,76,77,74,71,67,72]):
  pop(44.887+j*.357,n,.561 if j<8 else 1.32,.176)
  if j%2==0:
   pop(44.887+j*.357,48+j%6,1.261,.126,False)
   pop(44.887+j*.357,64 if j==8 else 60,1.47,.076)
 fx(49.428,gear(.164),.299,.0,.38)
 fx(49.509,boom(.49,198),.241,-.151,.09)
 fx(50.36,metal(617,.81,.489),.147,.104,.573)
 fx(50.514,breath(.882,True,False),.111,-.05,.132)
 for at,id in [(1.741,'psaBell'),(6.01,'psaGirl'),(11.235,'psaBench'),(15.629,'psaSafe'),(20.808,'psaWhere'),(24.761,'homeAnswer'),(28.274,'psaAfter'),(35.638,'psaNoreturn'),(40.819,'psaLock'),(44.377,'psaWave')]:
  d.vocal(at,id,1.077 if id in ['homeAnswer','psaWhere'] else .989,.0,.76 if id in ['homeAnswer','psaWhere'] else .421,.076)
 d.automate('scene',[(0,1),(1.331,.813),(19,.975),(23.816,1.176),(24.618,.7),(29,1),(35.294,1),(35.67,.542),(38.176,.7),(38.543,1),(48,1),(49.478,1.3),(49.731,.23),(50.148,.731),(51.413,.62),(52,0)])
 d.end(.944)

def twins():
 d=Dub('twins',56.5,101731)
 fx=d.put
 for t,k,pn,dry,wire,echo in [
  (1.01,'requestMother',.127,.969,.887,.053),
  (5.641,'requestClerk',-.196,.886,.764,.044),
  (10.833,'requestPlease',.186,1.06,.728,.104),
  (15.322,'requestNext',.116,.91,.912,.049),
  (18.801,'requestAgain',-.18,.92,.737,.093),
  (21.23,'requestWriting',.224,.944,.941,.133),
  (35.422,'helloGuest',.079,1.054,.193,.236),
  (38.153,'endOfDay',.116,.949,.234,.346),
  (42.745,'underTill',.119,.962,.27,.364)]:
  d.vocal(t,k,dry,pn,wire,echo)
 # A warm kitchen drone, as calm as an insect on the far pane.
 for i in range(2):
  fx(.11,air(29.11,523 if i else 276,.539),.119,-.56+i*1.12,.314)
  fx(34.334,air(20.827,973 if i else 593,.598),.13,-.45+i*.9,.183)
 for t in [.429,11.524,33.47,39.632,53.741]:
  for j in range(3):
   fx(t+.041*j,metal(2471+j*34,.287,.673,.4),r(.047,.061),-.36,.563)
 def paper(at,k):
  fx(at-.239,air(.396,2284,.721),.163,.731,.19)
  fx(at-.174,air(.143,4027,.819),.136,.152,.14)
  fx(at-.04,air(.079,2661,.69),.18,-.209,.237)
  fx(at,boom(.46,153-k*3),.274+.017*k,-.201,.26)
  fx(at+.013,metal(553,.402,.107,.236),.174,-.161,.121)
  fx(at+.057,metal(1027,.381,.132,.236),.096,-.171,.123)
  fx(at+.06,grind(.119,723),.077,-.176,.143)
  if k>2:
   fx(at+.189,low(grind(.164,126+k*3),1227),.152,.089,.13)
   fx(at-.041,boom(1.02,77-k*2),.294,.134,.127)
 for k,t in enumerate([9.214,15.931,19.937,22.508,23.942,25.014,25.877,26.514,27.013,27.406,27.755,28.299]):paper(t,k)
 for j in range(5):
  fx(.17+j*4.71,high(air(5.917,2102,.321),1756),.037,.008,.038)
 for t in [9.871,15.034,20.622,25.277,28.871]:
  fx(t,gear(.263),.104,-.145,.069)
  fx(t+.053,high(grind(.159,977),3111),.048,.036,.072)
 d.score(3.47,drone([36,48,55,62],12.8),.083,-.14)
 d.score(13.772,drone([38,45,51,58],17.16),.127,.211)
 d.score(19.43,swell(10.712,74),.211,.082)
 d.score(22.36,hush(7.613),.329,.0)
 d.score(25.142,swell(6.621,112),.211,-.153)
 d.score(27.518,swell(4.196,142),.123,.136)
 fx(29.244,grind(1.291,973),.154,-.348,.436)
 fx(29.839,air(1.241,1431,.473),.324,.31,.239)
 fx(30.343,boom(2.613,91),.471,-.113,.735)
 fx(30.392,clang(124,2.842),.247,.237,.717)
 # One phone. No ticking while she considers who might be calling.
 d.ring(32.213,1.153,.237,.037,4449)
 fx(33.65,gear(.307),.296,-.126,.121)
 fx(33.922,breath(1.193,False,True),.071,.124,.219)
 def note(t,k,v=.118,pan=-.231):
  d.score(t,piano(k,.34),v,pan,.417)
 note(36.86,57,.16)
 note(37.525,64,.115)
 note(39.141,66,.113,-.173)
 note(42.048,59,.131)
 note(44.19,55,.103)
 note(45.616,47,.112)
 for j,t in enumerate([40.834,41.296,41.971,42.636]):
  fx(t,boom(.429,238),.186-j*.026,.07,.28)
  fx(t+.041,air(.118,2211,.49),.064-j*.012,.12,.148)
 for j,t in enumerate([45.63,46.281]):
  fx(t,boom(.469,89),.271,-.279+j*.558,.086)
  fx(t+.009,metal(769,.395,.283,.148),.104,-.253+j*.506,.312)
  fx(t+.032,air(.116,1474,.682),.104,-.216+j*.432,.123)
 fx(47.494,breath(2.276,False,False),.138,.001,.252)
 d.score(47.187,drone([33,36,53,65],8.696,True),.151,.0)
 fx(48.431,grind(.979,338),.065,.226,.12)
 for j,t in enumerate([49.76,50.032,50.427]):
  fx(t,metal(155,.771,.441,.362),.276,.121,.257)
  fx(t+.011,metal(1417,.378,.169,.116),.073,.099,.213)
 fx(50.951,breath(1.069,False,True),.197,.003,.227)
 fx(52.142,gear(.134),.27,.092,.091)
 fx(52.161,boom(1.446,77),.409,-.036,.407)
 fx(52.628,grind(.33,813),.048,.089,.116)
 note(52.718,71,.11)
 note(53.661,69,.071)
 fx(54.967,gear(.193),.186,-.078,.131)
 d.end(.91)

def once():
 d=Dub('once',62.5,241604)
 fx=d.put
 # Toys belong to the left or right child until dad steps into the middle.
 for t,k,pan,g,w,e in [
   (1.431,'oneLie',-.324,.942,.12,.102),(6.03,'oneLieA',.286,1.024,.06,.055),
   (7.67,'oneLieB',-.261,.939,.137,.076),(12.4,'oneLieC',.273,.941,.17,.061),
   (14.6,'oneLieD',-.237,.95,.08,.063),(17.43,'oneLieE',.316,.972,.07,.082),
   (21.66,'oneLieF',-.129,.896,.11,.048),(24.66,'oneLieG',.199,.953,.163,.091),
   (28.036,'oneLieH',.292,.684,.27,.313),(31.25,'oneLieI',-.227,.911,.109,.15),
   (36.118,'oneLieJ',.167,.816,.211,.234),(44.319,'nagiOrderTwo',.136,.853,.84,.293),
   (49.69,'promiseLoop',-.17,.789,.98,.38),(56.669,'oneLieK',0,1.016,.042,.102)]:
  d.vocal(t,k,g,pan,w,e)
 for i in range(2):
  fx(.079,air(41.74,743 if i else 275,.547),.079,-.681+i*1.362,.118)
  fx(42.71,air(18.614,124 if i else 367,.65),.176,-.514+i*1.028,.421)
 # A small summer cricket beyond the sill. Two strokes per chirp.
 for j in range(21):
  t0=j*1.943+r(.05,.271)
  for u in range(3):
   if j in (0,6,11,14,18):continue
   t=times(.18)
   a=(np.sin(2*p*(3972*t-669*t*t))+.38*np.sin(2*p*4267*t))*envelope(t,31,93)
   fx(t0+u*.173,a,.014 if u else .021,.678,.382)
 # Fingertips on waxed paper; the pitched snap is the short string between them.
 for start,pan,level in [(.347,-.26,1),(5.6,.37,.77),(7.344,-.31,.62),(11.412,.27,.712),
                       (13.937,-.26,.66),(16.85,.36,.73),(20.611,-.23,.75),(23.933,.36,.41),
                       (26.194,-.39,.88),(30.741,-.341,.76),(34.663,.323,.36),(40.558,-.23,.929)]:
  for i in range(4):
   fx(start+i*.054,air(.11+r(.01,.14),r(1402,3511),.52),r(.017,.057)*level,pan,.104)
  fx(start+.057,low(metal(466 if pan<0 else 517,.51,.113,.456),3418),.163*level,pan*.87,.172)
  fx(start+.138,low(metal(211,.41,.227,.136),1944),.142*level,pan*.31,.187)
 fx(11.316,breath(.723,False,True),.061,.294,.074)
 fx(20.634,breath(.977,False,True),.063,-.334,.058)
 for t0,pan in [(25.813,.71),(26.49,.573),(27.352,.462),(30.283,.182),(34.859,.139)]:
  fx(t0,boom(.382,112),.162,pan,.241)
  fx(t0+.044,low(grind(.24,263),1951),.094,pan,.141)
 fx(26.617,grind(.921,147),.14,.352,.21)
 fx(26.761,air(.991,657,.38),.218,.47,.081)
 fx(27.617,gear(.093),.184,.362,.172)
 for t,k,v,pan in [(.521,69,.077,-.382),(5.371,76,.069,.287),(10.942,66,.064,-.156),
                   (16.714,69,.067,.378),(20.327,76,.09,.292),(21.391,78,.053,-.223),
                   (23.818,73,.079,.321),(24.423,71,.059,-.234),(25.719,69,.044,.11),
                   (34.749,69,.089,-.176),(35.773,76,.057,.229),(39.99,66,.089,-.274),(40.611,62,.077,.183)]:
  d.score(t,piano(k,.376),v,pan,.356)
 fx(40.124,hush(2.406),.169,.271,.173)
 fx(41.334,metal(493,.64,3.851,.226),.207,-.194,.616)
 # The second room is heard first in the left cup, then at the far end of the line.
 fx(42.742,boom(4.371,41),.367,-.022,.325)
 fx(43.451,beads(.079,3),.207,-.271,.372)
 fx(44.011,gear(.23),.156,.214,.386)
 for j in range(6):
  fx(43.367+j*1.647,beads(2.641,19,True),.081+j*.014,-.696+j*.231,.27)
 fx(45.641,low(swell(9.448,122),491),.173,-.042,.417)
 fx(48.824,beads(.276,9),.147,-.183,.22)
 fx(49.241,metal(192,.76,.117),.214,-.213,.21)
 fx(49.371,gear(.263),.174,-.293,.283)
 fx(51.543,beads(.19,12,True),.184,.312,.169)
 for i,t0 in enumerate([53.96,54.478,54.94]):
  fx(t0,boom(.547,129-i*3),.337,.168,.307)
  fx(t0+.006,low(metal(263,.747,.316,.469),2971),.402,.152,.266)
  fx(t0+.064,beads(.064,4,True),.149,.087,.221)
 fx(55.395,breath(.939,False,True),.213,-.046,.284)
 fx(59.47,boom(2.858,31),.271,-.059,.262)
 d.score(59.782,piano(69,.259),.066,-.093,.39)
 fx(60.031,beads(.981,21,True),.112,.186,.357)
 d.automate('scene',[(54.95,1),(55.491,.823),(56.42,.013),(58.95,.011),(59.412,.889),(61.66,.614),(62.43,0)])
 d.automate('play',[(0,1),(61.187,1),(62.37,0)])
 d.end(.94)


def diving():
 d=Dub('diving',76.375,127603)
 fx=d.put
 # Mother stays near the wooden stool to the left until she stands up.
 for t,key in zip([.436,4.71,7.89,9.28,11.606,14.039,21.151,24.283,26.015,29.837,31.79,33.968,39.057,46.841,52.291,59.432,62.25,64.4,73.217],"ABCDEFGHIJKLMNOPQRS"):
  if key=='S':d.vocal(t,'bathS',.881,0,.931,.417,.283)
  elif key=='R':d.vocal(t,'bathR',.884,.246,.262,.31)
  elif key=='P':d.vocal(t,'bathP',.904,-.061,.134,.281)
  elif key in 'BDFHJLM':d.vocal(t,'bath'+key,.932,-.247,.074,.224)
  else:d.vocal(t,'bath'+key,.982,.172,.073,.157)
 # Short, bright slapback from the plaster and tiled walls. Through
 # the water, the air vanishes and the pump takes over under 270 Hz.
 for i in range(2):
  fx(.0,air(76.173,631 if i else 259),.048,i*1.456-.728,.219)
  fx(.0,air(69.427,3141 if i else 1798),.026,i*1.754-.877,.081)
 t=times(69.318)
 motor=(np.sin(t*2*p*120)+.31*np.cos(t*2*p*240))*(1+.31*np.sin(t*2*p*1.143))
 fx(0,motor,.009,.361)
 for st,dt in [(4.435,3.33),(25.74,3.373),(44.34,2.483),(70.982,5.21)]:
  fx(st,hush(dt),.136,0,.123)
  fx(st+.071,air(dt-.11,148),.167,.045,.161)
  fx(st+.014,beads(dt*.455,31,True),.128,-.147,.057)
 def splash(t,pow,pan,span):
  fx(t,beads(span,int(83*span)),pow*.201,pan,.175)
  fx(t+.021,beads(span*.59,32,True),pow*.193,pan-.126,.194)
  fx(t-.036,low(boom(span,108),483),pow*.314,pan,.351)
  fx(t+.011,low(air(span,1205),3317),pow*.224,pan,.246)
  fx(t+.046,air(span*.871,2902),pow*.111,pan+.12,.386)
 for t,pow,x,span in [(.728,.683,-.17,.697),(6.81,.571,.091,.671),(7.588,1,.083,.891),
                     (19.551,.996,-.091,.774),(43.84,.215,.16,.781),(69.875,.529,-.1,.927)]:
  splash(t,pow,x,span)
 def drip(t,f,pan,v=.177):
  m=times(.379)
  a=np.sin(2*p*f*m*(1+2.06*m))*envelope(m,41,233)
  fx(t,a,v,pan,.34)
  fx(t-.014,beads(.058,5),v*.426,pan*.971,.21)
 for t,f,pan in [(2.7,382,-.184),(8.711,1074,.143),(8.891,763,.21),(9.175,481,.112),(10.261,889,.218),
                 (18.966,498,-.119),(21.199,457,-.127),(31.124,746,.43),(38.56,417,.18),(42.131,841,-.131),
                 (51.18,536,.312),(56.954,408,.069),(58.188,817,-.59),(67.792,311,.327),(69.971,479,-.223)]:
  drip(t,f,pan,.211 if t==31.124 else .107)
 # Paired boots, then a lone steel screw. The second sinking is silent
 # until both soles meet the enamel again in the final shot.
 for t,pan in [(5.938,-.211),(8.606,.132),(72.731,.051)]:
  fx(t,low(metal(638,.831,.378,.407),2171 if t!=8.606 else 4958),.293,pan,.389)
  fx(t+.056,metal(471,.813,.192,.621),.167,pan+.104,.476)
  fx(t+.024,boom(.424,138),.137,pan,.403)
 for i,t in enumerate([17.943,18.009,18.146,18.274,18.371,18.459,18.542,18.577,18.603]):
  pan=.218-i*.043
  fx(t,metal(r(1271,1512),.519,.249,.73),.294*(.482 if i<2 else .787**(i-2)),pan,.226)
  if i>1:fx(t+.009,grind(.041,863),.112*.889**(i-2),pan,.274)
 for t,v,pan in [(11.37,.779,.143),(25.49,.484,-.173),(33.128,.896,-.29),(38.568,.363,-.239),(44.986,.842,.193),(57.546,.921,-.37)]:
  fx(t,breath(.782,False,True),v*.103,pan,.139)
 # Stool scrapes. Her steps leave the room, then stop to answer the child.
 fx(58.433,grind(.41,152),.161,-.37,.247)
 fx(58.637,metal(214,.561,.336,.137),.164,-.315,.143)
 for t,x in [(59.047,-.317),(59.598,-.19),(60.145,-.113),(60.611,-.011),(61.017,.041),(61.629,.106),(67.651,.328),(68.217,.451)]:
  fx(t,boom(.317,113),.177,x,.266)
  fx(t+.054,air(.138,637),.176,x,.081)
 fx(61.912,grind(.828,173),.067,.122,.176)
 fx(69.129,air(.214,2842),.103,-.013,.178)
 fx(69.318,gear(.131),.333,.011,.375)
 fx(69.451,metal(531,.489,.74,.389),.227,.023,.113)
 fx(71.183,low(boom(4.211,51),126),.621,.17,.248)
 for t,k,a,pos in [(8.811,76,.081,-.311),(10.34,80,.099,.143),(15.237,69,.081,-.116),(21.163,71,.071,-.283),
                   (23.669,64,.089,.317),(28.856,73,.092,.071),(32.92,61,.079,-.196),(38.896,57,.088,-.171),
                   (44.461,69,.131,.043),(45.218,76,.092,-.083),(47.526,73,.091,.131),(51.619,69,.102,.27),
                   (54.76,64,.097,-.248),(56.366,57,.133,-.103),(63.962,76,.124,.12),(65.845,80,.096,-.049),
                   (68.193,73,.142,-.211)]:
  d.score(t,piano(k,.347),a,pos,.444)
 d.score(30.844,drone([45,52,64],12.527,True),.046,.073,.351)
 d.score(43.951,drone([38,45,61],15.871),.058,-.131,.491)
 d.score(69.303,drone([29,36,40],7.153,True),.124,.061,.151)
 d.automate('scene',[(0,0),(.28,1),(38.591,.891),(44.31,.643),(46.371,1),(53.14,.716),(58.211,.6),(61.4,1),(69.535,1),(73.11,.53),(74.311,.485),(74.68,.91),(76.304,0)])
 d.automate('play',[(0,1),(68.996,.913),(69.411,.146),(70.37,1),(74.913,.841),(76.213,0)])
 d.end(.942)


def upstream():
 # The relay impulse can happen at any time while the child counts.
 # Render it independently so a paused game can seek into it exactly.
 L=47.375
 d=Dub('upstream',L,19870830)
 fx=d.put
 d.vocal(.604,'hundred14',.831,.046,.966,.439,.187)
 for t,key in [(7.132,'coolOff'),(11.303,'rule'),(15.926,'one'),(17.517,'two'),(19.137,'three')]:
  d.vocal(t,key,.968,-.152,.071,.149)
 for t,key in [(22.511,'which14'),(26.13,'there14'),(30.18,'fish14'),(36.002,'extra14')]:
  d.vocal(t,key,.979,-.164,.026,.182)
 for side in [-1,1]:
  fx(0,air(7.11,131),.074,side*.733,.302)
  fx(5.447,air(34.49,376),.041,side*.822,.191)
  fx(5.813,air(33.93,1636),.013,side*.789,.214)
  fx(24.612,air(12.18,849),.028,side*.932,.441)
  fx(41.781,air(5.569,326),.091,side*.871,.262)
 fx(.151,low(swell(3.03,173),313),.118,.019,.21)
 fx(1.044,low(beads(1.142,29,True),1460),.129,.176,.619)
 for j,t in enumerate([2.76,4.153]):
  fx(t,low(beads(1.046,74,True),2419),.342,j*.419-.172,.51)
  fx(t+.271,beads(1.35,61,True),.153,.282-j*.351,.414)
  fx(t+.087,low(boom(1.527,117),374),.178,j*.38-.17,.373)
 fx(5.49,low(swell(2.53,191),442),.164,-.159,.531)
 fx(6.658,gear(.241),.097,.041,.167)
 fx(6.813,breath(.587,True,True),.136,-.011,.21)
 fx(10.622,hush(.707),.082,.283,.13)
 fx(14.414,breath(1.194,False,True),.123,-.107,.091)
 # The discarded induction circuit hums softly on a single overtone.
 v=times(7.613)
 hum=smooth(.63*np.sin(2*p*120.061*v)+.206*np.cos(2*p*180.11*v)+.032*np.sin(2*p*540.314*v),11021)
 fx(14.427,hum,.025,.16,.14)
 fx(20.793,breath(1.378,False,False),.161,-.16,.131)
 fx(21.87,grind(.332,875),.053,-.263,.154)
 fx(22.151,hush(.662),.104,.174,.181)
 fx(24.736,beads(.234,7),.083,.86,.421)
 fx(25.19,ping(832,1.28),.047,.49,.51)
 fx(25.793,breath(.642,False,True),.096,-.143,.287)
 fx(32.443,low(beads(.616,19,True),1374),.087,-.52,.398)
 fx(33.363,low(air(1.863,482),816),.127,.216,.361)
 fx(35.474,hush(.762),.086,-.148,.142)
 fx(37.263,grind(.358,1247),.071,-.216,.316)
 fx(37.648,gear(.296),.179,-.29,.29)
 def click(t,factor,pos):
  fx(t,metal(298,.83,.171,.634),factor*.828,pos,.273)
  fx(t+.022,boom(.464,128),factor*.871,pos,.166)
  fx(t+.059,metal(1784,.48,.204,.631),factor*.358,pos,.32)
  fx(t+.113,grind(.181,483),factor*.112,pos,.121)
 click(38.296,.624,-.19)
 # One extra hook answers, in the same room. Almost a full breath later.
 click(40.907,.48,.63)
 fx(41.192,slap(low(breath(1.54,True,True),2312),.179,.391,3),.377,-.15,.494)
 fx(42.694,grind(.578,247),.222,.248,.24)
 fx(43.187,boom(3.98,44),.416,-.152,.58)
 d.ring(43.43,1.297,.37,.181)
 d.ring(45.822,.982,.319,-.228)
 for i,t in enumerate([44.36,45.187,45.84,46.401]):d.step(t,.74-i*.323,.191)
 # The incomplete lullaby leaves the second hanging until after the click.
 d.score(.031,drone([35,39,42],6.88,True),.059,.136,.36)
 for i,(t,n) in enumerate([(2.974,63),(5.26,58),(23.813,63),(25.119,58),(29.68,70),(32.447,65),(34.62,62),(38.57,58)]):
  d.score(t,piano(n,.151),.144 if i>1 else .091,.084*(i%4)-.127,.661)
 d.score(24.919,drone([46,53,60],12.754),.051,.173,.42)
 d.score(40.902,drone([33,34,37],6.383,True),.124,.063,.39)
 d.automate('scene',[(0,0),(.171,1),(6.256,1),(6.881,.773),(7.311,1),(38.66,1),(39.141,.177),(40.753,.2),(40.901,1),(46.82,.95),(47.36,0)])
 d.automate('play',[(0,.71),(6,.486),(6.821,0),(22.677,0),(24.287,.96),(38.917,1),(39.712,.05),(40.881,.09),(40.912,1),(46.69,.838),(47.375,0)])
 d.end(.94)
 q=Dub('relay',1.667,120491)
 q.put(.011,metal(1317,.89,.288,.753),.363,.23,.194)
 q.put(.027,grind(.077,662),.237,.167,.3)
 q.put(.048,metal(397,.91,.514,.71),.264,.173,.568)
 q.put(.081,metal(1423,.31,.141,.773),.134,.18,.14)
 q.put(.082,low(boom(.636,153),316),.168,.284,.211)
 q.put(.294,slap(low(metal(622,.217,.169),1693),.149,.227,3),.172,-.275,.328)
 clickmix=signal.sosfilt(signal.butter(2,48,btype='highpass',fs=S,output='sos'),q.buses['scene'])
 part=np.tanh(clickmix*.891)
 save(str(dest/'reel-upstream-hook.mp3'),part,'144k')
 # Only for the downloadable default print. The game uses the player's time.
 pic,sr=sf.read(out/'upstream.wav')
 n=round((15.387+4.804)*S)
 pic[n:n+part.shape[1]]+=.895*part.T
 save(str(out/'upstream.wav'),np.clip(pic.T,-.987,.987))

def outside():
 # The window taps, unlike the recorded steps, only occur in the room.
 # Keep the second traversal sample-locked to the same optical track.
 L=63.75
 d=Dub('outside',L,208091)
 fx=d.put
 def gate(bus,start,source,length,level):
  a,sr=sf.read(dest/('reel-bird-'+bus+'.mp3'))
  if sr!=S:a=signal.resample_poly(a,S,sr,axis=0)
  k,n=int(source*S),int(length*S)
  m=np.mean(a[k:k+n],axis=1).copy()
  j=int(.034*S);m[:j]*=np.linspace(0,1,j);m[-j:]*=np.linspace(1,0,j)
  if bus!='play':m=high(low(m,5254),103)
  fx(start,m,level,-.077,.22 if bus=='scene' else .0,bus)
 for bus,v in [('play',.73),('scene',.834),('cast',.948)]:
  gate(bus,5.331,17.992,16.063,v)
  gate(bus,27.75,27.862,5.661,v*.924)
 def running(t0,length,pan,volume):
  t=times(length)
  v=np.cumsum(24*(1+.0021*np.cos(t*11.33)+.0029*np.sin(t*2.5)-.42*np.exp(-t*14)))/S
  core=norm(rattle(t,422,491))*(.1+.44*np.cos(p*v)**14)
  core+=.28*np.sin(p*v*8)*(.63+.29*np.sin(p*v*2))
  core+=.17*norm(rattle(t,1624,1486))*(.2+.52*np.sin(p*v)**8)
  core+=np.sin(p*v*3.62)*.082
  core[:999]*=np.linspace(0,1,999);core[-1599:]*=np.linspace(1,0,1599)
  fx(t0,core,volume,pan,.138)
 running(.514,20.902,.262,.081)
 running(27.573,32.82,-.395,.084)
 fx(.218,gear(.336),.272,.13,.175)
 fx(.619,metal(241,.25,.305,.318),.216,.166,.543)
 fx(4.032,breath(1.121,True),.096,-.051,.16)
 fx(21.38,gear(.269),.174,.161,.227)
 fx(21.573,air(.969,364,.36),.167,-.178,.071)
 fx(24.951,metal(352,.34,.32),.257,.174,.371)
 fx(25.048,grind(1.287,419),.536,.212,.178)
 fx(26.137,gear(.331),.149,.089,.134)
 fx(27.512,metal(525,.41,.329),.253,-.19,.512)
 fx(33.647,air(.743,885,.236),.151,.187,.153)
 fx(37.481,breath(1.448,True),.169,-.018,.212)
 fx(38.729,grind(.813,176),.213,.683,.146)
 fx(39.031,metal(123,.851,1.237,.551),.115,.53,.624)
 fx(42.089,air(.974,716,.57),.138,.187,.157)
 fx(46.142,breath(1.21,True,False),.124,-.113,.311)
 fx(57.622,air(2.272,133),.166,-.18,.31)
 fx(60.249,gear(.178),.284,-.412,.236)
 fx(60.383,boom(.247,162),.229,-.377,.426)
 fx(61.322,metal(473,.38,.422,.36),.146,-.351,.473)
 fx(61.935,breath(1.373,True),.083,.116,.183)
 for at,key,v,pn in [(22.63,'againThere53',1.113,-.249),(26.57,'backThere53',1.04,.255),(34.524,'notThere53',1.212,.352),(48.653,'nails53',1.101,.239),(54.408,'soft53',1.157,.172)]:
  d.vocal(at,key,v,pn,.043,.13)
 def two(at,pan,v):
  t=times(.69)
  for k in range(2):
   a=norm(rattle(t,2061,1438))*envelope(t,66,522)*.67
   for f,g,q in [(395,.826,16),(619,.39,12),(1154,.333,17),(3113,.28,23)]:
    a+=g*np.sin(t*2*p*(f+2*k))*envelope(t,q,922)
   fx(at+.345*k,norm(a),v*(.543 if k else 1),pan,.41)
   fx(at+.345*k+.013,boom(.254,197),v*(.313 if k else .637),pan*.867,.35)
 two(17.553,-.573,.289)
 two(43.015,.084,.351)
 two(51.469,.046,.458)
 # Reharmonise the jingle but leave the seventh note for the live player.
 d.score(.033,drone([36,48,55],5.582),.092,.031)
 d.score(21.401,hush(6.379),.317,.043)
 d.score(33.411,drone([34,46,51,55],10.73,True),.113,-.037)
 d.score(35.719,swell(7.138,87),.21,-.128)
 d.score(39.065,swell(3.932,73),.148,.038)
 d.score(44.714,drone([33,48,52,60],16.644),.126,.031)
 for n,t,g in [(72,44.942,.141),(69,46.155,.139),(67,47.652,.132),(64,50.898,.077),(67,53.579,.14),(69,57.469,.133)]:
  d.score(t,piano(n,.25),g,-.14,.371)
  d.score(t+.069,piano(n-12,.318),g*.74,.16,.481)
 d.end(.985)

def street_sound(which):
 # Render the actual deterministic in-game prop at the music bus rate.
 script="""
 import {street58} from './src/audio/street58.ts'
 const audio={sampleRate:+process.argv[1],createBuffer(n,N,h){const v=new Float32Array(N);return {sampleRate:h,getChannelData(){return v}}},createBufferSource(){return {connect(){},start(){process.stdout.write(Buffer.from(this.buffer.getChannelData(0).buffer))}}}}
 street58(audio,process.argv[2],null)
 """
 wave=subprocess.check_output(['node','--input-type=module','-e',script,str(S),which])
 return np.frombuffer(wave,dtype='<f4')

def candles():
 L=75.5
 d=Dub('candles',L,217155)
 fx=d.put
 # The life of the shutter is shorter than one trip around the kitchen.
 # No pitch effects on the birthday calls; distance comes from the landing.
 for t,key,pan,wire,echo in [
   (2.828,'smallGlass60',-.156,.02,.162),(7.624,'smile60',.081,.03,.173),
   (24.08,'hereCake60',.217,.339,.391),(29.286,'nineteen60',.121,.029,.213),
   (42.381,'newChair60',.08,.055,.247),(50.247,'sameAge60',-.038,.032,.251),
   (61.746,'closeSmile60',-.129,.285,.279),(65.686,'hearsBell60',.077,.137,.192)]:
  d.vocal(t,key,.978,pan,wire,echo)
 bell=norm(street_sound('handlebar58'))
 dog=norm(street_sound('yard58'))
 for when,g,j in [(17.061,.117,-.431),(18.602,.077,-.313),(20.931,.086,.023),(36.044,.102,-.461),(40.968,.062,-.189),(58.42,.067,.032),(72.311,.098,-.431)]:
  fx(when,bell,g,j,.55)
 for when,v in [(21.132,.174),(58.655,.168)]:fx(when,dog,v,.446,.733)
 for when in [.611,1.378,6.624,15.314,18.53,57.791,58.346]:
  fx(when,metal(1495,1,2.859,.646),.055 if when in [.611,57.791] else .016,-.421,.454)
 # Small clocks reflected from opposite walls fall out of step.
 click=high(metal(3342,1,.063,.525),1218)
 for a,b in [(0,11),(13,23),(33.73,43.681),(56.2,71.21)]:
  for t in np.arange(a,b,1.036):
   fx(t,click,.019,.312,.11)
   fx(t+.118+.16*np.sin(t*.323),click,.012,-.419,.31)
 for at,f,v,j in [(1.982,314,.049,-.47),(3.772,418,.039,-.43),(10.732,477,.037,.2),(11.817,318,.364,.034),(11.949,717,.147,-.017),(12.002,138,.144,-.226),(16.661,276,.057,.33),(56.744,207,.051,-.167),(66.011,112,.045,-.137)]:
  fx(at,metal(f,1,.173,.64),v,j,.284)
 fx(11.835,gear(.171),.221,-.03,.13)
 fx(11.85,boom(1.696,51),.101,.064,.42)
 fx(12.396,grind(.309,267),.089,.197,.16)
 for t,p,h,l in [(0,-.61,489,11.61),(13.058,.611,741,5.891),(17.893,-.73,1199,12.229),(26.61,.78,2187,9.008),(34.191,-.628,924,5.739),(38.616,.759,507,10.865),(44.523,-.69,448,12.513),(56.74,.531,762,11.123)]:
  fx(t,air(l,h),.124,p,.318)
 # Roof drip on the cake box. Make the rain distinct from station hiss.
 for j in range(2):
  g=times(14.582)
  a=norm(rattle(g,1721,5482)*(.264+.072*np.sin(1.677*g)+.212*np.sin(1.229*g)**2))
  a*=np.sin(np.pi*g/14.582)**.75
  fx(21.492,a,.045,[-.669,.772][j],.223)
 for t in [22.749,23.685,25.13,26.207,26.497,28.012,29.427,32.445,32.903]:
  fx(t,metal(r(358,751),1,.187,.62),r(.022,.051),r(-.83,.61),.444)
 fx(38.537,grind(.431,212),.056,-.257,.412)
 fx(41.137,grind(.734,147),.036,-.437,.251)
 # A half cadence: the last bar of the kitchen melody is missing.
 for n,t,v in [(65,.173,.249),(72,.373,.206),(67,4.686,.161),(74,6.345,.144),(67,9.597,.154),(60,13.069,.294),(65,13.249,.182),(69,16.891,.178),(65,21.17,.133),(57,23.942,.316),(64,26.793,.181),(72,28.119,.17),(67,32.048,.131),(60,34.648,.193),(69,35.986,.147),(62,39.276,.173),(65,41.635,.229),(60,44.317,.219),(67,45.589,.184),(55,48.064,.329),(65,48.451,.231),(72,52.862,.161),(76,55.489,.162),(65,59.534,.184),(72,59.749,.206),(67,64.193,.161),(74,65.82,.144),(67,69.114,.154)]:
  d.score(t,piano(n,.48),v,-.177,.452)
  if n<68:d.score(t+.035,piano(n-12,.271),v*.86,.248,.537)
 for t,notes,length,g in [(0,[41,48,57,60],11.822,.157),(12.096,[38,45,53,57],12.701,.173),(23.655,[33,48,52,60],13.94,.177),(34.412,[38,48,53,60],16.782,.158),(47.086,[31,46,50,53],11.615,.169),(57.483,[29,41,48,54],13.641,.171)]:
  d.score(t,drone(notes,length),g,.051)
 d.score(54.637,swell(4.127,73.41),.146,-.131)
 d.score(66.833,swell(4.231,43.646),.122,.041)
 d.end(.988)

def filing():
 L=60.25
 d=Dub('filing',L,961437)
 fx=d.put
 for t,key,pn,wire,v,ech in [
   (2.581,'witness60',-.244,.611,.964,.197),(9.177,'tableSide60',-.201,.697,.984,.214),
   (14.431,'burned60',-.159,.41,.914,.276),(21.628,'first60',-.123,.357,.921,.209),
   (26.451,'reject60',-.037,.134,.936,.13),(33.315,'signHere60',.215,.021,1,.237),
   (37.214,'help60',-.041,.014,.97,.096)]:
  d.vocal(t,key,v,pn,wire,ech)
 # A dry, short repeat on the leader. The oxide shed from the cassette
 # masks the room until the other, very close voice gets there.
 for t,dur,f,g,w in [(.411,30.623,5098,.175,-.143),(.93,11.178,193,.074,.056),(11.695,11.733,418,.068,-.307),(22.57,8.527,677,.064,.333),(27.49,4.126,3981,.126,-.057)]:
  a=times(dur)
  static=.04*np.sin(a*p*120)+.031*np.sin(a*p*240)+.127*rattle(a,135,228)
  hiss=.092*rattle(a,f,527)
  hiss*=.673+.092*np.sin(a*37.89)
  fx(t,norm((static+hiss)*np.linspace(1,.336,len(a))),g,w,.124)
 for t,i in [(.413,1),(.567,.39),(1.021,.193),(30.841,.881)]:
  fx(t,grind(.078,392),.172*i,-.303,.177)
  fx(t+.018,metal(377,.937,.146,.665),.216*i,-.329,.19)
 for sec,pn in [(3.932,-.402),(6.331,.354),(7.629,.474),(10.882,.237),(18.917,-.134),(20.508,-.618),(24.319,.52),(30.63,.017),(38.871,-.48),(54.179,.212)]:
  fx(sec,air(1.16,1429),.048,pn,.265)
  fx(sec+.423,metal(r(164,889),.428,.223,.68),.036,pn,.234)
 fx(19.992,beads(.754,6),.091,-.213,.34)
 fx(23.531,beads(.38,3),.099,-.274,.42)
 fx(31.099,metal(202,1,.17,.517),.281,.163,.21)
 fx(31.108,boom(2.039,81),.294,.14,.368)
 fx(31.119,metal(371,1,.589,.343),.212,.18,.346)
 fx(31.638,grind(.291,767),.115,.203,.314)
 # Use the same arc lengths as the marks in the camera negative.
 spec="import {nibTimings} from './src/cinema/hand60.ts';console.log(JSON.stringify(nibTimings))"
 for start,end,pos in json.loads(subprocess.check_output(['node','--input-type=module','-e',spec])):
  duration=max(end-start,.014)
  x=times(duration)
  energy=np.sin(p*x/duration)**.677
  scrape=(.144*rattle(x,868,1116)+.057*rattle(x,2568,3421))*(.722+.161*np.sin(x*r(105,528))+.117*np.sin(x*42.6))
  pan=-.364+(pos-.195)*5.66
  fx(start,(scrape*energy),r(.233,.472),pan,.074)
  fx(start,metal(r(220,610),.281,.047,.361),.216,pan,.197)
 fx(53.471,metal(817,.288,.207,.437),.174,-.525,.121)
 fx(53.619,metal(496,.187,.329,.632),.117,-.394,.163)
 d.ring(56.976,1.568,.305,-.091,4691)
 # The last third of the answer is in the applicant's own hand.
 d.score(.427,drone([38,45,48,55],15.316),.172,-.246)
 d.score(8.951,swell(8.351,97.999),.103,-.074)
 d.score(13.812,drone([33,40,45,51],16.935,True),.17,.119)
 d.score(21.531,drone([31,42,50],8.851),.22,-.181)
 d.score(25.514,swell(5.603,77.78),.209,.059)
 d.score(31.118,drone([31,38,51,60],9.264),.092,.138)
 d.score(40.331,drone([27,39,47,49,55],16.396,True),.261,-.071)
 d.score(46.276,swell(9.73,36.707),.209,.038)
 for t,n,v in [(1.178,50,.032),(7.96,53,.061),(12.465,52,.061),(14.167,41,.053),(24.646,46,.061),(33.701,65,.043),(35.066,62,.048),(36.666,61,.045),(41.618,60,.068),(44.879,67,.056),(48.484,60,.074),(50.693,58,.091),(52.354,55,.068),(52.866,63,.064)]:
  d.score(t,piano(n,.53),v*2.47,-.131,.475)
  d.score(t+.083,chime(n+12,.639),v*.84,.242,.483)
 d.end(.969)

def portion():
 # Syrup on the counter, a wet cap, a freewheel, then two very different
 # air columns. The water at the western steps replaces the long strings.
 d=Dub('portion',87.75,643827)
 fx=d.put
 for t,key,pn,wire,v,ech in [
   (1.137,'bought61',-0.138,0.027,0.974,0.083),
   (5.816,'stopper61',0.157,0.043,0.942,0.14),
   (8.615,'oneOnly61',-0.143,0.033,0.998,0.105),
   (16.176,'companions61',-0.221,0.067,0.915,0.417),
   (20.996,'unfair61',0.181,0.051,0.907,0.344),
   (26.823,'split61',-0.175,0.042,0.942,0.312),
   (29.447,'tooMuch61',0.177,0.02,0.893,0.241),
   (36.337,'comeWith61',-0.062,0.003,0.988,0.071),
   (41.151,'askHer61',-0.044,0.019,0.981,0.116),
   (45.721,'iceBag61',0.151,0.025,0.976,0.138),
   (63.127,'each61',0.048,0.002,1.026,0.163),
   (73.714,'leftOver61',0.019,0.002,1.017,0.154)]:
  d.vocal(t,key,v,pn,wire,ech)
 for t,h,b,j,v in [(-2.621,13.314,352,-.432,.121),(4.76,12.374,429,.369,.089),(12.879,14.458,1126,-.153,.095),(25.904,16.293,831,.064,.084),(38.349,14.68,486,-.35,.071),(48.371,10.418,968,.343,.098)]:
  fx(t,air(h,b),v,j,.276)
 def tap(t,f,v,w,k=.201):
  fx(t,metal(f,1,k,.512),v,w,.203)
 for t,f,v,w in [(.482,1572,.054,.193),(.537,2187,.051,.15),(.674,3213,.043,.138),(1.11,2326,.025,.043),(3.378,1131,.036,-.449),(5.042,1787,.043,.442),(5.677,443,.127,.231),(5.7,937,.082,.189),(8.657,2184,.037,-.268),(10.409,596,.076,.257),(11.212,1617,.044,-.013),(12.192,2592,.057,.09)]:
  tap(t,f,v,w)
 # Crown opener pressure drop and cavity resonance. Tiny, discrete bubbles
 # join the continuous jet just as the cap clears the top bead.
 x=times(.525)
 pop=np.sin(2*p*(411*x-14.19*np.exp(-32*x)))*envelope(x,38,1508)
 pop+=1.23*np.sin(2*p*x*147)*envelope(x,73,2412)
 pop+=rattle(x,1683,4661)*envelope(x,139,3466)
 fx(12.356,norm(pop),.408,-.144,.283)
 x=times(3.29)
 gas=(rattle(x,4638,4771)+rattle(x,3166,887)*.57)*(.59+norm(smooth(rng.standard_normal(len(x)),772)))
 fx(12.354,norm(gas*envelope(x,4.1,161)),.256,-.117,.132)
 for t,g,c,n in [(12.359,.093,.923,76),(12.756,.053,1.41,47),(13.812,.027,.871,26),(14.293,.021,.521,14),(28.796,.051,.78,20),(31.946,.027,.651,13)]:
  fx(t,beads(c,n),g,-.172,.109)
 for t,g in [(13.43,.136),(13.742,.091),(13.877,.061),(13.949,.036),(13.976,.024),(14.021,.021)]:
  tap(t,3052,g,-.373,.223); tap(t+.0008,1314,g*.467,-.296,.237)
 # A little glass chime remembers the four taps at the closed door.
 for t,n,v in [(1.899,74,.061),(9.849,81,.065),(14.471,79,.049),(16.581,76,.033),(26.713,81,.046),(33.653,74,.079),(41.031,69,.053)]:
  tap(t,hz(n),v,.471,2.868)
  tap(t+.036,hz(n)*1.031,v*.54,.424,1.89)
 for t in [15.991,33.898,42.043]:
  fx(t,norm(street_sound('yard58')),.053,.523,.79)
 # Air drawn through the mouth, little packet of ice.
 for t in [29.318,30.143,69.179,70.048]:
  fx(t,low(beads(.192,6,True),548),.117,-.186,.17)
  fx(t+.09,low(air(.272,1688),1374),.064,-.211,.08)
 fx(49.755,grind(.573,259),.11,-.356,.051)
 for i in range(19):
  t=r(49.997,50.917)
  tap(t,r(849,2672),r(.016,.066),r(-.489,.17),r(.054,.298))
  fx(t,metal(r(167,492),.733,.102,.612),r(.022,.055),-.331,.066)
 fx(51.111,boom(.879,108),.109,-.422,.299)
 bell=norm(street_sound('handlebar58'))
 fx(53.266,bell,.21,-.412,.319)
 fx(55.681,bell,.113,.27,.492)
 for i in range(41):
  a=i/40
  tap(51.216+4.968*a+.813*np.sin(2.2*a)+r(-.013,.013),r(882,1094),.019*(1.-.77*a),.674*a-.413,.072)
 # A single horn crosses the opening in the wall. Harmonically related
 # pitches beat out at sea, with a softer echo from the far shore.
 x=times(4.91)
 a=np.clip(x*7,0,1)*np.clip((2.35-x)*4,0,1)
 breath=1+.0014*np.sin(x*6)-.009*np.exp(-13*x)
 horn=sum(np.sin(x*f*breath*2*p)*v for f,v in [(97.773,.921),(195.99,.723),(147.541,.61),(294.659,.332),(392.88,.144),(589,.075)])
 horn=norm((horn+.064*rattle(x,326,129))*a)
 fx(58.617,horn,.094,-.33,.62);fx(59.363,low(horn,347),.031,.489,.691)
 for i in range(11):
  a=54.145+i*2.999+r(-.49,.55)
  fx(a,hush(r(3.66,6.97)),r(.036,.065),r(-.456,.479),.164)
  fx(a+.361,air(r(3.447,5.913),r(669,1221),1.4),r(.143,.271),r(-.714,.804),.107)
  fx(a+1.374,air(r(1.937,3.431),r(2116,3542),.76),r(.057,.129),r(-.63,.571),.141)
  fx(a+1.794,beads(r(1.091,2.39),167,True),.021,-.516,.092)
 tap(70.448,682,.121,-.076,.265)
 tap(70.457,1364,.084,-.103,.431)
 fx(70.454,boom(.617,165),.084,-.117,.109)
 # In the first kitchen the last beat was empty. In this version one
 # note belongs to each girl, separated by the missing beat, in unison.
 for t,ch,L,v in [(2.687,[38,45,53],11,.089),(14.192,[45,52,62],10.441,.15),(23.611,[34,41,53,57],11,.18),(33.261,[36,43,50,55],13,.141),(44.17,[33,45,52,55],12,.114),(54.263,[38,45,53,60],10.791,.134),(60.198,[34,45,50,53],12.37,.091),(67.224,[36,43,52,55],7.879,.126),(78.179,[38,45,53,57],8.596,.189)]:
  d.score(t,drone(ch,L),v,-.085)
 for t,n,v in [(1.079,45,.089),(9.927,52,.067),(14.301,62,.23),(15.077,69,.134),(15.893,67,.158),(18.241,64,.118),(19.499,62,.1),(20.74,60,.107),(24.456,58,.174),(25.596,57,.161),(26.835,53,.112),(29.817,57,.129),(31.104,69,.094),(33.436,43,.196),(34.539,50,.144),(35.937,55,.116),(39.876,62,.139),(43.683,57,.116),(46.148,64,.133),(49.812,60,.164),(51.967,57,.184),(52.984,60,.214),(54.287,62,.228),(57.915,69,.109),(61.478,67,.156),(65.652,64,.12),(67.722,62,.086),(70.396,60,.119),(72.321,45,.106),(78.663,50,.217),(79.839,57,.163),(80.911,55,.179),(83.013,52,.149),(84.374,50,.147)]:
  d.score(t,piano(n,.611),v,-.244,.413)
  if n>=55:d.score(t+.061,piano(n-12,.293),v*.729,.236,.51)
  if 14<t<35 or t>77:d.score(t+.066,chime(n+12,.482),v*.339,.383,.554)
 d.automate('scene',[(0,.91),(45,.91),(57,1.09),(70,.894),(72,.603),(78,.846),(84.59,.968),(87.74,.029)])
 d.end(.971)
def star():
 # Seven sheets, one price. The daughter and the girl in the hall trade
 # the broken nursery interval. The door stays between them until the end.
 d=Dub('star',75.875,829915)
 fx=d.put
 for t,key,pn,wire,v,ech in [
   (2.178,'sixSheets61',-0.164,0.073,0.986,0.12),
   (6.337,'saved61',0.235,0.036,0.961,0.139),
   (10.628,'change61',0.173,0.052,0.984,0.143),
   (20.716,'callHouse61',-0.19,0,0.981,0.161),
   (25.561,'vacant61',0.115,0.403,0.945,0.286),
   (27.894,'present61',-0.086,0.01,0.981,0.086),
   (32.318,'passPaper61',-0.062,0.015,0.97,0.097),
   (40.348,'missing61',0.124,0.216,0.937,0.106),
   (43.27,'draw61',-0.071,0.006,0.987,0.062),
   (50.141,'send61',-0.052,0.008,0.986,0.143),
   (55.94,'letGo61',0.274,0.482,0.913,0.344),
   (63.56,'holding61',0.071,0.091,1.035,0.069)]:
  d.vocal(t,key,v,pn,wire,ech)
 for t,h,b,j,v in [(-4.226,13.347,278,-.346,.103),(3.914,11.801,469,.368,.081),(10.914,10.408,1621,-.243,.118),(16.718,14.23,602,.122,.086),(21.442,13.915,261,-.243,.088),(30.278,13.182,322,.433,.091),(39.275,19.485,756,-.271,.084),(48.681,15.886,180,.419,.148),(60.211,12.543,237,-.322,.072)]:
  fx(t,air(h,b),v,j,.26)
 def paper(t,L,pn,v=.164,gloss=.69):
  x=times(L)
  rug=np.sin(p*x/L)**.72*(.785+.13*np.sin(59*x)+.1*np.sin(171*x+.065))
  sound=.29*rattle(x,641,1469)+.237*rattle(x,2727,4931)*gloss+.161*rattle(x,170,846)
  fx(t,sound*rug,v,pn,.111)
  fx(t+.007,metal(302,.165,.032,.385),v,pn,.126)
 for t,f,v,pn in [(.438,1206,.061,.23),(.472,2610,.041,.298),(.928,761,.079,-.21),(1.011,1445,.063,-.206),(1.838,488,.074,-.322),(3.045,841,.055,.183),(5.122,446,.112,.07),(9.813,274,.146,.1),(10.241,418,.077,.114),(14.639,1484,.044,-.127)]:
  fx(t,metal(f,1,.279,.52),v,pn,.193)
 # Fingertip skimming the stack, and one sheet at a time.
 for k in range(7):
  paper(5.636+.082*k+r(0,.012),.127+r(.002,.053),-.221+.024*k,.17-.005*k)
 for t,h,x,v in [(1.211,.56,.194,.071),(4.015,.213,-.23,.112),(6.192,.288,-.097,.128),(8.492,.231,.16,.123),(9.15,.371,.051,.148),(13.894,.37,.176,.132),(14.736,.545,-.233,.111),(18.816,.268,-.327,.118)]:
  paper(t,h,x,v)
 for t,f,v in [(16.329,1907,.145),(16.673,3228,.066),(16.92,2441,.091),(17.313,1917,.086),(18.279,2422,.054)]:
  fx(t,metal(f,1,1.024,.243),v,-.428,.667)
 fx(15.904,air(3.114,1629),.126,.444,.481)
 for t,pn,v in [(17.813,.174,.123),(18.261,-.132,.151),(18.783,.142,.146),(19.318,-.112,.168)]:
  d.step(t,pn,v,False)
 # Two dry taps and, on the other side, a very small shuffle on lino.
 for t,v in [(19.799,.377),(20.04,.293)]:
  fx(t,boom(.397,137),v,.145,.539)
  fx(t+.007,metal(327,1,.144,.58),v*.611,.167,.379)
  fx(t+.027,metal(846,1,.231,.336),v*.279,.15,.311)
 for t in [23.759,24.135,24.498,24.761]:
  fx(t,boom(.473,164),.111,.291-(t-23.8)*.259,.439)
  fx(t+.031,air(.197,794),.114,.223-(t-23.8)*.269,.512)
 fx(25.3,grind(.169,383),.068,.121,.35)
 fx(27.385,breath(.413),.092,-.145,.16)
 fx(29.218,grind(.714,146),.107,-.177,.292)
 fx(30.382,air(1.445,810),.163,-.248,.11)
 fx(31.193,boom(.484,110),.169,.151,.178)
 fx(31.246,metal(322,1,.164,.357),.176,.215,.213)
 for k in range(5):
  paper(31.159+k*.069,r(.092,.181),.209-.062*k,.114)
 # The sheet lands. Its next two advances belong to someone else.
 for t,h,x,v in [(32.11,.412,.05,.092),(33.416,.354,-.125,.123),(33.659,.168,-.212,.129),(34.502,1.396,-.213,.111),(35.826,1.118,-.167,.079),(37.137,.551,-.042,.164),(38.938,.293,.08,.081),(42.391,.328,.11,.099),(44.213,.248,-.167,.098),(49.628,.181,.032,.117),(51.894,.198,.123,.067),(60.305,.325,-.116,.214),(68.428,.867,.094,.211)]:
  paper(t,h,x,v,.538)
 fx(33.668,metal(294,.872,.111,.327),.165,-.249,.129)
 fx(34.636,grind(2.201,833),.051,-.182,.123)
 fx(37.183,grind(.328,1183),.09,-.103,.231)
 fx(45.61,grind(.223,325),.08,.313,.167)
 for tt,f,v in [(45.714,783,.094),(46.243,423,.113),(46.292,587,.088),(49.227,572,.114),(49.365,744,.065)]:
  fx(tt,metal(f,1,.134,.613),v,.22,.229)
 for start,end,pn in [(47.114,47.685,-.119),(47.692,48.521,.017)]:
  x=times(end-start)
  force=np.sin(x*p/(end-start))**.613
  tone=(.155*rattle(x,868,1116)+.063*rattle(x,2568,3421))*(.642+.237*np.sin(384*x)+.127*np.sin(61*x))
  fx(start,tone*force,.548,pn,.11)
  fx(start,metal(402,.291,.084,.435),.351,pn,.174)
 fx(53.365,breath(1.661),.135,-.141,.193)
 fx(54.317,metal(217,.189,.874,.313),.22,.293,.589)
 fx(58.041,air(.861,471),.071,.49,.523)
 # Two pairs staggered by 719 ms. The second is heavier and soaked.
 for k,(t,pn,v) in enumerate([(58.814,.38,.157),(59.388,-.416,.514),(60.107,.628,.61)]):
  d.step(t,pn,v)
  fx(t+.072,boom(1.072,50-4*k),v*.783,pn*.43,.426)
  fx(t+.157,metal(347-k*48,1,.463,.698),v*.317,pn*.83,.516)
  fx(t+.234,beads(1.141,38,True),v*.192,pn,.611)
 fx(61.149,beads(1.783,17),.134,-.446,.361)
 fx(61.41,breath(1.172,False),.192,.57,.419)
 fx(62.116,metal(516,.477,.427,.647),.176,-.317,.428)
 fx(65.791,breath(1.69,False,False),.142,-.371,.434)
 fx(67.138,metal(172,1,.343,.787),.21,-.264,.461)
 fx(67.553,grind(.563,132),.265,.56,.374)
 fx(68.138,boom(1.474,52),.343,.261,.424)
 fx(68.198,grind(1.743,137),.425,-.169,.389)
 fx(68.416,grind(1.381,487),.169,.132,.328)
 x=times(1.616)
 warp=np.sin(x*p/1.616)**1.446
 f=584+91*np.sin(x*3.632)+33*np.sin(x*27.82)+9*np.sin(x*94)+x*83
 phase=np.cumsum(2*p*f/S)
 fx(68.247,norm((np.sin(phase)+.347*np.sin(phase*1.012)+.36*np.sin(phase*3.217))*warp*(.93+.192*np.sin(66*x))),.213,.129,.527)
 fx(69.933,metal(177,.93,1.52,.609),.253,-.121,.524)
 fx(70.112,beads(1.131,32,True),.14,.316,.43)
 fx(71.165,air(.957,2710),.171,-.192,.371)
 fx(72.317,gear(.281),.313,-.131,.173)
 fx(72.363,boom(2.761,49),.574,.07,.296)
 fx(72.369,metal(103,1,.581,.817),.412,-.092,.323)
 fx(72.37,air(.206,1669),.479,.043,.413)
 fx(72.381,metal(286,1,.348,.64),.311,.097,.358)
 fx(72.433,metal(521,.813,.387,.698),.226,.108,.374)
 fx(73.209,beads(1.819,9,True),.149,.429,.358)
 paper(74.312,.162,-.111,.151)
 # A clockwork waltz at first. When the star is repaired the music
 # stops waiting for the second player. The last answer has no score.
 for t,ch,L,v in [(.29,[38,45,53],12.295,.124),(9.692,[34,41,53,57],10.703,.128),(18.721,[36,43,50,55],10.05,.113),(27.801,[38,45,53],11.172,.121),(33.426,[33,45,52,55],10.928,.133),(42.143,[36,43,52,55],10.883,.112),(48.548,[38,50,57],7.642,.117),(56.69,[26,38,45,51],6.452,.218),(66.789,[26,33,43],7.391,.237)]:
  d.score(t,drone(ch,L,t>56),v,-.121)
 for t,n,v in [(.891,50,.148),(2.927,57,.09),(4.943,53,.091),(6.932,57,.076),(8.915,62,.162),(9.525,69,.094),(10.138,67,.131),(11.971,64,.128),(12.93,62,.161),(13.922,60,.163),(14.935,58,.119),(18.677,53,.143),(22.6,50,.092),(24.581,55,.108),(27.688,62,.128),(28.943,57,.132),(30.212,65,.145),(31.526,64,.161),(33.693,62,.152),(36.9,69,.109),(37.68,67,.146),(39.991,64,.119),(42.32,62,.121),(44.52,60,.09),(46.149,57,.076),(48.558,62,.191),(49.383,69,.134),(50.233,67,.141),(51.93,64,.113),(53.693,62,.131),(54.592,60,.074),(58.855,48,.127),(60.128,47,.142)]:
  d.score(t,piano(n,.508),v,-.241,.433)
  if n>=55:d.score(t+.054,chime(n+12,.524),v*.569,.262,.571)
 d.score(54.889,swell(4.524,69.3),.141,.084)
 d.score(58.811,swell(3.919,46.25),.245,-.062)
 d.score(66.31,swell(5.81,43.65),.221,-.097)
 d.score(72.344,piano(26,.744),.295,.109,.184)
 d.automate('scene',[(0,1),(54,1),(58,.723),(59.339,1),(62.635,.914),(63.277,.089),(65.841,.343),(67,1),(73.6,.713),(75.818,.02)])
 d.end(.967)
if __name__=='__main__':
 for n in sys.argv[1:] or ['eye']:globals()[n]()
