from mon import *
# Jardín al anochecer: guirnaldas de luces, mesas largas, arco de flores y pista
ambiente('sunset',1.4,1.0,(.7,.6,-.35),1.4,color=0xffb070,tinte=0xb8a8d8); prepara(12,'AgX - Punchy',.45)
def cesped():
    def f(): n=N('ces'); n.set(Base_Color=n.mix(1,n.ramp(n.noise(n.pos,55,4,.7),(.3,0x1f3a16),(.55,0x3f6a2a),(.75,0x6a8a3e)),n.ramp(n.noise(n.pos,.5,4),(.3,.75),(.7,1.1)),'MULTIPLY'),Roughness=.9); n.bump(n.noise(n.pos,70,3),.03,1); return n.m
    return M('cesped',f)
def hierba(x0,x1,y0,y1,n,s=1,k=1): 
    g=G('hie'); r=random.Random(n); vs=[pint(c,.8) for c in(0x2f5a20,0x4a7a30,0x26491a,0x6a8a3a)]
    for i in range(n): x=x0+r.random()*(x1-x0); y=y0+r.random()*(y1-y0); h=(.06+r.random()*.08)*k; a=r.random()*3.14; w=.008*k; t=(r.random()-.5)*.08; g.poly([(x-w*math.cos(a),y-w*math.sin(a),0),(x+w*math.cos(a),y+w*math.sin(a),0),(x+t,y+t*.5,h)],r.choice(vs))
    return g.fin()
def flores(g,x,y,z,s,r,n=60,pal=(0xf2ece2,0xe8b8b8,0xd98a94,0xf4dcc4)):
    P=[pint(c,.6) for c in pal]; V=[pint(c,.7) for c in(0x4a6a3a,0x7a8f62)]
    for i in range(n):
        a=r.random()*6.28; u=r.random()*2-1; q=s*(.55+.5*r.random()); c=(x+q*math.sqrt(1-u*u)*math.cos(a),y+q*.7*math.sqrt(1-u*u)*math.sin(a),z+q*u*.8)
        if i%3: k=.022+.03*r.random(); g.lathe(P[i%len(P)],*c,[(.2*k,-k),(k,-.3*k),(1.15*k,.4*k),(.7*k,.8*k),(.35*k,.5*k),(0,.6*k)],7)
        else: t=Vector((r.random()-.5,r.random()-.5,r.random()-.5)).normalized()*.09; w=t.cross(Vector((.3,.5,r.random()))).normalized()*.03; C=Vector(c); g.poly([tuple(C-t),tuple(C+w),tuple(C+t),tuple(C-w)],V[i%2])
def mesa(x0,x1,d,r):
    g=G('mesa'); ma=pint(0xf2ede4,.85); g.box(ma,x0,x1,d-.5,d+.5,.72,.76); k=int((x1-x0)/.12); 
    for y in(d-.5,d+.5): g.raw([(x0+(x1-x0)*i/k,y+math.copysign(.03+.03*math.sin(i*1.9),y-d),z) for z in(.12,.75) for i in range(k+1)],[(i,i+1,i+k+2,i+k+1) for i in range(k)],ma,True)
    n=int((x1-x0)/.75); ch=madera(0xb98a58,0x8a6236); pl=pint(0xfaf6ee,.12,0,.6); oro=pint(0xc9a050,.25,1)
    for i in range(n):
        x=x0+(x1-x0)*(i+.5)/n
        for s in(-1,1):
            g.lathe(pl,x,d+s*.3,.76,[(0,0),(.1,0),(.14,.015)],20); [g.lathe(vidrio(),x+.17+q*.08,d+s*.14,.76,[(.03,0),(.004,.01),(.004,.09),(.035,.13),(.032,.2)],12) for q in(0,1)]; g.lathe(pint(0xd9a84a,.1),x+.17,d+s*.14,.86,[(0,0),(.028,.02),(.03,.06),(0,.06)],10)
            Y=d+s*.72; [g.tubo(ch,(x+a*.19,Y+b*.19,0),(x+a*.18,Y+b*.18,.45),.014,6) for a in(-1,1) for b in(-1,1)]; g.box(ch,x-.21,x+.21,Y-.21,Y+.21,.45,.48); B=Y+s*.2; [g.tubo(ch,(x+a*.18,B,.45),(x+a*.17,B+s*.05,.95),.013,6) for a in(-1,1)]; [g.tubo(ch,(x-.17,B+s*.04*q,.6+q*.16),(x+.17,B+s*.04*q,.6+q*.16),.012,6) for q in range(3)]
        if i%2==0: flores(g,x+.37,d,.98,.19,r,70); g.lathe(oro,x+.37,d,.76,[(.05,0),(.07,.08),(.05,.14)],14)
        else: 
            for q in(-.06,.08): g.lathe(oro,x+.37+q,d+q,.76,[(.05,0),(.05,.01),(.012,.02),(.012,.14)],10); g.cil(pint(0xf6f0e0,.6),x+.37+q,d+q,.9,.011,.2,8); g.bola(luz(0xffb050,60),x+.37+q,d+q,1.125,.014,6)
            punto(x+.37,d,1.2,0xffa850,9,.03)
    return g.fin()
