# Remate del giro (tras giro-mono.py): el destello tapa el cambio de mono en 214-217 y el paso a la portada en 246-248 no mezcla dos monos. Uso: python giro-remate.py ENTRADA SALIDA
import cv2,numpy as np,os
import sys;E,D=sys.argv[1:3];os.makedirs(D,exist_ok=True)
c=cv2.VideoCapture('salida/promo-wukong-v2.mp4');c.set(1,249);b=c.read()[1].astype(np.float32)
H,W=b.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def luz(f,cx,cy,rx,ry,k,col=(170,225,255)):
  d=((xx-cx)/rx)**2+((yy-cy)/ry)**2;a=(k*np.exp(-d**1.5))[...,None];return f*(1-a)+np.array(col,np.float32)*a
for n in range(212,249):
  f=cv2.imread(f'{E}/{n}.png').astype(np.float32)
  if n in(214,215,216,217): k={214:1.,215:.72,216:.36,217:.12}[n];f=luz(f,515,1310,330,400,k,(178,224,246))
  if n==247: f=luz(f,482,1312,165,205,1.)
  if n==248:
    g=((abs(xx-520)<235)&(abs(yy-1290)<330)).astype(np.float32);g=cv2.GaussianBlur(g,(0,0),14)[...,None]
    g*=np.clip((300-abs(xx-480))/20,0,1)[...,None]
    f=f*(1-g)+b*g;f=luz(f,515,1330,150,190,.45)
  cv2.imwrite(f'{D}/{n}.png',f.clip(0,255).astype(np.uint8))
