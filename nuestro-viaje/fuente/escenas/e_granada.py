from mon import *
# Mirador al atardecer: la Alhambra enfrente, Sierra Nevada detrás
ambiente('sunrise',2.0,.95,(.70,.60,-.38),5.2,color=0xffbe8a,tinte=0xf0e4ea); prepara(12,'AgX - Punchy',.4)
def ruido2(x,y,s=1,o=5):
    from mathutils import noise
    return sum(noise.noise(Vector((x*s*2**i,y*s*2**i,7.3*i)))/2**i for i in range(o))
def monte(x0,x1,y0,y1,nx,ny,f,m,n='monte'):
    g=G(n); V=[]; 
    for j in range(ny+1):
        for i in range(nx+1): x=x0+(x1-x0)*i/nx; y=y0+(y1-y0)*j/ny; V.append((x,y,f(x,y)))
    g.raw(V,[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)],m,True); return g.fin()
def verdor():
    def f():
        n=N('ver'); n.set(Base_Color=n.ramp(n.noise(n.pos,.6,6,.7),(.3,0x2c3a1c),(.5,0x4d5a2a),(.7,0x8a7a4a)),Roughness=.95); n.bump(n.noise(n.pos,1.4,6),.5,.9); return n.m
    return M('verdor',f)
def nieve():
    def f():
        n=N('nie'); z=n.n.new('ShaderNodeSeparateXYZ'); n.link(n.pos,z.inputs[0]); nz=n.n.new('ShaderNodeSeparateXYZ'); ge=n.n.new('ShaderNodeNewGeometry'); n.link(ge.outputs['Normal'],nz.inputs[0]); k=n.math('ADD',n.math('MULTIPLY',z.outputs[2],.016),n.math('MULTIPLY',n.noise(n.pos,.05,6,.65),.6)); k=n.math('ADD',k,n.math('MULTIPLY',nz.outputs[2],.35)); n.set(Base_Color=n.ramp(k,(.70,0x6d6a86),(.86,0x8a86a0),(.93,0xf2f0f6)),Roughness=.9); return n.m
    return M('nieve',f)
ta=M('tapial',lambda:_tapial())if 0 else None
def tapial():
    def f():
        n=N('tap'); col,fac=n.brick(n.uv,3.2,.85,.02,0xb87850,0xa5683f,0x8a5a3a); n.set(Base_Color=n.sucio(n.mix(1,col,n.ramp(n.noise(n.pos,.9,6,.6),(.3,.7),(.7,1.15)),'MULTIPLY'),.4,.4),Roughness=.92); n.bump(n.noise(n.pos,3,5),.08,.6); return n.m
    return M('tapial',f)
