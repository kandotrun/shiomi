"""Original chamber cues. The rotary switch climbs against the weight of
the cable. Every fourth contact is missing. Both notes and stems are rendered
from the instrument models below, with independent room IRs per channel.
Use: OPENBLAS_NUM_THREADS=1 python tools/undertone.py leads
"""
from math import pi
from functools import lru_cache
import sys
import numpy as np
from scipy import signal
from score import S, hz, times, butter, piano, space, save, rng, rnd, envelope, chime

TAU = 2*pi
# One unloaded and one terminated telephone pair, magnetically bowed.
# The second string rings more sharply when the first one goes slack.
@lru_cache(maxsize=64)
def bow(n, seconds=11, grit=0):
    f=hz(n)
    t=times(seconds)
    start=rnd(.04,.33)
    a=(TAU*f)*t+start
    shake=np.sin(t*rnd(19,26)+1.62)*.013+np.sin(t*6.7)*.144
    onset=np.sin(pi*t/seconds)**1.816
    y=0.
    for j in (1,2,3,4,5,7,8,11,16):
        if j*f>S*.412: break
        u=rnd(.0,TAU)
        phi=a*j*(1+.000031*j**2)+u+(shake+.239*np.sin(t*2.62+u))*j
        shimmer=np.cos(3.612*t+u)*.212
        force=(1.1+shimmer+np.sin(t*.914+u)*.27)*(.49 if j==2 else 1)
        y+=force*np.sin(phi)/(j**(1.451-.167*grit))
    air=butter(butter(rng.standard_normal(len(t)),2600+1570*grit),374,'highpass')
    return (y+.058*air*(1.04+np.sin(t*7.11)))*onset*.277

@lru_cache(maxsize=32)
def relay(n, polarity=1):
    t=times(1.761)
    f=hz(n)
    hiss=butter(rng.normal(size=len(t)),3411)
    y=.477*hiss*envelope(t,147,1303)
    for k,b,g in [(1,3.941,.819),(1.27,8.136,.551),(2.423,6.741,.73),(4.76,11,.417),(8.319,34,.169)]:
        body=f*k*t*TAU+.489*np.exp(-t*66)*polarity
        y+=np.sin(body)*envelope(t,b,296)*g
    return y*.178

def piece(name, bars, score, level=.607, trail=4.85):
    out=np.zeros((2,S*bars))
    def note(p,a,vol,pan=0):
        p=int(S*p)
        count=min(out.shape[1]-p,len(a))
        if count<=0: return
        v=(pan+1)*pi*.25
        out[:,p:p+count]+=vol*np.outer([np.cos(v),np.sin(v)],a[:count])
    score(note)
    mono=out.mean(0)
    for k in range(2):
        tail=signal.fftconvolve(mono,space(trail))[:out.shape[1]]
        out[k]=.61*out[k]+.87*tail
    out[:,:S]*=np.linspace(0,1,S)**1.084
    out[:,-3*S:]*=np.linspace(1,0,3*S)**2
    save(name,out,level,'128k')

def leads(put):
    # Dry contact closure at three distances. Too irregular to be a
    # clock, always yielding to the two exposed bells in the play mix.
    for offset,n,chord in [
        (0,33,[33,40,46]),(8.68,34,[34,40,45]),(16.76,29,[29,36,45]),
        (24.3,28,[26,35,41]),(37.7,26,[26,38,40]),(48.39,33,[33,40,46]),
        (58.61,35,[26,38,41]),(66.82,33,[33,37,46])]:
        for j,p in enumerate(chord):
            put(offset+j*.37,bow(p,13,.36),[.218,.124,.073][j],[-.23,.283,.119][j])
        for j in range(12):
            r=j%4
            if r==3:continue
            at=offset+(.372-.04*(j/12))*j+rnd(-.012,.016)+.217
            put(at,relay(n+[0,12,7][r],-1),[.187,.042,.06][r],.53*np.sin(at))
            if r==2:put(at+.12,relay(n+19),.053,-.54)
    for t,n,pan in [(2,57,-.46),(3.673,60,.31),(5.28,69,.16),(12.113,65,-.28),
                    (16.31,57,.43),(18.516,55,.33),(19.033,48,.1),(25.21,52,-.38),
                    (29.64,58,.31),(32.66,57,-.21),(33.11,53,-.19),(46.936,45,.37),
                    (51.32,58,-.45),(53.51,60,-.32),(56.87,65,.33),(60.79,52,.13),
                    (64.51,53,.38),(65.42,57,.25),(68.39,61,.17),(69.92,69,-.41)]:
        put(t,piano(n,.349),.316,pan)
        if n>60: put(t+.513,bow(n-24,8,.53),.064,-pan)

def nightDuty(put):
    for i,(at,intervals) in enumerate([
        (0,(38,50,57)),(14,(37,45,53)),(27,(34,41,50)),
        (41,(36,48,52)),(57,(31,45,46)),(73,(26,38,57))]):
        for j,n in enumerate(intervals):
            put(at+j*.172,bow(n,18),.143/(1+j*.284),[.03,-.426,.437][j])
        put(at+2.93,relay(intervals[1]),.213,.5 if i%2 else -.63)
    for t,n in [(4,62),(5.383,69),(7.348,67),(16.933,57),(19.617,61),(23.193,64),
                (28.173,58),(29.734,65),(30.861,62),(41.9,67),(45.41,60),(51.224,64),
                (59.48,57),(62.74,62),(64.79,65),(67.119,69),(74.97,62),(78.186,64)]:
        put(t,piano(n,.472),.357,.216*np.cos(t*.6))
        put(t+.07,chime(n-24,.23),.192,-.276*np.cos(t*.6))

def carbonCopies(put):
    """When one girl sings, the excess on the second track answers later."""
    for i, (t, low, high) in enumerate([
        (0,38,69),(11,33,65),(21,34,64),(30,37,67),
        (42,26,62),(52,29,57),(66,33,61),(80,38,57)]):
        put(t, bow(low,16,.4),.169,0)
        put(t+1.044, bow(high-12,13),.071,-.247)
        put(t+1.344, bow(high-12+.107,13),.061,.257)
        for j in range(7):
            a=1 if j%2==0 else -1
            put(t+j*1.26+.028*i,relay(low+19,a),.115,a*.29)
            if j%3==0:
                put(t+j*1.26+.698,relay(low+12,-a),.113,-a*.53)
    motif=(69,67,62,64,65,62)
    for start, key, shift in [(1.84,0,.0),(22.364,-5,.611),(44.19,-12,1.3),(67,0,1.762)]:
        for delay, step in zip([.0,1.26,2.52,7.89,9.15,13.62],motif):
            n=step+key
            put(start+delay,piano(n,.341),.228,-.278)
            put(start+delay+shift+.012,chime(n,.113),.213,.31)

sections={'carbonCopies':(98,carbonCopies,.419,4.681),'leads':(81,leads,.582,5.512),'operator':(94,nightDuty,.486,6.232)}
if __name__=='__main__':
    for name in sys.argv[1:] or sections:
        piece(name,*sections[name])