def guirnalda(a,b,cae=.9,n=24):
    g=G('gui'); P=[tuple(Vector(a).lerp(Vector(b),t)-Vector((0,0,cae*math.sin(PI*t)))) for t in np.linspace(0,1,n+1)]; g.curva(hierro(),P,.007,5); [(g.lathe(hierro(),p[0],p[1],p[2]-.05,[(.014,0),(.014,.05)],6),g.bola(luz(0xffc070,30),p[0],p[1],p[2]-.09,.042,8)) for p in P[1:-1]]; o=g.fin(); [punto(*P[i][:2],P[i][2]-.15,0xffb860,70,.1) for i in range(4,n,6)]; return o
with Grupo('suelo',0): plano(cesped(),-60,130,-6,60); hierba(-6,58,-4,7,60000); g=G('cam'); r=random.Random(4); [g.box(piedra(0xb9ae9c,.35),-2+i*1.25+r.random()*.1,-2+i*1.25+1.05,-.75+r.random()*.12,.7,-.02,.015,(r.random()-.5)*.08) for i in range(46)]; ma=madera(0xa87848,0x7a5230); [g.box(ma,36.5+i*.3,36.79+i*.3,1.4,8.4,-.02,.07) for i in range(34)]; g.fin(.008)
with Grupo('casa',26,cx=22): # casona de piedra con hiedra y ventanas encendidas
    g=G('cas'); ma=mamposteria(0xc9b48f,0xa08a68,0xdccbaa,2.2); r=random.Random(5); y=26; te=madera(0x6d4526)
    for i in range(8):
        a=8+i*3.4; b=a+3.4; m=(a+b)/2; arc=i in(3,4); hueco(g,ma,a,b,0,3.8,m-(.95 if arc else .6),m+(.95 if arc else .6),0 if arc else 1.0,2.9 if arc else 2.5,y,.4,.7 if arc else 0,piedra(0xd2c4a8)); g.box(luz(0xffb868,2.6),a+.2,b-.2,y+.35,y+.36,0,3); hueco(g,ma,a,b,3.8,7.0,m-.5,m+.5,4.7,6.1,y,.4,0,piedra(0xd2c4a8)); g.box(luz(0xffb868,2.0 if r.random()<.7 else .3),m-.5,m+.5,y+.35,y+.36,4.7,6.1)
        for q in(-.03,): g.box(te,m-.03,m+.03,y+.28,y+.33,0 if arc else 1,2.9 if arc else 2.5); g.box(te,m-.03,m+.03,y+.28,y+.33,4.7,6.1); g.box(te,m-.5,m+.5,y+.28,y+.33,5.38,5.44)
    g.box(ma,8,35.2,y+.4,y+9,0,7); tejas(g,7.6,35.6,y-.6,y+4.5,7.0,9.4); hv=[pint(c,.7) for c in(0x3a5a28,0x2c4a20,0x55702f)]
    for i in range(5200): x=8+27*r.random()**.8*(1 if r.random()<.6 else .4); z=r.random()**1.3*(6.6-abs(math.sin(x*.7))*3); c=Vector((x,y-.06-r.random()*.1,z)); t=Vector((r.random()-.5,-.2,r.random()-.5)).normalized()*.13; w=t.cross(Vector((0,1,0))).normalized()*.09; g.poly([tuple(c-t),tuple(c+w),tuple(c+t),tuple(c-w)],r.choice(hv))
    g.fin()
