from mon import *
from mathutils import noise
# Mañana clara en la montaña: paredes de roca, lago turquesa, pradera y la furgoneta
ambiente('park',1.2,1.0,(.55,.70,-.62),5.6,color=0xffeed6); prepara(12,'AgX - Punchy',.3)
def _prado(k=1):
    n=N('pra'); c=n.ramp(n.noise(n.pos,2.2,7,.7),(.28,0x35491f),(.5,0x5d7434),(.72,0x93934f)); c=n.mix(1,c,n.ramp(n.noise(n.pos,40,3,.7),(.3,.6),(.7,1.25)),'MULTIPLY'); n.set(Base_Color=n.mix(1,c,n.ramp(n.noise(n.pos,.16,4),(.3,.75),(.7,1.12)),'MULTIPLY'),Roughness=.95); n.bump(n.noise(n.pos,30,4),.05,1); return n.m
def _senda():
    n=N('sen'); p=n.ramp(n.noise(n.pos,26,4,.7),(.3,0x6f6454),(.55,0xa89a84),(.75,0xcfc4b0)); sp=n.n.new('ShaderNodeSeparateXYZ'); n.link(n.pos,sp.inputs[0]); q=n.math('ADD',n.math('ABSOLUTE',n.math('SUBTRACT',sp.outputs[1],-.1)),n.math('MULTIPLY',n.math('SUBTRACT',n.noise(n.pos,1.1,6,.65),.5),3.2)); gr=n.ramp(n.noise(n.pos,3,6,.7),(.28,0x35491f),(.5,0x5d7434),(.72,0x93934f)); gr=n.mix(1,gr,n.ramp(n.noise(n.pos,50,3,.7),(.3,.55),(.7,1.25)),'MULTIPLY'); m=n.ramp(q,(.42,0.),(.62,1.)); m=n.ramp(n.math('MULTIPLY',q,.4),(.36,0.),(.5,1.)); n.set(Base_Color=n.mix(m,p,gr),Roughness=.95); n.bump(n.noise(n.pos,22,5),.03,1); return n.m
def _lago(): n=N('lag'); n.set(Base_Color=n.ramp(n.noise(n.pos,.12,3),(.35,0x2fa8a2),(.65,0x52c4b8)),Roughness=.07); n.bump(n.noise(n.map(n.pos,1,2.4,1),2.6,3),.02,.35); return n.m
def _vaca(): n=N('vac'); n.set(Base_Color=n.ramp(n.noise(n.pos,1.7,2,.4),(.47,0x7a4a2c),(.5,0xeee6d8)),Roughness=.8); return n.m
nz=lambda x,y,s,o=6,z=0: sum(noise.noise(Vector((x*s*2**i,y*s*2**i,z+9.1*i)))/2**i for i in range(o))
def risco(x,y,s,o=5,z=0): return sum((1-abs(noise.noise(Vector((x*s*2**i,y*s*2**i,z+5.3*i)))*2))/2**i for i in range(o))/1.9
def roca(nev=0):
    def f():
        n=N('roc'); sp=n.n.new('ShaderNodeSeparateXYZ'); n.link(n.pos,sp.inputs[0]); ge=n.n.new('ShaderNodeNewGeometry'); nn=n.n.new('ShaderNodeSeparateXYZ'); n.link(ge.outputs['Normal'],nn.inputs[0]); es=n.noise(n.map(n.pos,.05,.05,.55),1,7,.65,.4); ve=n.noise(n.map(n.pos,.5,.5,.05),1,6,.65); c=n.ramp(es,(.3,0x8f8578),(.45,0xb8a890),(.58,0xcbb79c),(.72,0xa39a92)); c=n.mix(1,c,n.ramp(ve,(.3,.55),(.6,1.05)),'MULTIPLY'); k=n.math('ADD',nn.outputs[2],n.math('MULTIPLY',n.math('SUBTRACT',n.noise(n.pos,.09,6,.65),.5),.7)); gr=n.ramp(n.noise(n.pos,.35,6,.7),(.3,0x3f5226),(.55,0x62753a),(.75,0x8a8a4e)); hb=n.ramp(sp.outputs[2],(0,1.),(1,1.)); al=n.math('SUBTRACT',1,n.math('MULTIPLY',sp.outputs[2],.028)); m=n.ramp(n.math('ADD',k,n.math('MULTIPLY',al,.42)),(.86,0.),(1.,1.)); pe=n.mix(n.ramp(k,(.62,0.),(.72,1.)),c,0xc9beab); n.set(Base_Color=n.mix(m,pe,gr),Roughness=.95); n.bump(n.math('ADD',es,ve),1.2,.9); return n.m
    return M(('roca',nev),f)
