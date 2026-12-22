from kit import *
def estatua(g,m,x,y,z,h,r=None,ala=0,brazo=0):
    k=h/1.8; L=lambda p,s=1:g.lathe(m,x,y,z,[(a*k,b*k) for a,b in p],12,sy=.8)
    L([(.3,0),(.3,.06),(.24,.08),(.27,.3),(.2,.75),(.17,.95),(.24,1.25),(.23,1.4),(.08,1.5),(.06,1.55)]); g.bola(m,x,y,z+1.66*k,.12*k,8)
    for s in(-1,1): g.tubo(m,(x+s*.22*k,y,z+1.4*k),(x+s*(.42 if not brazo or s<0 else .5)*k,y-.12*k,z+(1.05 if not brazo or s<0 else 1.95)*k),.055*k,6,.04*k)
    if ala:
        for s in(-1,1):
            for i in range(7): a=.35+i*.17; g.poly([(x+s*.05*k,y+.15*k,z+1.35*k),(x+s*math.cos(a)*ala*(1-.06*i)*k,y+.3*k,z+(1.3+math.sin(a)*ala)*k),(x+s*math.cos(a-.17)*ala*(1-.06*i)*k,y+.28*k,z+(1.2+math.sin(a-.17)*ala)*k)],m)
def columna(g,m,x,y,z,h,r,cap='jonico',n=20):
    g.box(m,x-r*1.35,x+r*1.35,y-r*1.35,y+r*1.35,z,z+r*.5); g.lathe(m,x,y,z+r*.5,[(r*1.3,0),(r*1.32,r*.25),(r*1.1,r*.4),(r*1.18,r*.6),(r,r*.75),(r*1.01,h*.33),(r*.86,h-r*2.6),(r*1.0,h-r*2.5),(r*.9,h-r*2.4)],n)
    if cap=='corintio': g.lathe(m,x,y,z+h-r*2.4,[(r*.86,0),(r*1.15,r*.5),(r*.95,r*.6),(r*1.3,r*1.1),(r*1.05,r*1.2),(r*1.45,r*1.7)],8)
    elif cap=='jonico': g.lathe(m,x,y,z+h-r*1.9,[(r*.88,0),(r*1.2,r*.8),(r*1.2,r*1.1)],n); [g.tubo(m,(x+s*r*1.25,y-r*1.2,z+h-r*1.15),(x+s*r*1.25,y+r*1.2,z+h-r*1.15),r*.42,12) for s in(-1,1)]
    else: g.lathe(m,x,y,z+h-r*1.6,[(r*.88,0),(r*1.3,r*.7),(r*1.35,r*.9)],n)
    g.box(m,x-r*1.4,x+r*1.4,y-r*1.4,y+r*1.4,z+h-r*.7,z+h)
def fronton(g,m,x0,x1,y,z,h,p=.35):
    g.extr(m,[(x0+.3,z),(x1-.3,z),((x0+x1)/2,z+h-.25)],y,y+.3); c=(x0+x1)/2
    for a,b in(((x0-.1,z),(c,z+h)),((c,z+h),(x1+.1,z))):
        for q,t in((p,.16),(p*.7,.28)): d=Vector((b[0]-a[0],0,b[1]-a[1])).normalized(); n=Vector((-d.z,0,d.x)); P=[Vector((a[0],0,a[1])),Vector((b[0],0,b[1])),Vector((b[0],0,b[1]))+n*-t,Vector((a[0],0,a[1]))+n*-t]; g.extr(m,[(v.x,v.z+.16) for v in P],y-q,y+.1)
def reloj(g,x,y,z,R,noche=0):
    es=pint(0xf6f0e0,.4) if not noche else luz(0xfff0cc,2.2); ne=pint(0x15171a,.4); m=Matrix.Rotation(PI/2,4,'X')
    def disco(r,yy,mt,n=48): g.poly([(x+r*math.cos(2*PI*i/n),yy,z+r*math.sin(2*PI*i/n)) for i in range(n)],mt)
    g.tubo(piedra(0xd8cfbf),(x,y-.1,z),(x,y+.2,z),R*1.22,40); disco(R,y-.11,es); 
    for i in range(60): a=2*PI*i/60; l=.86 if i%5 else .74; w=.008 if i%5 else .022; p=Vector((math.sin(a),0,math.cos(a))); q=Vector((math.cos(a),0,-math.sin(a))); g.poly([tuple(Vector((x,y-.115,z))+p*R*l-q*w*R),tuple(Vector((x,y-.115,z))+p*R*.95-q*w*R),tuple(Vector((x,y-.115,z))+p*R*.95+q*w*R),tuple(Vector((x,y-.115,z))+p*R*l+q*w*R)],ne)
