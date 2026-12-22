from mon import *
# Tarde dorada: plaza, naves de Matadero, depósito, el río y el portal
ENC=len(sys.argv)>1 and 'e' in sys.argv[1]
ambiente('sunrise',2.4,.95,(.66,.66,-.46),5.0,color=0xffc894,tinte=0xe6e2f4); prepara(12,'AgX - Punchy',.35)
def _carton(): n=N('car'); n.set(Base_Color=n.sucio(hx(0xb98a58),.25),Roughness=.9); return n.m
with Grupo('suelo',0):
    plano(losas(0xb4a899,1.2,.6,k=.3),-12,40,-6,40); plano(losas(0xa89f94,.5,.5,off=0),40,70,-6,40,0,'s2'); plano(asfalto(),-60,130,40,90,-.02,'s3'); g=G('gu'); b=piedra(0x8d857a,.3); [g.box(b,x,x+.25,-6,40,-.02,.006) for x in range(-10,40,5)]; [g.box(b,-12,40,y,y+.25,-.02,.006) for y in(8.5,14.5)]; g.fin()
with Grupo('nave',16): g=G('n1'); nave(g,8.6,21.4,16,5.4,0,1,seed=1); g.fin(.006); q=G('ro'); q.box(pint(0x23282b,.4,.6),11.3,18.7,15.66,15.74,4.72,5.5); q.fin(.01); texto('MATADERO',15,15.64,5.1,.62,pint(0xf2e8d2,.5),.03,'nunito',ancho=6.6)
with Grupo('naves2',24): g=G('n2'); nave(g,-9,6.4,24,5.8,0,1,seed=2,hastial=0); nave(g,36.5,47,24,5.2,0,1,seed=5); g.fin(.006)
with Grupo('naves3',40): g=G('n3'); nave(g,20,33,42,5.8,0,1,seed=3); nave(g,-24,-10,40,5.8,0,1,seed=4); g.fin(.006)
with Grupo('deposito',27): deposito(27.6,27)
with Grupo('lejos',66,cx=22,alto=9): [edificio(a,b,66+(s%2)*3,p,s,'ladrillo' if s%2 else 'moderno') for a,b,p,s in((-26,-10,6,1),(-10,4,7,4),(4,20,6,5),(33,48,7,8),(48,62,6,3),(62,80,7,6))]
with Grupo('boca',2.7): metro(3.6,2.7,'LEGAZPI')
with Grupo('arb1',9): arbol(7.6,9,'fresno1',6.0,rz=.4); alcorque(7.6,9)
with Grupo('arb2',9,alto=6): arbol(23.2,9.5,'fresno2',6.4,rz=1.4); alcorque(23.2,9.5)
with Grupo('arb0',7): arbol(-1.6,7,'roble1',5.8); alcorque(-1.6,7)
def bici(x,d,c,rz=0,dir=1):
    g=G('bici'); ne=pint(0x16181a,.6); m=pint(c,.3,0,.7); al=pint(0xc9cdd0,.25,1); W=((-.52,.34),(.52,.34))
    for wx,wz in W:
        g.curva(ne,[(wx+.33*math.cos(a),0,wz+.33*math.sin(a)) for a in np.linspace(0,2*PI,33)],.017,7); g.curva(al,[(wx+.305*math.cos(a),0,wz+.305*math.sin(a)) for a in np.linspace(0,2*PI,33)],.009,6); [g.tubo(al,(wx,0,wz),(wx+.3*math.cos(a),0,wz+.3*math.sin(a)),.0025,4) for a in np.arange(0,6.28,.35)]
    B=(-.08,0,.3); Sx=(-.22,0,.78); H=(.4,0,.82); H2=(.43,0,.7)
    for a,b in((B,Sx),(B,H2),(Sx,H),(B,(-.52,0,.34)),(Sx,(-.52,0,.34)),(H,(.52,0,.34))): g.tubo(m,a,b,.018,8)
    g.tubo(al,Sx,(-.25,0,.92),.013); g.box(ne,-.38,-.14,-.06,.06,.92,.96); g.tubo(al,H,(.37,0,.98),.013); g.curva(ne,[(.3,-.27,1.0),(.38,-.12,.98),(.38,.12,.98),(.3,.27,1.0)],.014); g.tubo(al,(-.08,-.03,.3),(-.08,.03,.3),.09,16); g.tubo(al,(-.08,-.05,.3),(.02,-.05,.16),.01); g.box(ne,-.02,.07,-.13,-.04,.15,.17)
    if dir<0: 
        g.v=[(-a,b,c2) for a,b,c2 in g.v]
    o=g.fin(); o.location=(x,d,0); o.rotation_euler[2]=rz; return o
