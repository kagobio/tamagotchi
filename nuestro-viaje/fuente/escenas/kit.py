"""Constructor de escenarios. X a lo largo, Y hacia el fondo, Z arriba. Metros."""
import bpy, math, random, json, os, sys, time
from mathutils import Vector, Matrix
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; AS=HERE+'as/'; OUT=HERE+'out/'; PI=math.pi
DIST=900/126; OJO=164/126
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; COL=S.collection
def hx(h,a=1):
    if not isinstance(h,int): return tuple(h)+(a,) if len(h)==3 else tuple(h)
    f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4); return (f((h>>16)/255),f((h>>8&255)/255),f((h&255)/255),a)
# ---------- materiales
MATS={}
def _uv():
    g=bpy.data.node_groups.get('UVK')
    if g: return g
    g=bpy.data.node_groups.new('UVK','ShaderNodeTree'); g.interface.new_socket('V',in_out='OUTPUT',socket_type='NodeSocketVector'); n=g.nodes; l=g.links
    geo=n.new('ShaderNodeNewGeometry'); sp=n.new('ShaderNodeSeparateXYZ'); sn=n.new('ShaderNodeSeparateXYZ'); l.new(geo.outputs['Position'],sp.inputs[0]); l.new(geo.outputs['True Normal'],sn.inputs[0])
    def m(op,a,b=None):
        q=n.new('ShaderNodeMath'); q.operation=op
        for i,v in enumerate((a,b)):
            if v is None: continue
            if isinstance(v,(int,float)): q.inputs[i].default_value=v
            else: l.new(v,q.inputs[i])
        return q.outputs[0]
    ax=m('ABSOLUTE',sn.outputs[0]); az=m('ABSOLUTE',sn.outputs[2]); side=m('GREATER_THAN',ax,.707); top=m('GREATER_THAN',az,.707)
    def mix(f,a,b): return m('ADD',m('MULTIPLY',a,m('SUBTRACT',1,f)),m('MULTIPLY',b,f))
    u=mix(side,sp.outputs[0],sp.outputs[1]); v=mix(top,sp.outputs[2],sp.outputs[1])
    c=n.new('ShaderNodeCombineXYZ'); l.new(u,c.inputs[0]); l.new(v,c.inputs[1]); o=n.new('NodeGroupOutput'); l.new(c.outputs[0],o.inputs[0]); return g
class N:
    """Ayuda para escribir materiales por nodos."""
    def __init__(s,name):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.n=s.t.nodes; s.p=[x for x in s.n if x.type=='BSDF_PRINCIPLED'][0]
        g=s.n.new('ShaderNodeGroup'); g.node_tree=_uv(); s.uv=g.outputs[0]; s.pos=s.n.new('ShaderNodeNewGeometry').outputs['Position']
    def link(s,a,b): s.t.links.new(a,b)
    def set(s,**k):
        for a,v in k.items():
            i=s.p.inputs[a.replace('_',' ')]
            if hasattr(v,'links'): s.link(v,i)
            else: i.default_value=v
        return s
    def map(s,v,sx=1,sy=1,sz=1,ox=0,oy=0,rot=0):
        q=s.n.new('ShaderNodeMapping'); q.inputs['Scale'].default_value=(sx,sy,sz); q.inputs['Location'].default_value=(ox,oy,0); q.inputs['Rotation'].default_value=(0,0,rot); s.link(v,q.inputs[0]); return q.outputs[0]
    def noise(s,v,sc,det=4,rough=.55,dist=0):
        q=s.n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=sc; q.inputs['Detail'].default_value=det; q.inputs['Roughness'].default_value=rough; q.inputs['Distortion'].default_value=dist; s.link(v,q.inputs['Vector']); return q.outputs[0]
    def ramp(s,f,*st):
        q=s.n.new('ShaderNodeValToRGB'); e=q.color_ramp.elements
        while len(e)<len(st): e.new(.5)
        for i,(p,c) in enumerate(st): e[i].position=p; e[i].color=hx(c) if isinstance(c,int) and c>1 else (c,c,c,1) if isinstance(c,(int,float)) else hx(c)
        s.link(f,q.inputs[0]); return q.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        q=s.n.new('ShaderNodeMix'); q.data_type='RGBA'; q.blend_type=mode; I=[i for i in q.inputs if i.enabled]
        for i,v in zip(I,(f,a,b)):
            if hasattr(v,'links'): s.link(v,i)
            else: i.default_value=v if not isinstance(v,int) or i is I[0] else hx(v)
        return [o for o in q.outputs if o.enabled][0]
    def math(s,op,a,b=0,c=None):
        q=s.n.new('ShaderNodeMath'); q.operation=op
        for i,v in enumerate((a,b,c)):
            if v is None: continue
            if hasattr(v,'links'): s.link(v,q.inputs[i])
            else: q.inputs[i].default_value=v
        return q.outputs[0]
    def brick(s,v,w,h,mort,c1,c2,cm,off=.5,bias=0):
        q=s.n.new('ShaderNodeTexBrick'); q.offset=off; q.inputs['Scale'].default_value=1; q.inputs['Brick Width'].default_value=w; q.inputs['Row Height'].default_value=h; q.inputs['Mortar Size'].default_value=mort; q.inputs['Mortar Smooth'].default_value=.3; q.inputs['Bias'].default_value=bias
        for k,c in (('Color1',c1),('Color2',c2),('Mortar',cm)): q.inputs[k].default_value=hx(c)
        s.link(v,q.inputs['Vector']); return q.outputs[0],q.outputs[1]
    def bump(s,h,dist=.01,st=.6):
        q=s.n.new('ShaderNodeBump'); q.inputs['Strength'].default_value=st; q.inputs['Distance'].default_value=dist; s.link(h,q.inputs['Height']); s.link(q.outputs[0],s.p.inputs['Normal']); return s
    def sucio(s,c,k=.35,esc=1):
        """Suciedad: manchas grandes, chorretones verticales y polvo abajo."""
        a=s.ramp(s.noise(s.map(s.pos,.35*esc,.35*esc,.22*esc),1,5,.6),(.3,1-k*.55),(.7,1)); b=s.ramp(s.noise(s.map(s.pos,3.2,3.2,.16),1,4,.6),(.36,1-k*.8),(.6,1)); c=s.mix(1,c,a,'MULTIPLY'); return s.mix(1,c,b,'MULTIPLY')
def M(key,fn):
    if key not in MATS: MATS[key]=fn(); MATS[key].name=str(key)[:60]
    return MATS[key]
def yeso(c,k=.35):
    def f():
        n=N('yeso'); g=n.noise(n.pos,38,3); n.set(Base_Color=n.sucio(n.mix(n.ramp(n.noise(n.pos,1.3,4),(.35,0.),(.65,1.)),hx(c),tuple(x*.86 for x in hx(c)[:3])+(1,)),k),Roughness=.88); n.bump(g,.006,.5); return n.m
    return M(('yeso',c,k),f)
def ladrillo(a,b,j=0xb9aa98,w=.25,h=.066,k=.3):
    def f():
        n=N('lad'); v=n.map(n.uv,1,1,1,0,0); col,fac=n.brick(v,w,h,.006,a,b,j); vr=n.ramp(n.noise(n.map(n.uv,1/w,1/h/2),1,2),(.3,.78),(.7,1.12)); n.set(Base_Color=n.sucio(n.mix(1,col,vr,'MULTIPLY'),k),Roughness=.85); n.bump(n.math('ADD',n.math('MULTIPLY',fac,-1),n.math('MULTIPLY',n.noise(n.pos,60,2),.25)),.008,.8); return n.m
    return M(('lad',a,b,w,h),f)
def sillar(c,w=.9,h=.45,k=.3):
    def f():
        n=N('sil'); d=tuple(x*.93 for x in hx(c)[:3])+(1,); col,fac=n.brick(n.uv,w,h,.006,c,d,tuple(x*.5 for x in hx(c)[:3])); sp=n.ramp(n.noise(n.pos,90,2),(.35,.9),(.65,1.05)); n.set(Base_Color=n.sucio(n.mix(1,col,sp,'MULTIPLY'),k),Roughness=.8); n.bump(n.math('ADD',n.math('MULTIPLY',fac,-1),n.math('MULTIPLY',n.noise(n.pos,30,4),.3)),.01,.7); return n.m
    return M(('sil',c,w,h),f)
def piedra(c,k=.3,rug=.75,mota=.12):
    def f():
        n=N('pie'); sp=n.ramp(n.noise(n.pos,140,2,.7),(.36,1-mota*2),(.5,1.),(.66,1+mota)); n.set(Base_Color=n.sucio(n.mix(1,hx(c),sp,'MULTIPLY'),k),Roughness=rug); n.bump(n.noise(n.pos,45,4),.004,.5); return n.m
    return M(('pie',c,k,rug),f)
def mamposteria(a=0xb7a588,b=0x8d7a62,j=0xcfc2aa,esc=3.1):
    """Piedra irregular con llagas de mortero claro: el aparejo de las naves de Matadero."""
    def f():
        n=N('mam'); w=n.n.new('ShaderNodeVectorMath'); w.operation='ADD'; q=n.n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=2.2; n.link(n.uv,q.inputs['Vector']); s=n.n.new('ShaderNodeVectorMath'); s.operation='SCALE'; s.inputs['Scale'].default_value=.16; n.link(q.outputs[1],s.inputs[0]); n.link(n.uv,w.inputs[0]); n.link(s.outputs[0],w.inputs[1]); v=n.map(w.outputs[0],1,1.45)
        e=n.n.new('ShaderNodeTexVoronoi'); e.feature='DISTANCE_TO_EDGE'; e.inputs['Scale'].default_value=esc; n.link(v,e.inputs['Vector']); c=n.n.new('ShaderNodeTexVoronoi'); c.inputs['Scale'].default_value=esc; n.link(v,c.inputs['Vector'])
        r=n.n.new('ShaderNodeSeparateColor'); n.link(c.outputs['Color'],r.inputs[0]); col=n.ramp(r.outputs[0],(0,b),(.35,a),(.7,0xc9b99c),(1,0x9c8a76)); col=n.mix(1,col,n.ramp(n.noise(n.pos,22,5),(.3,.75),(.7,1.12)),'MULTIPLY'); m=n.ramp(e.outputs[0],(.02,1.),(.055,0.)); n.set(Base_Color=n.sucio(n.mix(m,col,hx(j)),.3),Roughness=.9); n.bump(n.math('ADD',n.ramp(e.outputs[0],(0,0.),(.12,1.)),n.math('MULTIPLY',n.noise(n.pos,30,4),.4)),.035,.9); return n.m
    return M(('mam',a,b,esc),f)
