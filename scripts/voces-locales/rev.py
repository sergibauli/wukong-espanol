# python rev.py lista.json carpeta salida.json : transcribe y compara con el texto
import json,sys,re,unicodedata,difflib,os
from faster_whisper import WhisperModel
import librosa
from num2words import num2words
m=WhisperModel("base",compute_type="int8",cpu_threads=2);d=json.load(open(sys.argv[1]));o=sys.argv[3];r=json.load(open(o)) if os.path.exists(o) else {}
def n(t):
    t=re.sub(r"(\d+)[:.](\d\d)\b",r"\1 \2",t.lower());t=re.sub(r"\d+",lambda x:num2words(int(x[0]),lang="es"),t).replace("€"," euros")
    return re.sub(r"[^a-zñ]+","",unicodedata.normalize("NFD",t).replace("n\u0303","ñ").encode("ascii","ignore").decode() if 0 else "".join(c for c in unicodedata.normalize("NFD",t) if not unicodedata.combining(c)))
for i,(h,x) in enumerate(d.items()):
    if h in r:continue
    f=f"{sys.argv[2]}/{h}.wav"
    if not os.path.exists(f):r[h]=[0,"NO HAY"];continue
    s,_=m.transcribe(librosa.load(f,sr=16000)[0],language="es",beam_size=1,condition_on_previous_text=False);t=" ".join(q.text for q in s).strip()
    r[h]=[round(difflib.SequenceMatcher(None,n(x["t"]),n(t)).ratio(),2),t]
    if i%50==0:json.dump(r,open(o,"w"),ensure_ascii=False)
json.dump(r,open(o,"w"),ensure_ascii=False);v=sorted((k for k in r),key=lambda k:r[k][0])
print("fin",len(r),"bajo 0.8:",sum(r[k][0]<.8 for k in r))
for k in v[:25]:print(r[k][0],"|",d[k]["t"][:80],"|",r[k][1][:80])