def malla(f,x0,x1,y0,y1,nx,ny,m):
    X=np.linspace(x0,x1,nx+1); Y=np.linspace(y0,y1,ny+1); g=G('ter'); g.raw([(x,y,f(x,y)) for y in Y for x in X],[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)],m,True); return g.fin()
T3=[(27,172,8,26),(40,168,10,37),(54,171,7.5,31),(64,178,5,18),(-26,178,18,24),(-50,172,10,31),(-72,176,13,20),(4,186,9,12),(92,176,14,22),(12,180,6,15)]
def alt(x,y):
    h=-1+max(0,(y-60))*.13+7*nz(x,y,.014,5)*min(1,max(0,y-50)/50)
    for i,(cx,cy,r,H) in enumerate(T3):
        dx=(x-cx)/r; dy=(y-cy)/(r*1.1); q=math.hypot(dx,dy)+.32*nz(x,y,.09,5,i*7); 
        if q<1.7: k=max(0,min(1,(1.18-q)/.30)); k=k*k*(3-2*k); pi=H*(.80+.36*risco(x,y,.085,4,i*3)-.16*abs(dx)); h=h+k*pi+max(0,1.7-q)*8
    return h
def lejos(x,y): return -8+max(0,1-abs(y-430)/150)*(58+70*risco(x+90,y,.0095,6))
VAR=[pint(c,.85) for c in(0x2f4a22,0x3f5c2c,0x26401d)]
with Grupo('cordal',420,cx=20,x0=-300,x1=340,q=2.4): malla(lejos,-420,460,300,560,300,90,roca())
with Grupo('torres',165,cx=20,x0=-98,x1=138,q=2.2): malla(alt,-140,180,58,215,420,220,roca())
def bosque(n,x0,x1,d0,d1,h0,h1,s,hueco_=lambda x,y:False,base=lambda x,y:0):
    g=G('bos'); r=random.Random(s); tr=madera(0x5a4230,0x33241a)
    for i in range(n):
        d=d1-(d1-d0)*i/n; x=x0+r.random()*(x1-x0)
        if hueco_(x,d): continue
        h=h0+r.random()*(h1-h0); z=base(x,d); v=VAR[r.randrange(3)]; w=h*(.15+.05*r.random()); g.tubo(tr,(x,d,z-.4),(x,d,z+h*.95),.03*h**.8,5,.01); k=int(9+h*1.4)
        for j in range(k):
            t=j/k; R=w*(1-t)**.8*(.8+.4*r.random()); zz=z+h*(.12+.88*t); m=9; o=r.random()*6
            for q in range(m): a=o+2*PI*q/m+r.random()*.3; L=R*(.7+.6*r.random()); b=a+.33; g.poly([(x,d,zz+R*.38),(x+math.cos(a-.33)*L*.62,d+math.sin(a-.33)*L*.62,zz+R*.02),(x+math.cos(a)*L,d+math.sin(a)*L,zz-R*.28),(x+math.cos(b)*L*.62,d+math.sin(b)*L*.62,zz+R*.02)],v)
    return g.fin()
