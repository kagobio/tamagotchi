from mon import *
# Piezas del paseo en moto: la avenida de noche vista desde atrás
ambiente('dawn',.4,.5,None,tinte=0x9aa4ff); prepara(16,'AgX - Punchy',.5)
def hasta(n,ob,loc,mira,w,h,px,ortho=0,lens=None,cat=0):
    """Foto de un grupo de objetos desde un punto. w,h: metros a la distancia del centro."""
    for o in bpy.data.objects:
        if o.type not in('LIGHT','CAMERA'): o.hide_render=o not in ob; o.visible_camera=True
    c=cam(); c.location=loc; d=Vector(mira)-Vector(loc); c.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); D=d.length; c.data.shift_x=c.data.shift_y=0; c.data.sensor_fit='HORIZONTAL'; c.data.sensor_width=36
    if ortho: c.data.type='ORTHO'; c.data.ortho_scale=w
    else: c.data.type='PERSP'; c.data.lens=36*D/w
    S.render.film_transparent=True; S.render.resolution_x=int(w*px); S.render.resolution_y=int(h*px); S.render.pixel_aspect_x=S.render.pixel_aspect_y=1; os.makedirs(OUT+ESC,exist_ok=True); S.render.filepath=OUT+ESC+'/'+n+'.png'; t=time.time(); bpy.ops.render.render(write_still=True); print('FOT',n,round(time.time()-t,1),flush=True); META[n]=[w,h]
META={}; ESC='ruta'
if __name__=='__main__':
    solo=sys.argv[1].split(',') if len(sys.argv)>1 else None; q=lambda n: solo is None or n in solo
    if any(q(n) for n in('taxi','rojo','azul','verde','bus')):
        for n,t,c,tx,W,H in(('taxi','prius',0xf4f4f2,1,2.5,2.1),('rojo','compacto',0x8c2028,0,2.5,2.1),('azul','prius',0x23406e,0,2.5,2.1),('verde','compacto',0x3d5c4a,0,2.5,2.1),('bus','bus',0x1f56a8,0,3.6,4.0)):
            if not q(n): continue
            with Grupo(n,0): L=coche(t,0,0,c,1,1,taxi=tx) if tx else coche(t,0,0,c,1,1)
            ob=[o for o in GR[n]['o']]; bpy.context.view_layer.update()
            for o in ob: 
                if o.type=='LIGHT': o.hide_render=False
            for o in bpy.data.objects:
                if o.type not in('LIGHT','CAMERA'): o.hide_render=o not in ob; o.hide_viewport=o not in ob
            bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); toca=lambda y,z: (lambda h: h[1].x if h[0] else None)(S.ray_cast(dg,Vector((-20,y,z)),Vector((1,0,0))))
            BL=(1.02,.95,.12,.5) if t=='bus' else (.66,.92,.2,.07); 
            with Grupo('lz',0):
                g=G('lz'); 
                for s_ in(-1,1):
                    X=toca(s_*BL[0],BL[1]); X=X if X is not None else -2.1; g.box(luz(0xff1a10,16),X-.03,X+.02,s_*BL[0]-BL[2]/2,s_*BL[0]+BL[2]/2,BL[1]-BL[3]/2,BL[1]+BL[3]/2); punto(X-.35,s_*BL[0],BL[1],0xff2010,9,.05)
                zp=.62 if t!='bus' else .7; X=toca(0,zp) or -2.2; g.box(pint(0xf6f4ee,.4,0,0),X-.02,X+.01,-.26,.26,zp-.055,zp+.055); g.box(pint(0x1c4a9c,.4),X-.024,X-.0,.22,.26,zp-.055,zp+.055); [g.box(pint(0x15171a,.5),X-.024,X,.17-i*.055,.2-i*.055,zp-.033,zp+.033) for i in range(7) if i!=4]; g.fin()
            ob=ob+GR['lz']['o']; [setattr(o,'hide_viewport',False) for o in bpy.data.objects]
            l=bpy.data.lights.new('k','AREA'); l.energy=900; l.size=5; l.color=hx(0xffc890)[:3]; k=bpy.data.objects.new('k',l); COL.objects.link(k); k.location=(-9,-4.5,5.5); k.rotation_euler=(Vector((0,0,.8))-Vector(k.location)).to_track_quat('-Z','Y').to_euler()
            z=H/2-.12; hasta(n,ob,(-17,0,2.55),(-2,0,z),W,H,120 if n!='bus' else 100); bpy.data.objects.remove(k)
            for o in ob: o.hide_render=True
            [bpy.data.objects.remove(o) for o in GR['lz']['o']]
    if q('casasA') or q('casasB'):
        for n,l in(('casasA',((0,16,5,5,'madrid'),(16,32,5,3,'granvia'),(32,48,6,1,'madrid'),(48,64,5,2,'granvia'))),('casasB',((0,16,5,1,'granvia'),(16,32,6,7,'madrid'),(32,48,5,0,'granvia'),(48,64,5,3,'madrid')))):
            if not q(n): continue
            with Grupo(n,0): [edificio(a,b,0,p,s,e,noche=.55) for a,b,p,s,e in l]; [area(x,-3,.6,0xffb060,130,3,1,(PI*.62,0,0)) for x in range(4,64,8)]
            hasta(n,GR[n]['o'],(32,-60,9.5),(32,0,9.5),64,19,32,1)
            for o in GR[n]['o']: o.hide_render=True
    if q('alcala'):
        with Grupo('alcala',0): alcala(0,0,1)
        hasta('alcala',GR['alcala']['o'],(0,-52,3),(0,0,9),46,20,28)
        for o in GR['alcala']['o']: o.hide_render=True
    if q('farola'):
        with Grupo('farola',0): farola(0,0,5.2,1,'doble')
        hasta('farola',GR['farola']['o'],(0,-16,2.5),(0,0,3.05),2.8,6.5,90)
        for o in GR['farola']['o']: o.hide_render=True
    if q('arbol'):
        with Grupo('arbol',0): arbol(0,0,'fresno1',7); area(-3,-4,.6,0xffb060,160,2,2,(PI*.7,0,-.4))
        hasta('arbol',GR['arbol']['o'],(0,-16,2.5),(0,0,3.7),7,7.6,60)
        for o in GR['arbol']['o']: o.hide_render=True
    if q('valla'):
        with Grupo('valla',0):
            g=G('va'); a=pint(0xd8481f,.4); b=pint(0xf4efe4,.4); [g.box(a if i%2 else b,-1.2+i*.4,-.8+i*.4,-.04,.04,.45,.8) for i in range(6)]; [g.box(a if i%2 else b,-1.2+i*.4,-.8+i*.4,-.04,.04,.12,.3) for i in range(6)]; [g.box(pint(0x2a2c30,.6),s*1.1-.05,s*1.1+.05,-.3,.3,0,.06) for s in(-1,1)]; [g.box(pint(0x2a2c30,.6),s*1.1-.04,s*1.1+.04,-.04,.04,0,.9) for s in(-1,1)]; [g.bola(luz(0xffa020,14),s*1.1,0,.98,.09,14) for s in(-1,1)]; g.fin(.004); area(0,-4,2.4,0xffd0a0,70,3,2,(PI*.36,0,0))
        hasta('valla',GR['valla']['o'],(0,-12,2.2),(0,0,.55),2.7,1.2,120)
    json.dump(META,open(OUT+ESC+'/m%d.json'%(hash(str(solo))%999),'w'))