def correos(cx,d,noche=0):
    """La Casa de Correos de la Puerta del Sol, con su torre del reloj."""
    g=G('correos',(0,0,0)); r=random.Random(4); la=ladrillo(0xb0705a,0x9d5e49,0xc9b7a6,k=.2); pd=piedra(0xe6ddcd,.25); gr=piedra(0xb8b0a4,.3); W=21; n=11; bw=W/n; x0=cx-W/2; h0=5.0; h1=5.2; y=d
    g.box(yeso(0xc9bda9),x0,x0+W,y+.4,y+14,0,h0+h1)
    for f in range(2):
        z0=0 if f==0 else h0; z1=z0+(h0 if f==0 else h1)
        for i in range(n):
            a=x0+bw*i; b=a+bw; m=(a+b)/2; cen=4<=i<=6; mu=pd if cen else la; yy=y-(.35 if cen else 0)
            if f==0 and i==5: hueco(g,pd,a,b,z0,z1,m-.85,m+.85,0,4.2,yy,1.0,1); g.box(madera(0x3f2715,0x261509),m-.85,m+.85,yy+.8,yy+.86,0,4.2); continue
            b0=1.1 if f==0 else z0+.45; b1=(3.9 if f==0 else z0+3.75); arc=f==0; hueco(g,mu,a,b,z0,z1,m-.58,m+.58,b0,b1,yy,.4,.5 if arc else 0,pd); ventana(g,m-.58,m+.58,b0,b1,yy+.28,r,'balcon',.5*noche,.5 if arc else 0,pint(0xe9e4da,.5))
            for q in(-1,1): g.box(pd,m+q*.7-.12,m+q*.7+.12,yy-.06,yy+.03,b0-.1,b1+(.0 if arc else .1))
            if arc: 
                for q in range(7): g.box(hierro(),m-.5+q*.166-.012,m-.5+q*.166+.012,yy-.02,yy+.004,b0,b1-.3)
                g.box(pd,m-.85,m+.85,yy-.1,yy+.05,b1+.05,b1+.25)
            else:
                g.moldura(pd,m-.8,m+.8,yy,b1+.1,[(.04,0),(.1,.08),(.22,.18),(.22,.25)]); 
                if i%2 or cen: fronton(g,pd,m-.95,m+.95,yy-.02,b1+.32,.55,.2)
                balcon(g,m-.95,m+.95,yy,z0+.4,.6,1.0,None,pd,r,0,1)
    for x in(x0,x0+W-.0,x0+4*bw,x0+7*bw):
        for i in range(int((h0+h1)/.46)): w=.62 if i%2 else .42; s=-1 if x>=x0+W-.1 or x==x0+4*bw else 1; g.box(pd,min(x,x+s*w),max(x,x+s*w),y-.08-(.0),y+.1,i*.46+.02,i*.46+.44)
    g.box(gr,x0-.05,x0+W+.05,y-.12,y+.1,0,.9); g.moldura(pd,x0,x0+W,y,h0-.15,[(.03,0),(.1,.08),(.2,.16),(.2,.3)]); H=h0+h1; g.moldura(pd,x0,x0+W,y,H-.3,[(.03,0),(.12,.1),(.18,.25),(.5,.38),(.56,.55),(.62,.62)])
    for i in range(int(W/.5)): g.box(pd,x0+.15+i*.5,x0+.35+i*.5,y-.46,y,H-.12,H+.06)
    for i in range(int(W/.55)+1): # balaustrada
        x=x0+i*.55*W/(int(W/.55)*.55); 
        if abs(x-cx)<3.1: continue
        (g.box(pd,x-.2,x+.2,y-.35,y+.05,H+.32,H+1.35) if i%6==0 else g.lathe(pd,x,y-.15,H+.42,[(.09,0),(.05,.1),(.11,.3),(.05,.55),(.09,.7)],8))
    for a,b in((x0,cx-3.1),(cx+3.1,x0+W)): g.box(pd,a,b,y-.32,y+.02,H+.3,H+.42); g.box(pd,a,b,y-.34,y+.04,H+1.1,H+1.24)
    fronton(g,pd,cx-3.3,cx+3.3,y-.35,H+.3,1.5,.4); zc=zinc(0x565f66); g.poly([(x0,y+1,H+.3),(x0+W,y+1,H+.3),(x0+W-2,y+6,H+3.3),(x0+2,y+6,H+3.3)],zc)
    for q in(-7.5,-4.6,4.6,7.5): g.box(pd,cx+q-.6,cx+q+.6,y+1.6,y+3,H+.8,H+2.3); ventana(g,cx+q-.4,cx+q+.4,H+1,H+2.1,y+1.55,r,'vent',0); g.extr(zc,[(cx+q-.8,H+2.3),(cx+q+.8,H+2.3),(cx+q,H+2.9)],y+1.5,y+3.4)
    # torre
    T=H+1.2; g.box(la,cx-2.1,cx+2.1,y+1.2,y+5,H,T+3.3); [g.box(pd,cx+s*1.95-.3,cx+s*1.95+.3,y+1.08,y+1.4,H,T+3.3) for s in(-1,1)]; g.moldura(pd,cx-2.25,cx+2.25,y+1.1,T+3.2,[(0,0),(.12,.1),(.35,.2),(.4,.4)]); reloj(g,cx,y+1.1,T+1.85,1.0,noche); g.box(pd,cx-1.6,cx+1.6,y+1.0,y+1.3,T+.3,T+.5)
    Z=T+3.65; g.box(pd,cx-1.55,cx+1.55,y+1.7,y+4.4,Z,Z+.5)
    for sx in(-1,1):
        for sy in(-1,1): columna(g,pd,cx+sx*1.2,y+3.05+sy*1.05,Z+.5,2.1,.16,'dorico',12)
    g.lathe(pint(0x7a5a2a,.35,1),cx,y+3.05,Z+1.35,[(.5,0),(.46,.1),(.3,.6),(.2,.75),(0,.78)],20); g.moldura(pd,cx-1.5,cx+1.5,y+1.8,Z+2.6,[(0,0),(.15,.1),(.2,.25)]); g.box(pd,cx-1.5,cx+1.5,y+1.8,y+4.3,Z+2.55,Z+2.85)
    g.lathe(zc,cx,y+3.05,Z+2.85,[(1.5,0),(1.42,.4),(1.05,.95),(.5,1.35),(.18,1.5),(.14,2.0),(0,2.05)],24); g.bola(pint(0xc79a3a,.25,1),cx,y+3.05,Z+5.0,.24,10); g.tubo(hierro(),(cx,y+3.05,Z+4.8),(cx,y+3.05,Z+6.6),.03)
    for x,c in((cx-1.7,0xc4161c),(cx,0xe8c02a),(cx+1.7,0xc4161c)): # banderas
        g.tubo(pint(0xe6e2d8,.4),(x,y-.5,h0+1.3),(x,y-1.7,h0+3.6),.03); m=pint(c,.8); g.poly([(x-.02,y-1.65,h0+3.5),(x-.02,y-1.0,h0+2.25),(x+.1,y-1.15,h0+1.35),(x+.12,y-1.75,h0+2.1)],m)
    return g.fin(.012)