with Grupo('bicis',5.4): bici(30.8,5.5,0xc83a2a); bici(32.6,5.8,0x2f6a86,.15,-1); g=G('ap'); [g.curva(pint(0x9a9ea2,.3,1),[(x,5.95,0),(x,5.95,.7),(x+.6,5.95,.7),(x+.6,5.95,0)],.025) for x in(29.9,31.4,32.9)]; g.fin()
with Grupo('mob1',5): farola(1.0,5); farola(11.4,5); banco(14,5.2); papelera(15.7,5.2); farola(19.2,5); banco(21.4,5.2)
with Grupo('mob2',5): farola(28.4,5); farola(36.4,5); farola(48.6,5)
with Grupo('casa',6.4,alto=9): # el edificio del portal, con luz en la entrada
    edificio(38,50.6,6.8,5,4,'moderno',tiendas=0,abierto=(41.4,46.4),bajo=ladrillo(0xc9bfae,0xb8ad9b,0xa79c8b,.29,.05)); g=G('po'); ne=pint(0x23272a,.35,.4,0,.4); X0,X1=41.4,46.4; y=7.0; ma=madera(0x9a6c40,0x6a4525)
    g.box(ma,X0,X1,y+3.6,y+3.7,0,3.6); g.box(yeso(0xf0e9dc,.05),X0,X1,y,y+3.7,3.5,3.56); g.box(piedra(0xd9d2c6,.1,.25),X0,X1,y-.4,y+3.7,-.02,.03); [g.box(yeso(0xe6dfd2,.05),X,X+.05,y,y+3.7,0,3.6) for X in(X0,X1-.05)]
    for x in(X0,X0+1.5,X0+3.5,X1): g.box(ne,x-.05,x+.05,y,y+.08,0,3.55)
    for z in(2.75,3.5): g.box(ne,X0,X1,y,y+.08,z,z+.07)
    g.box(vidrio(),X0,X1,y+.03,y+.045,0,3.5); g.box(ne,X0+2.46,X0+2.54,y,y+.08,0,2.75); [g.tubo(pint(0xd8dadc,.2,1),(X0+2.5+s*.14,y-.06,.9),(X0+2.5+s*.14,y-.06,1.7),.016) for s in(-1,1)]
    g.box(ne,X0-.3,X1+.3,y-1.3,y,3.62,3.8); g.box(pint(0xd8dadc,.2,1),X0+.55,X0+1.15,y+3.5,y+3.6,1.0,1.9) ; g.box(pint(0x2f5a3c,.7),X1-.9,X1-.4,y+2.9,y+3.4,.0,.5); g.fin(.005); mataG=G('pl'); [mata(mataG,X1-.65+q*.1,y+3.1,.5,.45,random.Random(q)) for q in range(3)]; mataG.fin(); area(43.9,y+1.8,3.45,0xffc890,130,3.6,2.4)
    for x in(39.7,48.6): g=G('jar'); g.box(piedra(0xb9b2a6),x-1.1,x+1.1,5.8,6.5,0,.55); [mata(g,x-.8+q*.32,6.1,.42,.36,random.Random(q+int(x)),0x5a8438) for q in range(6)]; g.fin()
with Grupo('mudanza',3.4): # cajas en la acera
    g=G('caj'); c=M('carton',lambda:_carton()); ci=pint(0xd9c08a,.4); r=random.Random(4)
    for x,z,w,h,a in((0,0,.85,.55,.08),(.98,0,.7,.5,-.15),(.12,.55,.66,.45,-.2),(-.98,0,.7,.42,.2),(1.05,.5,.5,.35,.3)): g.box(c,37.2+x-w/2,37.2+x+w/2,3.4-w*.38,3.4+w*.38,z,z+h,a); g.box(ci,37.2+x-.035,37.2+x+.035,3.4-w*.385,3.4+w*.385,z,z+h+.004,a)
    lp=39.0; g.cil(hierro(),lp,3.6,0,.17,.03,20); g.cil(hierro(),lp,3.6,0,.014,1.45,8); g.lathe(pint(0xe8dcc4,.8),lp,3.6,1.3,[(.24,0),(.15,.32)],24); mata(g,36.0,3.5,.42,.42,r); g.fin(.006)
main('legazpi',{'suelo':('suelo',-10,62,-6,8,30,14),'suelo2':('suelo',-60,130,8,72,14,6)},dict(cielo=['#6a7fc0','#e0a8a0','#ffd9a4']),pav=(losas(0xb4a899,1.2,.6,k=.3),6.0,4.8))
