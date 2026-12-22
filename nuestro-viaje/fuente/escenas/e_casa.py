from mon import *
# El salón: suelo de madera, ventanales con luz de tarde, cuadros, cocina abierta y sofá
ambiente('sunset',2.2,.7,None,tinte=0xd8dcf4); prepara(12,'AgX - Medium High Contrast',.45)
def _alf(): n=N('alf'); w=n.noise(n.pos,140,2); q,f=n.brick(n.uv,.52,.52,.035,0xd9cdb8,0xcfc0a8,0x9a4a34,.0); n.set(Base_Color=n.mix(1,q,n.ramp(w,(.3,.75),(.7,1.1)),'MULTIPLY'),Roughness=1); n.bump(w,.006,1); return n.m
def _vis(): n=N('vis'); n.set(Base_Color=hx(0xf4eee2),Roughness=.9,Transmission_Weight=.0); b=n.n.new('ShaderNodeBsdfTranslucent'); b.inputs[0].default_value=hx(0xfff4e2); mx=n.n.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.55; n.link(n.p.outputs[0],mx.inputs[1]); n.link(b.outputs[0],mx.inputs[2]); o=[x for x in n.n if x.type=='OUTPUT_MATERIAL'][0]; n.link(mx.outputs[0],o.inputs[0]); return n.m
def _cu(): n=N('cue'); q,f=n.brick(n.uv,9,.012,.003,0xc9a878,0xb8956a,0x7a5c3a); n.set(Base_Color=q,Roughness=1); return n.m
def _te(c): n=N('tel'); w=n.noise(n.pos,190,2); n.set(Base_Color=n.mix(1,hx(c),n.ramp(w,(.3,.72),(.7,1.12)),'MULTIPLY'),Roughness=.95); n.p.inputs['Sheen Weight'].default_value=.3; n.bump(w,.004,.8); return n.m
W0,W1=-3.2,24.2; D=3.6; H=2.95
with Grupo('suelo',0):
    def par():
        n=N('par'); col,f=n.brick(n.uv,1.35,.14,.0025,0xb79a76,0x9c8060,0x5a4430,.37); g=n.noise(n.map(n.pos,1.4,22,1),3,6,.6,.6); n.set(Base_Color=n.mix(1,col,n.ramp(g,(.3,.72),(.7,1.12)),'MULTIPLY'),Roughness=.38); n.bump(n.math('MULTIPLY',f,-1),.003,.6); return n.m
    plano(M('parquet',par),-6,26,-6,D)
    g=G('alf'); r=random.Random(3); al=M('alfombra',lambda:_alf()); g.box(al,13.4,19.6,-.9,2.3,0,.018); g.fin(.004)
pa=yeso(0xefe6d8,.06)
def cuadro(g,x,z,w,h,y,fn,mar=None):
    m=mar or madera(0x8a6236,0x5c3d1f); t=.035; [g.box(m,a,b,y-.035,y,c,d) for a,b,c,d in((x-w/2-t,x+w/2+t,z-h/2-t,z-h/2),(x-w/2-t,x+w/2+t,z+h/2,z+h/2+t),(x-w/2-t,x-w/2,z-h/2,z+h/2),(x+w/2,x+w/2+t,z-h/2,z+h/2))]; g.box(pint(0xf6f1e6,.8),x-w/2,x+w/2,y-.012,y,z-h/2,z+h/2); fn(g,x,z,w*.78,h*.78,y-.014)