with Grupo('sierra',900,hondo=1,z0=-46,cx=25,x0=-600,x1=655,q=2.2): monte(-900,950,700,1500,260,110,lambda x,y:-40+max(0,1-abs(y-1050)/420)*(105+62*abs(ruido2(x+300,y,.0032,6))*1.8+30*math.exp(-((x-120)/170)**2)),nieve())
with Grupo('alhambra',250,hondo=1,z0=-15,cx=25,x0=-120,x1=175,q=1.6):
    col=lambda x,y:-34+44*max(0,min(1,(y-150)/80))*(.8+.2*math.exp(-((x-30)/110)**2))+3*ruido2(x,y,.03,4); monte(-220,280,130,330,220,90,col,verdor()); g=G('alh'); m=tapial(); te=teja(0x9c5a3a); os_=pint(0x2a1e18,.9); r=random.Random(5)
    def torre(x,y,w,h,z=9,al=1,tj=0,n=2,p=2):
        g.box(m,x-w/2,x+w/2,y-w/2,y+w/2,z-14,z+h)
        if al: k=max(3,int(w/1.5)); [g.box(m,x-w/2+w*(i+.18)/k,x-w/2+w*(i+.72)/k,y-w/2,y-w/2+.7,z+h,z+h+1.15) for i in range(k)]; [g.box(m,x-w/2 if s<0 else x+w/2-.7,x-w/2+.7 if s<0 else x+w/2,y-w/2+w*(i+.18)/k,y-w/2+w*(i+.72)/k,z+h,z+h+1.15) for s in(-1,1) for i in range(k)]
        if tj: q=w/2+.7; ap=(x,y,z+h+w*.26); P=[(x-q,y-q,z+h),(x+q,y-q,z+h),(x+q,y+q,z+h),(x-q,y+q,z+h)]; [g.poly([P[i],P[(i+1)%4],ap],te) for i in range(4)]
        for f in range(p):
            for i in range(n): X=x-w/2+w*(i+.5)/n; Z=z+h-3.4-f*4.6; g.box(os_,X-.42,X+.42,y-w/2-.05,y-w/2+.05,Z,Z+1.5); g.poly([(X+.42*math.cos(a),y-w/2-.05,Z+1.5+.42*math.sin(a)) for a in np.linspace(0,PI,9)],os_)
    def muro(x0,x1,y,h,z=9): g.box(m,x0,x1,y,y+2,z-14,z+h); k=int((x1-x0)/1.7); [g.box(m,x0+(x1-x0)*(i+.2)/k,x0+(x1-x0)*(i+.72)/k,y,y+.6,z+h,z+h+1.1) for i in range(k)]
    # Alcazaba a la derecha, palacios al centro, Comares, Carlos V y Generalife
    muro(-62,96,236,7); muro(60,100,226,6,7); torre(98,232,11,17,8,1,0,2,2); torre(84,236,9,14,8); torre(72,240,8,11,9); torre(108,240,8,12,7)
    torre(34,240,14.5,21,9,1,0,3,3); g.box(m,12,28,244,256,-2,20); [g.poly([(11,243,20),(29,243,20),(29,250,23.4),(11,250,23.4)],te)]; [g.box(os_,13.2+i*2.2,14.2+i*2.2,243.9,244.1,14,17) for i in range(7)]; torre(8,242,9,11,9,0,1,3,1); torre(-8,240,8,12,9,0,1,2,2); torre(-26,241,8.5,12,9,1,0,2,2); torre(-44,242,8,10,9,0,1,2,1); g.box(sillar(0xc9a27a,2.5,1.2),42,66,258,280,0,24); [g.box(os_,43.4+i*3,44.8+i*3,257.9,258.1,z,z+2.6) for i in range(8) for z in(12.5,18.5)]; g.moldura(piedra(0xd0b08a),42,66,258,23.6,[(0,0),(.7,.4),(.7,1)]); g.box(m,46,50,262,266,20,34); g.poly([(45.4,261.4,34),(50.6,261.4,34),(48,264,37)],te)
    for a,b,yy,h in((-60,-48,246,10),(-20,-12,250,8),(52,58,243,5),(-38,-32,247,8)): g.box(yeso(0xe6d6bc,.2),a,b,yy,yy+8,0,9+h); g.poly([(a-.5,yy-.5,9+h),(b+.5,yy-.5,9+h),(b+.5,yy+4,12+h),(a-.5,yy+4,12+h)],te)
    g.fin(); g=G('arbs'); vs=[pint(c,.9) for c in(0x2c3d1e,0x3a4d26,0x24331a,0x4d5a2c)]
    for i in range(1500):
        x=-170+r.random()*400; y=150+r.random()*84; z=col(x,y); s=1.3+r.random()*1.8; g.lathe(r.choice(vs),x,y,z-.4,[(s*.7,0),(s*(.9+.2*r.random()),s*.6),(s*.75,s*1.2),(s*.3,s*1.7),(0,s*1.8)],7,sx=1,sy=.8)
    for i in range(120): x=-90+r.random()*200; y=232+r.random()*30; h=6+r.random()*7; g.lathe(vs[2],x,y,8,[(.5,0),(1.0,h*.3),(.7,h*.7),(0,h)],7)
    g.fin()