def metropolis(cx,d,noche=0):
    g=G('metropolis'); r=random.Random(9); pd=sillar(0xe8e0d0,1.1,.45,.2); mo=piedra(0xefe8da,.2); zc=zinc(0x343b44); oro=pint(0xd6a23a,.28,1); y=d; R=3.6; H0=4.8; hp=3.6; P=4; H=H0+P*hp; yc=y+R
    # rotonda
    def cil_h(z0,z1,rr,m): g.lathe(m,cx,yc,0,[(rr,z0),(rr,z1)],64)
    cil_h(0,H+3.6,R-.45,cristal(0x161d22)); n=7
    for f in range(P+1):
        z0=0 if f==0 else H0+(f-1)*hp; z1=z0+(H0 if f==0 else hp); 
        for i in range(-3,4):
            a=-PI/2+i*.42; da=.135; A=[a-.21,a-da,a+da,a+.21]
            for a0,a1 in((A[0],A[1]),(A[2],A[3])): g.lathe(pd,cx,yc,0,[(R-.3,z0),(R,z0),(R,z1),(R-.3,z1)],3,a0,a1)
            g.lathe(pd,cx,yc,0,[(R-.35,z1-.75),(R,z1-.75),(R,z1),(R-.3,z1)],4,A[1],A[2]); g.lathe(pd,cx,yc,0,[(R-.3,z0),(R,z0),(R,z0+.5),(R-.35,z0+.5)],4,A[1],A[2])
            if f and noche and r.random()<.6: g.lathe(luz(0xffc27a,2.5),cx,yc,0,[(R-.42,z0+.5),(R-.42,z1-.75)],3,A[1],A[2])
            g.lathe(pint(0xe9e4da,.5),cx,yc,0,[(R-.36,z0+.5),(R-.36,z1-.75)],1,a-.008,a+.008)
        g.lathe(mo,cx,yc,z1-.2,[(R,0),(R+.12,.08),(R+.2,.2),(R+.02,.28)],64)
    for i in range(-3,5):
        a=-PI/2+(i-.5)*.42; 
        columna(g,mo,cx+(R+.45)*math.cos(a),yc+(R+.45)*math.sin(a),H0+.1,hp*2+.4,.26,'corintio',14); g.box(mo,cx+(R+.4)*math.cos(a)-.42,cx+(R+.4)*math.cos(a)+.42,yc+(R+.4)*math.sin(a)-.42,yc+(R+.4)*math.sin(a)+.42,H0-.5,H0+.1); estatua(g,mo,cx+(R+.45)*math.cos(a),yc+(R+.45)*math.sin(a),H0+hp*2+1.1,1.9)
    g.lathe(mo,cx,yc,H0+hp*2+.45,[(R,0),(R+.85,.1),(R+.95,.3),(R+1.05,.42),(R+.1,.62)],64); g.lathe(mo,cx,yc,H-.1,[(R,0),(R+.35,.2),(R+.7,.5),(R+.78,.7),(R,.8)],64)
    g.lathe(mo,cx,yc,H+.6,[(R-.1,0),(R-.1,2.2),(R+.2,2.35),(R+.25,2.6),(R-.3,2.7)],64); [g.box(mo,cx+(R-.05)*math.cos(-PI/2+i*.42)-.3,cx+(R-.05)*math.cos(-PI/2+i*.42)+.3,yc+(R-.05)*math.sin(-PI/2+i*.42)-.25,yc+R*math.sin(-PI/2+i*.42)+.2,H+.7,H+2.9) for i in range(-3,4)]
    D=H+3.2; prof=[(R-.25,0),(R-.2,.9),(R-.5,2.0),(R-1.15,3.1),(R-2.05,3.95),(1.0,4.35)]; g.lathe(zc,cx,yc,D,prof,64)
    for i in range(14): a=2*PI*i/14; g.curva(oro,[(cx+(q+.05)*math.cos(a),yc+(q+.05)*math.sin(a),D+z) for q,z in prof],.075,6)
    for i in range(14): a=2*PI*(i+.5)/14; g.bola(oro,cx+(R-.32)*math.cos(a),yc+(R-.32)*math.sin(a),D+1.25,.26,8,sz=1.3)
    g.lathe(oro,cx,yc,D-.05,[(R-.1,0),(R+.02,.12),(R-.18,.3)],64); g.lathe(mo,cx,yc,D+4.3,[(1.05,0),(1.1,.15),(.75,.3),(.7,1.1),(.95,1.25),(.5,1.5),(0,1.5)],20); estatua(g,pint(0x3e4a42,.4,.8),cx,yc,D+5.8,2.7,ala=1.15,brazo=1)
    o=g.fin(.01); return o
