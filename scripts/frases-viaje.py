# Frases en chino de los personajes del Viaje (public/juegos/viaje/frases/<color><n>.mp3): 0 y 1 al acertar, 2 y 3 cuando falla el rival, 4 al sacar un 6; en el duelo, 5 al soltar la bola, 6 al recibir, 7 al caer vencido y 8 al ganar.
# DESDE=5 hace solo de la 5 en adelante (las demás ya están elegidas a mano).
# Voces de Kokoro (Apache 2.0) con sherpa-onnx, cada una con su tono. Ejecutar en una carpeta con kokoro-int8-multi-lang-v1_0 y sherpa-onnx-paraformer-zh-small
# descomprimidos (descargas de k2-fsa/sherpa-onnx); al final un reconocedor escribe lo que ha entendido de cada una.
import sherpa_onnx as s, numpy as np, wave, subprocess, glob
D=glob.glob("kokoro*/")[0]
import os
m=[f for f in os.listdir(D) if f.endswith(".onnx")][0]
T=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=s.OfflineTtsKokoroModelConfig(model=D+m,voices=D+"voices.bin",tokens=D+"tokens.txt",data_dir=D+"espeak-ng-data",dict_dir=D+"dict",lexicon=D+"lexicon-us-en.txt,"+D+"lexicon-zh.txt"),num_threads=4)))
print(T.num_speakers)
F=["我真聪明！","我太聪明啦！","你真笨！","你好笨呀！","六六六！","看招！","哎哟！","哎呀，我输了！","我赢啦！"]; DESDE=int(os.environ.get("DESDE",0))
RITMO={5:.95,6:1.1,8:.95}
# v1.0: 45 zf_xiaobei 46 zf_xiaoni 47 zf_xiaoxiao 48 zf_xiaoyi 49 zm_yunjian 50 zm_yunxi 51 zm_yunxia 52 zm_yunyang
P={"jade":(48,5,1.0),"oro":(51,2.5,1.1),"laca":(46,5.5,1.08),"hoja":(50,4.5,1.05),"lapis":(47,3,1.08)}
for c,(sid,semi,vel) in P.items(): # laca4 (六六六) salió mejor con (47,5.5,0.95)
    for i,t in enumerate(F):
        if i<DESDE: continue
        a=T.generate(t,sid=47 if c=="laca" and i>4 else sid,speed=vel*.84*RITMO.get(i,1)); x=np.array(a.samples); f=c+str(i)
        with wave.open(f+".wav","wb") as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(a.sample_rate);w.writeframes((np.clip(x,-1,1)*32767).astype("<i2").tobytes())
        r=2**(semi/12)
        subprocess.run(["ffmpeg","-v","error","-y","-i",f+".wav","-af",f"silenceremove=start_periods=1:start_threshold={-45 if i<5 else -48}dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,asetrate={int(a.sample_rate*r)},aresample=32000,atempo={1/r**.75:.4f},highpass=f=160,treble=g=3:f=4500,loudnorm=I=-16:TP=-1.5","-ar","32000","-ac","1","-b:a","56k",f+".mp3"],check=True)
A=s.OfflineRecognizer.from_paraformer(paraformer=glob.glob("sherpa-onnx-para*/*int8.onnx")[0],tokens=glob.glob("sherpa-onnx-para*/tokens.txt")[0])
for c in P:
    o=[]
    for i in range(DESDE,len(F)):
        b=subprocess.run(["ffmpeg","-v","error","-i",f"{c}{i}.mp3","-ar","16000","-ac","1","-f","f32le","-"],capture_output=True).stdout; x=np.frombuffer(b,np.float32); st=A.create_stream(); st.accept_waveform(16000,np.concatenate([np.zeros(4000,np.float32),x,np.zeros(8000,np.float32)])); A.decode_stream(st); o.append(f"{st.result.text} {len(x)/16000:.1f}s")
    print(c,o)