CAL=yeso(0xf4eee0,.16); 
def casa(g,x0,x1,d,z,h,r,p=6,lejos=1):
    g.box(CAL,x0,x1,d,d+p,z-6,z+h); 
    if lejos: g.poly([(x0-.3,d-.35,z+h),(x1+.3,d-.35,z+h),(x1+.3,d+p/2,z+h+1.4),(x0-.3,d+p/2,z+h+1.4)],teja()); g.poly([(x0-.3,d-.35,z+h),(x0-.3,d+p/2,z+h+1.4),(x0-.3,d+p+.3,z+h)],CAL); g.poly([(x1+.3,d-.35,z+h),(x1+.3,d+p+.3,z+h),(x1+.3,d+p/2,z+h+1.4)],CAL)
    else: tejas(g,x0-.2,x1+.2,d-.35,d+p/2,z+h,z+h+1.4)
    for i in range(int((x1-x0)/1.8)):
        X=x0+.9+i*1.8+r.random()*.3; Z=z+h-1.9
        if r.random()<.75: g.box(pint(0x20262c,.2),X-.38,X+.38,d-.03,d+.05,Z,Z+1.15); g.box(pint(r.choice([0x5a3d28,0x3f6b4a,0x6a4a30]),.6),X-.46,X+.46,d-.05,d-.02,Z+1.15,Z+1.24)
with Grupo('barrio',34,hondo=1,z0=-3,cx=25): # el Albaicín en cuesta: tejados y cipreses
    g=G('alb'); r=random.Random(8)
    for i in range(70): d=12+i*.62+r.random(); x=-34+r.random()*120; w=4+r.random()*5; casa(g,x,x+w,d,-4.1-(d-12)*.045-r.random()*2.0,3+r.random()*2.2,r)
    v=pint(0x2a3a1e,.95)
    for i in range(34): x=-20+r.random()*95; d=11+r.random()*30; h=4+r.random()*3.6; [g.poly([(x+math.cos(a)*q,d+math.sin(a)*q,zz),(x+math.cos(a+.7)*q*.7,d+math.sin(a+.7)*q*.7,zz+.55),(x+math.cos(a+1.4)*q,d+math.sin(a+1.4)*q,zz+.1)],v) for zz in np.arange(-6,-6+h,.16) for a in(r.random()*6.28,r.random()*6.28,r.random()*6.28) for q in[max(.08,.55*math.sin(PI*min(1,(zz+6.6)/(h+.6)))**.6)]]
    g.fin(); plano(verdor(),-60,120,10,120,-11.5,'hu')
with Grupo('suelo',0): plano(adoquin(0x9c9282,0x7a7060,.1),-12,64,-6,5.4); g=G('ra'); b=piedra(0xb9ac96,.3); [g.box(b,x,x+.18,-6,5.4,-.02,.008) for x in range(-10,64,4)]; [g.box(b,-12,64,y,y+.18,-.02,.008) for y in(-2,2)]; g.fin()
with Grupo('casas1',4.8): # cármenes encalados con buganvilla
    g=G('c1'); r=random.Random(2); ve=pint(0x3f6b4a,.5)
    def carmen(x0,x1,d,h,puerta):
        g.box(CAL,x0,x1,d,d+5,0,h); tejas(g,x0-.25,x1+.25,d-.45,d+2.6,h,h+1.2); g.box(piedra(0xb59a74,.4),x0,x1,d-.04,d+.02,0,.55); n=max(1,round((x1-x0)/2.4)); w=(x1-x0)/n
        for i in range(n):
            m=x0+w*(i+.5)
            if i==puerta: g.box(piedra(0xc9ab80),m-.82,m+.82,d-.08,d+.02,0,2.75); ma=madera(0x5c3a22,0x331d0f); g.box(ma,m-.62,m+.62,d-.11,d-.05,.02,2.45); [g.bola(pint(0xc99a4a,.3,1),m+(q-2)*.24,d-.13,.35+z*.5,.028,6) for q in range(5) for z in range(5)]; g.box(ma,m-.01,m+.01,d-.13,d-.1,.02,2.45)
            else: g.box(cristal(),m-.45,m+.45,d-.02,d+.02,1.15,2.45); [g.box(hierro(),m-.5+q*.125-.01,m-.5+q*.125+.01,d-.26,d-.24,1.0,2.6) for q in range(9)]; [g.box(hierro(),m-.52,m+.52,d-.27,d-.01,z,z+.025) for z in(1.0,1.8,2.58)]; [mata(g,m-.35+q*.35,d-.2,1.02,.24,r) for q in range(3)]
            if h>5: g.box(cristal(),m-.45,m+.45,d-.02,d+.02,3.5,4.9); [g.box(ve,m+s*.72-.24,m+s*.72+.24,d-.06,d,3.48,4.92) for s in(-1,1)]; balcon(g,m-.75,m+.75,d,3.42,.45,.95,None,piedra(0xd8cfbf),r,0,1); [mata(g,m-.55+q*.28,d-.3,3.44,.27,r) for q in range(5)]
    carmen(-12,-4.6,4.8,6.0,1); carmen(-4.6,3.4,5.0,6.6,2); carmen(3.4,10.6,4.8,5.8,0); g.fin(.006); bu=G('bug'); fl=[pint(c,.6) for c in(0xc2247a,0xd9408c,0xa81e6a)]; hv=[pint(c,.6) for c in(0x3f6a2c,0x2f5324)]
    for cx,cz,rx,rz,n in((9.4,3.2,1.5,2.4,2600),(1.6,3.6,1.3,2.0,1800),(10.4,1.2,.8,1.3,700)):
        for i in range(n): a=r.random()*6.28; q=math.sqrt(r.random()); c=Vector((cx+rx*q*math.cos(a)*(1+.3*math.sin(a*3)),4.75-r.random()*.45*(1.2-q),cz+rz*q*math.sin(a)*(1+.25*math.sin(a*5)))); t=Vector((r.random()-.5,r.random()-.5,r.random()-.5)).normalized()*.085; w=t.cross(Vector((r.random()-.5,.8,r.random()-.5))).normalized()*.06; bu.poly([tuple(c-t),tuple(c+w),tuple(c+t),tuple(c-w)],r.choice(fl if i%4 else hv))
    bu.fin()