def museo(x0,x1,d,noche=0,cartel=('EXPOSICIÓN','ENTRADA LIBRE')):
    g=G('museo'); pd=sillar(0xcbbda2,1.2,.5,.25); mo=piedra(0xd8ccb4,.25); la=ladrillo(0xb87a5e,0xa3664c,0xcbbba8,k=.2); r=random.Random(2); cx=(x0+x1)/2; H=8.4; y=d; pw=4.3; n=3
    for s in(-1,1):
        a0,b0=(x0,cx-pw) if s<0 else(cx+pw,x1); w=(b0-a0)/n
        for i in range(n):
            a,b=a0+w*i,a0+w*(i+1); m=(a+b)/2; hueco(g,la,a,b,0,4.4,m-.6,m+.6,1.2,3.7,y,.4,1,mo); ventana(g,m-.6,m+.6,1.2,3.7,y+.3,r,'vent',.7*noche,1,pint(0x3a3f3c,.5)); hueco(g,la,a,b,4.4,H,m-.55,m+.55,5.1,6.8,y,.35,0,mo); ventana(g,m-.55,m+.55,5.1,6.8,y+.28,r,'vent',.5*noche,0,pint(0x3a3f3c,.5)); g.moldura(mo,m-.7,m+.7,y,6.85,[(.04,0),(.16,.12),(.18,.22)]); [g.box(mo,m+q*.68-.08,m+q*.68+.08,y-.05,y+.02,5.0,6.9) for q in(-1,1)]; g.box(mo,m-.75,m+.75,y-.08,y+.05,1.05,1.2)
        for q in range(n+1): g.box(mo,a0+w*q-.22,a0+w*q+.22,y-.12,y+.05,.0,H)
        g.box(pd,a0,b0,y-.18,y+.05,0,.9); g.moldura(mo,a0,b0,y,4.2,[(0,0),(.12,.08),(.14,.2)],0)
    g.box(yeso(0xd6c6a6,.12),x0,x1,y+.5,y+12,0,H); g.box(pd,cx-pw,cx+pw,y+1.6,y+1.9,0,H)
    for i in range(6): g.box(mo,cx-pw-.5-(5-i)*.32,cx+pw+.5+(5-i)*.32,y-3.2-(5-i)*.32,y+1.7,i*.16,i*.16+.16)
    for i in range(6): columna(g,mo,cx-pw+.35+i*(2*pw-.7)/5,y-2.6,.96,H-1.9,.42,'dorico',28)
    g.box(mo,cx-pw-.15,cx+pw+.15,y-3.1,y+1.6,H-.95,H-.2); g.moldura(mo,cx-pw-.15,cx+pw+.15,y-3.1,H-.25,[(0,0),(.1,.08),(.35,.2),(.4,.36)]); fronton(g,mo,cx-pw-.4,cx+pw+.4,y-3.1,H+.12,1.9,.4); [estatua(g,mo,cx+q,y-3.15,H+.25,.95*(1.25-abs(q)*.22)) for q in(-2,-1.1,0,1.1,2)]
    [g.box(pint(0x8f8878,.7),cx-pw+.6+i*.55,cx-pw+.68+i*.55,y-3.14,y-3.05,H-.85,H-.32) for i in range(14)]; texto('MUSEO',cx,y-3.13,H-.58,.42,pint(0x3b342a,.6),.02,'young-serif')
    hueco(g,pd,cx-1.8,cx+1.8,0,5.2,cx-1.0,cx+1.0,.96,4.4,y+1.58,.5,1,mo); g.box(luz(0xffc98a,3.2 if noche else 1.2),cx-1,cx+1,y+2.05,y+2.1,.9,4.4); [g.box(madera(0x4a2d18,0x2c190c),cx+s*.98-.02-(.55 if s>0 else 0),cx+s*.98+.02+(.55 if s<0 else 0),y+1.7,y+1.78,.96,3.4) for s in(-1,1)]
    g.moldura(mo,x0,cx-pw,y,H-.2,[(0,0),(.15,.1),(.4,.25),(.45,.45)]); g.moldura(mo,cx+pw,x1,y,H-.2,[(0,0),(.15,.1),(.4,.25),(.45,.45)]); g.poly([(x0,y+.2,H+.2),(x1,y+.2,H+.2),(x1,y+5,H+2),(x0,y+5,H+2)],teja())
    for q,c,t in((-2.55,0xb8322a,cartel[0]),(2.55,0x1f3d5c,cartel[1])): # banderolas
        mm=pint(c,.85); X=cx+q; g.box(mm,X-.62,X+.62,y-2.0,y-1.97,2.0,6.6); texto(t,X,y-2.03,4.3,.42,pint(0xf6ead2,.6),.004,rx=PI/2,ancho=None).rotation_euler=(PI/2,-PI/2,0)
    if noche: 
        for i in range(5): foco(cx-pw+1.2+i*1.75,y-1.4,1.0,cx-pw+1.2+i*1.75,y-1.9,8,0xffbe78,900,1.4)
        area(cx,y-1.2,H-1.1,0xffc98a,160,7,2)
    return g.fin(.012)
