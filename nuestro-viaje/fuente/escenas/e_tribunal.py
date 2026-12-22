from mon import *
# Noche en Malasaña: boca de Metro, portada barroca, bares y terrazas
ambiente('dawn',0,.55,(.35,.8,-.8),.5,color=0x9fb4ff,tinte=0x7f8ad8); prepara(12,'AgX - Punchy',.75)
NE=0x7a5a50
def neon(t,x,d,z,al,c,p=9,fu='young-serif',an=None):
    o=texto(t,x,d,z,al,luz(c,p),.015,fu,ancho=an); area(x,d-.5,z,c,22*al/.4,1.6,.4,(PI/2,0,0)); return o
def bar(x0,x1,d,nom,col,ne,toldo=None,s=0,h=3.6):
    """Bar abierto: se ve la barra, las botellas y las lámparas."""
    g=G('bar'); r=random.Random(s+5); p=pint(col,.35,0,.5); w=x1-x0; y=d; n=4; E=[x0+w*i/n for i in range(n+1)]; k=1+s%2
    for x in E: g.box(p,x-.08,x+.08,y-.1,y+.1,0,h); g.box(p,x-.13,x+.13,y-.13,y+.1,0,.3); g.box(p,x-.13,x+.13,y-.13,y+.1,h-.75,h-.6)
    g.box(p,x0-.08,x1+.08,y-.12,y+.12,h-.62,h); g.moldura(p,x0,x1,y-.1,h-.1,[(0,0),(.08,.06),(.1,.14)])
    for i in range(n):
        a,b=E[i]+.08,E[i+1]-.08
        if i!=k: g.box(p,a,b,y-.05,y+.05,0,.85); g.box(p,a+.12,b-.12,y-.08,y-.04,.15,.7); g.box(vidrio(),a,b,y,y+.01,.85,h-.62); g.box(p,a,b,y-.04,y+.04,.85,.92); g.box(p,(a+b)/2-.02,(a+b)/2+.02,y-.03,y+.03,.85,h-.62)
    F=4.2; ma=madera(0x7a4a26,0x4a2a14); g.box(ladrillo(0x9c5a40,0x7f4632),x0,x1,y+F,y+F+.1,0,h); g.box(yeso(0x8a5a40,.1),x0-.05,x0,y,y+F,0,h); g.box(yeso(0x8a5a40,.1),x1,x1+.05,y,y+F,0,h); g.box(yeso(0x5a3a2c,.1),x0,x1,y,y+F,h-.05,h); g.box(losas(0x8a8078,.3,.3),x0,x1,y,y+F,-.02,.01)
    g.box(ma,x0+.6,x1-1.2,y+2.4,y+2.9,0,1.05); g.box(piedra(0x2a2624,.1,.2),x0+.5,x1-1.1,y+2.3,y+3.0,1.05,1.1)
    for q in range(3):
        z=1.35+q*.45; g.box(ma,x0+.5,x1-1,y+F-.3,y+F,z-.03,z); g.box(luz(0xffa850,3),x0+.5,x1-1,y+F-.04,y+F-.03,z,z+.05)
        for i in range(int((w-1.6)/.13)): c=r.choice([0x2f5a2a,0x8a4a12,0xb8862a,0x7a1a1a,0xd9d2c0,0x1f3a5a]); g.lathe(pint(c,.1,0,.5),x0+.6+i*.13,y+F-.16,z,[(.0,0),(.038,0),(.038,.18),(.013,.25),(.013,.3+r.random()*.03),(0,.31)],8)
    for i in range(4): x=x0+w*(i+.7)/4.4; g.tubo(hierro(),(x,y+2.4,h),(x,y+2.4,2.35),.008,5); g.lathe(hierro(0x26201a),x,y+2.4,2.15,[(.2,0),(.12,.12),(.03,.2)],16); g.bola(luz(0xffc070,40),x,y+2.4,2.17,.05,8)
    for i in range(5): x=x0+.9+i*(w-2.2)/5; g.cil(hierro(),x,y+1.95,0,.018,.72,8); g.cil(pint(0x7a1f1c,.4),x,y+1.95,.72,.17,.06,14)
    for i in range(6): x=x0+.8+r.random()*(w-2.4); g.lathe(vidrio(),x,y+2.6,1.1,[(.03,0),(.036,.13)],10); g.lathe(pint(0xd98a1e,.2),x,y+2.6,1.105,[(0,0),(.028,0),(.032,.09),(0,.09)],10)
    g.fin(.004); area((x0+x1)/2,y+1.6,h-.1,0xffb060,230,w-.6,2.6); neon(nom,(x0+x1)/2,y-.16,h-.28,.38,ne,7,an=w*.7)
