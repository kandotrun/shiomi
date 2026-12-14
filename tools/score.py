"""Original score for The Line Below. A four-note ringing figure glimpsed through water.
Modal synthesis, modelled piano strings, brushed metal, glass, irregular room impulse responses.
The gaps are part of the arrangements. No loops or samples from other music.
"""
import numpy as np
from scipy import signal
import subprocess
from pathlib import Path
from math import pi
S=32000
rng=np.random.default_rng(87312)
rnd=rng.uniform
dest=Path('assets/sounds')
def butter(a,f,mode='lowpass'):
 return signal.sosfilt(signal.butter(2,f,btype=mode,fs=S,output='sos'),a)
def times(seconds):return np.arange(int(seconds*S))/S
def envelope(t,k,a=1):return np.exp(-t*k)*np.clip(t*a,0,1)
def hz(m):return 440*2**((m-69)/12)
def piano(note,v):
 f=hz(note)
 t=times(8.6 if note<55 else 6.7)
 h=0
 gain=np.interp(note,[28,55,73,89],[.79,1,.971,.761])
 for det in [-.0012,0,.0018]:
  for i in range(1,12):
   p=f*i*(1+det)*(1+.000088*i*i)**.5
   if p>14000:break
   weight=([1,.63,.395,.16,.126,.181,.107,.065,.046,.038,.016][i-1])*(.55+.48*v)**(i*.44)*rnd(.84,1.13)
   life=.472+.13*i+.003*max(0,note-38)+.019*i*i
   angle=2*pi*p*t+.073*np.exp(-t*5)+rnd(-.064,.044)
   h+=weight*np.sin(angle)*envelope(t,life,410/i**.41)
 noise=butter(butter(rng.standard_normal(len(t)),3100),220,'highpass')
 return gain*v*(.16*h+noise*envelope(t,93,890)*.43+.088*np.sin(2*pi*t*53)*envelope(t,18,157))
def drone(N,L,deep=False):
 t=times(L);q=0
 for i,n in enumerate(N):
  f=hz(n);a=rnd(.083,.293)
  for det in [1.003,.9984,1.008]:
   u=2*pi*f*t*det+.44*np.sin(t*2*pi*a)+.066*np.sin(t*2*pi*5.012)
   q+=(np.sin(u)+np.sin(2*u)*.217+np.sin(u*3)*.091)*(.54+.37*np.sin(t*.714+rnd(0,6.28)))
 q+=.63*butter(rng.standard_normal(len(t)),560 if deep else 1520)
 return q*np.sin(pi*t/L)**1.18*.094
def chime(n,v):
 t=times(8);f=hz(n);h=0
 for i,k in enumerate([1,1.0025,2.714,4.081,5.394,6.24,7.15]):
  h+=np.sin(t*(2*pi*k*f))*envelope(t,.67+i*.27,319)*(.62**i)
 return h*v*.267
def space(seconds):
 t=times(seconds)
 ir=butter(rng.standard_normal(len(t)),3762)*np.exp(-7.32*t/seconds)*np.clip((t-.028)*23,0,1)
 ir*=.786/(np.linalg.norm(ir)+1e-8)
 for a,x in [(.036,.139),(.051,-.247),(.133,.085),(.169,-.112)]:
  ir[int(S*a*rnd(.9,1.08))]+=x
 return ir
def save(key,x,level=.76,rate='88k'):
 x=butter(x,31,'highpass')
 rms=np.sqrt(np.mean(x**2)+1e-9)
 x=.931*np.tanh(x*level*.113/rms)
 y=np.minimum(np.abs(x)*1.01,.999)*np.sign(x)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(S),'-ac','2','-i','-','-map_metadata','-1','-codec:a','libmp3lame','-b:a',rate,str(dest/(key+'.mp3'))],input=y.T.astype('float32').tobytes(),check=True)
 print(key,round(x.shape[1]/S,2),flush=True)
