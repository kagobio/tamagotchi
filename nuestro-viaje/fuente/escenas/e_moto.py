from mon import *
# Anochecer en moto: Puerta de Alcalá, museo, Gran Vía
ambiente('dawn',.4,.42,(.35,.8,-.8),.6,color=0xb0b8ff,tinte=0x8f90dc); prepara(12,'AgX - Punchy',.6)
with Grupo('suelo',0):
    plano(asfalto(0x33343a,1),-60,130,-6,8,0); plano(asfalto(0x33343a),-60,130,16,24,-.0,'a2'); g=G('ra'); bl=pint(0xd9d6cc,.7,0,0,.4); [g.box(bl,i*3.4,i*3.4+1.8,3.9,4.03,0,.004) for i in range(-6,22)]; [g.box(bl,-30,90,y,y+.1,0,.004) for y in(-3.4,7.6)]; [g.box(bl,24.4,27.2,-3+i*.95,-2.5+i*.95,0,.005) for i in range(11)]; [g.box(bl,i*3.4,i*3.4+1.8,19.9,20.03,0,.004) for i in range(-10,30)]; b=piedra(0xa39d93,.3,.6,.2); g.box(b,-60,130,8,8.25,0,.14); g.box(b,-60,130,15.75,16,0,.14); g.box(losas(0xa39c92,.5,.35,k=.3),-60,130,8.25,15.75,0,.13); g.box(losas(0xa39c92,.5,.35,k=.3),-60,130,24,70,0,.13); g.fin()
with Grupo('alcala',33,cx=13): alcala(13,33,1)
with Grupo('jardin',21): # parterre con flores ante la puerta
    g=G('jar'); r=random.Random(3); ve=[pint(c,.7) for c in(0x2f5a2a,0x3f6f34,0x26491f)]; fl=[pint(c,.5) for c in(0xd8405a,0xe8b03a,0xe6e0d8)]; g.lathe(pint(0x3a4a26,.9),13,25.5,0,[(8,0),(8,.12),(0,.25)],48,sy=.12)
    for i in range(1700): a=r.random()*6.28; q=math.sqrt(r.random()); x=13+7.9*q*math.cos(a); y=25.5+.95*q*math.sin(a); h=.25+r.random()*.35; t=Vector((r.random()-.5,r.random()-.5,.8))*h; w=.05+r.random()*.05; g.poly([(x-w,y,.1),(x+w,y,.1),(x+t.x+w*.3,y+t.y,.1+t.z),(x+t.x-w*.3,y+t.y,.1+t.z)],r.choice(ve)); (i%4==0 and g.bola(r.choice(fl),x+t.x,y+t.y,.12+t.z,.06,5))
    g.fin(); 
with Grupo('fondo',52,cx=20): [edificio(a,b,d,p,s,e,noche=.45) for a,b,d,p,s,e in((-34,-18,52,5,2,'granvia'),(-18,-5,54,4,3,'madrid'),(24,36,50,5,0,'madrid'))]
with Grupo('taquis',10): # local de cenas: el rótulo lo pone el juego
    edificio(24.4,31.2,10,4,3,'madrid',noche=.55,tiendas=0,abierto=(25.2,30.4)); g=G('fr'); g.box(yeso(0x5a3a2c,.1),25.2,30.4,10.2,10.3,0,3.6); g.fin(); area(27.8,9.2,3.3,0xffb060,120,4,.6)
with Grupo('museo',19): museo(34,46.6,19.5,1,('EXPOSICIÓN','NOCHE ABIERTA'))
with Grupo('gv1',10): edificio(48.4,58.6,17,6,2,'granvia',noche=.6,rot=[('ÓPTICA',0x1f5a7a),('CAFÉ',0x4a2c1c)]) 
with Grupo('gv2',62,cx=58): escala(metropolis(62,58,1),62,58,.8); foco(56,48,.3,61,57,14,0xffc070,9000,.8); foco(68,48,.3,63,57,16,0xffc070,9000,.8); edificio(47,57.5,60,5,4,'granvia',noche=.5); edificio(66.5,82,60,5,6,'granvia',noche=.5)
with Grupo('arb1',9.4): arbol(1.0,9.6,'fresno1',6.0); arbol(21.4,9.6,'fresno2',6.0,rz=2)
with Grupo('arb2',9.4): arbol(33.2,9.6,'roble1',5.6,rz=1); arbol(47.4,9.6,'fresno1',6.0,rz=3)
with Grupo('far1',9): farola(-3,9,4.6,1,'doble'); farola(6.4,9,4.6,1,'doble'); farola(19.0,9,4.6,1,'doble')
with Grupo('far2',9): farola(31.9,9,4.6,1,'doble'); farola(40.2,9,4.6,1,'doble'); farola(49.2,9,4.6,1,'doble'); farola(59,9,4.6,1,'doble')
with Grupo('bancos',10): banco(3.6,10); banco(16.4,10); banco(37,10); banco(43.6,10)
with Grupo('taxi',6,mov='taxi',vel=-6.5): coche('prius',9,6,0xf4f4f2,-1,1,taxi=1)
with Grupo('auto',6,mov='auto',vel=-7.6): coche('compacto',24,6,0x8c2a34,-1,1)
with Grupo('auto2',18,mov='auto',vel=5.4): coche('prius',44,18.2,0x33474f,1,1)
main('moto',{'suelo':('suelo',-10,62,-6,8,56,24),'suelo2':('suelo',-60,130,8,70,14,6)},dict(cielo=['#10133c','#2c2a68','#8a5a80'],noche=1),30,pav=(asfalto(0x33343a,1),6,4))
