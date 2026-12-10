import sys,json
from faster_whisper import WhisperModel
m=WhisperModel(sys.argv[2],device="cpu",compute_type="int8")
import numpy as np,subprocess
aud=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-f","s16le","-ac","1","-ar","16000","-"],capture_output=True).stdout,np.int16).astype(np.float32)/32768
segs,info=m.transcribe(aud,word_timestamps=True,language="hi",beam_size=5,vad_filter=False)
out=[]
for s in segs:
    print(f"[{s.start:.2f}-{s.end:.2f}] {s.text}")
    for w in s.words: out.append([round(w.start,3),round(w.end,3),w.word.strip()])
json.dump(out,open(sys.argv[3],"w"),ensure_ascii=False,indent=0)