def c_monte(g,x,z,w,h,y): g.poly([(x-w/2,y,z-h/2),(x+w/2,y,z-h/2),(x+w/2,y,z+h/2),(x-w/2,y,z+h/2)],pint(0xa9cbe0,.8)); g.poly([(x-w/2,y-.001,z-h/2),(x+w/2,y-.001,z-h/2),(x+w/2,y-.001,z-h*.05),(x+w*.28,y-.001,z+h*.24),(x+w*.12,y-.001,z+h*.02),(x-w*.06,y-.001,z+h*.38),(x-w*.2,y-.001,z+h*.05),(x-w*.34,y-.001,z+h*.18),(x-w/2,y-.001,z-h*.05)],pint(0xb9a68c,.8)); g.poly([(x-w/2,y-.002,z-h/2),(x+w/2,y-.002,z-h/2),(x+w/2,y-.002,z-h*.25),(x-w/2,y-.002,z-h*.16)],pint(0x4f8a86,.8))
def c_arcos(g,x,z,w,h,y): g.poly([(x-w/2,y,z-h/2),(x+w/2,y,z-h/2),(x+w/2,y,z+h/2),(x-w/2,y,z+h/2)],pint(0xe8b489,.8)); [g.poly([(x+w*(i-1)*.33-w*.13,y-.001,z-h/2),(x+w*(i-1)*.33+w*.13,y-.001,z-h/2)]+[(x+w*(i-1)*.33+w*.13*math.cos(a),y-.001,z+h*.1+w*.13*math.sin(a)) for a in np.linspace(0,PI,14)],pint(0x9c3f2c,.8)) for i in range(3)]
def c_abs(a,b,c):
    def f(g,x,z,w,h,y): g.poly([(x-w*.05+w*.36*math.cos(t),y,z+h*.12+w*.36*math.sin(t)) for t in np.linspace(0,2*PI,40)],pint(a,.8)); g.poly([(x-w*.4,y-.001,z-h*.42),(x+w*.42,y-.001,z-h*.3),(x+w*.1,y-.001,z+h*.05)],pint(b,.8)); g.box(pint(c,.8),x+w*.12,x+w*.34,y-.004,y-.002,z-h*.1,z+h*.4)
    return f
def moto_(g,x,z,w,h,y): ne=pint(0x23272a,.8); [g.lathe(ne,x+s*w*.27,0,0,[(0,0)],3) for s in()]; [g.poly([(x+s*w*.27+w*.15*math.cos(t),y,z-h*.16+w*.15*math.sin(t)) for t in np.linspace(0,2*PI,30)],ne) for s in(-1,1)]; [g.poly([(x+s*w*.27+w*.09*math.cos(t),y-.001,z-h*.16+w*.09*math.sin(t)) for t in np.linspace(0,2*PI,30)],pint(0xf6f1e6,.8)) for s in(-1,1)]; g.poly([(x-w*.3,y-.002,z-h*.05),(x+w*.12,y-.002,z-h*.12),(x+w*.26,y-.002,z+h*.2),(x+w*.18,y-.002,z+h*.22),(x+w*.06,y-.002,z+h*.06),(x-w*.32,y-.002,z+h*.06)],pint(0xb8322a,.8))
def ventanal(x0,x1,z0,z1):
    g=G('ven'); m=pint(0xf2eee6,.4); fu=pint(0xffffff,.5); n=3; d=D
    [g.box(m,x0+(x1-x0)*i/n-.03,x0+(x1-x0)*i/n+.03,d+.05,d+.12,z0,z1) for i in range(n+1)]; [g.box(m,x0,x1,d+.05,d+.12,z,z+.06) for z in(z0,z1-.06)]; g.box(vidrio(),x0,x1,d+.08,d+.085,z0,z1); g.box(m,x0-.06,x1+.06,d-.1,d+.12,z0-.05,z0)
    te=M('visillo',lambda:_vis()); 
    for s in(0,1):
        a,b=(x0-.45,x0+.22) if s==0 else(x1-.22,x1+.45); k=40; g.raw([(a+(b-a)*i/k,d-.09+.035*math.sin(i*1.35),z) for z in(.04,z1+.18) for i in range(k+1)],[(i,i+1,i+k+2,i+k+1) for i in range(k)],te,True)
    g.tubo(madera(),(x0-.55,d-.09,z1+.2),(x1+.55,d-.09,z1+.2),.016,10); g.fin()
VEN=[(3.55,5.75,.95,2.45),(12.7,15.3,.12,2.5)]
with Grupo('fuera',30,cx=10): [edificio(a,b,30+(s%2)*2,5,s,e) for a,b,s,e in((-14,-2,2,'ladrillo'),(-2,9,3,'moderno'),(9,20,5,'ladrillo'),(20,33,4,'moderno'))]; arbol(4.8,12,'fresno1',5.2); arbol(13.2,13,'fresno2',6)
with Grupo('pared',D,cx=10,x0=-3.2,x1=24.2):
    g=G('par'); xs=[W0]+[v for q in VEN for v in q[:2]]+[W1]
    for i in range(0,len(xs),2): g.box(pa,xs[i],xs[i+1],D,D+.25,0,H)
    for a,b,z0,z1 in VEN: g.box(pa,a,b,D,D+.25,0,z0); g.box(pa,a,b,D,D+.25,z1,H)
    g.box(pint(0xf4f0ea,.9),W0,W1,-7,D+.25,H,H+.1); ro=pint(0xf4efe6,.5); [g.box(ro,xs[i],xs[i+1],D-.02,D,0,.1) for i in range(0,len(xs),2)]; g.moldura(ro,W0,W1,D,H-.1,[(0,0),(.03,.04),(.09,.1)],0)
    cuadro(g,7.0,1.75,.62,.82,D,c_abs(0xd98a4a,0x2f4a6e,0xb8433a)); cuadro(g,7.95,1.95,.72,.5,D,c_monte); cuadro(g,7.95,1.35,.5,.4,D,moto_); cuadro(g,8.85,1.72,.6,.8,D,c_arcos,pint(0x1d2022,.5)); 
    cuadro(g,17.6,1.85,1.15,.8,D,c_monte,pint(0x1d2022,.5)); cuadro(g,18.75,1.95,.5,.62,D,c_abs(0xe0b04a,0x3f6a5a,0x1f2a44)); g.fin(.004)
    for q in VEN: ventanal(*q)