with Grupo('bosque',38,cx=25): [arbol(x,36+(i*37%9),t,9+(i*13%4),rz=i,tupido=0) for i,(x,t) in enumerate(zip(range(-26,86,8),['roble1','fresno1','fresno2','roble2']*8))]
with Grupo('arb1',11): arbol(-1,10.5,'roble1',7.5); arbol(13.5,12.5,'fresno1',7.5,rz=2)
with Grupo('arb2',11): arbol(33,11.5,'roble1',7.5,rz=1); arbol(50.5,10.5,'fresno2',7.5)
with Grupo('arco',5): # arco de flores con sillas
    g=G('ar'); r=random.Random(3); ma=madera(0xb98a58,0x8a6236); cx=8.4; d=5.4; [g.box(ma,cx+s*1.35-.05,cx+s*1.35+.05,d-.05,d+.05,0,2.8) for s in(-1,1)]; g.box(ma,cx-1.5,cx+1.5,d-.05,d+.05,2.72,2.82); te=pint(0xf4efe6,.9)
    for s in(-1,1): g.raw([(cx+s*(1.35-.55*math.sin(t*1.5)*(1-abs(2*t-1))-.12*u),d+.03*math.sin(u*20+t*3),2.75-2.7*t) for t in np.linspace(0,1,16) for u in np.linspace(-1,1,9)],[(j*9+i,j*9+i+1,(j+1)*9+i+1,(j+1)*9+i) for j in range(15) for i in range(8)],te,True)
    for i in range(22): t=i/21; x=cx-1.5+3*t; flores(g,x,d-.05,2.85+.1*math.sin(t*9),.24+.1*math.sin(t*3.1),r,64)
    for s in(-1,1): [flores(g,cx+s*1.38,d-.05,2.7-i*.3,.26-.018*i,r,52) for i in range(8 if s<0 else 4)]; flores(g,cx+s*1.5,d-.2,.3,.34,r,110)
    g.fin()
