import sys,os,time,glob,json
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
dir=Path.home()/'.cache/huggingface/hub/models--kotoba-tech--kotoba-whisper-v2.0-faster/snapshots'
whisper=WhisperModel(str(next(dir.iterdir())),device="cpu",compute_type='int8',cpu_threads=int(os.getenv('ASR_THREADS','6')),local_files_only=True)
def read(p):
 a,s=sf.read(p)
 dur=len(a)/s
 segments,info=whisper.transcribe(resample_poly(a,16000,s).astype(np.float32),language='ja',beam_size=4,condition_on_previous_text=False,word_timestamps=False)
 segs=list(segments)
 words=[(round(w.start,2),round(w.end,2),round(w.probability,2),w.word) for k in segs for w in (k.words or [])]
 result={'dur':round(dur,3),'text':''.join(k.text for k in segs),'words':words}
 return result
for v in sys.argv[1:]:
 for p in sorted(Path(v).glob('*.wav')):
  j=p.with_suffix('.json')
  if j.is_file() and j.stat().st_mtime>p.stat().st_mtime:continue
  r=read(p);j.write_text(json.dumps(r,ensure_ascii=False))
  print(p.name,r['dur'],r['text'],flush=True)
