import numpy as np, wave, sys
SR=48000; out=sys.argv[1]
def save(name,x):
    x=np.clip(x,-1,1); st=np.stack([x[0],x[1]],1) if x.ndim==2 else np.stack([x,x],1)
    with wave.open(f"{out}/{name}",'wb') as w:
        w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((st*32767).astype(np.int16).tobytes())
def svf_bp(x,fc,q=1.2):
    y=np.zeros_like(x);lp=bp=0.0
    for i in range(len(x)):
        f=2*np.sin(np.pi*fc[i]/SR); hp=x[i]-lp-bp/q; bp+=f*hp; lp+=f*bp; y[i]=bp
    return y
def onepole_lp(x,fc):
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); s=0.0
    for i in range(len(x)): s=(1-a)*x[i]+a*s; y[i]=s
    return y
rng=np.random.default_rng(7)
# --- whoosh: noise through rising-then-falling band-pass, stereo pan sweep
def whoosh(dur,f0,f1,f2,seed):
    n=int(dur*SR); t=np.arange(n)/SR; r=np.random.default_rng(seed)
    pk=0.55*dur
    fc=np.where(t<pk, f0*(f1/f0)**(t/pk), f1*(f2/f1)**((t-pk)/(dur-pk)))
    env=np.where(t<pk,(t/pk)**2.2,np.exp(-(t-pk)*7/(dur-pk)))
    y=svf_bp(r.standard_normal(n),fc,0.9)*env
    y/=np.abs(y).max(); pan=np.linspace(-0.6,0.6,n)
    return np.stack([y*np.sqrt((1-pan)/2),y*np.sqrt((1+pan)/2)])*0.9
save("whoosh1.wav",whoosh(0.75,300,2600,500,1))
save("whoosh2.wav",whoosh(0.6,400,3400,700,2))
# soft impact/pop for icon landing
n=int(0.5*SR);t=np.arange(n)/SR
thump=np.sin(2*np.pi*(90*t+ 60*(1-np.exp(-t*30))/30))*np.exp(-t*9)
click=onepole_lp(rng.standard_normal(n),3000)*np.exp(-t*60)*0.6
save("pop.wav",(thump*0.8+click)*0.8)
# --- soft background music: warm pad + gentle pluck arpeggio, 84bpm, Am-F-C-G
bpm=84; beat=60/bpm; bars=8; dur=bars*4*beat+2; N=int(dur*SR); T=np.arange(N)/SR
mtof=lambda m:440*2**((m-69)/12)
chords=[[57,60,64,69],[53,57,60,65],[48,55,60,64],[55,59,62,67]]
L=np.zeros(N);R=np.zeros(N)
for b in range(bars):
    ch=chords[b%4]; s=b*4*beat; e=s+4*beat
    i0,i1=int(s*SR),min(N,int((e+1.2)*SR)); t=T[i0:i1]-s
    env=np.clip(t/0.9,0,1)*np.clip((4*beat+1.2-t)/1.2,0,1)
    for k,m in enumerate(ch):
        f=mtof(m-12 if k==0 else m)
        for d,side in ((-0.06,0),(0.06,1)):
            ff=f*2**(d/12/1.0*0.1)
            v=(np.sin(2*np.pi*ff*t)+0.25*np.sin(4*np.pi*ff*t+0.3)+0.08*np.sin(6*np.pi*ff*t))*env*0.05
            (L if side==0 else R)[i0:i1]+=v
    # sub bass
    fb=mtof(ch[0]-24); L[i0:i1]+=np.sin(2*np.pi*fb*t)*env*0.09; R[i0:i1]+=np.sin(2*np.pi*fb*t)*env*0.09
    # pluck arp eighths
    arp=[ch[1]+12,ch[2]+12,ch[3]+12,ch[2]+12]
    for j in range(8):
        st=s+j*beat/2; a0=int(st*SR); a1=min(N,a0+int(0.9*SR)); tt=T[a0:a1]-st
        f=mtof(arp[j%4]); p=(np.sin(2*np.pi*f*tt)+0.3*np.sin(4*np.pi*f*tt))*np.exp(-tt*5.5)*np.clip(tt/0.004,0,1)*0.045
        pan=0.3*np.sin(j); L[a0:a1]+=p*(1-pan); R[a0:a1]+=p*(1+pan)
    # soft brushed hat + soft kick
    for j in range(4):
        st=s+j*beat; a0=int(st*SR)
        if j in (0,2):
            a1=min(N,a0+int(0.35*SR)); tt=T[a0:a1]-st
            k=np.sin(2*np.pi*(50*tt+40*(1-np.exp(-tt*35))/35))*np.exp(-tt*10)*0.12; L[a0:a1]+=k;R[a0:a1]+=k
        h0=int((st+beat/2)*SR); h1=min(N,h0+int(0.08*SR)); tt=T[h0:h1]-(st+beat/2)
        h=rng.standard_normal(h1-h0)*np.exp(-tt*60)*0.012; L[h0:h1]+=h;R[h0:h1]+=h
# simple stereo "room": short feedback delays
def room(x,seed):
    y=x.copy()
    for d,g in ((0.031,0.35),(0.047,0.3),(0.071,0.25),(0.113,0.2)):
        k=int(d*SR); z=np.zeros_like(x); z[k:]=x[:-k]*g; y+=z
    return y
L=onepole_lp(room(L,1),6000);R=onepole_lp(room(R,2),6000)
m=max(np.abs(L).max(),np.abs(R).max()); L/=m*1.1;R/=m*1.1
save("music.wav",np.stack([L,R]))
print("ok",dur)