with Grupo('mueble',2.9): # tocadiscos y vinilos
    g=G('mu'); m=madera(0x9a6a3c,0x6d4526); x0,x1=1.7,3.8; g.box(m,x0,x1,2.75,3.3,.2,.24); g.box(m,x0,x1,2.75,3.3,.72,.76); [g.box(m,x,x+.04,2.75,3.3,.2,.76) for x in(x0,x0+.68,x0+1.38,x1-.04)]; [g.tubo(m,(x,y,0),(x,y,.2),.022,8) for x in(x0+.12,x1-.12) for y in(2.85,3.2)]; r=random.Random(2)
    for s in range(3): 
        for i in range(24): X=x0+.07+s*.69+i*.024; g.box(pint(r.choice([0xb8433a,0x2f4a6e,0xe6dcc8,0x26282c,0xd9a441,0x3f6a5a,0x8a5a86,0xcfc7b6]),.6),X,X+.018,2.8+r.random()*.02,3.2,.245,.245+.31)
    b=madera(0x6d4526,0x3a2212); g.box(b,2.4,2.98,2.82,3.24,.76,.86); ne=pint(0x131416,.18,0,.5); g.cil(pint(0x2a2c2e,.4,.6),2.64,3.03,.86,.17,.015,40); g.cil(ne,2.64,3.03,.875,.155,.005,40); g.cil(pint(0xc4402e,.5),2.64,3.03,.8805,.05,.001,24); g.tubo(pint(0xc9cdd0,.2,1),(2.9,3.15,.92),(2.72,2.94,.895),.006,6); g.cil(pint(0xc9cdd0,.2,1),2.9,3.15,.86,.022,.07,14); mata(g,3.5,3.05,.76,.3,random.Random(3),0x5a8438); [g.box(pint(0x1b1d1f,.6),x-.1,x+.1,2.9,3.15,.76,1.1) for x in(1.95,)]; [g.tubo(pint(0x3a3d40,.6),(1.95,2.9,z),(1.95,2.893,z),q,20) for z,q in((.86,.07),(1.02,.03))]; g.fin(.004)
def monstera(x,d,h,s):
    g=G('mo',(x,d,0)); r=random.Random(s); g.lathe(pint(0xd8cbb4,.7),0,0,0,[(0,0),(.15,0),(.2,.3),(.18,.31)],24); v=[pint(c,.35) for c in(0x2c5a2a,0x3f7234,0x24491f)]
    for i in range(16):
        a=r.random()*6.28; e=.15+.32*r.random(); z=.5+r.random()*(h-.5); p=(math.cos(a)*e,math.sin(a)*e*.6,z); g.curva(v[2],[(0,0,.28),(p[0]*.4,p[1]*.4,z*.75),p],.007,5); R=.13+.08*r.random(); dx=Vector((math.cos(a),math.sin(a)*.4-.5,-.25)).normalized(); si=dx.cross(Vector((0,0,1))).normalized(); m=r.choice(v); C=Vector(p)
        L=[(0,0),(.25,.5),(.55,.62),(.8,.5),(.72,.34),(1.0,.36),(1.18,.2),(1.3,0)]; pt=[C+dx*(a_*R*1.3)+si*(b_*R) for a_,b_ in L]+[C+dx*(a_*R*1.3)-si*(b_*R) for a_,b_ in L[-2:0:-1]]; g.poly([tuple(q) for q in pt],m)
    return g.fin()
