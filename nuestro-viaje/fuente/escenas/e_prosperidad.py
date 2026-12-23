from mon import *
# Barrio de ladrillo y toldos verdes, por la mañana; la churrería del desayuno
ambiente('sky',.6,1.1,(.62,.66,-.6),6.4,color=0xffdcae); prepara(12,'AgX - Punchy',.3)
def churreria(x0,x1,d,h=3.55):
    g=G('chu'); r=random.Random(6); w=x1-x0; y=d; ro=pint(0xb52a22,.35,0,.5); az=pint(0xf2efe6,.12,0,.6); am=pint(0x1f5f8a,.12,0,.6); n=5; E=[x0+w*i/n for i in range(n+1)]
    g.box(ro,x0,x1,y-.1,y+.15,h-.7,h); 
    for i in range(int(w/.15)): # zócalo de azulejo
        for q in range(6): g.box(am if (i+q)%2 else az,x0+i*.15+.004,x0+i*.15+.146,y-.03,y+.04,q*.15+.004,q*.15+.146)
    for x in E: g.box(ro,x-.05,x+.05,y-.06,y+.08,.9,h-.7)
    g.box(vidrio(),x0,x1,y+.03,y+.04,.9,h-.7); F=3.6; g.box(az,x0,x1,y+F,y+F+.05,0,h); [g.box(am,x0+i*.3,x0+i*.3+.15,y+F-.01,y+F,1.5,1.65) for i in range(int(w/.3))]; g.box(yeso(0xf0e8d8,.05),x0,x1,y,y+F,h-.05,h); g.box(losas(0xcfc6b6,.3,.3),x0,x1,y,y+F,-.01,.02); [g.box(yeso(0xf0e8d8,.05),X,X+.04,y,y+F,0,h) for X in(x0,x1-.04)]
    ac=pint(0xd4d8da,.22,1); g.box(ac,x0+.5,x1-1.6,y+.75,y+1.35,0,1.0); g.box(piedra(0xe9e4d8,.1,.2),x0+.45,x1-1.55,y+.7,y+1.4,1.0,1.05)
    chu=M('churro',lambda:_chu()); 
    for b in range(3): # bandejas de churros y porras
        cx=x0+1.2+b*1.5; g.box(ac,cx-.55,cx+.55,y+.78,y+1.2,1.05,1.075)
        for i in range(22): a=r.random()*.5-.25; X=cx-.42+r.random()*.84; Y=y+.86+r.random()*.26; Z=1.1+i*.012; L=.13; pts=[(X+math.cos(a)*L*t-.0,Y+math.sin(a)*L*t+.02*math.sin(t*3),Z+.018*(1-t*t)) for t in np.linspace(-1,1,6)]; g.curva(chu,pts,.021,6)
    for i in range(6): g.lathe(pint(0xf4f0e6,.2,0,.4),x0+5.3+(i%3)*.16,y+.9+(i//3)*.16,1.05,[(.03,0),(.05,.08),(.047,.08),(.03,.01)],14)
    g.cil(ac,x0+w*.45,y+2.6,0,.62,1.0,30); g.lathe(ac,x0+w*.45,y+2.6,1.9,[(1.0,0),(.35,.7),(.35,1.6)],24); area((x0+x1)/2,y+1.7,h-.1,0xfff0d8,190,w-.5,2.4); g.fin(.004)
    texto('CHURRERÍA',(x0+x1)/2,y-.12,h-.35,.42,luz(0xfff0d0,2.6),.02,'young-serif'); t=pint(0xb52a22,.8); t2=pint(0xf2ebdc,.8); g=G('to'); m=int(w/.32)
    for i in range(m): q=t if i%2 else t2; a,b=x0+w*i/m,x0+w*(i+1)/m; g.poly([(a,y-1.5,h-.95),(b,y-1.5,h-.95),(b,y-.05,h+.1),(a,y-.05,h+.1)],q) if 0 else None
    g.fin() if g.f else None
def _chu(): n=N('chu'); n.set(Base_Color=n.ramp(n.noise(n.pos,40,3),(.35,0x9a5418),(.65,0xd99a45)),Roughness=.6); return n.m
def caballete(x,d,t1,t2):
    g=G('cab',(x,d,0)); ma=madera(0x8a5a30,0x5a3818); ne=pint(0x1c201e,.8)
    for s,y in((1,-.22),(-1,.22)): g.poly([(-.36,y,0),(.36,y,0),(.36,0,1.15),(-.36,0,1.15)] if s>0 else [(.36,y,0),(-.36,y,0),(-.36,0,1.15),(.36,0,1.15)],ma); g.poly([(-.3,y*.9-.012*s,.12),(.3,y*.9-.012*s,.12),(.3,y*.08-.012*s,1.06),(-.3,y*.08-.012*s,1.06)],ne)
    g.fin(); bl=pint(0xf4f0e4,.8); a=math.atan2(.22,1.15)
    for t,z,h in((t1,.82,.13),(t2,.5,.11)): o=texto(t,x,d-.22*(1-z/1.15)-.03,z,h,bl,.001,'young-serif',ancho=.52); o.rotation_euler=(PI/2-a,0,0)
def buzon(x,d): g=G('buz',(x,d,0)); a=pint(0xe8b21c,.35,0,.5); g.cil(a,0,0,0,.24,1.15,24); g.lathe(a,0,0,1.15,[(.27,0),(.27,.05),(.2,.17),(0,.22)],24); g.box(pint(0x1b1d1f),-.13,.13,-.25,-.2,.95,.98); g.box(pint(0x1c3f8f),-.12,.12,-.245,-.2,.6,.78); g.fin()
with Grupo('suelo',0):
    plano(losas(0xaba59b,.4,.4,off=0),-12,64,-6,7.2); g=G('bo'); g.box(piedra(0x9f998f,.3,.6,.2),-20,70,7.2,7.45,-.14,.02); g.box(piedra(0x9f998f,.3,.6,.2),-20,70,13.6,13.85,-.14,.02); g.fin(); plano(asfalto(),-40,90,7.45,13.6,-.12,'as'); plano(losas(0xaba59b,.4,.4,off=0),-40,90,13.85,60,0,'s3')
    g=G('ce'); [g.box(pint(0xe2dfd6,.7,0,0,.4),24+i*.95,24.5+i*.95,7.8,13.2,-.118,-.112) for i in range(6)]; [g.box(pint(0xe2dfd6,.7,0,0,.4),i*5,i*5+.1,11.4,13.5,-.118,-.112) for i in list(range(-4,4))+list(range(6,14))]; g.fin()
with Grupo('casas1',16.5): 
    edificio(-14,-2,16.8,5,2,'ladrillo',toldo=0x2f6b46); edificio(-2,9.5,16.8,5,5,'ladrillo',rot=[('PANADERÍA',0x8a4a1e),None]); edificio(9.5,17,16.8,4,2,'madrid',col=0xe6d2a8,rot=[None,('MERCERÍA',0x5b3a62)]); edificio(17,24,16.8,5,1,'ladrillo',rot=[('FRUTERÍA',0x3d6b46)],toldo=0x2f6b46)
with Grupo('casas2',16.5):
    edificio(30.6,43.4,16.8,5,3,'ladrillo',rot=[None,('LIBRERÍA',0x23405e),('BAR',0x7a1f1c)],toldo=0xb23a2e); edificio(43.4,51,16.8,4,0,'madrid',rot=[('FARMACIA',0x1d7a46)]); edificio(51,63,16.8,5,4,'ladrillo')
with Grupo('lejos',44,cx=27): edificio(15,28,46,6,6,'ladrillo'); edificio(28,42,46,5,1,'ladrillo')
with Grupo('churr',8,z0=-1.5): pass
del GR['churr']
with Grupo('boca',2.7): metro(4.6,2.7,'PROSPERIDAD')
with Grupo('arb1',6.4): arbol(-1.6,6.4,'fresno1',6.0); alcorque(-1.6,6.4); arbol(10.2,6.4,'fresno2',6.2,rz=1); alcorque(10.2,6.4)
with Grupo('arb2',6.4): arbol(18.4,6.4,'roble1',5.6,rz=2.2); alcorque(18.4,6.4)
with Grupo('arb3',6.4): arbol(45.5,6.4,'fresno1',6.2,rz=3); alcorque(45.5,6.4); arbol(53.5,6.4,'roble1',5.7,rz=.5); alcorque(53.5,6.4)
with Grupo('mob',5.4): farola(7.8,5.6); banco(13.2,5.4); farola(16,5.6); papelera(14.8,5.4); buzon(21.3,5.4)
with Grupo('kiosco',6): # la churrería, en primer plano, con su terraza
    g=G('ki'); pd=ladrillo(0xa45a3e,0x8a4530); X0,X1=30.2,38.2; [g.box(pd,X,X+.5,5.95,6.4,0,3.55) for X in(X0-.5,X1)]; g.box(pd,X0-.5,X1+.5,5.95,6.4,3.55,4.0); g.box(yeso(0xe6dccb,.2),X0-.5,X1+.5,6.4,9.9,3.6,3.95); g.box(yeso(0xe6dccb,.2),X0-.5,X0-.1,6.4,9.9,0,3.6); g.box(yeso(0xe6dccb,.2),X1+.1,X1+.5,6.4,9.9,0,3.6); tejas(g,X0-.8,X1+.8,5.55,8.2,3.98,4.9); g.fin(.006); churreria(X0,X1,6.1)
    caballete(39.6,4.6,'Churros','y chocolate')
with Grupo('mesas',4): terraza(32,3.9,0xb52a22,sombrilla=0); terraza(35.6,4.1,0xb52a22,sombrilla=0)
with Grupo('mob2',5.4): farola(26.5,5.6); farola(41.6,5.6); banco(43.4,5.4); banco(49.2,5.4); farola(51.4,5.6)
with Grupo('par1',8.6): coche('compacto',3.2,8.7,0xc9ccd0,1); coche('prius',13.4,8.7,0x2c3f55,1)
with Grupo('par2',8.6): coche('compacto',44.4,8.7,0x3f5a46,1); coche('compacto',50.4,8.7,0xe6e4de,-1)
with Grupo('bus',12.1,mov='bus',vel=-4.4): sube(coche('bus',24,12.1,0x1f56a8,-1),-.12)
with Grupo('auto',10.6,mov='auto',vel=4.2): sube(coche('prius',24,10.7,0xf4f4f2,1),-.12)
main('prosperidad',{'suelo':('suelo',-10,62,-6,7.3,28,14),'suelo2':('suelo',-40,90,7.3,48,14,6)},dict(cielo=['#5a9bd8','#a9d0ec','#f4e6cc']),pav=(losas(0xaba59b,.4,.4,off=0),4.8,4.0))