score={
 'kitchen':(66,[
 (0,[38,45,52,57]),(13,[36,43,48,55]),(26,[34,41,50,53]),(39,[33,45,52,58]),(52,[38,45,53,55])],
 [(3,62),(4.29,69),(6.341,67),(9.27,64),(15,60),(17.2,67),(18.32,69),(22.318,65),(26.318,46),(27.3,58),(28.71,62),(31.2,69),(33.8,67),(34.7,65),(39.423,57),(42.9,64),(44.5,62),(52.3,62),(53.43,69),(55.812,67),(60.13,64)]),
 'depths':(73,[(0,[28,35]),(19,[27,34,41]),(39,[28,36,47]),(54,[29,34,41])],
 [(4,52),(5.46,59),(8.327,57),(16.6,54),(28.1,46),(30.131,53),(35.9,55),(49.21,64),(50.43,71),(52.74,69),(55.421,66),(60.7,50)]),
 'return':(79,[(0,[38,45,53]),(11,[34,41,50]),(22,[36,43,52]),(33,[33,45,52]),(44,[34,41,46]),(55,[35,42,51]),(66,[38,45,52])],
 [(1,38),(1.6,57),(2.46,62),(3.66,69),(6.14,67),(8.984,64),(12,58),(13.6,62),(15.1,69),(16.16,70),(16.96,69),(19.16,65),(23,48),(24.13,60),(25.17,64),(26.37,67),(28.27,72),(30.3,70),(32,69),(34.5,45),(35.5,61),(39.041,64),(40.7,69),(44.4,46),(45.7,62),(47.03,69),(49.1,67),(53.5,64),(56.1,59),(57.619,66),(61.8,65),(65.4,61),(66.5,50),(68.3,62),(69.7,69),(71.4,67),(75,62)]),
 'signal':(54,[(0,[34,40,47]),(10,[35,43,48]),(20,[34,41,47]),(36,[28,35,46,51])],
 [(1,58),(9,66),(11,65),(21,51),(23.17,58),(25.45,55),(36,52),(40.41,60),(42.47,63)]),
 'quay':(68,[(0,[36,43,52]),(17,[38,45,55]),(34,[34,41,50]),(51,[39,46,53])],
 [(1.33,55),(6,67),(9.4,60),(14.85,55),(22.14,62),(23.44,69),(27.14,67),(32.99,64),(41.232,50),(44.77,62),(52.7,63),(54.09,65),(56.84,62),(63,58)])
}
for key,(L,pads,melody) in (score.items() if __name__=='__main__' else []):
 dark=key in ('depths','signal')
 track=np.zeros((2,S*L))
 def put(t,a,pan=0,gain=1):
  start=int(S*t)
  if start>=track.shape[1]:return
  arr=a[:track.shape[1]-start]
  track[:,start:start+len(arr)]+=arr[None,:]*np.array([[1-pan],[1+pan]])*gain
 for j,(t,ch) in enumerate(pads):
  d=(pads[j+1][0] if j+1<len(pads) else L-3)-t
  put(t,drone(ch,d+3,dark),.08*(-1)**j,.85 if dark else .56)
  if dark:put(t+.073,drone([n+12 for n in ch],d+1),-.19,.36)
  elif key!='quay':
   put(t+.21,piano(ch[0],.566),-.134,.39)
   put(t+.369,piano(ch[-1],.53),.084,.38)
 for t,n in melody:
  voice=chime if key in ['signal','quay'] else piano
  put(t,voice(n,rnd(.535,.847)),rnd(-.239,.23),.636 if dark else .873)
  if key=='return' and t>=52:put(t+.14,chime(n+12,.27),.32,.48)
 if key=='signal':
  t=times(1)
  for j in range(29):
   p=j*.893+12
   put(p,np.sin(2*pi*t*(49+16*np.exp(-t*8.66)))*envelope(t,7,64),-.121,.146+.022*j)
   put(p+.308,chime(51,.276),.291,.281)
 for i in range(2):
  room=signal.fftconvolve(track.mean(0),space(4.73 if dark else 3.32))[:track.shape[1]]
  track[i]=track[i]*(.38 if dark else .691)+room*(.896 if dark else .631)
 track[:,-3*S:]*=np.linspace(1,0,3*S)**2
 save(key,track,.624)