with Grupo('casas2',4.8): g=G('c2'); r=random.Random(9); carmen(46.4,53.4,4.8,6.2,1); carmen(53.4,62,5.0,6.8,0); g.fin(.006)
with Grupo('pretil',4.4): 
    g=G('pr'); p=mamposteria(0xc4ae88,0x9c8560,0xd9c9a6,2.6); g.box(p,10.6,46.4,4.3,4.9,-.02,.62); g.box(piedra(0xd8c8a8,.3),10.5,46.5,4.2,5.0,.62,.78); r=random.Random(7); [g.box(piedra(0xcdbb98,.4),x-.36,x+.36,4.1,5.1,-.02,1.0) for x in(10.9,19.7,28.5,37.3,46.1)]; [g.box(piedra(0xd8c8a8,.3),x-.43,x+.43,4.03,5.17,1.0,1.12) for x in(10.9,19.7,28.5,37.3,46.1)]; 
    for i in range(13): mata(g,12.6+i*2.75+r.random()*.4,4.6,.78,.34,r)
    g.fin(.012)
with Grupo('fuente',3.4): fuente(26.4,3.2,.5)
with Grupo('mob',3.4): farola(14.2,3.4,4.2); farola(23.2,3.4,4.2); farola(33.2,3.4,4.2); farola(44.6,3.4,4.2)
with Grupo('bancos',3): banco(17.2,3.2); banco(30.2,3.2); banco(36.4,3.2)
with Grupo('teles',2.6): g=G('te',(20.6,2.9,0)); a=pint(0x7a8a86,.35,.6,0,.3); g.lathe(a,0,0,0,[(.2,0),(.2,.05),(.06,.12),(.05,1.15),(.09,1.2)],16); g.tubo(a,(-.28,-.1,1.32),(.28,.12,1.44),.11,16); g.tubo(pint(0x15181a),(.28,.12,1.44),(.36,.15,1.457),.13,16); g.tubo(a,(-.28,-.1,1.32),(-.4,-.14,1.295),.05,10); g.fin()
with Grupo('olivo',3.7): g=G('ma'); g.cil(teja(),39.2,3.7,0,.5,.7,20,.62); g.fin(); [o.location.__setitem__(2,.55) for o in arbol(39.2,3.7,'roble2',3.4,tinte=0xb8c4a0)]
main('granada',{'suelo':('suelo',-10,62,-6,4.9,36,20)},dict(cielo=['#6a86bd','#e6b8a4','#ffdca8']),pav=(adoquin(0x9c9282,0x7a7060,.1),4.5,4.0))
