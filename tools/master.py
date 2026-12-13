"""Clean and trim stock narration takes before applying telephone filtering in Web Audio."""
from pathlib import Path
import json
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d,uniform_filter1d
import subprocess
import hashlib
raw=Path('.work/voice/eleven');dest=Path('assets/sounds/lines');dest.mkdir(parents=True,exist_ok=True)
lengths={}
for fn in raw.glob('*.wav'):
 k=fn.stem
 out=dest/(k+'.mp3')
 a,sr=sf.read(fn)
 # Remove DC, stabilize breath level, preserve intact word onsets and final consonants.
 fil=signal.butter(2,74,btype='high',fs=sr,output='sos')
 a=signal.sosfilt(fil,a)
 env=np.sqrt(np.maximum(0.,uniform_filter1d(a*a,int(sr*.028))))
 ids=np.nonzero(env>max(.00017,np.percentile(env,97)*.023))[0]
 if not len(ids):print('silent',k);continue
 lo=max(0,ids[0]-int(.171*sr));hi=min(len(a),ids[-1]+int(.273*sr))
 a=a[lo:hi];env=env[lo:hi];target=np.quantile(env,.83)
 a=a/(target+.000001)*.133
 e=maximum_filter1d(np.abs(a),int(.085*sr))
 a=a*np.minimum(1.26,np.power(.68/(.011+e),.446))
 a=.944*np.tanh(a*1.48)
 N=int(.03*sr)
 if len(a)<N*2:print('short',k);continue
 a[:N]*=np.linspace(0,1,N);a[-N:]*=np.linspace(1,0,N)
 lengths[k]=round(len(a)/sr,3)
 if not out.exists() or out.stat().st_mtime<max(fn.stat().st_mtime,Path(__file__).stat().st_mtime):
  subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-map_metadata','-1','-codec:a','libmp3lame','-b:a','64k',str(out)],input=a.astype('float32').tobytes(),check=True)
Path('src/audio/timing.js').write_text('export const timing='+json.dumps(lengths,sort_keys=True)+'\n')
print('mastered',len(lengths),round(sum(lengths.values()),2),'seconds')
