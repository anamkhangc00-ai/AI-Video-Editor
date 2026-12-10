# Robust Video Matting -> person-only RGBA (as ProRes 4444) at source fps
import sys, subprocess, numpy as np, onnxruntime as ort
src, model, out = sys.argv[1:4]
W,H=1280,720
sess=ort.InferenceSession(model,providers=["CPUExecutionProvider"])
dec=subprocess.Popen(["ffmpeg","-v","error","-i",src,"-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
enc=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgba","-s",f"{W}x{H}","-r","30","-i","-",
  "-c:v","prores_ks","-profile:v","4444","-pix_fmt","yuva444p10le","-alpha_bits","16",out],stdin=subprocess.PIPE)
rec=[np.zeros((1,1,1,1),np.float32)]*4
ds=np.array([0.4],np.float32)
n=0
while True:
    b=dec.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    img=np.frombuffer(b,np.uint8).reshape(H,W,3)
    x=(img.astype(np.float32)/255).transpose(2,0,1)[None]
    fgr,pha,*rec=sess.run(None,{"src":x,"r1i":rec[0],"r2i":rec[1],"r3i":rec[2],"r4i":rec[3],"downsample_ratio":ds})
    a=pha[0,0]
    fg=np.clip(fgr[0].transpose(1,2,0),0,1)
    # use original colours where fully opaque, model's estimated fg at soft edges (removes wall spill)
    rgb=np.where(a[...,None]>0.98, img.astype(np.float32)/255, fg)
    rgba=np.dstack([rgb,a]); enc.stdin.write((rgba*255+0.5).astype(np.uint8).tobytes()); n+=1
    if n%60==0: print(n,flush=True)
enc.stdin.close(); enc.wait(); print("frames",n)