with Grupo('bosque',46,cx=20): 
    pr=M('prado2',lambda:_prado(.4)); malla(lambda x,y:-1.6+max(0,y-26)*.055+1.6*nz(x,y,.03,4)*min(1,max(0,(y-26)/14)),-70,120,24,92,150,60,pr); bosque(420,-60,105,34,80,5,10,4,lambda x,y:abs(x-24-(y-34)*.2)<9 and y<62,lambda x,y:-1.6+max(0,y-26)*.055)
def pedrusco(g,x,y,z,s,r,m):
    V=[];n=12
    for j in range(n+1):
        for i in range(n*2): a=PI*i/n; b=PI*j/n; p=Vector((math.sin(b)*math.cos(a),math.sin(b)*math.sin(a)*.8,math.cos(b)*.72)); q=1+.55*noise.noise(p*1.4+Vector((x*3,y,s)))+.22*noise.noise(p*3.7+Vector((x,y,0))); p=p*q*s; V.append((x+p.x,y+p.y,z+p.z))
    g.raw(V,[(j*n*2+i,j*n*2+(i+1)%(n*2),(j+1)*n*2+(i+1)%(n*2),(j+1)*n*2+i) for j in range(n) for i in range(n*2)],m,False)
RO=piedra(0xc6bfb2,.3,.9,.16)
enlago=lambda x,y,m=1:((x-22.6)/(9.4*m))**2+((y-14.5)/(6.2*m))**2<1
with Grupo('suelo',0):
    plano(M('senda',_senda),-12,64,-6,8); g=G('pr2'); X=np.linspace(-60,110,240); Y=np.linspace(8,34,60); g.raw([(x,y,-.9 if enlago(x,y,.94) else (-.25 if enlago(x,y,1.03) else .12*nz(x,y,.3,3))) for y in Y for x in X],[(j*240+i,j*240+i+1,(j+1)*240+i+1,(j+1)*240+i) for j in range(59) for i in range(239)],M('prado',_prado),True); g.fin(); 
with Grupo('lago',10,hondo=1,cx=22.6): g=G('la'); g.poly([(22.6+9.7*math.cos(a)*(1+.05*math.sin(a*5)),14.5+6.4*math.sin(a)*(1+.05*math.sin(a*4+1)),-.1) for a in np.linspace(0,2*PI,90,endpoint=False)],M('lago',_lago)); g.fin()
with Grupo('orilla',9,cx=22.6): 
    g=G('or'); r=random.Random(6)
    for i in range(120): a=r.random()*2*PI; k=1.0+r.random()*.10; s=.12+.4*r.random()**3+(.25 if math.sin(a)>0 else 0)*r.random(); pedrusco(g,22.6+9.8*k*math.cos(a),14.5+6.4*k*math.sin(a),s*.2-.08,s,r,RO)
    pedrusco(g,18.2,12.2,.1,.85,r,RO); pedrusco(g,19.4,11.8,0,.45,r,RO); g.fin()
def matojos(x0,x1,y0,y1,n,s,k=1,fl=1,sin=lambda x,y:False):
    g=G('mat'); r=random.Random(s); vs=[pint(c,.85) for c in(0x4a6428,0x6b8038,0x3a5220,0x8a8c48)]; F=[pint(c,.6) for c in(0xf2efe2,0xf0c93a,0x9a6ad0,0xe87aa0)]
    for i in range(n):
        x=x0+r.random()*(x1-x0); y=y0+r.random()*(y1-y0)
        if sin(x,y): continue
        m=r.choice(vs)
        for q in range(6): a=r.random()*3.14; h=(.07+r.random()*.13)*k; w=.008*k; t=(r.random()-.5)*.16*k; X=x+(r.random()-.5)*.1; Y_=y+(r.random()-.5)*.1; g.poly([(X-w*math.cos(a),Y_-w*math.sin(a),0),(X+w*math.cos(a),Y_+w*math.sin(a),0),(X+t,Y_+t*.5,h)],m)
        if fl and i%13==0: c=(x,y,.13*k+r.random()*.07); g.lathe(r.choice(F),*c,[(.005,-.01),(.022*k,.008),(0,.014)],6)
    return g.fin()
