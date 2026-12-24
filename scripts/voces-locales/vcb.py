# Convierte los wav de Kokoro (wh) a la voz del usuario (wy), en grupos de ~16 s; reanudable
import torch,time,os,glob,numpy as np,librosa,soundfile as sf
torch.set_num_threads(3)
from chatterbox.vc import ChatterboxVC as V
m=V.from_pretrained("cpu");m.set_target_voice("ref.wav");os.makedirs("wy",exist_ok=True)
P=[f for f in sorted(glob.glob("wh/*.wav")) if not os.path.exists("wy/"+os.path.basename(f))]
G=[];g=[];t=0
for f in P:
    a=librosa.load(f,sr=16000)[0];a=librosa.effects.trim(a,top_db=40)[0];d=len(a)/16000
    if g and t+d>16:G.append(g);g=[];t=0
    g.append((f,a));t+=d+.7
if g:G.append(g)
print(len(P),"frases",len(G),"grupos",flush=True)
sil=np.zeros(int(.35*16000),dtype="float32")
for i,g in enumerate(G):
    a0=time.time();x=np.concatenate([np.concatenate([sil,a,sil]) for _,a in g]);sf.write("grupo.wav",x,16000)
    w=m.generate("grupo.wav").squeeze(0).numpy();k=len(w)/len(x);p=0
    for f,a in g:
        n=len(a)+2*len(sil);y=w[int(p*k):int((p+n)*k)];p+=n
        y=librosa.effects.trim(y,top_db=38,frame_length=1024,hop_length=256)[0];sf.write("wy/"+os.path.basename(f),y,m.sr)
    print(i,len(g),round(len(x)/16000,1),"->",round(len(w)/m.sr,1),round(time.time()-a0),"s",flush=True)
print("fin",flush=True)