def pint(c,r=.45,metal=0,coat=0,k=0):
    def f():
        n=N('pin'); n.set(Base_Color=n.sucio(hx(c),k) if k else hx(c),Roughness=r,Metallic=metal,Coat_Weight=coat); return n.m
    return M(('pin',c,r,metal,coat,k),f)
def hierro(c=0x17191a): return M(('hie',c),lambda:_hie(c))
def _hie(c): n=N('hie'); n.set(Base_Color=hx(c),Roughness=n.ramp(n.noise(n.pos,12,3),(.3,.35),(.7,.6)),Metallic=.4); return n.m
def madera(c=0x6d4526,c2=0x45280f,r=.55):
    def f():
        n=N('mad'); g=n.noise(n.map(n.pos,9,9,.9),3,6,.6,.8); n.set(Base_Color=n.ramp(g,(.3,c2),(.7,c)),Roughness=r); n.bump(g,.003,.4); return n.m
    return M(('mad',c,c2,r),f)
def cristal(t=0x0d1418,r=.04): return M(('cri',t,r),lambda:_cri(t,r))
def _cri(t,r): n=N('cri'); n.set(Base_Color=hx(t),Roughness=r,Specular_IOR_Level=.9); n.p.inputs['IOR'].default_value=1.6; n.bump(n.noise(n.pos,.9,1),.02,.12); return n.m
def vidrio():
    def f():
        n=N('vid'); tr=n.n.new('ShaderNodeBsdfTransparent'); gl=n.n.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.02; fr=n.n.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.55; mx=n.n.new('ShaderNodeMixShader'); tr.inputs[0].default_value=(.82,.88,.88,1); n.link(fr.outputs[0],mx.inputs[0]); n.link(tr.outputs[0],mx.inputs[1]); n.link(gl.outputs[0],mx.inputs[2]); o=[x for x in n.n if x.type=='OUTPUT_MATERIAL'][0]; n.link(mx.outputs[0],o.inputs[0]); return n.m
    return M('vid',f)
def luz(c,p): return M(('luz',c,p),lambda:_luz(c,p))
def _luz(c,p): n=N('luz'); n.set(Base_Color=(0,0,0,1),Emission_Color=hx(c),Emission_Strength=p); return n.m
def losas(c=0xb3aca0,w=.6,h=.4,junta=0x6d675e,k=.35,off=.5,rug=.7,var=.86):
    def f():
        n=N('los'); d=tuple(x*var for x in hx(c)[:3])+(1,); col,fac=n.brick(n.uv,w,h,.006,c,d,junta,off); col=n.mix(1,col,n.ramp(n.noise(n.pos,160,2,.7),(.36,.8),(.5,1.),(.66,1.1)),'MULTIPLY'); st=n.ramp(n.noise(n.pos,.55,6,.62),(.32,1-k),(.62,1.)); col=n.mix(1,col,st,'MULTIPLY'); ch=n.ramp(n.noise(n.pos,7,3,.5),(.70,1.),(.735,.72)); n.set(Base_Color=n.mix(1,col,ch,'MULTIPLY'),Roughness=n.ramp(n.noise(n.pos,.8,4),(.3,rug-.18),(.7,rug+.1))); n.bump(n.math('MULTIPLY',fac,-1),.006,.6); return n.m
    return M(('los',c,w,h,off,rug),f)
def adoquin(c=0x8d8478,c2=0x5f584f,t=.12,junta=0x3c3831):
    def f():
        n=N('ado'); col,fac=n.brick(n.map(n.uv,1,1,1,0,0,.0),t*1.5,t,.012,c,c2,junta); col=n.mix(1,col,n.ramp(n.noise(n.pos,40,4),(.3,.75),(.7,1.2)),'MULTIPLY'); n.set(Base_Color=n.mix(1,col,n.ramp(n.noise(n.pos,.5,5),(.32,.62),(.62,1.05)),'MULTIPLY'),Roughness=.62); n.bump(n.math('ADD',n.math('MULTIPLY',fac,-1),n.math('MULTIPLY',n.noise(n.pos,14,3),.5)),.02,.8); return n.m
    return M(('ado',c,t),f)
def asfalto(c=0x3c3d40,mojado=0):
    def f():
        n=N('asf'); col=n.ramp(n.noise(n.pos,170,2,.75),(.34,tuple(x*.45 for x in hx(c)[:3])),(.5,c),(.68,tuple(min(1,x*2.4) for x in hx(c)[:3]))); col=n.mix(1,col,n.ramp(n.noise(n.pos,.45,6,.6),(.3,.68),(.65,1.08)),'MULTIPLY'); w=n.ramp(n.noise(n.pos,.6,4),(.42,.34),(.62,.7)) if mojado else .82; n.set(Base_Color=col,Roughness=w); n.bump(n.noise(n.pos,120,2),.004,.5); return n.m
    return M(('asf',c,mojado),f)
def teja(c=0xa8613c,c2=0x7c4026):
    def f():
        n=N('tej'); r=n.noise(n.map(n.pos,4.3,3,3),1,2); n.set(Base_Color=n.mix(1,n.ramp(r,(.3,c2),(.55,c),(.75,0xc98a5e)),n.ramp(n.noise(n.pos,1.1,5),(.3,.62),(.65,1.08)),'MULTIPLY'),Roughness=.9); n.bump(n.noise(n.pos,25,4),.01,.5); return n.m
    return M(('tej',c),f)
def zinc(c=0x5d666d): return M(('zin',c),lambda:_zin(c))
def _zin(c): n=N('zin'); col,fac=n.brick(n.uv,.35,.22,.004,c,tuple(x*.75 for x in hx(c)[:3]),tuple(x*.35 for x in hx(c)[:3])); n.set(Base_Color=n.sucio(col,.3),Roughness=.48,Metallic=.2); n.bump(n.math('MULTIPLY',fac,-1),.006,.6); return n.m
def imagen(path,alfa=True,rug=.7,emi=0,trans=0,tinte=None):
    def f():
        n=N('img'); t=n.n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path,check_existing=True); u=n.n.new('ShaderNodeUVMap'); n.link(u.outputs[0],t.inputs[0]); c=t.outputs[0]
        if tinte: c=n.mix(1,c,hx(tinte) if isinstance(tinte,int) else tinte,'MULTIPLY')
        n.set(Base_Color=c,Roughness=rug)
        if alfa: n.link(t.outputs[1],n.p.inputs['Alpha'])
        if emi: n.set(Emission_Color=c,Emission_Strength=emi)
        if trans:
            b=n.n.new('ShaderNodeBsdfTranslucent'); n.link(c,b.inputs[0]); mx=n.n.new('ShaderNodeMixShader'); mx.inputs[0].default_value=trans; tp=n.n.new('ShaderNodeBsdfTransparent'); mx2=n.n.new('ShaderNodeMixShader'); n.link(t.outputs[1],mx2.inputs[0]); n.p.inputs['Alpha'].default_value=1
            for l in list(n.p.inputs['Alpha'].links): n.t.links.remove(l)
            n.link(n.p.outputs[0],mx.inputs[1]); n.link(b.outputs[0],mx.inputs[2]); n.link(tp.outputs[0],mx2.inputs[1]); n.link(mx.outputs[0],mx2.inputs[2]); o=[x for x in n.n if x.type=='OUTPUT_MATERIAL'][0]; n.link(mx2.outputs[0],o.inputs[0])
        return n.m
    return M(('img',path,emi,trans,str(tinte)),f)