with Grupo('plantas',2.9): monstera(6.25,3.0,1.35,3); monstera(12.2,3.0,1.6,8)
with Grupo('comedor',1.9): # mesa con dos sillas y lámpara
    g=G('co'); m=madera(0xb07f4e,0x7f5530); cx=10.3; y=2.2; g.lathe(m,cx,y,.71,[(0,0),(.62,0),(.63,.02),(.62,.04),(0,.04)],48); g.lathe(m,cx,y,0,[(.28,0),(.28,.03),(.05,.08),(.045,.7)],20)
    for s in(-1,1):
        X=cx+s*.88; [g.tubo(m,(X+a*.19,y+b*.19,0),(X+a*.17,y+b*.17,.44),.016,8) for a in(-1,1) for b in(-1,1)]; g.lathe(pint(0xc9a878,.9),X,y,.44,[(0,0),(.21,0),(.22,.02),(0,.035)],24); [g.tubo(m,(X+s*.18,y+b*.17,.44),(X+s*.23,y+b*.17,.84),.014,8) for b in(-1,1)]; g.curva(m,[(X+s*.23,y-.2,.8),(X+s*.27,y,.82),(X+s*.23,y+.2,.8)],.022,8)
    g.lathe(pint(0xf4efe6,.2,0,.5),cx,y,.75,[(0,0),(.09,0),(.13,.06),(.125,.06),(.08,.012)],24); [g.bola(pint(c,.4),cx+a,y+b,.80,.042,10) for a,b,c in((-.03,0,0xe08a2a),(.05,.03,0xd9a02a),(.01,-.05,0xc43a2a))]; g.tubo(hierro(),(cx,y,H),(cx,y,2.0),.005,6); g.lathe(pint(0xc4703a,.5),cx,y,1.82,[(.26,0),(.22,.12),(.1,.2),(.02,.24)],28); g.bola(luz(0xffd49a,9),cx,y,1.86,.05,10); g.fin(.004); punto(cx,y,1.78,0xffc890,26,.08)
with Grupo('gatera',2.7): # rascador
    g=G('ga'); t=pint(0xcbb694,1); cu=M('cuerda',lambda:_cu()); g.box(t,8.75,9.35,2.7,3.3,0,.06); g.cil(cu,9.05,3.0,.06,.05,1.05,16); g.lathe(t,9.05,3.0,1.1,[(0,0),(.24,0),(.25,.05),(.24,.1),(.0,.07)],24); g.box(t,8.62,8.98,2.85,3.2,.55,.6); g.fin(.01)
with Grupo('sofa',.75,cx=18.1): 
    te=M('tela',lambda:_te(0x9a5a3c)); g=G('so'); x0,x1=16.75,19.35; y0,y1=.35,1.25; g.box(te,x0,x1,y0+.05,y1,.14,.40); [g.box(te,x0+.24+i*(x1-x0-.48)/2+.01,x0+.24+(i+1)*(x1-x0-.48)/2-.01,y0,y1-.25,.40,.56) for i in(0,1)]; [g.box(te,x0+.24+i*(x1-x0-.48)/2+.01,x0+.24+(i+1)*(x1-x0-.48)/2-.01,y1-.32,y1-.08,.55,.93) for i in(0,1)]; g.box(te,x0,x1,y1-.12,y1+.06,.14,.86); [g.box(te,a,a+.24,y0,y1+.02,.14,.66) for a in(x0,x1-.24)]; m=madera(0x6d4526,0x3a2212); [g.tubo(m,(x,y,0),(x,y,.15),.024,8) for x in(x0+.15,x1-.15) for y in(y0+.12,y1-.1)]; o=g.fin(.055); o.modifiers['b'].segments=4
    g=G('coj'); 
    for x,c,a in((17.2,0xe6d9c0,.15),(18.9,0x2f4a5e,-.2)): g.box(M(('tela',c),lambda c=c:_te(c)),x-.2,x+.2,.78,.92,.57,.95,a)
    o=g.fin(.06); o.modifiers['b'].segments=4
    ma=M(('tela',1),lambda:_te(0xe2d8c4)); g=G('man'); g.raw([(18.2+u*.55,.34+.0*v if v<1 else .34+(v-1)*.5,(.18+v*.39 if v<1 else .575)+.012*math.sin(u*14)) for v in np.linspace(0,2.4,14) for u in np.linspace(0,1,14)],[(j*14+i,j*14+i+1,(j+1)*14+i+1,(j+1)*14+i) for j in range(13) for i in range(13)],ma,True); g.fin()
