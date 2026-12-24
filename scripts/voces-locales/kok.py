# python kok.py lista.json voz carpeta  -> wav de Kokoro, reanudable
import json,sys,os,re,soundfile as sf,onnxruntime as ort
from kokoro_onnx import Kokoro
o=ort.SessionOptions();o.intra_op_num_threads=2
s=ort.InferenceSession("kokoro-v1.0.int8.onnx",o,providers=["CPUExecutionProvider"])
k=Kokoro.from_session(s,"voices-v1.0.bin");d=json.load(open(sys.argv[1]));c=sys.argv[3];os.makedirs(c,exist_ok=True)
for i,(h,x) in enumerate(sorted(d.items(),key=lambda e:not e[1].get("nuevo",1))):
    p=f"{c}/{h}.wav"
    if os.path.exists(p):continue
    t=re.sub(r"\s+"," ",re.sub(r"[*_#]","",x["t"]))
    try:
        a,r=k.create(t,voice=sys.argv[2],speed=.95,lang="es");sf.write(p+".t",a,r,format="WAV");os.rename(p+".t",p)
    except Exception as e:print("FALLO",h,t[:60],e,flush=True)
    if i%50==0:print(i,flush=True)
print("fin",flush=True)
