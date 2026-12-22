import sys; _a=sys.argv[:]; sys.argv=['x','nada']
import kit; kit.main=lambda *a,**k:None
_src=open('e_dolomitas.py').read()
# solo las definiciones de la montaña, sin montar la escena
import re
_d='\n'.join(l for l in re.sub(r"^with Grupo.*?(?=^\S)",'',_src,flags=re.M|re.S).split('\n') if not l.startswith(('main(',)))
exec(_d.replace('from mon import *','from mon import *'))
from e_ruta import hasta; import e_ruta
sys.argv=_a; e_ruta.ESC='puerto'; META=e_ruta.META; META.clear(); q=lambda n: n in sys.argv[1].split(',')
def quita(n): [bpy.data.objects.remove(o) for o in GR[n]['o']]
ambiente('park',1.2,1.0,(.55,.70,-.62),5.6,color=0xffeed6); prepara(16,'AgX - Punchy',.35)
if q('van'):
    with Grupo('van',0):
        o=camper(0,0,1,0); g=G('tr'); ne=pint(0x14171a,.45); r_=pint(0xb01612,.2,0,.8); X=-2.46
        g.box(ne,X-.03,X+.05,-.9,.9,.32,.52); [g.box(r_,X-.02,X+.1,s*.86-.09,s*.86+.09,.78,1.34) for s in(-1,1)]; [g.box(pint(0xf0a030,.2,0,.8),X-.024,X+.1,s*.86-.09,s*.86+.09,.78,.88) for s in(-1,1)]; g.box(pint(0xf6f4ee,.4),X-.025,X,-.27,.27,.72,.84); g.box(ne,X-.02,X+.02,-.005,.005,.56,1.2); g.box(pint(0x8f9498,.3,.6),X-.028,X,-.06,.06,.94,1.0); [g.tubo(ne,(X-.0,s*.5,1.24),(X+.12,s*.2,1.42),.012,6) for s in(1,)]; g.box(luz(0xff2a1a,3),X+.12,X+.16,-.25,.25,1.88,1.91)
        for s in(-1,1): g.box(ne,1.22,1.38,s*1.02-.1,s*1.02+.1,1.16,1.36)
        g.fin(.006)
    ob=GR['van']['o']
    e=bpy.data.objects.new('eje',None); COL.objects.link(e)
    for o in ob: 
        if o.parent is None: o.parent=e
    for i,a in enumerate((-12,-6,0,6,12)): e.rotation_euler=(0,0,math.radians(a)); bpy.context.view_layer.update(); hasta('van%d'%i,ob,(-9.4,0,3.1),(-2.2,0,1.12),2.9,2.5,190)
    e.rotation_euler=(0,0,0); quita('van')
for n,c,t in(('auto0',0xf2f0ea,'compacto'),('auto1',0x96242c,'prius'),('auto2',0x2f5080,'compacto')):
    if q(n):
        with Grupo(n,0): coche(t,0,0,c,1)
        hasta(n,GR[n]['o'],(18,0,3.1),(2,0,.93),2.5,2.1,120); quita(n)
for n,s,c in(('vaca0',1,0),('vaca1',-1,1),('vaca2',1,2)):
    if q(n):
        with Grupo(n,0): vaca(0,0,s)
        hasta(n,GR[n]['o'],(0,-16,2.8),(.1*s,0,.95),3.0,2.1,110); quita(n)
for i,(sm,h) in enumerate(((3,9),(8,7.5),(15,11))):
    if q('pino%d'%i):
        with Grupo('p',0): bosque(1,0,.01,0,.01,h,h+.01,sm)
        hasta('pino%d'%i,GR['p']['o'],(0,-26,3),(0,0,h*.5),h*.52,h*1.08,52); quita('p')
if q('anillo'): # panorama completo de montañas alrededor de la carretera
    def al(x,y):
        d=math.hypot(x,y); a=math.atan2(y,x); k=max(0,min(1,(d-230)/200)); k=k*k*(3-2*k); h=-30+26*max(0,min(1,(d-90)/160))+9*nz(x,y,.012,4)
        m=max(0,noise.noise(Vector((math.cos(a)*2.3+4,math.sin(a)*2.3,1.7)))*1.5+.45); p=risco(x,y,.017,6,3); return h+k*(m*95*(.35+.85*p))+12*k
    g=G('ani'); N1,N2=760,110; g.raw([(math.cos(2*PI*i/N1)*(85+480*(j/N2)**1.25),math.sin(2*PI*i/N1)*(85+480*(j/N2)**1.25),0) for j in range(N2+1) for i in range(N1)],[(j*N1+i,j*N1+(i+1)%N1,(j+1)*N1+(i+1)%N1,(j+1)*N1+i) for j in range(N2) for i in range(N1)],roca(),True); o=g.fin()
    for v in o.data.vertices: v.co.z=al(v.co.x,v.co.y)
    with Grupo('bo',0):
        g=G('pi'); r=random.Random(4)
        for i in range(5200):
            a=r.random()*2*PI; d=88+r.random()**1.5*190; x,y=math.cos(a)*d,math.sin(a)*d
            if noise.noise(Vector((x*.012,y*.012,3)))<-.02: continue
            h=8+r.random()*7; g.lathe(VAR[r.randrange(3)],x,y,al(x,y)-.5,[(h*.17,0),(h*.13,h*.3),(h*.08,h*.62),(0,h)],6)
        g.fin()
    c=cam(); c.location=(0,0,3); c.rotation_euler=(PI/2,0,0); c.data.type='PANO'; c.data.panorama_type='EQUIRECTANGULAR'; c.data.latitude_min=math.radians(-13); c.data.latitude_max=math.radians(24); c.data.longitude_min=-PI; c.data.longitude_max=PI
    for ob in bpy.data.objects: ob.hide_render=False; ob.visible_camera=True
    S.render.film_transparent=True; S.render.resolution_x=4096; S.render.resolution_y=int(4096*37/360); S.cycles.samples=12; os.makedirs(OUT+'puerto',exist_ok=True); S.render.filepath=OUT+'puerto/anillo.png'; t=time.time(); bpy.ops.render.render(write_still=True); print('FOT anillo',round(time.time()-t,1),flush=True)
if q('prado'):
    p=plano(M('pr9',_prado),-1,11,-1,11); suelo('puerto','prado',[p],0,10,0,10,80,80)
if q('asf'):
    p=plano(asfalto(0x6e6d70),-1,11,-1,11); suelo('puerto','asf',[p],0,10,0,10,80,80)
if q('roc'):
    g=G('rr'); g.poly([(0,0,0),(12,0,0),(12,0,12),(0,0,12)],roca()); o=g.fin(); hasta('roc',[o],(6,-30,6),(6,0,6),10,10,64,1)
