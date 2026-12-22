"""Láminas renderizadas → nuestro-viaje/escenas/<tema>.js (webp incrustado, listo para la gráfica)."""
import sys,json,io,base64,os
import numpy as np
from PIL import Image,ImageFilter
OUT='out/'; DST=sys.argv[1]
def uri(im,q,al=0): b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6,alpha_quality=88); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
hx=lambda s: np.array([int(s[i:i+2],16) for i in(1,3,5)],float)/255
def fbm(x,y,sem,o=6):
    r=np.random.RandomState(sem); T=r.rand(256,256); s=0;a=.5
    for i in range(o):
        X=x*2**i+i*17.3; Y=y*2**i+i*9.1; xi=np.floor(X).astype(int); yi=np.floor(Y).astype(int); u=X-xi; v=Y-yi; u=u*u*(3-2*u); v=v*v*(3-2*v); g=lambda p,q:T[(q)%256,(p)%256]; s=s+a*((g(xi,yi)*(1-u)+g(xi+1,yi)*u)*(1-v)+(g(xi,yi+1)*(1-u)+g(xi+1,yi+1)*u)*v); a*=.5
    return s
def cielo(cols,noche,sem,nub):
    """Degradado con nubes en perspectiva: se aplastan y se juntan hacia el horizonte."""
    W,H=1536,400; v=np.linspace(1,0,H)[:,None]; c=[hx(k) for k in cols]; t=v[...,None]; g=np.where(t>.45,c[1]+(c[0]-c[1])*((t-.45)/.55),c[2]+(c[1]-c[2])*(t/.45)**.75); g=np.repeat(g,W,1)
    U=np.linspace(-1,1,W)[None,:]; z=1/(v*.42+.055); x=U*z*.95; n=fbm(x*1.3+40,z*1.1+40,sem); n2=fbm(x*1.3+40-.08,z*1.1+40+.10,sem); a=np.clip((n-(.60-nub*.16))/.2,0,1); a=a*a*(3-2*a); luz=np.clip(.5+(n-n2)*5.5,0,1)[...,None]
    cl=c[2]*.55+np.array([.45,.45,.45]); so=(c[0]*.35+c[1]*.35+c[2]*.3)*.92
    if noche: cl=c[2]*1.02; so=c[1]*.95
    col=so+(np.minimum(cl*1.06,1)-so)*luz; k=(a*np.clip((v-.0)*7,0,1)*(.55 if noche else .92))[...,None]; g=g*(1-k)+col*k
    if noche:
        r=np.random.RandomState(sem+5)
        for i in range(420): y=int(r.rand()**1.4*H*.8); xx=r.randint(1,W-1); b=r.rand()**3*(1-y/H)*(1-a[y,xx]); g[y,xx]=np.minimum(1,g[y,xx]+b*np.array([1,.97,.88])); g[y,xx-1]+=b*.25; g[y,xx+1]+=b*.25
    g=g+(np.random.RandomState(1).rand(H,W,1)-.5)/120
    return Image.fromarray((np.clip(g,0,1)*255).astype('uint8'))
def detalle(p,w,h,px):
    """Muestra repetible del pavimento: cose los bordes y deja solo el grano fino (gris medio = sin cambio)."""
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)/255; H,W=a.shape[:2]; w0,h0=int(round(W/1.25)),int(round(H/1.25)); e=W-w0; f=H-h0
    r=a[:h0+f,:w0].copy(); t=np.linspace(0,1,e)[None,:,None]; r[:,:e]=a[:,:e]*t+a[:,w0:w0+e]*(1-t); q=r[:h0].copy(); t=np.linspace(0,1,f)[:,None,None]; q[:f]=r[:f]*t+r[h0:h0+f]*(1-t)
    T=np.tile(q,(3,3,1)); im=Image.fromarray((np.clip(T,0,1)*255).astype('uint8')); b=np.asarray(im.filter(ImageFilter.GaussianBlur((px[0],px[1])))).astype(float)/255; d=(T+.04)/(b+.04)*.5; return Image.fromarray((np.clip(d,0,1)*255).astype('uint8')).crop((w0,h0,2*w0,2*h0))