with Grupo('hierba1',5.2): matojos(-6,58,2.2,7.8,9000,3,1.4,1,lambda x,y:enlago(x,y,1.1) or (28<x<35 and 1.6<y<5.4)); g=G('pi'); r=random.Random(4); [pedrusco(g,-3+r.random()*58,2.6+r.random()*3.2,.02,.1+.28*r.random()**2,r,RO) for i in range(60)]; pedrusco(g,16.4,4.8,.2,.8,r,RO); pedrusco(g,41.6,5.6,.2,.95,r,RO); g.fin()
with Grupo('pinos1',9.4): bosque(9,-5,1.4,7,11.5,5.5,8.5,5)
with Grupo('pinos2',9.4): bosque(12,33.6,43,8.6,12.5,5,8.5,8); 
with Grupo('pinos3',7): bosque(6,45.5,51,6,9,5,8,21)
def baita(x,d):
    g=G('bai'); m=madera(0x8a5a34,0x4a2d18); pd=mamposteria(0xb5aa9a,0x8a8072,0xcfc6b6,2.4); W=3.1; g.box(pd,x-W,x+W,d,d+5,0,1.0)
    for i in range(12): g.tubo(m,(x-W-.25,d,1.12+i*.21),(x+W+.25,d,1.12+i*.21),.115,10)
    g.box(m,x-W,x+W,d+.05,d+5,1,3.5); pk=5.5; g.extr(m,[(x-W,3.5),(x+W,3.5),(x,pk)],d-.02,d+5); [g.box(madera(0x6d4526,0x3a2212),x-W+i*.3,x-W+i*.3+.02,d-.04,d,3.5,3.5+(pk-3.5)*max(0,1-abs(-W+i*.3)/W)) for i in range(21)]
    te=madera(0x7a6a58,0x4a3e34)
    for s in(-1,1):
        L=math.hypot(W+.8,pk-3.5+.5)
        for j in range(11): t0,t1=j/11,(j+1.25)/11; P=lambda t,o:(x+s*t*(W+.8),pk+.18-(pk-3.0)*t+o); a,b=P(t0,.02),P(min(1.02,t1),.06); [g.poly([(a[0],d-.75+k*.62,a[1]),(b[0],d-.75+k*.62,b[1]),(b[0],d-.75+k*.62+.6,b[1]),(a[0],d-.75+k*.62+.6,a[1])],te) for k in range(10)]; g.poly([(a[0],d-.75,a[1]),(b[0],d-.75,b[1]),(b[0],d-.75,b[1]-.07),(a[0],d-.75,a[1]-.07)],te)
    for c in(-1.75,1.75): g.box(cristal(),x+c-.45,x+c+.45,d-.13,d-.1,1.75,2.8); bl=pint(0xf0ebe0,.5); [g.box(bl,x+c+q-.03,x+c+q+.03,d-.17,d-.1,1.7,2.85) for q in(-.47,0,.47)]; [g.box(bl,x+c-.5,x+c+.5,d-.17,d-.1,z,z+.06) for z in(1.7,2.25,2.8)]; [g.box(pint(0xa82a22,.55),x+c+s*.76-.24,x+c+s*.76+.24,d-.17,d-.11,1.7,2.85) for s in(-1,1)]; g.box(m,x+c-.55,x+c+.55,d-.45,d-.15,1.42,1.68); [mata(g,x+c-.4+q*.2,d-.3,1.55,.2,random.Random(q),0xd0282c) for q in range(5)]
    g.box(madera(0x5c3a22,0x331d0f),x-.5,x+.5,d-.14,d-.08,.1,2.2); g.box(pd,x-.8,x+.8,d-.8,d,0,.12); g.box(pd,x+1.5,x+2.1,d+2,d+2.6,4,6.1); return g.fin(.01)