def alcala(cx,d,noche=0,k=1.0):
    """Puerta de Alcalá: tres arcos, dos pasos adintelados, columnas jónicas y ático."""
    g=G('alcala'); gr=sillar(0xcfc4b0,1.0,.45,.3); mo=piedra(0xeae2d2,.2); y=d; W=[1.9,3.1,3.1,3.1,1.9]; pil=1.3; tot=sum(W)+pil*6; x=cx-tot/2; H=8.6; A=[]
    x+=0
    for i,w in enumerate(W):
        a=x+pil*(i)+sum(W[:i])+(pil if 1 else 0); A.append((a,a+w))
    xs=cx-tot/2; xe=cx+tot/2; zs=[xs]+[(A[i][1]+A[i+1][0])/2 for i in range(4)]+[xe]
    for i,(a,b) in enumerate(A):
        arc=0<i<4; top=6.9 if arc else 4.3
        for yy,flip in((y,0),(y+3.2,1)): hueco(g,gr,zs[i],zs[i+1],0,H,a,b,0,top,yy,1.6 if not flip else -1.6,1 if arc else 0,mo)
        if arc:
            c=(a+b)/2; R=(b-a)/2; zc=top-R
            for q in range(13): t0,t1=PI*q/13+.01,PI*(q+1)/13-.01; ro=R+.42+(.12 if q==6 else 0); g.extr(mo,[(c+R*math.cos(t0),zc+R*math.sin(t0)),(c+ro*math.cos(t0),zc+ro*math.sin(t0)),(c+ro*math.cos(t1),zc+ro*math.sin(t1)),(c+R*math.cos(t1),zc+R*math.sin(t1))],y-.14-(.14 if q==6 else 0),y+.05)
            g.bola(mo,c,y-.3,top+.25,.3,10); g.box(mo,a-.25,a+.05,y-.12,y+.05,zc-.3,zc); g.box(mo,b-.05,b+.25,y-.12,y+.05,zc-.3,zc)
        else: g.box(mo,a-.3,b+.3,y-.12,y+.05,top,top+.35); g.box(mo,a-.2,b+.2,y-.1,y+.05,5.3,7.0); g.lathe(piedra(0xd9cfbb),(a+b)/2,y-.1,5.75,[(.1,0),(.5,.4),(.3,.8),(0,.85)],12,sy=.3)
    for i in range(1,5):
        for s in(-.36,.36): X=zs[i]+s; g.box(mo,X-.38,X+.38,y-1.05,y,0,1.1); columna(g,mo,X,y-.6,1.1,H-1.35,.27,'jonico',22)
    for X in(xs+.6,xe-.6): g.box(mo,X-.4,X+.4,y-1.05,y,0,1.1); columna(g,mo,X,y-.6,1.1,H-1.35,.27,'jonico',22)
    g.box(gr,xs-.05,xe+.05,y-.15,y+3.3,0,.55); g.box(gr,xs,xe,y,y+3.2,H,H+.9); 
    for i in range(1,5): g.box(mo,zs[i]-.8,zs[i]+.8,y-1.0,y+.1,H-.25,H+.6)
    [g.box(mo,X-.45,X+.45,y-1.0,y+.1,H-.25,H+.6) for X in(xs+.6,xe-.6)]; g.moldura(mo,xs,xe,y-.55,H+.55,[(0,0),(.12,.08),(.5,.25),(.62,.45),(.66,.55)]); g.box(mo,xs-.3,xe+.3,y-.6,y+3.7,H+.55,H+1.05)
    for i in range(int(tot/.5)): g.box(mo,xs+i*.5+.1,xs+i*.5+.32,y-.98,y-.5,H+.6,H+.8)
    zt=H+1.1; c0,c1=zs[2]-.9,zs[3]+.9; g.box(gr,c0,c1,y-.1,y+3.1,zt,zt+2.5); g.moldura(mo,c0,c1,y-.1,zt+2.4,[(0,0),(.3,.15),(.38,.35)]); g.box(mo,c0+.7,c1-.7,y-.18,y,zt+.35,zt+2.1)
    for q,t in enumerate(('REGE CAROLO III','ANNO','MDCCLXXVIII')): texto(t,cx,y-.19,zt+1.7-q*.48,.27,pint(0x4a3f30,.7),.01,'young-serif',ancho=3.6)
    fronton(g,mo,c0-.3,c1+.3,y-.15,zt+2.7,1.15,.4); estatua(g,mo,cx-.9,y+.4,zt+3.6,1.8,ala=.8); estatua(g,mo,cx+.9,y+.4,zt+3.6,1.6); g.lathe(mo,cx,y+.3,zt+3.7,[(.1,0),(.6,.5),(.5,1.2),(.2,1.5),(0,1.55)],14,sy=.4)
    for a,b in((xs,c0),(c1,xe)): g.box(gr,a,b,y,y+3,zt-.05,zt+.6); g.box(mo,a-.1,b+.1,y-.1,y+3.1,zt+.6,zt+.75)
    for X in(zs[1],zs[4],xs+.7,xe-.7): estatua(g,mo,X,y+.2,zt+.75,1.7); 
    if noche:
        for X in zs[1:5]: foco(X,y-2.6,.1,X,y,9,0xffb060,5200,1.1); 
        for a,b in A: foco((a+b)/2,y+1.6,.15,(a+b)/2,y+1.7,7,0xffa040,2200,1.9)
        foco(cx-4,y-6,.1,cx-1,y,11,0xffc684,6500,.9); foco(cx+4,y-6,.1,cx+1,y,11,0xffc684,6500,.9)
    return g.fin(.015)