with Grupo('lampara',1.5): g=G('lam'); h=pint(0xb08a4a,.3,1); g.cil(h,16.2,1.6,0,.16,.025,28); g.cil(h,16.2,1.6,0,.012,1.5,10); g.lathe(luz(0xffd8a0,2.4),16.2,1.6,1.42,[(.21,0),(.14,.3)],32); g.fin(); punto(16.2,1.6,1.5,0xffc078,38,.12)
with Grupo('mesita',-.0): pass
del GR['mesita']
with Grupo('estante',3.1): # estantería con libros
    g=G('es'); m=madera(0x9a6a3c,0x6d4526); x0,x1=15.75,17.0; r=random.Random(7); xs=(19.6,21.0); x0,x1=xs; [g.box(m,x0,x1,3.2,3.55,z,z+.035) for z in(.06,.5,.94,1.38,1.82,2.26)]; [g.box(m,x,x+.035,3.2,3.55,0,2.3) for x in(x0,x1-.035)]
    for z in(.095,.535,.975,1.415,1.855):
        x=x0+.06
        while x<x1-.12:
            if r.random()<.1: mata(g,x+.12,3.36,z,.15,r,0x5a8438); x+=.3; continue
            w=.02+r.random()*.035; g.box(pint(r.choice([0xb8433a,0x2f4a6e,0xe6dcc8,0x33383c,0xd9a441,0x3f6a5a,0x8a5a86,0xcfc7b6,0xa8643c]),.7),x,x+w,3.24,3.5,z,z+.2+r.random()*.14); x+=w+.003
    g.fin(.003)
with Grupo('cocina',3.2): # cocina abierta a la izquierda
    g=G('ck'); f=pint(0x4f6a5e,.45); ma=madera(0xb98a58,0x8a6236); [g.box(f,-1.5+i*.6,-1.5+i*.6+.594,3.0,3.55,.1,.86) for i in range(5)]; g.box(ma,-1.5,1.52,2.96,3.58,.86,.9); [g.tubo(pint(0xc79a4a,.3,1),(-1.35+i*.6,2.985,.8),(-1.05+i*.6,2.985,.8),.008,6) for i in range(5)]; [g.box(pint(0xf0ebe0,.12,0,.6),-1.5+i*.151,-1.5+i*.151+.147,3.585,3.6,.9+j*.076,.9+j*.076+.073) for i in range(20) for j in range(8)]; g.box(ma,-1.5,1.5,3.35,3.6,1.62,1.66); r=random.Random(9); [g.lathe(pint(r.choice([0xf0ebe0,0xc4703a,0x2f4a5e,0xe0b04a]),.25,0,.4),-1.2+i*.24,3.48,1.66,[(0,0),(.04,0),(.05,.1),(.046,.1)],16) for i in range(10)]; g.lathe(pint(0xc4402e,.25,0,.6),.6,3.28,.9,[(0,0),(.13,0),(.14,.14),(.02,.17),(.02,.2),(0,.2)],24); mata(g,-.4,3.3,.9,.2,r,0x5a8438); g.fin(.004); area(0,3.2,1.6,0xffd8a8,14,2.8,.1)
    for x in(-.6,.6): g=G('pe'); g.tubo(hierro(),(x,2.9,H),(x,2.9,2.1),.004,5); g.lathe(pint(0x23272a,.4),x,2.9,1.95,[(.13,0),(.1,.1),(.02,.17)],20); g.bola(luz(0xffd49a,9),x,2.9,1.97,.035,8); g.fin(); punto(x,2.9,1.9,0xffc890,9,.05)
# luz de tarde por los ventanales y relleno desde la cámara
l=bpy.data.lights.new('sol','SUN'); l.energy=5.2; l.angle=.012; l.color=hx(0xffcf98)[:3]; o=bpy.data.objects.new('sol',l); COL.objects.link(o); o.rotation_euler=Vector((.42,-.72,-.42)).to_track_quat('-Z','Y').to_euler()
for q in VEN: area((q[0]+q[1])/2,D-.15,(q[2]+q[3])/2,0xe8f0ff,46*(q[1]-q[0])/2,q[1]-q[0],q[3]-q[2],(-PI/2,0,0))
area(10,-5,2.8,0xf4f2ff,300,20,3,(.95,0,0))
main('casa',{'suelo':('suelo',-4,25,-6,3.6,100,40)},dict(cielo=['#8db4dc','#dfe6ea','#ffe8c8']),24)