LUZ=dict(tribunal=1.34,boda=1.28,moto=1.2,casa=1.12,legazpi=1.13) # aclarado de medios tonos, para que se lea bien en el móvil
FUNDE={('granada','alhambra'):.13} # bordes que se pierden en la bruma
def aclara(im,g):
    a=np.asarray(im.convert('RGBA')).copy(); a[...,:3]=(255*(a[...,:3]/255.)**(1/g)); return Image.fromarray(a)
NUB=dict(madrid=.55,prosperidad=.8,legazpi=.8,granada=.55,dolomitas=1.0,tribunal=.5,moto=.7,boda=.8,casa=.6)
for E in(sys.argv[2:] if __name__=='__main__' else []):
    D=OUT+E+'/'; me=json.load(open(D+'meta.json')); ex=me.pop('_',{}); L=[]
    for n,m in me.items():
        im=Image.open(D+n+'.png')
        if E in LUZ: im=aclara(im,LUZ[E])
        if m.get('suelo'):
            a=np.asarray(im.convert('RGB')).astype(float); l=a.mean(2); med=np.median(a[l>np.percentile(l,40)],axis=0); so=med*(.34 if not ex.get('noche') else .4); k=np.clip(1-l/so.mean()/1.25,0,1)[...,None]; a=a+(so*np.array([.92,.96,1.1])-a)*k*.9; im=Image.fromarray(np.clip(a,0,255).astype('uint8')); h_=a[:max(2,a.shape[0]//40)].mean((0,1)); L.append(dict(m,fin=[int(v) for v in h_],s=uri(im,82))); continue
        bb=im.getchannel('A').point(lambda v:255 if v>3 else 0).getbbox()
        if not bb: print('vacía',n); continue
        w,h=im.size; x0,x1=m['x']; z0,z1=m['z']; sx=(x1-x0)/w; sz=(z1-z0)/h; bb=(max(0,bb[0]-2),max(0,bb[1]-2),min(w,bb[2]+2),min(h,bb[3]+2)); im=im.crop(bb); m['x']=[round(x0+bb[0]*sx,3),round(x0+bb[2]*sx,3)]; m['z']=[round(z1-bb[3]*sz,3),round(z1-bb[1]*sz,3)]
        if (E,n) in FUNDE: a=np.asarray(im.convert('RGBA')).copy(); W=a.shape[1]; f=np.clip(np.minimum(np.arange(W),W-1-np.arange(W))/(W*FUNDE[E,n]),0,1); a[...,3]=a[...,3]*(f*f*(3-2*f))[None]; im=Image.fromarray(a)
        k=dict(m,s=uri(im,84)); k['px']=list(im.size); L.append(k)
    c=ex.pop('cielo'); t=ex.pop('tile',None); d=dict(laminas=L,cielo=uri(cielo(c,ex.get('noche'),len(E)*7+3,NUB.get(E,.6)),86),**ex)
    if t: 
        s=me['suelo']; im=Image.open(D+'suelo.png'); a=Image.open(D+'tile.png').size; px=(a[0]/(t['x'][1]-t['x'][0])/(im.size[0]/(s['x'][1]-s['x'][0]))*.55,a[1]/(t['y'][1]-t['y'][0])/(im.size[1]/(s['y'][1]-s['y'][0]))*.55); g=detalle(D+'tile.png',0,0,px); d['tile']=dict(w=t['w'],h=t['h'],s=uri(g,80))
    p=DST+'/'+E+'.js'; open(p,'w').write('(window.ESCENAS=window.ESCENAS||{}).'+E+'='+json.dumps(d,separators=(',',':'))+';\n'); print(E,os.path.getsize(p)//1024,'KB',[(k['n'],k.get('px'),len(k['s'])//1024) for k in L])