with Grupo('baita',12): baita(7.6,11.6)
def vaca(x,d,dir=1,k=1):
    c1=M('vaca',lambda:_vaca()); g=G('va'); q=G('vb'); o=lambda p:(x+dir*p[0]*k,d+p[1]*k,p[2]*k)
    def e(p,r,s): P=o(p); q.lathe(c1,*P,[(max(1e-4,r*k*math.sin(PI*i/14)),-r*k*s[2]*math.cos(PI*i/14)) for i in range(15)],24,sx=s[0],sy=s[1])
    def t(a,b,r,r2): q.tubo(c1,o(a),o(b),r*k,12,r2*k)
    e((0,0,1.02),.42,(1.75,.78,.82)); e((.55,0,1.08),.36,(1,.8,.95)); e((-.62,0,1.08),.36,(.95,.85,.9)); t((.7,0,1.18),(1.08,0,1.38),.24,.16); e((1.18,0,1.40),.17,(1.15,.85,.95)); t((1.2,0,1.38),(1.45,0,1.2),.13,.09); 
    for a,b in((.55,.17),(.62,-.17),(-.68,.2),(-.6,-.2)): t((a,b,.85),(a+(-.03),b,.45),.13,.07); t((a-.03,b,.45),(a,b,.04),.065,.05); e((a,b,.05),.075,(1,1,.8))
    [t((1.08,s*.12,1.5),(1.04,s*.34,1.5),.05,.035) for s in(-1,1)]; e((-.35,0,.68),.17,(1,.9,.8)); ob=q.fin(); rm=ob.modifiers.new('r','REMESH'); rm.mode='VOXEL'; rm.voxel_size=.03; rm.use_smooth_shade=True; sm=ob.modifiers.new('s','SMOOTH'); sm.factor=.5; sm.iterations=6
    cu=pint(0xe6dcc6,.4); [g.curva(cu,[o((1.12,s*.08,1.54)),o((1.12,s*.2,1.62)),o((1.16,s*.24,1.74))],.022*k,6) for s in(-1,1)]; g.curva(c1,[o((-.96,0,1.22)),o((-1.08,0,1.0)),o((-1.06,0,.62))],.022*k,6); g.bola(pint(0x2a1c12,.9),*o((-1.06,0,.55)),.05*k,8,sz=1.8); g.bola(pint(0x16110e,.2),*o((1.24,-.135,1.44)),.024*k,8); g.lathe(pint(0xc79a3a,.3,1),*o((.86,-.05,.86)),[(.085*k,0),(.07*k,.1*k),(.03*k,.15*k)],12); g.curva(pint(0x5a2a1c,.7),[o((.80+.12*math.cos(a),.21*math.sin(a),1.15+.17*math.cos(a)-.08)) for a in np.linspace(0,2*PI,18)],.022*k,6); g.bola(pint(0xe8c2b4,.5),*o((1.5,0,1.19)),.075*k,8); return g.fin()