with Grupo('suelo',0):
    plano(adoquin(0x8a8078,0x625a52,.13),-12,64,-6,7.6); g=G('ac'); g.box(piedra(0xa39d93,.3,.6,.2),-20,70,7.6,7.85,-.02,.13); g.box(losas(0x9d968c,.5,.35,k=.3),-20,28.2,7.85,14,0,.12); g.box(losas(0x9d968c,.5,.35,k=.3),34.5,70,7.85,14,0,.12); g.fin(); plano(adoquin(0x8a8078,0x625a52,.13),20,42,7.6,80,-.01,'s3')
W=dict(noche=.55)
with Grupo('casas1',10):
    edificio(-14,-3.4,10.4,4,2,'madrid',noche=.5); edificio(-3.4,3.2,10.4,4,5,'madrid',noche=.55); 
    edificio(12.2,20.2,10.4,4,3,'madrid',noche=.5,tiendas=0,abierto=(12.7,19.7)); bar(12.7,19.7,10.25,'La Penúltima',0x2c4a3a,0xff6a8a,s=1)
    edificio(20.2,28,10.4,5,0,'madrid',noche=.5,tiendas=0,abierto=(20.7,27.5)); bar(20.7,27.5,10.25,'Bodega',0x5a1f1c,0xffb84a,s=2)
with Grupo('casas2',10):
    edificio(34.8,42.6,10.4,4,6,'madrid',noche=.55,tiendas=0,abierto=(35.3,42.1)); bar(35.3,42.1,10.25,'Vermut',0x1f3a55,0x5ad8ff,s=3)
    edificio(42.6,50,10.4,5,7,'madrid',noche=.5,rot=[('DISCOS',0x26262c),None]); edificio(50,62,10.4,4,1,'madrid',noche=.5)