with Grupo('mesa1',5): mesa(16.4,24.6,5.4,random.Random(5))
with Grupo('mesa2',9.5): mesa(18,31,9.8,random.Random(6)); mesa(2,11,10.4,random.Random(9))
with Grupo('barra',7): # barra con copas y letras de luz
    g=G('ba'); r=random.Random(8); ma=madera(0x8a5a32,0x5c3719); g.box(ma,27.2,31.8,6.2,6.9,0,1.05); g.box(piedra(0xe6e0d4,.1,.2),27.1,31.9,6.1,7.0,1.05,1.1); [g.box(madera(0x6d4526,0x45280f),27.25+i*.3,27.52+i*.3,6.17,6.2,.05,1.0) for i in range(15)]
    for i in range(18): x=27.5+(i%9)*.2; g.lathe(vidrio(),x,6.4+(i//9)*.2,1.1,[(.03,0),(.004,.01),(.004,.1),(.03,.14),(.024,.24)],12); g.lathe(pint(0xe0b04a,.1),x,6.4+(i//9)*.2,1.21,[(0,0),(.022,.03),(.024,.08),(0,.08)],10)
    for i in range(7): g.lathe(pint([0x2f5a2a,0x1f3a2a,0x5a1a2a][i%3],.12,0,.5),30+i*.2,6.6,1.1,[(0,0),(.04,0),(.04,.2),(.014,.28),(.014,.34),(0,.34)],10)
    flores(g,29.6,6.5,1.3,.26,r,110); g.fin(); area(29.5,6.4,2.6,0xffc080,60,3,1)
with Grupo('pista',7): # pista: focos, altavoces y mesa de mezclas
    g=G('pi'); ne=pint(0x15171a,.5); [g.box(ne,x-.35,x+.35,8.4,9.0,0,1.7) for x in(38,45.4)]; [g.lathe(pint(0x2a2d31,.6),x,8.4,z,[(0,0)],4) for x in(38,)for z in(1,)]; [g.tubo(pint(0x33373c,.7),(x,8.4,z),(x,8.33,z),q,24) for x in(38,45.4) for z,q in((.55,.27),(1.25,.17))]; g.box(ne,40.2,43.2,8.3,8.9,0,1.05); g.box(pint(0xe6e0d4,.4),40.3,43.1,8.28,8.3,.08,.98); [g.tubo(pint(0x26292d,.3),(x,8.6,1.05),(x,8.6,1.09),.2,30) for x in(41,42.4)]; g.box(pint(0x26292d,.3),41.4,42,8.4,8.8,1.05,1.12); [g.tubo(ne,(x,9.1,0),(x,9.1,3.6),.04,8) for x in(37.2,46.2)]; g.box(ne,37.2,46.2,9.06,9.14,3.55,3.65); C=[0xff5a8a,0xffb84a,0x5ab8ff,0xb07aff,0xff7a5a]; [g.tubo(ne,(38.2+i*1.75,9.0,3.5),(38.2+i*1.75,8.75,3.3),.11,12) for i in range(5)]; [g.tubo(luz(c,16),(38.2+i*1.75,8.75,3.3),(38.2+i*1.75,8.74,3.292),.095,14) for i,c in enumerate(C)]; g.fin(.005); [foco(38.2+i*1.75,8.7,3.3,38.6+i*1.5,3.6,0,c,420,.7) for i,c in enumerate(C)]
    texto('BAILE',41.7,8.26,.55,.42,luz(0xffd090,6),.02,'young-serif')
with Grupo('luces1',3.5): guirnalda((-3,7,4.6),(12,2.6,4.2)); guirnalda((12,2.6,4.2),(26,7,4.6)); guirnalda((-3,9,4.4),(14,9.5,4.5)); 
with Grupo('luces2',3.5): guirnalda((26,7,4.6),(36.6,2.4,4.2)); guirnalda((36.6,2.4,4.2),(47,7.5,4.6)); guirnalda((47,7.5,4.6),(58,2.6,4.2)); guirnalda((14,9.5,4.5),(33,9.6,4.5))
with Grupo('faroles',2.6): 
    g=G('fa'); 
    for x in(1.6,13.4,25.6,34.6,48.6): 
        for q,h in((0,.42),(.34,.28)): g.box(hierro(),x+q-.12,x+q+.12,2.5,2.74,0,.02); [g.box(hierro(),x+q+a*.11-.01,x+q+a*.11+.01,2.62+b*.11-.01,2.62+b*.11+.01,0,h) for a in(-1,1) for b in(-1,1)]; g.lathe(hierro(),x+q,2.62,h,[(.17,0),(.05,.1),(.02,.12),(.02,.18)],4,PI/4,PI/4+2*PI); g.cil(pint(0xf4ead6,.6),x+q,2.62,.02,.045,h*.45,10); g.bola(luz(0xffb050,70),x+q,2.62,.05+h*.5,.02,6); punto(x+q,2.62,.07+h*.55,0xffa040,9,.03)
    g.fin()
with Grupo('camper',9): # la furgoneta amarilla y gris, aparcada con un lazo: aquí no
    pass
del GR['camper']
main('boda',{'suelo':('suelo',-10,62,-6,8.6,84,30),'suelo2':('suelo',-60,130,8.6,60,14,6)},dict(cielo=['#2f3a78','#8a6a9c','#f0a884'],noche=1),30)