# ---------- geometría
class G:
    """Acumula piezas en una sola malla."""
    def __init__(s,name='g',o=(0,0,0)): s.v=[]; s.f=[]; s.mi=[]; s.ms=[]; s.name=name; s.o=o; s.sm=[]; s.uvs={}
    def mat(s,m):
        if m not in s.ms: s.ms.append(m)
        return s.ms.index(m)
    def poly(s,pts,m,smooth=False):
        b=len(s.v); s.v+=[(p[0]+s.o[0],p[1]+s.o[1],p[2]+s.o[2]) for p in pts]; s.f.append(tuple(range(b,b+len(pts)))); s.mi.append(s.mat(m)); s.sm.append(smooth)
    def quad(s,pts,m,uv=((0,0),(1,0),(1,1),(0,1))): s.uvs[len(s.f)]=uv; s.poly(pts,m)
    def raw(s,V,F,m,smooth=False):
        b=len(s.v); s.v+=[(p[0]+s.o[0],p[1]+s.o[1],p[2]+s.o[2]) for p in V]; k=s.mat(m)
        for f in F: s.f.append(tuple(i+b for i in f)); s.mi.append(k); s.sm.append(smooth)
    def box(s,m,x0,x1,y0,y1,z0,z1,rz=0):
        V=[(x,y,z) for z in (z0,z1) for x,y in ((x0,y0),(x1,y0),(x1,y1),(x0,y1))]
        if rz:
            cx,cy=(x0+x1)/2,(y0+y1)/2; c,q=math.cos(rz),math.sin(rz); V=[(cx+(x-cx)*c-(y-cy)*q,cy+(x-cx)*q+(y-cy)*c,z) for x,y,z in V]
        s.raw(V,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
    def caja(s,m,cx,cy,z,w,d,h,rz=0): s.box(m,cx-w/2,cx+w/2,cy-d/2,cy+d/2,z,z+h,rz)
    def lathe(s,m,cx,cy,z,prof,n=24,a0=0,a1=2*PI,sx=1,sy=1):
        full=abs(a1-a0-2*PI)<1e-6; k=n if full else n+1; V=[(cx+r*sx*math.cos(a0+(a1-a0)*i/n),cy+r*sy*math.sin(a0+(a1-a0)*i/n),z+h) for r,h in prof for i in range(k)]; F=[]
        for j in range(len(prof)-1):
            for i in range(n): a=j*k+i; b=j*k+(i+1)%k; F.append((a,b,b+k,a+k))
        s.raw(V,F,m,True)
    def cil(s,m,cx,cy,z,r,h,n=16,r2=None): r2=r if r2 is None else r2; s.lathe(m,cx,cy,z,[(0,0),(r,0),(r,.0001),(r2,h-.0001),(r2,h),(0,h)],n)
    def tubo(s,m,a,b,r,n=8,r2=None):
        a,b=Vector(a),Vector(b); d=(b-a); L=d.length
        if L<1e-6: return
        q=d.to_track_quat('Z','Y'); r2=r if r2 is None else r2; V=[]
        for t,rr in ((0,r),(1,r2)):
            for i in range(n): V.append(tuple(a+d*t+q@Vector((rr*math.cos(2*PI*i/n),rr*math.sin(2*PI*i/n),0))))
        s.raw(V,[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))],m,True)
    def curva(s,m,pts,r,n=8):
        for a,b in zip(pts,pts[1:]): s.tubo(m,a,b,r,n)
    def bola(s,m,x,y,z,r,n=14,sx=1,sy=1,sz=1): s.lathe(m,x,y,z,[(max(1e-4,r*math.sin(PI*i/n)),-r*sz*math.cos(PI*i/n)) for i in range(n+1)],n*2,sx=sx,sy=sy)
    def extr(s,m,pts,y0,y1):
        """Polígono (x,z) extruido en profundidad."""
        n=len(pts); A=sum(pts[i][0]*pts[(i+1)%n][1]-pts[(i+1)%n][0]*pts[i][1] for i in range(n))
        if A<0: pts=pts[::-1]
        s.raw([(x,y0,z) for x,z in pts]+[(x,y1,z) for x,z in pts],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i+n,(i+1)%n+n,(i+1)%n,i) for i in range(n)],m)
    def moldura(s,m,x0,x1,y,z,perf,ext=True):
        """Perfil [(saliente, alto)] corrido de x0 a x1, con vuelta en los extremos."""
        for i in range(len(perf)-1):
            p,h=perf[i]; q,h2=perf[i+1]; e0,e1=(p,q) if ext else (0,0); s.poly([(x0-e0,y-p,z+h),(x1+e0,y-p,z+h),(x1+e1,y-q,z+h2),(x0-e1,y-q,z+h2)],m)
            if ext: s.poly([(x0-e0,y+.3,z+h),(x0-e0,y-p,z+h),(x0-e1,y-q,z+h2),(x0-e1,y+.3,z+h2)],m); s.poly([(x1+e0,y-p,z+h),(x1+e0,y+.3,z+h),(x1+e1,y+.3,z+h2),(x1+e1,y-q,z+h2)],m)
        p,h=perf[-1]; s.poly([(x0-p,y-p,z+h),(x1+p,y-p,z+h),(x1+p,y+.3,z+h),(x0-p,y+.3,z+h)],m)
    def fin(s,bev=0,col=None):
        me=bpy.data.meshes.new(s.name); me.from_pydata(s.v,[],s.f)
        for m in s.ms: me.materials.append(m)
        me.polygons.foreach_set('material_index',s.mi); me.polygons.foreach_set('use_smooth',s.sm)
        if s.uvs:
            u=me.uv_layers.new(name='UVMap').data
            for f,uv in s.uvs.items():
                for i,l in enumerate(me.polygons[f].loop_indices): u[l].uv=uv[i%len(uv)]
        me.update(); o=bpy.data.objects.new(s.name,me); COL.objects.link(o)
        if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2; b.limit_method='ANGLE'; b.angle_limit=.7; b.use_clamp_overlap=True
        return o
FONTS={}
def texto(t,x,y,z,alto,m,ext=.02,fuente='nunito',al='CENTER',bold=1,rx=PI/2,rz=0,ancho=None):
    c=bpy.data.curves.new('t','FONT'); c.body=t; f=HERE+fuente+'.ttf'; c.font=FONTS.setdefault(f,bpy.data.fonts.load(f)); c.size=alto*1.42; c.extrude=ext; c.offset=.012*alto*bold; c.align_x=al; c.align_y='CENTER'; c.materials.append(m); o=bpy.data.objects.new('txt',c); COL.objects.link(o); o.location=(x,y,z); o.rotation_euler=(rx,0,rz)
    if ancho:
        bpy.context.view_layer.update()
        if o.dimensions.x>ancho: o.scale=(ancho/o.dimensions.x,)*3
    return o
# ---------- piezas de fachada
def hueco(g,m,x0,x1,z0,z1,a0,a1,b0,b1,y,prof,arco=0,mj=None,n=14):
    """Paño de pared con un hueco (recto o en arco) y sus jambas."""
    mj=mj or m; c=(a0+a1)/2; R=(a1-a0)/2
    if arco:
        hs=R*arco; zi=b1-hs; pts=[(c-R*math.cos(PI*i/n),zi+hs*math.sin(PI*i/n)) for i in range(n+1)]
    else: zi=b1; pts=[(a0,b1),(a1,b1)]
    P=lambda q:[(x,y,z) for x,z in q]
    if a0>x0: g.poly(P([(x0,z0),(a0,z0),(a0,zi),(a0,z1),(x0,z1)]),m)
    if a1<x1: g.poly(P([(a1,z0),(x1,z0),(x1,z1),(a1,z1),(a1,zi)]),m)
    if b0>z0: g.poly(P([(a0,z0),(a1,z0),(a1,b0),(a0,b0)]),m)
    for (p,q) in zip(pts,pts[1:]): g.poly(P([p,q,(q[0],z1),(p[0],z1)]),m); g.poly([(p[0],y,p[1]),(p[0],y+prof,p[1]),(q[0],y+prof,q[1]),(q[0],y,q[1])],mj)
    g.poly([(a0,y,b0),(a0,y+prof,b0),(a0,y+prof,zi),(a0,y,zi)],mj); g.poly([(a1,y+prof,b0),(a1,y,b0),(a1,y,zi),(a1,y+prof,zi)],mj); g.poly([(a0,y,b0),(a1,y,b0),(a1,y+prof,b0),(a0,y+prof,b0)],mj)
def balcon(g,x0,x1,y,z,vuelo=.55,h=1.0,rej=None,losa=None,r=None,plantas=0,panza=0):
    rej=rej or hierro(); losa=losa or piedra(0xd8cfbf); r=r or random; g.box(losa,x0,x1,y-vuelo,y+.02,z-.13,z); g.box(losa,x0+.05,x1-.05,y-vuelo+.07,y+.02,z-.2,z-.13)
    for x in np.arange(x0+.3,x1-.1,max(.8,(x1-x0-.6)/max(1,round((x1-x0-.6)/1.2)))): g.extr(losa,[(0,0),(1,0),(1,1),(0,1)],0,0) if 0 else g.box(losa,x-.06,x+.06,y-vuelo*.6,y,z-.34,z-.2)
    yy=y-vuelo+.05
    for zz,t in ((z+h,.022),(z+.1,.012),(z+h-.14,.01)):
        g.box(rej,x0+.03,x1-.03,yy-t,yy+t,zz-t,zz+t)
        for x in (x0+.04,x1-.04): g.box(rej,x-t,x+t,yy,y,zz-t,zz+t)
    k=max(2,round((x1-x0)/.115))
    for i in range(k+1):
        x=x0+.04+(x1-x0-.08)*i/k; g.box(rej,x-.0075,x+.0075,yy-.0075,yy+.0075,z,z+h)
        if panza and i%2: g.lathe(rej,x,yy,z+.45,[(.008,-.05),(.024,0),(.008,.05)],6)
    for i in range(1,int(vuelo/.12)):
        for x in (x0+.04,x1-.04): g.box(rej,x-.0075,x+.0075,yy+i*.12-.0075,yy+i*.12+.0075,z,z+h)
    if plantas and r.random()<plantas:
        for q in range(r.randint(1,3)): mata(g,x0+.25+r.random()*(x1-x0-.5),yy+.13,z+.02,.2+r.random()*.12,r)
def mata(g,x,y,z,s,r,flor=None):
    g.cil(teja(),x,y,z,s*.42,s*.75,10,s*.55); v=[pint(c,.6) for c in (0x3f6a2c,0x5a8438,0x2f5324)]; fl=pint(flor or r.choice([0xc8283c,0xd8487a,0xe6e0d8,0xd8482c]),.5)
    for i in range(46):
        a=r.random()*6.28; e=r.random()**.6*s*.75; h=z+s*.8+r.random()*s*1.1*(1-e/s*.6); c=Vector((x+math.cos(a)*e,y+math.sin(a)*e,h)); t=Vector((r.random()-.5,r.random()-.5,r.random()-.3)).normalized()*s*.3; w=t.cross(Vector((r.random()-.5,r.random()-.5,.3))).normalized()*s*.13; g.poly([tuple(c-t),tuple(c+w),tuple(c+t),tuple(c-w)],fl if i%5==0 else v[i%3])
def ventana(g,a0,a1,b0,b1,y,r,tipo='balcon',noche=0,arco=0,marco=None):
    """Carpintería, cristal, cortinas y persiana en un hueco."""
    fm=marco or pint(r.choice([0xe9e4da,0xe9e4da,0x5a3d28,0x2f4a3c]),.5); f=.055; w=a1-a0; c=(a0+a1)/2; yy=y+.02
    enc=noche and r.random()<noche; pers=r.random(); zt=b1
    if enc: g.box(luz(r.choice([0xffc27a,0xffb060,0xffd9a0,0xfff0d0]),r.choice([1.6,2.4,3.4])),a0,a1,yy+.32,yy+.34,b0,b1)
    else: g.box(cristal(0x10161a),a0,a1,yy+.03,yy+.035,b0,b1)
    g.box(vidrio() if enc else cristal(0x141b20),a0,a1,yy+.02,yy+.026,b0,b1)
    if r.random()<.5: # cortinas
        cc=pint(r.choice([0xd9d2c4,0xc9c0b0,0xe6e0d6]),.9) 
        for s in (0,1):
            q=w*(.16+r.random()*.16); x=a0 if s==0 else a1-q
            for i in range(5): g.box(cc,x+q*i/5,x+q*(i+.62)/5,yy+.012+(i%2)*.004,yy+.019,b0+.05,b1)
    if not arco:
        for x0,x1 in ((a0,a0+f),(a1-f,a1),(c-f*.7,c+f*.7)): g.box(fm,x0,x1,yy-.03,yy+.03,b0,b1)
        for z in (b0,b1-f): g.box(fm,a0,a1,yy-.03,yy+.03,z,z+f)
        if tipo=='balcon': g.box(fm,a0,a1,yy-.025,yy+.025,b0+(b1-b0)*.72,b0+(b1-b0)*.72+f*.8); g.box(fm,a0,a1,yy-.02,yy+.02,b0,b0+.42)
        if pers<.42 and tipo!='tienda':
            p=pint(r.choice([0xcfc7b6,0xb9ae9b,0x7c5a3c,0x5f7a68]),.7); k=.2+r.random()*.6; n=int((b1-b0)*k/.05)
            for i in range(n): g.box(p,a0+.02,a1-.02,yy-.05,yy-.032,b1-.05*(i+1)+.004,b1-.05*i)
    else:
        for i in range(1,3): g.box(fm,a0+w*i/3-.02,a0+w*i/3+.02,yy-.02,yy+.02,b0,b1)
        for z in np.arange(b0+.55,b1-.1,.6): g.box(fm,a0,a1,yy-.018,yy+.018,z-.018,z+.018)
