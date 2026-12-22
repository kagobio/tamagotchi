from mon import *
ambiente('sky',.6,1.15,(.5,.78,-.62),6.2,color=0xffe3bd); prepara(10,'AgX - Punchy',.3)
with Grupo('suelo',0): 
    plano(losas(0xb9b3a8,.62,.42),-12,64,-6,8); plano(losas(0xb0aaa0,1.0,.5),-60,24.5,8,60,0,'s2'); plano(losas(0xb9b3a8,.62,.42),38,120,8,70,0,'s3'); plano(asfalto(),24.5,38,8,90,-.02,'s4'); g=G('bord'); bo=piedra(0xa39d93,.3,.6,.2); g.box(bo,24.3,24.6,8,60,-.02,.1); g.box(bo,37.9,38.2,8,60,-.02,.1); [g.box(pint(0xe2dfd6,.7,0,0,.4),25.2+i*1.15,25.85+i*1.15,8.6,11.2,-.02,-.012) for i in range(11)]; [g.box(pint(0xe2dfd6,.7,0,0,.4),31.1,31.25,14+i*4,16+i*4,-.02,-.012) for i in range(10)]; g.fin()
with Grupo('lejos',62,cx=31): 
    escala(metropolis(32.5,62),32.5,62,.75); edificio(12,30.4,63,6,2,'granvia'); edificio(34.8,54,63,6,4,'granvia'); edificio(54.5,72,64,5,2,'madrid'); edificio(72,90,64,6,5,'granvia')
with Grupo('sol',40,cx=11): 
    escala(correos(11.5,40),11.5,40,.82); edificio(-26,-14,40,5,3,'madrid'); edificio(-14,-6.6,40,5,0,'madrid'); edificio(-6.6,2.7,41,4,5,'madrid')
with Grupo('calle1',22,cx=22): edificio(20.2,24.2,20,5,3,'madrid',rot=[('LIBRERÍA',0x23405e)],fondo=20)
with Grupo('museo',19): museo(39.5,53.5,19.5); edificio(54.6,66,20,5,5,'madrid')
with Grupo('fuente',15): fuente(6.5,17,1.2)
with Grupo('osos',4.2): oso(18.4,4.4)
with Grupo('boca',2.7): metro(5.6,2.7,'SOL')
with Grupo('arb1',9): arbol(-1.5,9,'fresno1',6.2); alcorque(-1.5,9); arbol(23,9.5,'fresno2',6.4,rz=1); alcorque(23,9.5)
with Grupo('arb2',7.5): arbol(39,8.5,'roble1',5.6,rz=2); alcorque(39,8.5)
with Grupo('arb3',7.5): arbol(54.2,8.5,'fresno1',6.0,rz=.7); alcorque(54.2,8.5)
with Grupo('mob',5): farola(1.2,5); farola(10.2,5); banco(12.7,5.2); papelera(14.4,5.2)
with Grupo('mob2',5): farola(23.6,5); farola(37,5); banco(41.4,5.2); farola(45,4.6); banco(48.4,5.2); farola(51.8,4.6)
with Grupo('terr',7): terraza(13.4,7.2,0xf0e6d2); terraza(15.6,7.6,0xf0e6d2)
with Grupo('taxi',10,mov='taxi',vel=-3.4): coche('prius',28,10,0xf4f4f2,-1,taxi=1)
with Grupo('auto',13,mov='auto',vel=3.9): coche('compacto',34,13,0x7a1c24,1)
main('madrid',{'suelo':('suelo',-10,62,-6,8,28,14),'suelo2':('suelo',-62,122,8,64,14,6)},dict(cielo=['#3f7fc4','#8dbde6','#e9e2d2'],reloj=[11.5,(5.0+5.2+1.2+1.85)*.82,40+.9*.82,.82]),pav=(losas(0xb9b3a8,.62,.42),6.2,4.2))
