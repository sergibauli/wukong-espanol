import json,os,subprocess,sys,numpy as np,librosa,soundfile as sf
from multiprocessing import Pool
A=sys.argv[1]
def una(x):
    o,h=x;a,r=sf.read(o);a=a.astype("float32");a=librosa.effects.trim(a,top_db=42)[0] if len(a)>r*.5 else a
    s=np.pad(a,(int(.05*r),int(.12*r)));v=a[np.abs(a)>.01];g=10**(-17/20)/max(1e-4,np.sqrt((v**2).mean()));s=s*g;s=np.tanh(s*1.0)*.98 if np.abs(s).max()>.95 else s
    p=subprocess.run(["ffmpeg","-loglevel","error","-y","-f","f32le","-ar",str(r),"-ac","1","-i","-","-ar","44100","-b:a","48k","-map_metadata","-1",f"{A}/{h}.mp3"],input=s.astype("float32").tobytes(),capture_output=True)
    return h if p.returncode==0 and os.path.getsize(f"{A}/{h}.mp3")>900 else "MAL "+h+p.stderr.decode()[:80]
if __name__=="__main__":
    M=[(f"wf/{h}.wav",h) for h in json.load(open("mujer.json"))];H=[(f"wy/{h}.wav",h) for h in json.load(open("hombre.json")) if os.path.exists(f"wy/{h}.wav")]
    with Pool(4) as p:r=p.map(una,M+H,chunksize=20)
    print("mal",[x for x in r if x.startswith("MAL")][:5],len(M),len(H))
    for f,n in (("audio-index-f.json",M),("audio-index.json",H)):
        q=A+"/../../src/data/"+f;t=open(q).read();d=json.loads(t);k=len(d);d=sorted(set(d)|{h for _,h in n});open(q,"w").write(json.dumps(d)+("\n" if t.endswith("\n") else ""));print(f,k,"->",len(d))