ROT=[('FARMACIA',0x1d7a46),('LIBRERÍA',0x23405e),('CAFÉ',0x4a2c1c),('PANADERÍA',0x8a4a1e),('FLORES',0x3d6b46),('ZAPATERÍA',0x5a2430),('BAR',0x7a1f1c),('ÓPTICA',0x1f5a7a),('MERCERÍA',0x5b3a62),('FERRETERÍA',0x34383c),('VINOS',0x5a1a2a),('DISCOS',0x26262c)]
def tienda(g,x0,x1,y,h,r,noche=0,rot=None,toldo=None,col=None,interior=1):
    t,c=rot or r.choice(ROT); c=col or c; w=x1-x0; p=pint(c,.4,0,.3); z1=h-.62; b=.42; pu=x0+w*(.36 if r.random()<.5 else .64)
    g.box(p,x0,x1,y-.05,y+.12,z1,h-.1); g.box(p,x0,x1,y-.04,y+.1,0,b)
    xs=[x0,x0+w*.02]; n=max(2,round(w/1.3)); ED=[x0+w*i/n for i in range(n+1)]
    for x in ED: g.box(p,x-.06,x+.06,y-.07,y+.1,0,z1)
    k=r.randrange(n); g.box(vidrio(),x0,x1,y+.03,y+.04,.05,z1)
    lx=luz(0xffd6a0,4.5 if noche else 2.2); g.box(lx,x0+.2,x1-.2,y+.9,y+1.2,h-.75,h-.72); fo=yeso(r.choice([0xe8dcc6,0xcbb79a,0x9aa79c]),.1); g.box(fo,x0,x1,y+2.4,y+2.5,0,h); g.box(madera(),x0,x1,y+.1,y+2.5,-.02,.02); g.box(yeso(0xe6dfd2,.1),x0,x1,y+.1,y+2.5,h-.7,h-.68)
    for i in range(n): # escaparate con género
        if i==k: g.box(p,ED[i]+.06,ED[i+1]-.06,y+.0,y+.05,0,.28); g.box(p,ED[i]+.06,ED[i]+.16,y,y+.05,0,z1); g.box(p,ED[i+1]-.16,ED[i+1]-.06,y,y+.05,0,z1); g.box(pint(0xd8b25a,.3,1),ED[i+1]-.22,ED[i+1]-.19,y-.05,y-.02,.9,1.4); continue
        g.box(madera(0x9c7148,0x6d4a2a),ED[i]+.08,ED[i+1]-.08,y+.12,y+.62,b-.06,b)
        for q in range(7):
            zz=b if q<4 else 1.15; q2=pint(r.choice([0xb2402e,0xd9a441,0x3f6a5a,0xe6dcc8,0x2f4a6e,0x8a5a86,0xc96f4a,0x222428]),.5); xx=ED[i]+.2+(ED[i+1]-ED[i]-.4)*r.random(); s=.1+r.random()*.14; g.caja(q2,xx,y+.2+r.random()*.3,zz,s,s*.8,s*(1+r.random()*1.6),r.random())
        g.box(madera(0x9c7148,0x6d4a2a),ED[i]+.1,ED[i+1]-.1,y+.2,y+.55,1.11,1.15)
        for q in range(2): g.box(madera(),ED[i]+.1,ED[i+1]-.1,y+2.1,y+2.4,.8+q*.6,.84+q*.6); [g.caja(pint(r.choice([0xb2402e,0xd9a441,0x3f6a5a,0xe6dcc8,0x2f4a6e]),.6),ED[i]+.2+j*.17,y+2.25,.84+q*.6,.13,.15,.2+r.random()*.25) for j in range(int((ED[i+1]-ED[i]-.3)/.17))]
    texto(t,(x0+x1)/2,y-.075,(z1+h-.1)/2,.27,luz(0xffe9c0,3.2) if noche else pint(0xf4ecd8,.4),.015,'young-serif' if r.random()<.5 else 'nunito',ancho=w*.86)
    if t=='FARMACIA': 
        v=luz(0x2bff7a,5); g.box(v,x1-.42,x1-.14,y-.62,y-.54,h+.12,h+.92); g.box(v,x1-.68,x1+.12,y-.62,y-.54,h+.38,h+.66); g.box(hierro(),x1-.3,x1-.26,y-.55,y,h+.5,h+.54)
    if toldo:
        a,b2=pint(toldo,.8),pint(0xece4d2,.8); n2=round(w/.3)
        for i in range(n2):
            m=a if i%2 else b2; u0,u1=x0+w*i/n2,x0+w*(i+1)/n2; g.poly([(u0,y-1.35,h-1.05),(u1,y-1.35,h-1.05),(u1,y-.02,h-.45),(u0,y-.02,h-.45)],m); g.poly([(u0,y-1.35,h-1.27),(u1,y-1.35,h-1.27),(u1,y-1.35,h-1.05),(u0,y-1.35,h-1.05)],m)