def nave(g,x0,x1,d,H=5.6,noche=0,puerta=1,letrero=None,seed=1,fondo=16,hastial=1):
    """Nave de Matadero: paños de mampostería entre pilastras y arcos de ladrillo, azulejo y cubierta de teja."""
    r=random.Random(seed); la=ladrillo(0xb4694a,0x9c5238,0xcab49c,k=.25); ma=mamposteria(); te=teja(); fe=hierro(0x1d2326); y=d; W=x1-x0; n=5 if W>12 else 3; bw=W/n; cx=(x0+x1)/2; az=[pint(c,.18,0,.6) for c in(0x1f5f7a,0xe6dcc0,0x2f7a5a,0xc98a2c)]
    pk=H+W*.21 if hastial else H
    zz=lambda x: H+(pk-H)*(1-abs(x-cx)/(W/2)) if hastial else H
    for i in range(n):
        a,b=x0+bw*i,x0+bw*(i+1); m=(a+b)/2; ctr=puerta and i==n//2; ww=bw*.30 if not ctr else bw*.36; b0=0 if ctr else 1.35; b1=4.5 if ctr else 4.1; hueco(g,ma,a,b,0,H,m-ww,m+ww,b0,b1,y,.45,1 if not ctr else .75,la)
        R=ww; hs=R*(1 if not ctr else .75); zi=b1-hs # arco de rosca doble
        for q in range(17):
            t0,t1=PI*q/17+.006,PI*(q+1)/17-.006; P=lambda t,e:(m+(R+e)*math.cos(t),zi+(hs+e)*math.sin(t)); g.extr(la,[P(t0,0),P(t0,.38),P(t1,.38),P(t1,0)],y-.09,y+.05)
        for s in(-1,1): 
            for q in range(int((zi-b0)/.3)): w=.36 if q%2 else .24; X=m+s*ww; g.box(la,min(X,X+s*w),max(X,X+s*w),y-.06,y+.05,b0+q*.3,b0+q*.3+.3)
        if ctr:
            g.box(luz(0xffb868,3.0) if noche else pint(0x14181a,.6),m-ww,m+ww,y+2.0,y+2.05,0,b1); D=pint(0x27343a,.5,.5,0,.3)
            for s in(-1,1): g.box(D,m+s*ww*.5-ww*.49,m+s*ww*.5+ww*.49,y+.28,y+.34,0,3.3) if not noche else g.box(D,m+s*ww*.86-ww*.14,m+s*ww*.86+ww*.14,y+.2,y+.3,0,3.3); 
            if not noche: 
                for s in(-1,1): [g.box(fe,m+s*ww*.5-ww*.47,m+s*ww*.5+ww*.47,y+.24,y+.29,zq,zq+.07) for zq in(.1,1.1,2.2,3.2)]
            g.box(fe,m-ww,m+ww,y+.22,y+.34,3.3,3.42); [g.box(fe,m-ww+2*ww*q/6-.02,m-ww+2*ww*q/6+.02,y+.25,y+.3,3.4,b1) for q in range(7)]
        else:
            g.box(luz(0xffb868,2.6) if noche else cristal(0x1a2428),m-ww,m+ww,y+.4,y+.42,b0,b1); k=5; [g.box(fe,m-ww+2*ww*q/k-.018,m-ww+2*ww*q/k+.018,y+.33,y+.37,b0,b1) for q in range(k+1)]; [g.box(fe,m-ww,m+ww,y+.33,y+.37,zq,zq+.035) for zq in np.arange(b0+.4,b1,.45)]; g.box(piedra(0xb9b0a2),m-ww-.15,m+ww+.15,y-.14,y+.1,b0-.16,b0)
    for i in range(n+1): # pilastras de ladrillo con remate de azulejo
        X=min(max(x0+bw*i,x0+.4),x1-.4); g.box(la,X-.4,X+.4,y-.2,y+.05,0,zz(X)+.1); g.box(piedra(0xb9b0a2),X-.46,X+.46,y-.27,y+.05,0,.7); 
        for q in range(4): 
            for w in range(4): g.box(az[(q+w)%2 if (q+w)%4 else 2],X-.3+w*.15,X-.155+w*.15,y-.225,y-.19,H-1.05+q*.15,H-.905+q*.15)
    # friso y hastial
    if hastial:
        for i in range(n):
            a,b=x0+bw*i,x0+bw*(i+1); pts=[(a,H),(b,H),(b,zz(b))]+([(cx,pk)] if a<cx<b else [])+[(a,zz(a))]; g.poly([(x,y,z) for x,z in pts],la if i!=n//2 else ma)
        for q in range(24): t0,t1=2*PI*q/24,2*PI*(q+1)/24; c=(cx,H+(pk-H)*.36); g.extr(la,[(c[0]+.62*math.cos(t0),c[1]+.62*math.sin(t0)),(c[0]+.92*math.cos(t0),c[1]+.92*math.sin(t0)),(c[0]+.92*math.cos(t1),c[1]+.92*math.sin(t1)),(c[0]+.62*math.cos(t1),c[1]+.62*math.sin(t1))],y-.1,y+.05)
        g.lathe(luz(0xffb868,2.6) if noche else cristal(0x1a2428),cx,y-.0,H+(pk-H)*.36,[(0,0)],4) if 0 else g.poly([(cx+.62*math.cos(2*PI*q/24),y-.02,H+(pk-H)*.36+.62*math.sin(2*PI*q/24)) for q in range(24)],luz(0xffb868,2.6) if noche else cristal(0x1a2428)); [g.box(fe,cx-.62,cx+.62,y-.05,y-.02,H+(pk-H)*.36-.02,H+(pk-H)*.36+.02),g.box(fe,cx-.02,cx+.02,y-.05,y-.02,H+(pk-H)*.36-.6,H+(pk-H)*.36+.6)]
        for s in(-1,1): # piñón escalonado: ménsulas de ladrillo bajo el alero
            k=int(W/2/.36)
            for q in range(k): X=cx+s*(q+.5)*.36; g.box(la,X-.1,X+.1,y-.22,y+.02,zz(X)-.42,zz(X)-.02)
            a=(cx,pk+.02); b=(cx+s*(W/2+.35),H-.08); g.extr(la,[(a[0],a[1]-.12),(b[0],b[1]-.12),(b[0],b[1]+.14),(a[0],a[1]+.14)],y-.3,y+.4)
            # faldón: tejas en la dirección de la pendiente
            L=math.hypot(W/2+.5,pk-H); 
            for j in range(int(fondo/.5)):
                if j>5 and j%3: continue
                yy=y-.36+j*.24
                if j>10: break
                V=[]; nn=int(L/.42)
                for u in range(nn):
                    t0,t1=u/nn,min(1,(u+1.1)/nn); V=[]
                    for t,rr,o in((t0,.085,.0),(t1,.105,.045)):
                        for w in range(7): aa=PI*w/6; V.append((cx+s*t*(W/2+.5),yy+math.cos(aa)*rr,pk+.16+(H-pk-.1)*t+math.sin(aa)*rr*.85+o))
                    g.raw(V,[(w,w+1,w+8,w+7) for w in range(6)]+[tuple(range(7,14))],te,True)
            g.poly([(cx,y-.3,pk+.14),(cx+s*(W/2+.5),y-.3,H+.04),(cx+s*(W/2+.5),y+fondo,H+.04),(cx,y+fondo,pk+.14)],te)
        g.box(la,cx-.35,cx+.35,y-.34,y+.4,pk-.1,pk+.7); g.box(piedra(0xd9cfbb),cx-.42,cx+.42,y-.4,y+.46,pk+.7,pk+.82); g.bola(piedra(0xd9cfbb),cx,y,pk+1.1,.27,10)
    else:
        g.moldura(la,x0,x1,y,H-.3,[(0,0),(.1,.08),(.1,.16),(.22,.2),(.22,.34)]); [g.box(la,x0+.1+q*.36,x0+.28+q*.36,y-.18,y,H-.55,H-.28) for q in range(int(W/.36))]; tejas(g,x0-.1,x1+.1,y-.4,y+4.5,H+.05,H+1.9)
    for i in range(n): # friso de azulejo
        a=x0+bw*i+.42; b=x0+bw*(i+1)-.42; k=int((b-a)/.2); [g.box(az[q%2],a+(b-a)*q/k+.005,a+(b-a)*(q+1)/k-.005,y-.03,y+.02,H-.42,H-.22) for q in range(k)]
    g.box(yeso(0xb9a48c),x0+.1,x1-.1,y+2.2,y+fondo,0,H-.1); [g.box(yeso(0xb9a48c),X,X+.1,y+.1,y+2.3,0,H-.1) for X in(x0,x1-.1)]
def deposito(x,d,noche=0):
    g=G('deposito',(x,d,0)); fe=pint(0x6e7a7e,.45,.6,0,.35); hs=8.6; R=2.7
    P=[(math.cos(PI/4+i*PI/2)*2.5,math.sin(PI/4+i*PI/2)*2.5) for i in range(4)]; Q=[(a*.82,b*.82) for a,b in P]
    for i in range(4):
        p,q=P[i],Q[i]; g.tubo(fe,(*p,0),(*q,hs),.13,8); g.box(piedra(0xa39c90),p[0]-.4,p[0]+.4,p[1]-.4,p[1]+.4,0,.45)
        j=(i+1)%4
        for k in range(3):
            a0,a1=k/3,(k+1)/3; L=lambda A,B,t:(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t); A0,A1=L(P[i],Q[i],a0),L(P[i],Q[i],a1); B0,B1=L(P[j],Q[j],a0),L(P[j],Q[j],a1); g.tubo(fe,(*A0,hs*a0),(*B1,hs*a1),.035,6); g.tubo(fe,(*B0,hs*a0),(*A1,hs*a1),.035,6); g.tubo(fe,(*A1,hs*a1),(*B1,hs*a1),.07,6)
    ta=pint(0x8a9599,.4,.5,0,.45); g.lathe(ta,0,0,hs-.9,[(0,0),(1.2,.15),(2.2,.55),(R,1.1),(R,4.6),(R+.08,4.62),(R+.08,4.72),(1.5,5.5),(.3,5.95),(.3,6.4),(0,6.5)],48); [g.lathe(fe,0,0,hs+z,[(R,0),(R+.05,.03),(R,.06)],48) for z in(.25,1.4,2.55,3.65)]; g.lathe(fe,0,0,hs-.1,[(R+.75,0),(R+.75,.06),(R,.06)],40); [g.tubo(fe,((R+.72)*math.cos(a),(R+.72)*math.sin(a),hs-.05),((R+.72)*math.cos(a),(R+.72)*math.sin(a),hs+.95),.016,5) for a in np.arange(0,6.28,.22)]; [g.lathe(fe,0,0,hs+z,[(R+.70,0),(R+.74,.02),(R+.70,.04)],40) for z in(.5,.93)]
    g.tubo(fe,(0,0,0),(0,0,hs-.8),.16,10); m=luz(0xfff0d8,3) if noche else pint(0xf2ede0,.5); t='MATADERO'
    for i,c in enumerate(t): a=-PI/2+(i-3.5)*.21; texto(c,x+(R+.09)*math.cos(a),d+(R+.09)*math.sin(a),hs+1.95,.82,m,.02,rz=a+PI/2)
    return g.fin()
def oso(x,d):
    """El Oso y el Madroño, en bronce sobre pedestal de granito."""
    q=G('oso_',(x,d,1.32)); br=pint(0x4a3a26,.42,.75,0,.5)
    def e(p,r,sc=(1,1,1)): q.lathe(br,p[0],p[1],p[2],[(max(1e-4,r*math.sin(PI*i/14)),-r*sc[2]*math.cos(PI*i/14)) for i in range(15)],24,sx=sc[0],sy=sc[1])
    def t(a,b,r,r2): q.tubo(br,a,b,r,14,r2); e(a,r); e(b,r2)
    for y in(-.2,.2): e((-.42,y,.09),.2,(1.35,.75,.5)); t((-.52,y,.14),(-.62,y,.52),.15,.2); t((-.62,y,.52),(-.4,y*.9,.95),.21,.3); t((-.1,y*1.1,1.62),(.3,y,1.52),.17,.13); t((.3,y,1.52),(.62,y*.7,1.78),.13,.11); e((.68,y*.6,1.82),.13,(1.1,.8,.8))
    t((-.45,0,.88),(-.3,0,1.3),.42,.43); t((-.3,0,1.3),(-.1,0,1.72),.43,.33); t((-.1,0,1.72),(.06,0,2.02),.3,.24); e((.1,0,2.12),.27,(1.05,.95,.95)); t((.2,0,2.12),(.44,0,2.2),.17,.1); e((.52,0,2.23),.07); [e((0.0,yy,2.36),.09,(.6,1,1)) for yy in(-.17,.17)]; e((-.86,0,.86),.1)
    o=q.fin(); rm=o.modifiers.new('r','REMESH'); rm.mode='VOXEL'; rm.voxel_size=.03; rm.use_smooth_shade=True; sm=o.modifiers.new('s','SMOOTH'); sm.factor=.5; sm.iterations=9
    g=G('madrono',(x,d,0)); gr=piedra(0xa8a29a,.3,.55,.22)
    for q,(w,h0,h1) in enumerate(((1.45,0,.28),(1.2,.28,.5),(1.08,.5,1.12),(1.16,1.12,1.32))): g.box(gr,-w,w,-w*.62,w*.62,h0,h1)
    g.curva(br,[(.78,0,1.3),(.74,0,1.9),(.8,.02,2.5),(.74,0,3.1),(.78,0,3.5)],.085,10); [g.tubo(br,(.77,0,2.9),(.77+math.cos(a)*.55,math.sin(a)*.45,3.6),.04,6) for a in(0,1.3,2.4,3.6,5)]; r=random.Random(3)
    for i in range(520):
        a=r.random()*6.28; u=r.random()*2-1; R=.62+.22*r.random(); c=Vector((.77+math.cos(a)*math.sqrt(1-u*u)*R*1.1,math.sin(a)*math.sqrt(1-u*u)*R*.9,3.75+u*R*.72)); t=Vector((r.random()-.5,r.random()-.5,r.random()-.5)).normalized()*.13; w=t.cross(Vector((r.random()-.5,r.random()-.5,.5))).normalized()*.05; g.poly([tuple(c-t),tuple(c+w),tuple(c+t),tuple(c-w)],br)
    for i in range(26): a=r.random()*6.28; u=r.random()*2-1; g.bola(br,.77+math.cos(a)*math.sqrt(1-u*u)*.9,math.sin(a)*math.sqrt(1-u*u)*.75,3.75+u*.6,.055,6)
    return g.fin(.02)
def fuente(x,d,k=1):
    g=G('fuente',(x,d,0)); p=piedra(0xcfc6b6,.35); ag=M('agua',lambda:_agua()); g.lathe(p,0,0,0,[(2.1*k,0),(2.1*k,.1),(1.95*k,.16),(1.95*k,.5),(2.12*k,.56),(2.12*k,.66),(1.8*k,.66),(1.8*k,.3)],8); g.lathe(ag,0,0,.52,[(0,0),(1.82*k,0)],8); g.lathe(p,0,0,.3,[(.4,0),(.3,.3),(.22,.5),(.26,1.0),(.2,1.1),(1.0*k,1.42),(1.05*k,1.5),(.9*k,1.48),(.2,1.3),(.16,1.5),(.2,1.9),(.12,2.0),(.5*k,2.2),(.5*k,2.26),(.1,2.2),(.1,2.5),(0,2.55)],28); g.lathe(ag,0,0,1.75,[(0,0),(.92*k,0)],24); return g.fin()
def _agua(): n=N('agua'); n.set(Base_Color=hx(0x2a4a50),Roughness=.04); n.bump(n.noise(n.pos,7,3),.03,.5); return n.m