with Grupo('vaca',3.8): vaca(12.4,3.8,1,1.05)
with Grupo('vaca2',7): vaca(9.4,7.2,-1); vaca(39.4,7.6,-1)
def camper(x,d,dir=1,techo=1):
    """Furgoneta camper amarilla abajo y gris arriba, con el techo elevable abierto."""
    am=pint(0xe8a008,.28,0,1); gr=pint(0xb4b9bd,.26,.3,1); ne=pint(0x14171a,.45); cr=cristal(0x0c1216,.03); L=2.45
    # sección lateral (x,z) y anchura por alturas
    per=[(-2.42,.42),(-2.45,.7),(-2.44,1.05),(-2.40,1.5),(-2.30,1.92),(-2.12,1.97),(-.4,1.99),(.62,1.97),(.95,1.86),(1.62,1.22),(1.78,1.13),(2.28,.98),(2.42,.82),(2.47,.62),(2.44,.42),(2.2,.30),(-2.2,.30)]
    import bmesh
    def anch(z): return .95 if z<1.12 else .95-(z-1.12)*.17
    g=G('cam',(x,d,0)); n=len(per)
    # laterales a tiras: cada trozo toma su color según la altura
    zs=[.30,.42,.62,.82,.98,1.09,1.13,1.22,1.5,1.86,1.92,1.97,1.99]
    def corta(z): # extremos en x a esa altura
        P=[]
        for i in range(n):
            a,b=per[i],per[(i+1)%n]
            if (a[1]-z)*(b[1]-z)<=0 and a[1]!=b[1]: P.append(a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))
        return (min(P),max(P)) if P else (0,0)
    for z0,z1 in zip(zs,zs[1:]):
        a0,b0=corta(z0+1e-4); a1,b1=corta(z1-1e-4); m=am if z1<=1.09 else gr; w0,w1=anch(z0),anch(z1)
        for s in(-1,1): g.poly([(dir*a0,s*w0,z0),(dir*b0,s*w0,z0),(dir*b1,s*w1,z1),(dir*a1,s*w1,z1)],m)
        g.poly([(dir*b0,-w0,z0),(dir*b0,w0,z0),(dir*b1,w1,z1),(dir*b1,-w1,z1)],cr if 1.22<=z0<1.86 else(gr if z0>=.9 else am)); g.poly([(dir*a0,-w0,z0),(dir*a0,w0,z0),(dir*a1,w1,z1),(dir*a1,-w1,z1)],cr if 1.22<=z0<1.86 else m)
    g.poly([(dir*-2.12,-.8,1.97),(dir*.62,-.8,1.97),(dir*.62,.8,1.97),(dir*-2.12,.8,1.97)],gr); sd=-1
    def lado(pts,m,e=.004): # lámina pegada al lateral visible
        [g.poly([(dir*a,s_*(anch(b)+e),b) for a,b in pts],m) for s_ in(-1,1)]
    lado([(-2.1,1.2),(-1.08,1.2),(-1.08,1.78),(-2.04,1.78)],cr); lado([(-.98,1.2),(.02,1.2),(.02,1.78),(-.98,1.78)],cr); lado([(.12,1.2),(1.5,1.2),(.93,1.78),(.12,1.78)],cr); lado([(.98,1.2),(1.03,1.2),(1.03,1.68),(.98,1.73)],gr,.006)
    for a in(-1.03,.07,1.02): lado([(a-.006,.42),(a+.006,.42),(a+.006,1.2),(a-.006,1.2)],ne,.004)
    lado([(-2.44,1.075),(1.95,1.075),(1.95,1.10),(-2.44,1.10)],pint(0x8f9498,.3,.6),.006); lado([(-2.3,.42),(2.3,.42),(2.3,.33),(-2.3,.33)],ne,.006); lado([(-.9,1.79),(-.0,1.79),(-.0,1.81),(-.9,1.81)],ne)
    for a in(-.13,.9): g.box(gr,dir*a-.09,dir*a+.09,-.985,-.945,1.02,1.05)
    for wx in(-1.52,1.55): # pasos de rueda y ruedas
        lado([(wx+.42*math.cos(t),max(.30,.36+.42*math.sin(t))) for t in np.linspace(-.15,PI+.15,20)],ne,.006); g.tubo(pint(0x17181a,.85),(dir*wx,-.96,.34),(dir*wx,-.72,.34),.345,36); al=pint(0xb9bdc0,.25,1); g.tubo(al,(dir*wx,-.968,.34),(dir*wx,-.95,.34),.235,30); g.tubo(ne,(dir*wx,-.972,.34),(dir*wx,-.955,.34),.2,30)
        for i in range(10): t=2*PI*i/10; g.tubo(al,(dir*wx,-.975,.34),(dir*wx+.21*math.cos(t),-.975,.34+.21*math.sin(t)),.02,5)
        g.tubo(pint(0x17181a,.85),(dir*wx,.72,.34),(dir*wx,.95,.34),.345,24)
    lado([(2.06,.86),(2.38,.80),(2.36,.93),(2.02,1.02)],luz(0xfff6e0,1.4),.008); lado([(-2.44,.8),(-2.30,.8),(-2.27,1.35),(-2.40,1.35)],pint(0xa81a16,.25,0,.6),.008); g.box(ne,dir*1.30-.08,dir*1.30+.08,-1.16,-.96,1.16,1.36); g.box(gr,dir*1.32-.08,dir*1.32+.08,-1.17,-.97,1.18,1.38)
    [g.box(ne,dir*2.45-.03,dir*2.45+.03,-.7,.7,z,z+.05) for z in(.5,.62,.74)]
    # techo elevable
    if techo: 
        A,B=(-2.05,2.06),(.72,2.10); g.extr(gr,[(dir*-2.05,2.62+.42),(dir*.75,2.06),(dir*.75,2.14),(dir*-2.02,2.73+.42),(dir*-2.10,2.68+.42)],-.78,.78); lo=pint(0x2f3438,.9); [g.poly([(dir*-1.98,s*.72,2.0),(dir*.62,s*.72,2.0),(dir*.62,s*.72,2.08),(dir*-1.98,s*.72,3.04)],lo) for s in(-1,1)]; g.poly([(dir*-1.98,-.72,2.0),(dir*-1.98,.72,2.0),(dir*-1.98,.72,3.04),(dir*-1.98,-.72,3.04)],lo); g.poly([(dir*-1.5,-.725,2.25),(dir*-.7,-.725,2.25),(dir*-.7,-.725,2.42),(dir*-1.5,-.725,2.72)],pint(0x5a6064,.9))
    else: g.extr(gr,[(dir*-2.05,1.97),(dir*.7,1.97),(dir*.6,2.07),(dir*-1.95,2.09)],-.74,.74)
    g.tubo(pint(0x23272a,.5),(dir*-1.9,-.84,2.0),(dir*.75,-.84,2.0),.055,12); o=g.fin(.012); return o