def edificio(x0,x1,d,pisos=5,s=0,estilo='madrid',col=None,noche=0,fondo=9,tiendas=1,rot=None,h0=3.9,hp=3.35,lejos=0,toldo=None,bajo=None,nombre='edif',z=0,abierto=None):
    """Edificio de viviendas entero, con bajos, balcones, cornisa y tejado."""
    r=random.Random(s*977+13); g=G(nombre,(0,0,z)); W=x1-x0; H=h0+pisos*hp; y=d
    PAL=[0xe3c79a,0xd9a98a,0xe8d9bd,0xcf9f77,0xd8c4b0,0xc98f7a,0xe6d2a8,0xbfb8a6]
    c=col or PAL[s%len(PAL)]; pd=piedra(0xd6cdbb); re=hierro()
    if estilo=='ladrillo': mu=ladrillo(0xa45a3e,0x8a4530) if s%2 else ladrillo(0xb0714e,0x96583a)
    elif estilo=='granvia': mu=sillar(col or 0xe2dac9,1.0,.42)
    elif estilo=='moderno': mu=ladrillo(0xc9bfae,0xb8ad9b,0xa79c8b,.29,.05)
    else: mu=yeso(c)
    n=max(2,round(W/(2.5 if estilo!='granvia' else 2.2))); bw=W/n
    # medianeras y cuerpo
    g.box(yeso(0xd9cbb2 if s%2 else 0xcdb79c,.12),x0,x1,y+.3,y+fondo,h0-.04,H); g.box(yeso(0xd9cbb2,.12),x0,x1,y+(4.8 if abierto else 2.7),y+fondo,0,h0); [g.box(yeso(0xd9cbb2,.12),X,X+.05,y+.3,y+4.8,0,h0) for X in(x0,x1-.05)]; g.poly([(x0,y+.3,0),(x0,y,0),(x0,y,H),(x0,y+.3,H)],mu); g.poly([(x1,y,0),(x1,y+.3,0),(x1,y+.3,H),(x1,y,H)],mu)
    # bajo
    pb=bajo or (sillar(0xc9c1b2,.9,.5) if estilo!='ladrillo' else piedra(0x8f8a84))
    if tiendas:
        k=max(1,round(W/5)); u=W/k; pi=r.randrange(k) if k>1 else -1
        for i in range(k):
            a,b=x0+u*i+.35,x0+u*(i+1)-.35; g.box(pb,x0+u*i,a,y-.02,y+.35,0,h0); g.box(pb,b,x0+u*(i+1),y-.02,y+.35,0,h0); g.box(pb,a,b,y-.02,y+.35,h0-.28,h0)
            if i==pi and not (rot and len(rot)>i and rot[i]): # portal
                m=(a+b)/2; hueco(g,pb,a,b,0,h0-.28,m-.75,m+.75,0,3.0,y-.02,.4,.5 if estilo=='madrid' else 0); ma=madera(0x5c3a22,0x3a2212); 
                for q in (-1,1): g.box(ma,m+q*.38-.35,m+q*.38+.35,y+.28,y+.36,0,3.0); [g.box(madera(0x6d4526,0x45280f),m+q*.38-.25,m+q*.38+.25,y+.25,y+.29,zz,zz+.62) for zz in (.2,.95,1.7)]
                g.bola(pint(0xd8b25a,.25,1),m+.1,y+.24,1.05,.035)
            else: tienda(g,a,b,y+.08,h0-.28,r,noche,rot[i] if rot and len(rot)>i and rot[i] else None,toldo if toldo and r.random()<.8 else None)
    elif abierto: a,b=abierto; g.box(pb,x0,a,y,y+.3,0,h0); g.box(pb,b,x1,y,y+.3,0,h0); g.box(pb,a,b,y,y+.3,3.55,h0)
    else: g.box(pb,x0,x1,y,y+.3,0,h0)
    g.moldura(pd,x0,x1,y,h0-.02,[(.0,0),(.1,.04),(.14,.12),(.14,.2)])
    # pisos
    for f in range(pisos):
        z0=h0+f*hp; z1=z0+hp
        for i in range(n):
            a,b=x0+bw*i,x0+bw*(i+1); m=(a+b)/2
            if estilo=='ladrillo':
                if (i//2)%2==s%2: # terraza corrida con toldo verde
                    w0,w1=m-bw*.5,m+bw*.5; hueco(g,mu,a,b,z0,z1,a+(.12 if i%2==0 else 0),b-(.12 if i%2 else 0),z0+.12,z1-.35,y,1.2); g.box(yeso(0xd6c9b4,.3),a,b,y+1.18,y+1.24,z0,z1); hueco(g,yeso(0xd6c9b4,.3),a,b,z0,z1-.3,m-.8,m+.8,z0+.14,z0+2.4,y+1.16,.05); ventana(g,m-.8,m+.8,z0+.14,z0+2.4,y+1.18,r,'balcon',noche); g.box(piedra(0xcfc6b8),a,b,y-.12,y+1.2,z0-.02,z0+.12)
                    for q in range(int(bw/.12)): g.box(re,a+q*.12,a+q*.12+.014,y-.08,y-.066,z0+.12,z0+1.05)
                    g.box(re,a,b,y-.09,y-.05,z0+1.03,z0+1.07)
                    if r.random()<.55:
                        t=pint(r.choice([0x2f6b46,0x2f6b46,0x2a5e3e,0xb9832e]),.85); q=.6+r.random()*.7; g.poly([(a+.05,y-q,z1-.5-q*.75),(b-.05,y-q,z1-.5-q*.75),(b-.05,y-.02,z1-.42),(a+.05,y-.02,z1-.42)],t); g.poly([(a+.05,y-q,z1-.68-q*.75),(b-.05,y-q,z1-.68-q*.75),(b-.05,y-q,z1-.5-q*.75),(a+.05,y-q,z1-.5-q*.75)],t)
                    if r.random()<.5: mata(g,a+.4+r.random()*(bw-.8),y+.15,z0+.12,.25,r)
                else:
                    ww=.72; b0=z0+1.0; b1=z0+2.45; hueco(g,mu,a,b,z0,z1,m-ww,m+ww,b0,b1,y,.16); ventana(g,m-ww,m+ww,b0,b1,y+.12,r,'vent',noche,marco=pint(r.choice([0xe9e4da,0x9aa0a4]),.4)); g.box(piedra(0xcfc6b8),m-ww-.08,m+ww+.08,y-.07,y+.05,b0-.08,b0)
                    if r.random()<.22: g.box(pint(0xe6e4de,.5),m-.42,m+.42,y-.34,y-.02,b0-.72,b0-.14); g.lathe(pint(0x33373a,.5),m-.12,y-.345,b0-.43,[(0,0),(.2,0)],16)
                continue
            if estilo=='moderno':
                alt=(i+f+s)%3; b0=z0+.15 if alt else z0+.9; b1=z0+2.6; ww=bw*.36; hueco(g,mu,a,b,z0,z1,m-ww,m+ww,b0,b1,y,.28); ventana(g,m-ww,m+ww,b0,b1,y+.24,r,'vent',noche,marco=pint(0x2b2f33,.4))
                if alt: g.box(vidrio(),m-ww,m+ww,y-.04,y-.02,b0,b0+1.05); g.box(hierro(0x2b2f33),m-ww,m+ww,y-.05,y-.01,b0+1.05,b0+1.09)
                else: g.box(pint(0x8a5a3a,.6),m+ww+.03,min(b,m+ww+.45),y-.05,y-.01,b0-.05,b1+.05)
                g.box(piedra(0xd9d2c6),a,b,y-.05,y+.1,z1-.16,z1) ; continue
            ult=f==pisos-1; prin=f==0; ww=.56 if estilo=='madrid' else .6; arc=0; b0=z0+.12; b1=z0+(2.75 if not ult else 2.5)
            if ult and s%3==1: b0=z0+.95
            if estilo=='granvia' and f==pisos-1: arc=1
            hueco(g,mu,a,b,z0,z1,m-ww,m+ww,b0,b1,y,.3,arc,pd); ventana(g,m-ww,m+ww,b0,b1,y+.2,r,'balcon',noche,arc)
            # recercado y guardapolvo
            for q in (-1,1): g.box(pd,m+q*(ww+.09)-.09,m+q*(ww+.09)+.09,y-.05,y+.02,b0,b1-(ww if arc else 0))
            if not arc:
                g.box(pd,m-ww-.18,m+ww+.18,y-.06,y+.02,b1,b1+.2)
                if f<2: 
                    g.moldura(pd,m-ww-.26,m+ww+.26,y,b1+.2,[(.04,0),(.08,.05),(.16,.1),(.16,.15)])
                    if (s+f)%3==0: g.extr(pd,[(m-ww-.34,b1+.36),(m+ww+.34,b1+.36),(m,b1+.72)],y-.13,y+.02)
            if b0<z0+.5:
                if prin and s%2==0:
                    if i%2==0 and i+1<n: balcon(g,m-ww-.35,m+bw+ww+.35,y,z0+.1,.72,1.0,re,pd,r,.3,1)
                    elif i%2==0: balcon(g,m-ww-.3,m+ww+.3,y,z0+.1,.6,1.0,re,pd,r,.3,1)
                else: balcon(g,m-ww-.3,m+ww+.3,y,z0+.1,.5 if f<pisos-1 else .28,1.0,re,pd,r,.35,f<2)
        if estilo!='ladrillo' and estilo!='moderno' and f<pisos-1: g.moldura(pd,x0,x1,y,z1-.14,[(0,0),(.05,.03),(.07,.09),(.07,.14)])
    if estilo=='madrid': # esquinas de sillares
        for x,q in ((x0,1),(x1,-1)):
            for i in range(int(pisos*hp/.42)): ww=.5 if i%2 else .32; g.box(pd,min(x,x+q*ww),max(x,x+q*ww),y-.035,y+.05,h0+.24+i*.42,h0+.24+i*.42+.38)
    # cornisa, antepecho y cubierta
    if estilo in('madrid','granvia'):
        g.moldura(pd,x0,x1,y,H-.25,[(0,0),(.1,.06),(.14,.2),(.42,.3),(.46,.42),(.55,.5),(.55,.58)])
        for i in range(int(W/.42)): g.box(pd,x0+.12+i*.42,x0+.3+i*.42,y-.38,y+.02,H-.13,H+.03)
        if s%2 or estilo=='granvia': # mansarda de zinc con buhardillas
            zc=zinc(); g.poly([(x0,y+.15,H+.33),(x1,y+.15,H+.33),(x1,y+1.5,H+2.7),(x0,y+1.5,H+2.7)],zc); g.poly([(x0,y+1.5,H+2.7),(x1,y+1.5,H+2.7),(x1,y+fondo,H+3.3),(x0,y+fondo,H+3.3)],zc); g.poly([(x0,y+fondo,H),(x0,y+.15,H+.33),(x0,y+1.5,H+2.7),(x0,y+fondo,H+3.3)],zc); g.poly([(x1,y+.15,H+.33),(x1,y+fondo,H),(x1,y+fondo,H+3.3),(x1,y+1.5,H+2.7)],zc)
            for i in range(n):
                m=x0+bw*(i+.5); g.box(pd,m-.55,m+.55,y+.3,y+1.6,H+.4,H+2.0); ventana(g,m-.4,m+.4,H+.6,H+1.85,y+.24,r,'vent',noche); g.extr(zc,[(m-.7,H+2.0),(m+.7,H+2.0),(m,H+2.5)],y+.2,y+1.7)
            for i in range(2): xx=x0+W*(.25+.5*i); g.box(yeso(0xb9a48c),xx-.4,xx+.4,y+2.4,y+3.1,H+2.4,H+4.1); [g.cil(teja(),xx-.22+q*.22,y+2.75,H+4.1,.08,.35,8) for q in range(3)]
        else: tejas(g,x0-.1,x1+.1,y-.45,y+fondo*.55,H+.33,H+.33+fondo*.24)
    else:
        g.box(mu,x0,x1,y,y+.25,H,H+.95); g.box(pd,x0-.04,x1+.04,y-.05,y+.3,H+.95,H+1.03); g.box(yeso(0xb9ab96,.5),x0+W*.55,x0+W*.55+2.6,y+3,y+6,H,H+2.6)
        for i in range(3): xx=x0+W*(.12+i*.13); g.tubo(pint(0x8a8d90,.4,1),(xx,y+1.6,H),(xx,y+1.6,H+2.6+i*.4),.02); [g.tubo(pint(0x8a8d90,.4,1),(xx-.45+q*.05,y+1.6,H+2.1+q*.14),(xx+.45-q*.05,y+1.6,H+2.1+q*.14),.008,5) for q in range(4)]
    o=g.fin(0 if lejos else .008); return o
def tejas(g,x0,x1,y0,y1,z0,z1,paso=.24,m=None):
    """Faldón de teja curva: canales y cobijas de verdad."""
    m=m or teja(); g.poly([(x0,y0+.05,z0-.02),(x1,y0+.05,z0-.02),(x1,y1,z1-.02),(x0,y1,z1-.02)],teja(0x7c4026,0x5a2c1a)); L=math.hypot(y1-y0,z1-z0); k=int(L/.42); n=int((x1-x0)/paso)
    for i in range(n+1):
        x=x0+paso*i
        for j in range(k):
            t0,t1=j/k,min(1,(j+1.12)/k); dz=.045; V=[]
            for t,rr,o in ((t0,.105,dz),(t1,.085,.0)):
                for q in range(7): a=PI*q/6; V.append((x+math.cos(a)*rr,y0+(y1-y0)*t,z0+(z1-z0)*t+math.sin(a)*rr*.85+o))
            g.raw(V,[(q,q+1,q+8,q+7) for q in range(6)]+[tuple(range(7))],m,True)
# ---------- mobiliario
def farola(x,d,alt=4.6,noche=0,tipo='fernandina',s=1):
    g=G('farola',(x,d,0)); h=hierro(0x14181a); 
    g.lathe(h,0,0,0,[(.24,0),(.24,.08),(.19,.12),(.2,.5),(.15,.62),(.17,.7),(.1,.82),(.085,1.2),(.11,1.24),(.07,1.3),(.05,alt-.7),(.09,alt-.64),(.05,alt-.56),(.04,alt-.3)],14)
    def cab(cx,z):
        g.lathe(h,cx,0,z,[(.05,-.1),(.13,0),(.14,.03)],8); v=luz(0xffd08a,26) if noche else pint(0xf2ecdc,.25); g.lathe(v,cx,0,z+.03,[(.02,0),(.1,.01),(.15,.42),(.02,.43)],8)
        for i in range(4): a=PI/4+i*PI/2; g.tubo(h,(cx+.14*math.cos(a),.14*math.sin(a),z+.02),(cx+.2*math.cos(a),.2*math.sin(a),z+.47),.012,5)
        g.lathe(h,cx,0,z+.46,[(.24,0),(.24,.03),(.15,.14),(.07,.2),(.06,.26),(.02,.29),(.015,.38),(0,.39)],8)
    if tipo=='doble':
        for q in (-1,1): g.curva(h,[(0,0,alt-.5),(q*.25,0,alt-.62),(q*.5,0,alt-.5),(q*.55,0,alt-.3),(q*.55,0,alt-.1)],.022); cab(q*.55,alt)
    cab(0,alt+(.35 if tipo=='doble' else -.25))
    o=g.fin(.004)
    if noche: punto(x,d,alt+.05,0xffb566,900*noche,.12)
    return o
def punto(x,y,z,c,w,r=.1):
    l=bpy.data.lights.new('p','POINT'); l.energy=w; l.color=hx(c)[:3]; l.shadow_soft_size=r; o=bpy.data.objects.new('p',l); COL.objects.link(o); o.location=(x,y,z); o.visible_camera=False; return o
def area(x,y,z,c,w,sx,sy,rot=(0,0,0),spread=PI):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=w; l.color=hx(c)[:3]; l.spread=spread; o=bpy.data.objects.new('a',l); COL.objects.link(o); o.location=(x,y,z); o.rotation_euler=rot; o.visible_camera=False; return o
def foco(x,y,z,tx,ty,tz,c,w,ang=1.2,r=.1):
    l=bpy.data.lights.new('f','SPOT'); l.energy=w; l.color=hx(c)[:3]; l.spot_size=ang; l.spot_blend=.6; l.shadow_soft_size=r; o=bpy.data.objects.new('f',l); COL.objects.link(o); o.location=(x,y,z); o.rotation_euler=(Vector((tx,ty,tz))-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
def banco(x,d,rz=0):
    g=G('banco'); h=hierro(0x1d2a22); m=madera(0x8a5a32,0x5c3719)
    for sx in (-.75,.75):
        g.curva(h,[(sx,-.28,0),(sx,-.22,.2),(sx,-.26,.42)],.024); g.curva(h,[(sx,.24,0),(sx,.18,.25),(sx,.2,.44),(sx,.34,.9)],.024); g.curva(h,[(sx,-.26,.42),(sx,.2,.42)],.02); g.curva(h,[(sx,-.26,.42),(sx,-.28,.62),(sx,.0,.66),(sx,.25,.62)],.018)
    for i in range(6): g.box(m,-.95,.95,-.26+i*.08,-.195+i*.08,.44,.468)
    for i in range(5): z=.54+i*.078; g.box(m,-.95,.95,.2+(z-.44)*.3,.225+(z-.44)*.3,z,z+.062)
    o=g.fin(.006); o.location=(x,d,0); o.rotation_euler[2]=rz; return o
def papelera(x,d):
    g=G('pap',(x,d,0)); h=pint(0x2f4a3a,.45,0,.3); g.cil(h,0,0,0,.03,.9,8); g.lathe(h,0,-.18,.42,[(0,0),(.16,0),(.2,.5),(.21,.52),(.18,.5),(.15,.05)],16); return g.fin()
def bolardo(x,d):
    g=G('bol',(x,d,0)); g.lathe(hierro(0x1a1d1f),0,0,0,[(.09,0),(.09,.05),(.06,.1),(.055,.72),(.075,.76),(.06,.82),(.07,.9),(.03,.98),(0,.99)],14); return g.fin()
def terraza(x,d,c=0xb23a2e,noche=0,sombrilla=1,cosas=1):
    g=G('terraza',(x,d,0)); al=pint(0xc9cdd0,.3,1); r=random.Random(int(x*10)); w=[madera(0xb78a54,0x8a6236)]
    g.cil(al,0,0,0,.24,.02,20); g.cil(al,0,0,0,.03,.72,10); g.cil(pint(0xe6e4de,.25) if not cosas else al,0,0,.72,.36,.025,28)
    for q,a in ((-1,.15),(1,-.2)):
        cx=q*.68
        for sx in(-.2,.2):
            for sy in(-.2,.2): g.tubo(al,(cx+sx*1.1,sy*1.1,0),(cx+sx,sy,.45),.013,6)
        for i in range(5): g.box(w[0],cx-.21,cx+.21,-.2+i*.085,-.13+i*.085,.45,.465)
        g.curva(al,[(cx+q*.2,-.2,.45),(cx+q*.27,-.2,.84),(cx+q*.27,.2,.84),(cx+q*.2,.2,.45)],.013,6)
        for i in range(3): g.box(w[0],cx+q*(.225+i*.012)-.008,cx+q*(.225+i*.012)+.008,-.2,.2,.58+i*.09,.65+i*.09)
    if cosas:
        for q in(-.14,.12): g.lathe(vidrio(),q,-.05,.745,[(.0,0),(.03,.002),(.035,.12),(.033,.12)],14); g.lathe(pint(0xd98a1e,.15),q,-.05,.75,[(0,0),(.028,0),(.031,.08),(0,.08)],14)
        g.lathe(pint(0xf4f0e6,.3),0,.13,.745,[(0,0),(.06,0),(.1,.02)],18)
    if sombrilla:
        g.cil(al,0,.75,0,.028,2.6,10); a=pint(c,.85); g.cil(piedra(0x8a857c),0,.75,0,.26,.08,20); n=8; z=2.15; R=1.45
        for i in range(n):
            a0,a1=2*PI*i/n,2*PI*(i+1)/n; p=[(R*math.cos(t),.75+R*math.sin(t),z) for t in(a0,a1)]; g.poly([p[0],p[1],(0,.75,z+.5)],a); g.poly([(p[0][0],p[0][1],z-.2),(p[1][0],p[1][1],z-.2),p[1],p[0]],a)
            g.tubo(al,(0,.75,z+.48),p[0],.008,5)
    if noche: g.lathe(luz(0xffb050,14),.02,-.0,.745,[(0,0),(.022,0),(.022,.07),(0,.07)],10); punto(x,d-.05,1.0,0xffa850,5*noche,.03)
    return g.fin()
def metro(x,d,nombre='SOL',noche=0,L=4.2):
    """Boca de Metro: pretil de granito, barandilla de forja y el rombo sobre dos postes."""
    g=G('metro',(x,d,0)); gr=piedra(0xa9a59d,.35,.6,.22); h=hierro(0x15251e); B=1.5; w=L/2
    rojo=pint(0xc4161c,.35,0,.5) if not noche else luz(0xe01a20,2.0); bl=pint(0xf4f2ee,.35,0,.5) if not noche else luz(0xfff6e8,3.2); az=pint(0x14418f,.35,0,.5) if not noche else luz(0x1a50b0,2.2)
    # hueco de la escalera, abierto por la derecha
    for y in(-B/2-.18,B/2):
        g.box(gr,-w,w,y,y+.18,0,.62); g.box(gr,-w-.05,w+.05,y-.04,y+.22,.62,.72)
        yy=y+.09; k=int(L/.13)
        for i in range(k+1): q=-w+.06+(L-.12)*i/k; g.box(h,q-.008,q+.008,yy-.008,yy+.008,.72,1.2)
        for z,t in((1.2,.022),(.78,.012),(1.08,.01)): g.box(h,-w,w,yy-t,yy+t,z-t,z+t)
        for i in range(4): q=-w+.1+(L-.2)*i/3; g.box(h,q-.022,q+.022,yy-.022,yy+.022,.72,1.24); g.bola(h,q,yy,1.28,.04,8)
        for i in range(int(k/4)): # aros de forja
            q=-w+.3+i*.52; g.curva(h,[(q+.07*math.cos(a),yy,.93+.07*math.sin(a)) for a in np.linspace(0,2*PI,13)],.006,5)
    g.box(gr,-w-.18,-w,-B/2-.18,B/2+.18,0,.62); g.box(gr,-w-.22,-w+.04,-B/2-.22,B/2+.22,.62,.72); [g.box(h,-w-.1,-w-.085,-B/2+q*.13,-B/2+q*.13+.015,.72,1.2) for q in range(12)]; g.box(h,-w-.12,-w-.07,-B/2,B/2,1.18,1.22)
    # escalera que baja hacia la izquierda, con la luz de abajo
    for i in range(12): g.box(gr,w-.3*(i+1),w-.3*i,-B/2,B/2,-.17*(i+1)-.1,-.17*(i+1)+.17)
    g.box(luz(0xfff0d0,1.6 if noche else .5),-w,-w+.02,-B/2,B/2,-2.0,-.05)
    # postes y rótulo
    for y in(-B/2-.09,B/2+.09): g.lathe(h,w+.12,y,0,[(.1,0),(.1,.1),(.06,.16),(.045,.3),(.04,3.3),(.06,3.34),(.02,3.4),(0,3.41)],14)
    y0=-B/2-.14; cx,cz=w-.75,2.95
    for q in(0,):
        g.box(h,cx-.05,w+.12,y0+.02,y0+.05,cz-.02,cz+.02); g.box(h,cx-.05,w+.12,y0+.02,y0+.05,cz+.33,cz+.36)
    def rombo(c,s,yy,m): W,H=s*1.05,s*.72; g.extr(m,[(c[0]-W,c[1]),(c[0],c[1]-H),(c[0]+W,c[1]),(c[0],c[1]+H)],yy-.02,yy+.02)
    R=.92; c=(cx-.35,cz+.05); rombo(c,R,y0,rojo); rombo(c,R*.70,y0-.012,bl); rombo((c[0],c[1]),R*1.0,y0+.03,bl); ww=R*1.16; g.box(az,c[0]-ww,c[0]+ww,y0-.06,y0+.02,c[1]-.19,c[1]+.19); g.box(bl,c[0]-ww-.03,c[0]+ww+.03,y0-.045,y0+.01,c[1]-.22,c[1]+.22)
    texto('METRO',x+c[0],d+y0-.066,c[1],.25,luz(0xffffff,3) if noche else pint(0xffffff,.4),.006,ancho=ww*1.8); 
    ny=c[1]-1.02; g.box(az,c[0]-1.05,c[0]+1.05,y0-.03,y0,ny-.17,ny+.17); g.box(bl,c[0]-1.08,c[0]+1.08,y0-.022,y0+.01,ny-.2,ny+.2); texto(nombre,x+c[0],d+y0-.036,ny,.21,luz(0xffffff,3) if noche else pint(0xffffff,.4),.004,ancho=1.95); [g.box(h,c[0]+q*.8-.012,c[0]+q*.8+.012,y0-.012,y0+.012,ny+.2,c[1]-.2) for q in(-1,1)]
    if noche: punto(x+c[0],d+y0-.6,c[1],0xffb0a0,14,.3); punto(x-.6,d,.2,0xfff0d0,20,.3)
    return g.fin(.006)
def toldoverde(): return pint(0x2f6b46,.85)
_arb={}
def arbol(x,d,tipo='fresno1',alto=6.5,tinte=None,rz=0,copa=1,tupido=1):
    """Árbol generado rama a rama, con hojas de verdad."""
    hoja={'fresno1':'ash','fresno2':'ash','roble1':'oak','roble2':'oak','alamo':'aspen','pino1':'pine','pino2':'pine','mata':'oak','mata2':'ash'}[tipo]; cort={'ash':'oak','oak':'oak','aspen':'birch','pine':'pine'}[hoja]
    if tipo not in _arb:
        j=json.load(open(AS+'tr/'+tipo+'.json')); me=[]
        for k in 'bl':
            q=np.array(j[k]['p']).reshape(-1,3); v=np.stack([q[:,0],-q[:,2],q[:,1]],1); f=np.array(j[k]['i']).reshape(-1,3); m=bpy.data.meshes.new(tipo+k); m.from_pydata(v.tolist(),[],f.tolist()); u=np.array(j[k]['u']).reshape(-1,2); l=m.uv_layers.new(name='UVMap').data; idx=np.zeros(len(m.loops),int); m.loops.foreach_get('vertex_index',idx); l.foreach_set('uv',u[idx].ravel().astype('f')); m.polygons.foreach_set('use_smooth',[True]*len(f)); me.append((m,v[:,2].max()))
        _arb[tipo]=me
    H=max(q[1] for q in _arb[tipo]); k=alto/H; os_=[]
    for i,(m,_) in enumerate(_arb[tipo]):
        m2=m.copy(); m2.materials.clear(); m2.materials.append(imagen(AS+'npm/ez/package/src/lib/assets/bark/'+cort+'_color_1k.jpg',False,.95,tinte=0xb0a698) if i==0 else imagen(AS+'npm/ez/package/src/lib/assets/leaves/'+hoja+'_color.png',True,.55,0,.35,tinte)); o=bpy.data.objects.new('arbol',m2); COL.objects.link(o); o.location=(x,d,0); o.scale=(k*copa,k*copa,k); o.rotation_euler[2]=rz; os_.append(o)
        if i==1 and tupido:
            o2=o.copy(); COL.objects.link(o2); o2.rotation_euler[2]=rz+2.4; o2.scale=(k*copa*.97,k*copa*.97,k*1.03); os_.append(o2)
    return os_
def alcorque(x,d):
    g=G('alc',(x,d,0)); g.box(piedra(0x9a958c),-.65,.65,-.65,.65,0,.03); g.box(pint(0x4a382a,.95),-.55,.55,-.55,.55,.0,.036); return g.fin(.005)
_co={}
def coche(tipo,x,d,color=0xb8bcc0,dir=1,noche=0,taxi=0):
    """Modelos «Prius Hybrid» y «Hatchback» y «Bus» de gazebo_models (CC BY 3.0)."""
    F={'prius':('prius_hybrid/meshes/Hybrid.obj',4.5),'compacto':('hatchback/meshes/hatchback.obj',4.05),'bus':('bus/meshes/bus.obj',11.6)}; T={'Hybrid':'prius_hybrid/materials/textures/Hybrid.png','Hybrid_Interior':'prius_hybrid/materials/textures/Hybrid_Interior.png','Hatchback':'hatchback/materials/textures/hatchback.png','Bus':'bus/materials/textures/bus.png'}
    b=set(bpy.data.objects); bpy.ops.wm.obj_import(filepath=AS+'m/'+F[tipo][0],forward_axis='Y',up_axis='Z'); o=[q for q in bpy.data.objects if q not in b][0]; k=F[tipo][1]/o.dimensions.y; o.scale=(k,k,k); o.rotation_euler=(0,0,dir*PI/2); o.location=(x,d,0)
    for i,m in enumerate(o.data.materials):
        nm=m.name.split('.')[0]; nt=m.node_tree; p0=[q for q in nt.nodes if q.type=='BSDF_PRINCIPLED'][0]; nt.nodes.remove(p0); p=nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(p.outputs[0],[q for q in nt.nodes if q.type=='OUTPUT_MATERIAL'][0].inputs[0]); tx=[q for q in nt.nodes if q.type=='TEX_IMAGE']
        if tx: nt.links.new(tx[0].outputs[0],p.inputs['Base Color'])
        for l in list(p.inputs['Alpha'].links): nt.links.remove(l)
        p.inputs['Alpha'].default_value=1
        if tx: tx[0].image=bpy.data.images.load(AS+'m/'+(T.get(nm) or ('hatchback/materials/textures/wheels3.png' if nm.startswith('Wheels3') else 'suv/materials/textures/wheels_01.png')),check_existing=True)
        if nm in('Hybrid','Hatchback','Bus'):
            # la chapa (clara en la textura) toma el color; lo oscuro (lunas, juntas) se queda
            nn=N.__new__(N); nn.m=m; nn.t=nt; nn.n=nt.nodes; nn.p=p; hs=nt.nodes.new('ShaderNodeSeparateColor'); hs.mode='HSV'; nt.links.new(tx[0].outputs[0],hs.inputs[0]); V=hs.outputs[2]; oc=nt.nodes.new('ShaderNodeTexCoord'); se=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(oc.outputs['Object'],se.inputs[0]); ln={'Hybrid':.95,'Hatchback':.93,'Bus':1.62}[nm]/k
            alto=nn.ramp(V,(.3,0.),(.45,1.)); bajo=nn.math('MULTIPLY',nn.ramp(V,(.035,0.),(.07,1.)),nn.math('LESS_THAN',se.outputs[2],ln)); sat=nn.ramp(hs.outputs[1],(.3,1.),(.5,0.)); fa=nn.math('MULTIPLY',nn.math('MAXIMUM',alto,bajo),sat); so=nn.mix(1,hx(color),nn.ramp(V,(0,.55),(.35,1.)),'MULTIPLY'); nt.links.new(nn.mix(fa,tx[0].outputs[0],so),p.inputs['Base Color']); p.inputs['Roughness'].default_value=.28; p.inputs['Coat Weight'].default_value=1; p.inputs['Coat Roughness'].default_value=.04
        elif nm=='Windows': p.inputs['Base Color'].default_value=(.02,.025,.03,1); p.inputs['Roughness'].default_value=.03; p.inputs['Alpha'].default_value=.62
        else: p.inputs['Roughness'].default_value=.4; p.inputs['Metallic'].default_value=.3 if 'heel' in nm else 0
    for q in o.data.polygons: q.use_smooth=True
    if taxi: # franja roja y luz de techo
        g=G('tx',(x,d,0)); ro=pint(0xc2161a,.3,0,.6); 
        # la franja sigue la puerta delantera
        dp=[]; ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); mi=o.matrix_world.inverted() if 0 else None
        bpy.context.view_layer.update(); mi=o.matrix_world.inverted(); 
        N_=16
        def pega(px,pz):
            a=mi@Vector((px,d-3,pz)); b2=mi@Vector((px,d+3,pz)); hit,loc,no,_=o.ray_cast(a,(b2-a).normalized()); return (o.matrix_world@loc) if hit else Vector((px,d-.88,pz))
        for i in range(N_):
            for j in range(2):
                q=[]
                for ii,jj in((i,j),(i,j+1),(i+1,j+1),(i+1,j)):
                    zz=.36+.52*ii/N_; xx=x+dir*(.28+.42*ii/N_+.13*jj); L=pega(xx,zz); q.append((L.x-x,L.y-d-.006,L.z))
                g.poly(q,ro)
        g.box(pint(0x1b1d1f,.4),-.32,.32,-.09,.09,1.47,1.52); g.box(luz(0x37ff8a,5),-.28*dir-.03,-.28*dir+.03,-.08,.08,1.52,1.6); g.box(luz(0xfff2d8,1.5 if not noche else 4),-.2,.3,-.07,.07,1.52,1.62); t=g.fin(); t.parent=None; tt=texto('TAXI',x+.05,d-.075,1.57,.07,pint(0x111111,.5),.002)
    if noche:
        foco(x+dir*(F[tipo][1]/2+.05),d,.65,x+dir*9,d,0,0xfff0d0,260,1.0,.05)
    return o
def escala(o,cx,d,k):
    """Escala un edificio ya hecho respecto a su pie."""
    o.scale=(k,k,k); o.location=(cx*(1-k),d*(1-k),0); return o
# ---------- cielo y luz
def ambiente(hdr=None,rot=0,fuerza=1,sol=None,sk=3,ang=.009,color=0xfff0dc,tinte=None):
    w=S.world or bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; t=w.node_tree; bg=[q for q in t.nodes if q.type=='BACKGROUND'][0]; bg.inputs[1].default_value=fuerza
    if hdr:
        e=t.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(AS+'hdr/'+hdr+'.exr'); m=t.nodes.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value[2]=rot; c=t.nodes.new('ShaderNodeTexCoord'); t.links.new(c.outputs['Generated'],m.inputs[0]); t.links.new(m.outputs[0],e.inputs[0]); o=e.outputs[0]
        if tinte: q=t.nodes.new('ShaderNodeMix'); q.data_type='RGBA'; q.blend_type='MULTIPLY'; I=[i for i in q.inputs if i.enabled]; I[0].default_value=1; t.links.new(o,I[1]); I[2].default_value=hx(tinte); o=[i for i in q.outputs if i.enabled][0]
        # recorta el sol del HDR: el sol lo pone la lámpara
        cl=t.nodes.new('ShaderNodeVectorMath'); cl.operation='MINIMUM'; cl.inputs[1].default_value=(3,3,3); t.links.new(o,cl.inputs[0]); t.links.new(cl.outputs[0],bg.inputs[0])
    else: bg.inputs[0].default_value=hx(tinte or 0x8fb4e0)
    if sol:
        l=bpy.data.lights.new('sol','SUN'); l.energy=sk; l.angle=ang; l.color=hx(color)[:3]; o=bpy.data.objects.new('sol',l); COL.objects.link(o); o.rotation_euler=Vector(sol).to_track_quat('-Z','Y').to_euler()
# ---------- láminas
def prepara(muestras=48,vista='AgX - Medium High Contrast',expo=0):
    S.render.engine='CYCLES'; c=S.cycles; c.samples=muestras; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=3; c.transmission_bounces=4; c.transparent_max_bounces=24; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=4; c.use_adaptive_sampling=True; c.adaptive_threshold=.05; S.render.threads_mode='AUTO'; S.render.use_persistent_data=True
    S.view_settings.view_transform='AgX'; S.view_settings.look=vista; S.view_settings.exposure=expo; S.render.film_transparent=True; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
CAM=None
def cam():
    global CAM
    if not CAM: c=bpy.data.cameras.new('c'); CAM=bpy.data.objects.new('c',c); COL.objects.link(CAM); S.camera=CAM; c.clip_end=2000; c.clip_start=.05
    return CAM
GR={}
class Grupo:
    """Todo lo creado dentro pertenece a una lámina."""
    def __init__(s,n,d,**k): s.n=n; s.d=d; s.k=k
    def __enter__(s): s.b=set(bpy.data.objects); return s
    def __exit__(s,*a): GR[s.n]=dict(d=s.d,o=[o for o in bpy.data.objects if o not in s.b],**s.k)
def _ve(ob,v): 
    for o in ob: 
        if o.type not in('LIGHT','CAMERA'): o.visible_camera=v
def _tam(gr,cx,D):
    bpy.context.view_layer.update(); lo=[9e9,9e9]; hi=[-9e9,-9e9]
    for o in gr['o']:
        if o.type in('LIGHT','CAMERA'): continue
        ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
        for c in ev.bound_box:
            p=o.matrix_world@Vector(c); dd=max(1.5,p.y+DIST); k=D/dd; X=cx+(p.x-cx)*k; Z=OJO+(p.z-OJO)*k; lo[0]=min(lo[0],X); hi[0]=max(hi[0],X); lo[1]=min(lo[1],Z); hi[1]=max(hi[1],Z)
    return lo[0],hi[0],lo[1],hi[1]
def lamina(esc,n,dens=150,ver=None,cal=1,prueba=0):
    gr=GR[n]; d=gr['d']; D=DIST+d; k=DIST/D; _ve(bpy.data.objects,False); _ve(gr['o'],True)
    xs=[]; bpy.context.view_layer.update()
    for o in gr['o']:
        if o.type not in('LIGHT','CAMERA'): xs+=[(o.matrix_world@Vector(c)).x for c in o.bound_box]
    cx=gr.get('cx',(min(xs)+max(xs))/2); x0,x1,z0,z1=_tam(gr,cx,D); z0=max(z0,gr.get('z0',-1.5)); top=OJO+(300+2)/126/k+gr.get('alto',0); z1=min(z1,top); m=.12/k; x0-=m; x1+=m; z1=min(top,z1+m); x0=max(x0,gr.get('x0',-99)); x1=min(x1,gr.get('x1',199))
    if 'mov' in gr: x0-=.9; x1+=.9; z0-=.45
    w,h=x1-x0,z1-z0; px=dens*k*gr.get('q',1); rx,ry=max(8,int(w*px)),max(8,int(h*px)); q=min(1,4096/max(rx,ry)); rx,ry=int(rx*q),int(ry*q)
    global _TAPA
    if not bpy.data.objects.get('tapa'): _TAPA=plano(pint(0x000000),-400,460,-20,900,-.006,'tapa'); _TAPA.is_holdout=True; [setattr(_TAPA,v,False) for v in('visible_diffuse','visible_glossy','visible_shadow','visible_transmission')]
    _TAPA.visible_camera=not gr.get('hondo',0); _TAPA.hide_render=False
    # los coches en marcha se renderizan solos, con su sombra; los demás no los ven pasar
    sola='mov' in gr; piso=set(GR['suelo']['o']) if 'suelo' in GR else set(); mo={o for k in GR.values() if 'mov' in k for o in k['o']}
    for o in bpy.data.objects:
        if o.type in('LIGHT','CAMERA') or o is _TAPA: continue
        o.hide_render=(o not in gr['o']) if sola else (o in mo)
    _TAPA.is_holdout=not sola; _TAPA.is_shadow_catcher=sola; _TAPA.location.z=(-.12+.012 if esc=='prosperidad' else .012) if sola else 0
    c=cam(); c.location=(cx,-DIST,OJO); c.rotation_euler=(PI/2,0,0); L=max(w,h); c.data.type='PERSP'; c.data.sensor_fit='AUTO'; c.data.sensor_width=36; c.data.lens=36*D/L; c.data.shift_x=((x0+x1)/2-cx)/L; c.data.shift_y=((z0+z1)/2-OJO)/L
    S.render.resolution_x=rx; S.render.resolution_y=ry; S.render.resolution_percentage=100; S.render.pixel_aspect_x=S.render.pixel_aspect_y=1; os.makedirs(OUT+esc,exist_ok=True); S.render.filepath=OUT+esc+'/'+n+'.png'; t=time.time(); bpy.ops.render.render(write_still=True); print('LAM',n,rx,ry,round(time.time()-t,1),flush=True)
    return dict(n=n,d=d,x=[round(x0,3),round(x1,3)],z=[round(z0,3),round(z1,3)],**{a:gr[a] for a in('enc','mov','vel') if a in gr})
def suelo(esc,n,objs,x0,x1,y0,y1,dx=110,dy=34):
    """El suelo visto desde arriba, con todas las sombras y luces."""
    _ve(bpy.data.objects,False); _ve(objs,True); t_=bpy.data.objects.get('tapa')
    if t_: t_.hide_render=True
    for k in GR.values():
        for o in k['o']:
            if o.type not in('LIGHT','CAMERA'): o.hide_render='mov' in k
    c=cam(); c.data.type='ORTHO'; c.rotation_euler=(0,0,0); c.location=((x0+x1)/2,(y0+y1)/2,60); w,h=x1-x0,y1-y0; rx,ry=int(w*dx),int(h*dy); a=(h/ry)/(w/rx); S.render.resolution_x=rx; S.render.resolution_y=ry; c.data.shift_x=c.data.shift_y=0; c.data.sensor_fit='HORIZONTAL'; c.data.ortho_scale=w
    if a>=1: S.render.pixel_aspect_x=1; S.render.pixel_aspect_y=a
    else: S.render.pixel_aspect_x=1/a; S.render.pixel_aspect_y=1
    S.render.filepath=OUT+esc+'/'+n+'.png'; os.makedirs(OUT+esc,exist_ok=True); t=time.time(); bpy.ops.render.render(write_still=True); print('SUE',n,rx,ry,round(time.time()-t,1),flush=True); return dict(n=n,suelo=1,x=[x0,x1],y=[y0,y1])
def vista(esc,cx,n='vista',W=1168,muestras=10,esc_px=.62):
    """Vista completa de comprobación, como la del juego."""
    for o in bpy.data.objects:
        if o.type not in('LIGHT','CAMERA'): o.visible_camera=True
    c=cam(); c.data.type='PERSP'; c.location=(cx,-DIST,OJO); c.rotation_euler=(PI/2,0,0); w=W/126; h=540/126; c.data.sensor_fit='AUTO'; c.data.sensor_width=36; c.data.lens=36*DIST/w; c.data.shift_x=0; c.data.shift_y=((h/2-(540-464)/126)-OJO)/w; S.render.resolution_x=int(W*esc_px); S.render.resolution_y=int(540*esc_px); S.render.pixel_aspect_x=S.render.pixel_aspect_y=1; S.cycles.samples=muestras; f=S.render.film_transparent; S.render.film_transparent=False; S.render.filepath=OUT+esc+'-'+n+'.png'; os.makedirs(OUT,exist_ok=True); t=time.time(); bpy.ops.render.render(write_still=True); S.render.film_transparent=f; print('VIS',n,round(time.time()-t,1),flush=True)
def plano(m,x0,x1,y0,y1,z=0,name='suelo'): g=G(name); g.poly([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],m); return g.fin()

def sube(o,z): o.location.z+=z; return o
def corre(E,sue,extra=None,dens=150,solo=None):
    """Renderiza todas las láminas y apunta dónde va cada una."""
    p=OUT+E+'/meta.json'; os.makedirs(OUT+E,exist_ok=True); me=json.load(open(p)) if os.path.exists(p) else {}
    for n,(ob,*r) in sue.items():
        if solo is None or n in solo: me[n]=suelo(E,n,GR[ob]['o'],*r)
    for n in GR:
        if n!='suelo' and (solo is None or n in solo): me[n]=lamina(E,n,dens)
    for n in list(me):
        if n not in GR and n not in sue and n[0]!='_': del me[n]
    if extra: me['_']=extra
    json.dump(me,open(p,'w'))
def tile(esc,m,w,h,px=150):
    """Muestra repetible del pavimento, con el sol de la escena y sin nada que le haga sombra."""
    lz=[(o,o.hide_render) for o in bpy.data.objects]
    for o in bpy.data.objects: 
        if o.type not in('CAMERA',) and not(o.type=='LIGHT' and o.data.type=='SUN'): o.hide_render=True
    p=plano(m,-1,w*1.25+1,-1,h*1.25+1,0,'tile'); r=suelo(esc,'tile',[p],0,w*1.25,0,h*1.25,px,px*.62); bpy.data.objects.remove(p)
    for o,v in lz: o.hide_render=v
    r['w']=w; r['h']=h; return r
def main(E,sue,extra=None,muestras=18,pav=None):
    """v x1,x2 → vistas rápidas · r [láminas] → render final."""
    a=sys.argv
    if a[1]=='v':
        for x in a[2].split(','): vista(E,float(x),x)
    else:
        S.cycles.samples=muestras; solo=a[2].split(',') if len(a)>2 else None
        if pav and (solo is None or 'tile' in solo): extra=dict(extra or {},tile=tile(E,*pav))
        elif os.path.exists(OUT+E+'/meta.json'): extra=dict(json.load(open(OUT+E+'/meta.json')).get('_',{}),**(extra or {}))
        corre(E,sue,extra,solo=solo)
