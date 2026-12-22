"""Piezas sueltas de los juegos de conducir → escenas/ruta.js y escenas/puerto.js."""
import sys,json,io,base64,os
import numpy as np
from PIL import Image,ImageFilter
from empaqueta import uri
D=sys.argv[1]
def sangra(im):
    """Rellena lo transparente con el color de al lado: sin halos al suavizar."""
    a=np.asarray(im).astype(float); A=a[...,3:]/255; c=a[...,:3]*A; out=a[...,:3]*(A>.99); w=(A>.99).astype(float); acc=c.copy(); aw=A.copy(); res=np.where(A>.02,a[...,:3],0); hay=(A>.02).astype(float)
    for r in(2,5,12,30):
        b=np.asarray(Image.fromarray(np.clip(c,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float); k=np.asarray(Image.fromarray((A[...,0]*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)[...,None]/255; n=np.where(k>.01,b/np.maximum(k,.01),0); pon=(hay<.5)&(k>.01); res=np.where(pon,n,res); hay=np.where(pon,1,hay)
    return Image.fromarray(np.concatenate([np.clip(res,0,255),a[...,3:]],2).astype('uint8'))
def u2(im,q=82): b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6,exact=True,alpha_quality=90); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def cose(im,f=.2):
    a=np.asarray(im.convert('RGB')).astype(float); H,W=a.shape[:2]; e=int(W*f); w=W-e; h=H-e; t=np.linspace(0,1,e)[None,:,None]; r=a[:,:w].copy(); r[:,:e]=a[:,:e]*t+a[:,w:w+e]*(1-t); q=r[:h].copy(); t=t.reshape(-1,1,1); q[:e]=r[:e]*t+r[h:h+e]*(1-t); return q
def gris(q,obj=200): m=q.mean((0,1)); d=q/m*obj; g=d.mean(2,keepdims=True); return Image.fromarray(np.clip(g*.6+d*.4,0,255).astype('uint8'))
T={'ruta':dict(taxi=(2.5,2.1),rojo=(2.5,2.1),azul=(2.5,2.1),verde=(2.5,2.1),bus=(3.6,4.0),farola=(2.8,6.5),arbol=(7,7.6),valla=(2.7,1.2),casasA=(64,19),alcala=(46,20)),
 'puerto':dict(**{'van%d'%i:(2.9,2.5) for i in range(5)},**{'auto%d'%i:(2.5,2.1) for i in range(3)},**{'vaca%d'%i:(3,2.1) for i in range(3)},**{'pino%d'%i:(h*.52,h*1.08) for i,h in enumerate((9,7.5,11))},anillo=(360,37))}
for t,L in T.items():
    im={}
    for n,(w,h) in L.items(): 
        p='out/%s/%s.png'%(t,n)
        if os.path.exists(p): i=Image.open(p).convert('RGBA'); im[n]=dict(w=w,h=h,s=u2(sangra(i)))
        else: print('falta',p)
    im['asf']=dict(w=8,h=8,s=u2(gris(cose(Image.open('out/puerto/asf.png'))).resize((512,512))))
    if t=='puerto':
        for n in('prado','roc'): im[n]=dict(w=8,h=8,s=u2(gris(cose(Image.open('out/puerto/%s.png'%n))).resize((512,512))))
    f=D+'/'+t+'.js'; open(f,'w').write('(window.ESCENAS=window.ESCENAS||{}).'+t+'='+json.dumps(dict(im=im),separators=(',',':'))+';\n'); print(t,os.path.getsize(f)//1024,'KB')