with Grupo('furgo',3.4): 
    camper(31.2,3.6,1); g=G('aca'); gz=pint(0x3a4044,.85); al=pint(0x8f9498,.3,1)
    for x,s in((28.0,1),(27.0,1)): [g.tubo(al,(x+a,2.2+b,0),(x-a,2.2+b,.8),.012,6) for a in(-.22,.22) for b in(-.22,.22)]; g.poly([(x-.24,1.98,.42),(x+.24,1.98,.42),(x+.24,2.42,.42),(x-.24,2.42,.42)],gz); g.poly([(x-.24,2.42,.42),(x+.24,2.42,.42),(x+.24,2.55,.9),(x-.24,2.55,.9)],gz)
    g.fin()
with Grupo('cartel',2.8): g=G('ca'); m=madera(0x7a5030,0x4a2d18); [g.box(m,3.2+s*.7-.06,3.2+s*.7+.06,2.8,2.92,0,2.4) for s in(-1,1)]; [g.box(m,2.2,4.2,2.72,2.8,1.5+i*.24,1.72+i*.24) for i in range(3)]; g.fin(.01); texto('Dolomitas',3.2,2.70,1.86,.36,pint(0xf4ead2,.7),.01,'young-serif')
main('dolomitas',{'suelo':('suelo',-10,54,-6,8,84,30),'suelo2':('suelo',-60,110,8,34,18,9)},dict(cielo=['#2f74bd','#79b2df','#dfe9ee']))
