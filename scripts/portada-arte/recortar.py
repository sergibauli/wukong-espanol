import sys, numpy as np, onnxruntime as ort
from PIL import Image
S='/tmp/claude-0/s/469408752157/scratchpad/'
so=ort.SessionOptions(); so.intra_op_num_threads=2; so.enable_cpu_mem_arena=False; so.enable_mem_pattern=False; se=ort.InferenceSession(S+'mod/biref.onnx',so)
def matte(im):
    x=np.asarray(im.convert('RGB').resize((1024,1024),Image.LANCZOS),np.float32)/255; x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
    y=se.run(None,{se.get_inputs()[0].name:x})[-1][0,0]; y=1/(1+np.exp(-y)) if y.min()<0 or y.max()>1 else y
    return Image.fromarray((y*255).astype('uint8')).resize(im.size,Image.LANCZOS)
M=Image.open('/root/.claude/uploads/78e39d4f-0fc6-5f54-b63c-95fb40685f9c/f8462902-image.png').convert('RGB')
C={'mono':(900,150,1640,670),'solo':(980,160,1500,580),'t0':(975,975,1130,1090),'t1':(1210,975,1365,1090),'t2':(1440,975,1600,1090),'t3':(1675,975,1840,1090)}
W=Image.new('RGB',(1500,1250),'#207020'); x=y=0
for k,b in C.items():
    c=M.crop(b); a=matte(c); c.putalpha(a); c.save(S+f'maq/{k}-c.png')
    p=(0,0) if k=='mono' else (750,0) if k=='solo' else (int(k[1])*330,560); d=c if k in('mono','solo') else c.resize((c.width*2,c.height*2)); W.paste(d,p,d)
    if k=='mono': W.paste(a,(0,800))
    if k=='solo': W.paste(a,(750,800))
W.save(S+'maq/ver.png')
