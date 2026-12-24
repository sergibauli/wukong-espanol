# Relieve tallado de la rampa de mármol del B2: marco, nubes ruyi al tresbolillo y olas en abanico. Sin figuras, todo simétrico.
from PIL import Image
def relieve(w=700,h=1040):
    k=2;W,H=w*k,h*k;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);x=(xx+.5)/W*3.5;y=(H-yy-.5)/H*5.2  # metros, y hacia arriba
    sua=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1));cor=lambda d,r:np.sqrt(np.clip(1-(d/r)**2,0,1))  # cordón de sección redonda
    x0,y0,x1,y1=.30,.30,3.2,4.9;Z=np.zeros_like(x);R0=.29;yo=1.35
    # olas: abanicos escalonados, los de abajo tapan a los de arriba
    for j in range(9,-1,-1):
        cy=y0-.12+j*R0*.5;ox=(j%2)*R0;cx=np.round((x-1.75-ox)/(2*R0))*2*R0+1.75+ox;d=np.hypot(x-cx,y-cy);o=np.zeros_like(x)
        for r in(.94,.68,.42,.16):o=np.maximum(o,cor(d-r*R0,.034)*.75)
        Z=np.where((d<R0)&(y>=cy-R0),.12+o,Z)
    # nubes ruyi: dos volutas, arco superior y base
    def nube(cx,cy,e):
        q=np.abs(x-cx)/e;v=(y-cy)/e;m=(q<1.3)&(np.abs(v)<1.1);q,v=q[m],v[m];o=np.zeros_like(q)
        for t in np.linspace(0,1,150):
            a=-.5*math.pi+t*3.3*math.pi;r=.40*(1-.80*t);o=np.maximum(o,cor(np.hypot(q-(.46+r*np.cos(a)),v-(-.10+r*np.sin(a))),.085*(1-.3*t)))
        for t in np.linspace(0,1,70):
            a=math.pi*(.03+.47*t);o=np.maximum(o,cor(np.hypot(q-.44*np.cos(a),v-(.30+.42*np.sin(a))),.085));o=np.maximum(o,cor(np.hypot(q-.46*t,v+.50),.075))
        cu=(np.hypot(q-.46,v+.10)<.50)|(np.hypot(q,v-.30)<.53)|((q<.46)&(v>-.58)&(v<.3));Z[m]=np.where(cu,.16+o*.8,Z[m])
    # mar de nubes: hileras al tresbolillo; cada una tapa a la de detrás y las olas tapan a la primera
    Zo=Z.copy();dx,dy=.74,.37
    for j in range(10,-1,-1):
        for i in range(-3,4):nube(1.75+(i+.5*(j%2))*dx,yo+.18+j*dy,.40)
    Z=np.where(Zo>0,Zo,Z)
    # marco: dos molduras y banda lisa entre ellas
    b=np.minimum(np.minimum(x,3.5-x),np.minimum(y,5.2-y));Z=Z*sua(.29,.33,b);Z=np.maximum(Z,cor(b-.25,.045)*.95);Z=np.maximum(Z,cor(b-.07,.05)*.95);Z=np.maximum(Z,.42*sua(.09,.12,b)*(1-sua(.18,.21,b)))
    return Z.reshape(h,k,w,k).mean((1,3))
def img_h(n,Z):
    h,w=Z.shape;im=bpy.data.images.new(n,w,h,float_buffer=True,is_data=True);a=np.ones((h,w,4),np.float32);a[...,:3]=Z[::-1,:,None];im.pixels.foreach_set(a.ravel());im.pack();return im