with Grupo('fondo',50,cx=31): edificio(20,42,58,5,3,'madrid',noche=.5); edificio(14,28,24,5,4,'madrid',noche=.5,fondo=28); edificio(34.9,48,24,5,2,'madrid',noche=.5,fondo=28)
with Grupo('portada',12): # portada barroca de granito, como la del viejo hospicio
    g=G('por'); la=ladrillo(0xa8634a,0x8f5039); pd=piedra(0xcfc3ac,.35); y=11.6; x0,x1=3.2,12.2; cx=7.7; g.box(la,x0,x1,y,y+6,0,11.5); hueco(g,pd,cx-2.3,cx+2.3,0,5.4,cx-1.15,cx+1.15,0,3.7,y-.35,.5,1); ma=madera(0x5c3a22,0x2f1b0e)
    for s in(-1,1):
        g.box(ma,cx+s*.57-.55,cx+s*.57+.55,y-.02,y+.06,0,3.7); [g.bola(pint(0x8a6a3a,.35,1),cx+s*.57+(i-1.5)*.24,y-.04,.4+q*.45,.035,6) for i in range(4) for q in range(7)]
        for q in range(9): w=.5+.18*math.sin(q*1.1); g.lathe(pd,cx+s*1.75,y-.45,q*.6,[(w*.8,0),(w,.12),(w*.7,.3),(w*.95,.48),(w*.8,.6)],14,sy=.7)
        for q in range(7): a=q*.45; g.bola(pd,cx+s*(2.3+.5*math.sin(a*2)),y-.3,5.4+q*.55,.42-.03*q,8,sy=.7)
        for q in range(26): a=PI*q/52; g.bola(pd,cx+s*1.42*math.sin(a),y-.42,2.55+1.42*math.cos(a),.13,6)
    g.moldura(pd,cx-2.5,cx+2.5,y-.4,5.3,[(0,0),(.25,.1),(.3,.3),(.5,.45),(.5,.6)]); g.box(pd,cx-1.3,cx+1.3,y-.5,y,5.9,8.9); g.box(pint(0x2c2620,.8),cx-.65,cx+.65,y-.53,y-.4,6.2,8.4); estatua(g,pd,cx,y-.6,6.2,1.9)
    for q in range(16): a=PI*q/15; g.bola(pd,cx+1.5*math.cos(a),y-.45,8.7+1.3*math.sin(a),.3,7)
    for s in(-1,1): g.lathe(pd,cx+s*2.1,y-.3,9.0,[(.3,0),(.15,.2),(.3,.6),(.1,1.0),(0,1.2)],10)
    for a in(x0+.9,x1-.9): hueco(g,la,a-.8,a+.8,1,5,a-.45,a+.45,1.6,3.8,y-.05,.3,0,pd); g.box(luz(0xffb060,1.6),a-.45,a+.45,y-.0,y-.0+.01,1.6,3.8); [g.box(hierro(),a-.45+q*.15-.01,a-.45+q*.15+.01,y-.12,y-.1,1.6,3.8) for q in range(7)]
    g.moldura(pd,x0,x1,y,10.9,[(0,0),(.2,.15),(.5,.35),(.5,.6)]); g.fin(.01)
    for s in(-1,1): foco(cx+s*2.6,y-3.2,.25,cx+s*.8,y-.4,7,0xffb870,650,1.1)
with Grupo('boca',2.7): metro(5.2,2.7,'TRIBUNAL',1)
with Grupo('far1',6.6): farola(-.5,6.6,4.4,1); farola(10.6,6.6,4.4,1); farola(20.6,6.6,4.4,1)
with Grupo('far2',6.6): farola(29.2,6.6,4.4,1); farola(35.4,6.6,4.4,1); farola(44,6.6,4.4,1); farola(53,6.6,4.4,1)
with Grupo('ter1',5.4): terraza(14.2,5.2,0x7a1f1c,1,0); terraza(17.2,5.6,0x7a1f1c,1,0)
with Grupo('ter2',5.4): terraza(23.4,5.3,0x7a1f1c,1,0); terraza(26.3,5.7,0x7a1f1c,1,0)
with Grupo('ter3',5.4): terraza(37,5.3,0x7a1f1c,1,0); terraza(40.2,5.6,0x7a1f1c,1,0)
with Grupo('arb',7): arbol(48.4,6.9,'roble2',5); alcorque(48.4,6.9); arbol(1.6,6.9,'roble2',5,rz=2); alcorque(1.6,6.9)
with Grupo('guir',4.2): # bombillas de lado a lado
    g=G('gu'); 
    for a,b,d0,d1,z in((12,24,7.5,3.2,4.3),(22,34.5,3.2,7.5,4.35),(34.5,46,7.5,3.4,4.3)):
        P=[(a+(b-a)*t,d0+(d1-d0)*t,z-.75*math.sin(PI*t)) for t in np.linspace(0,1,25)]; g.curva(hierro(),P,.008,5)
        for p in P[1:-1]: g.bola(luz(0xffc478,26),p[0],p[1],p[2]-.07,.045,7)
    g.fin()
with Grupo('taxi',30,mov='taxi',vel=0): pass
del GR['taxi']
main('tribunal',{'suelo':('suelo',-10,62,-6,7.6,28,14),'suelo2':('suelo',-20,70,7.6,60,20,7)},dict(cielo=['#0b0e2e','#1b1d52','#3b2f66'],noche=1),30,pav=(adoquin(0x8a8078,0x625a52,.13),4.68,3.9))