def daybreak():
 # The child counted in fours; the last stroke was silent. For the
 # return home, answer the kitchen's rising fifth in the lower voice.
 global rng,rnd
 rng=np.random.default_rng(701327)
 rnd=rng.uniform
 L=72
 t0=.386
 x=np.zeros((2,L*S))
 ir=[space(2.67),space(2.938)]
 def add(t,sample,vol,pan=0,echo=.316):
  n=int(S*(t+t0))
  a=sample.copy()*vol
  for j in (0,1):
   p=1+(j*2-1)*pan
   wet=signal.fftconvolve(a,ir[j])*echo
   wet[:len(a)]+=a*p
   k=min(len(wet),L*S-n)
   if k>0:x[j,n:n+k]+=wet[:k]
 # A lamp hum fades as the ferry horn wakes the port.
 for k,(t,ch) in enumerate([(0,[38,45,52]),(9,[34,41,50,57]),(18,[36,43,50,52]),(27,[33,45,52,55]),(36,[38,45,52,53]),(45,[34,45,50,53]),(54,[36,43,48,52]),(63,[38,45,53,57])]):
  add(t,drone(ch,10.123),.403,(-1)**k*.19,.168)
  for j,count in enumerate([0,1,2,4,5,6,8,9,10]):
   # Keep the empty beat, including at the cadence.
   r=count%4
   v=ch[0] if r==0 else ch[1] if r==1 else ch[2]
   a=t+.75*count+rnd(-.03,.036)
   add(a,piano(v,rnd(.314,.486)),(.412,.233,.151)[r],-.276,.49)
   if r==2:add(a+.059,chime(v+12,.211),.107,.313,.547)
 for t,n,amp in [
  (1.486,62,.79),(2.283,69,.67),(3.087,67,.64),
  (5.23,64,.656),(6.44,62,.61),(8.115,60,.52),
  (9,57,.626),(10.136,60,.543),(10.567,62,.68),
  (12.113,65,.69),(12.882,64,.553),(14.497,62,.614),
  (15.087,57,.62),(15.498,58,.62),(16.871,60,.613),
  (18.036,62,.707),(18.84,69,.622),(19.599,67,.621),
  (21.043,72,.746),(21.828,71,.609),(22.541,67,.571),
  (24.097,64,.548),(24.8,62,.586),(25.541,60,.566),
  (27.042,57,.728),(27.818,59,.532),(28.588,60,.561),
  (30.007,64,.64),(31.029,67,.688),(31.636,65,.57),
  (33.03,64,.521),(33.887,61,.616),(34.624,57,.521),
  (36.056,62,.682),(36.826,69,.574),(37.574,67,.512),
  (39.256,64,.441),(40.362,62,.41),
  (44.972,53,.521),(45.822,60,.473),(46.667,62,.462),
  (47.973,65,.494),(48.761,64,.428),(49.586,62,.397),
  (51.073,69,.512),(52.156,70,.422),(52.604,69,.431),
  (54.021,67,.497),(54.879,64,.489),(55.642,60,.472),
  (57.097,62,.531),(58.216,64,.479),(58.739,67,.524),
  (60.04,65,.517),(60.832,64,.393),(61.606,60,.341),
  (63.129,62,.54),(64.082,69,.46),(64.726,67,.429),(66.082,62,.28)
 ]:
  add(t,piano(n,amp),.664,.253,.42)
  if amp>.65:add(t+.071,piano(n-12,.42),.243,-.035,.547)
  if n>=67:add(t+.032,chime(n+12,.272),.146,.409,.544)
 x[:,-4*S:]*=np.linspace(1,0,4*S)**2
 save('daybreak',x,.73,'160k')

if __name__=='__main__':daybreak()
