# Reshardy — modelagem no Blender (headless): Resh + 24 pecas (engrenagens/tubulacoes)
# Convencao: personagem encara -Y no Blender (= +Z no Three.js apos export glTF).
# Pecas verticais ficam no plano XZ do Blender (= plano XY no Three, giram no eixo Z de la).
import bpy, bmesh, math, os, random
from mathutils import Vector, Matrix

random.seed(20)
OUT = os.path.expanduser("~/workspace/cidade-flutuante/blender")

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
for coll in list(bpy.data.collections):
    if coll.name != "Collection":
        bpy.data.collections.remove(coll)

def srgb(hexv):
    r,g,b = ((hexv>>16)&255)/255, ((hexv>>8)&255)/255, (hexv&255)/255
    def f(c): return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
    return (f(r),f(g),f(b),1.0)

MATS={}
def mat(name, hexv, rough=0.9, metal=0.0, alpha=1.0, emission=None, estr=0.0):
    if name in MATS: return MATS[name]
    m=bpy.data.materials.new(name); m.use_nodes=True
    bsdf=m.node_tree.nodes["Principled BSDF"]
    m["hex"]=hexv
    vc=m.node_tree.nodes.new("ShaderNodeVertexColor"); vc.layer_name="Col"
    m.node_tree.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value=rough
    bsdf.inputs["Metallic"].default_value=metal
    if alpha<1.0:
        bsdf.inputs["Alpha"].default_value=alpha
        m.surface_render_method='BLENDED'
    if emission is not None:
        bsdf.inputs["Emission Color"].default_value=srgb(emission)
        bsdf.inputs["Emission Strength"].default_value=estr
    MATS[name]=m; return m

SKIN   = mat("pele",      0xe8b48c, .75)
CHEEK  = mat("bochecha",  0xe08a6a, .9)
HAIR   = mat("cabelo",    0xb4501e, .92)
HAIR2  = mat("cabelo2",   0xc96a2e, .92)
BLOUSE = mat("blusa",     0xe9dcc0, .95)
BLOUSE2= mat("blusa2",    0xdcc9a4, .95)
CORSET = mat("espartilho",0x8a5a34, .85)
LEATHER= mat("couro",     0x7a4a2c, .85)
LEATH2 = mat("couro2",    0x5d3a24, .88)
PANTS  = mat("calca",     0xb8a888, .95)
PANTS2 = mat("calca2",    0xa08c6c, .95)
BOOT   = mat("bota",      0x8a5a38, .85)
BRASS  = mat("latao",     0xc29a4e, .45, .85)
COPPER = mat("cobre",     0xb46a3c, .5, .85)
IRON   = mat("ferro",     0x6a6e72, .55, .8)
DARK   = mat("escuro",    0x3a2a20, .9)
EYE    = mat("olho",      0x2e4a3a, .35)
WHITE  = mat("branco",    0xf4ead2, .8)
GLASS  = mat("vidro",     0x9fd8d2, .15, .1, alpha=.38)
CRY_C  = mat("cristalC",  0x7fd4c9, .2, 0, emission=0x4fc4b4, estr=1.6)
CRY_A  = mat("cristalA",  0xffc46b, .2, 0, emission=0xe89a3c, estr=1.4)
ROPE   = mat("corda",     0xa8885c, .95)
VERDI  = mat("verdete",   0x5d8a7a, .6, .5)

def paint_verts(obj, amt=0.10, hexv=0xffffff):
    """Mancha quente por vertice (aquarela): variacao suave conforme posicao."""
    me=obj.data
    if not hasattr(me,"color_attributes"): return
    if "Col" not in me.color_attributes:
        me.color_attributes.new(name="Col", type='BYTE_COLOR', domain='POINT')
    attr=me.color_attributes["Col"]
    mw=obj.matrix_world
    for i,v in enumerate(me.vertices):
        p=mw@v.co
        n=math.sin(p.x*23.7+p.z*17.3)*.5+math.sin(p.y*31.1-p.z*11.7)*.3+math.sin((p.x+p.y)*47.9)*.2
        f=1.0+amt*n
        base=srgb(hexv)
        attr.data[i].color=(base[0]*f, base[1]*f*(1-amt*.25*n), base[2]*f*(1-amt*.55*n), 1.0)
    me.color_attributes.active_color=attr
    me.color_attributes.render_color_index=0

def finish(obj, material, parent=None, smooth=True):
    if material: obj.data.materials.append(material)
    if smooth:
        for p in obj.data.polygons: p.use_smooth=True
    paint_verts(obj, hexv=material["hex"] if material else 0xffffff)
    for uv in list(obj.data.uv_layers): obj.data.uv_layers.remove(uv)
    if parent: obj.parent=parent
    return obj

def empty(name, loc=(0,0,0), parent=None):
    o=bpy.data.objects.new(name, None); o.empty_display_size=.05
    o.location=loc; bpy.context.collection.objects.link(o)
    if parent: o.parent=parent
    return o

def ellipsoid(name, loc, scale, material, parent=None, rot=(0,0,0), seg=14):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(8,seg//2), location=loc, rotation=rot)
    o=bpy.context.object; o.name=name; o.scale=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, material, parent)

def box(name, loc, size, material, parent=None, rot=(0,0,0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o=bpy.context.object; o.name=name; o.dimensions=size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel>0:
        mod=o.modifiers.new("bev",'BEVEL'); mod.width=bevel; mod.segments=1
        bpy.context.view_layer.objects.active=o
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return finish(o, material, parent, smooth=False)

def cyl(name, loc, r1, r2, depth, material, parent=None, rot=(0,0,0), verts=20):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth,
                                    location=loc, rotation=rot)
    o=bpy.context.object; o.name=name
    o=finish(o, material, parent, smooth=False)
    for p in o.data.polygons: p.use_smooth=abs(p.normal.z)<0.9
    return o

def torus(name, loc, R, r, material, parent=None, rot=(0,0,0), seg=18):
    bpy.ops.mesh.primitive_torus_add(major_segments=seg, minor_segments=6,
        major_radius=R, minor_radius=r, location=loc, rotation=rot)
    o=bpy.context.object; o.name=name
    return finish(o, material, parent)

def lathe(name, profile, material, parent=None, loc=(0,0,0), seg=18, scale_xy=(1.0,1.0)):
    """profile: [(raio,z),...] de baixo pra cima. Fecha topo/base com leque."""
    verts=[]; faces=[]
    for (r,z) in profile:
        for i in range(seg):
            a=2*math.pi*i/seg
            verts.append((r*scale_xy[0]*math.cos(a), r*scale_xy[1]*math.sin(a), z))
    for j in range(len(profile)-1):
        for i in range(seg):
            a=j*seg+i; b=j*seg+(i+1)%seg; c=(j+1)*seg+(i+1)%seg; d=(j+1)*seg+i
            faces.append((a,b,c,d))
    cb=len(verts); verts.append((0,0,profile[0][1]))
    ct=len(verts); verts.append((0,0,profile[-1][1]))
    for i in range(seg):
        faces.append((cb,(i+1)%seg,i))
        top=(len(profile)-1)*seg
        faces.append((ct,top+i,top+(i+1)%seg))
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update()
    o=bpy.data.objects.new(name,me); o.location=loc
    bpy.context.collection.objects.link(o)
    return finish(o, material, parent)

def tube(name, points, radius, material, parent=None, bevel_res=3):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'
    cu.bevel_depth=radius; cu.bevel_resolution=2; cu.resolution_u=3
    sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(points)-1)
    for bp,p in zip(sp.bezier_points, points):
        bp.co=p; bp.handle_left_type='AUTO'; bp.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,cu); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o; o.select_set(True)
    bpy.ops.object.convert(target='MESH'); o=bpy.context.object; o.name=name
    o.select_set(False)
    return finish(o, material, parent)

def capsule_between(name, a, b, r1, r2, material, parent=None):
    a,b=Vector(a),Vector(b); d=b-a; L=d.length
    prof=[(0.001,-L/2),(r1*.72,-L/2+r1*.55),(r1,-L/2+r1),( (r1+r2)/2,0),
          (r2,L/2-r2),(r2*.72,L/2-r2*.55),(0.001,L/2)]
    o=lathe(name, prof, material, parent=None, seg=20)
    o.location=(a+b)/2
    o.rotation_mode='QUATERNION'
    o.rotation_quaternion=Vector((0,0,1)).rotation_difference(d.normalized())
    if parent: o.parent=parent
    return o

# ============================================================ RESH
resh = empty("Resh")
body = empty("Corpo", parent=resh)

# ---- pernas (pivo no quadril p/ balanco ao andar) ----
legs=[]
for sx,tag in ((-1,"LegR"),(1,"LegL")):   # direita dela = -X (encara -Y)
    leg=empty(tag,(sx*.105,0,.98),parent=resh); legs.append(leg)
    # calca larga bufante: coxa -> joelho -> barra franzida abaixo do joelho
    lathe("calca_"+tag,[(.001,-.62),(.09,-.60),(.108,-.48),(.10,-.34),(.118,-.18),(.122,-.04),(.105,.02),(.001,.04)],
          PANTS,parent=leg,loc=(0,0,0),scale_xy=(1,.88))
    torus("barra_"+tag,(0,0,-.58),.092,.024,PANTS2,parent=leg)
    # chaparreira curta sobre a coxa
    box("chap_"+tag,(sx*.075,-.045,-.22),(.11,.16,.30),LEATHER,parent=leg,rot=(.04,0,sx*.07),bevel=.025)
    torus("cinto_coxa_"+tag,(0,0,-.36),.115,.017,LEATH2,parent=leg)
    # bota: cano + tiras em espiral + pe
    lathe("cano_"+tag,[(.001,-.98),(.082,-.97),(.078,-.82),(.085,-.68),(.09,-.60),(.001,-.58)],
          BOOT,parent=leg,scale_xy=(1,.9))
    for i in range(4):
        t=torus("tira_"+tag,(0,0,-.92+i*.10),.083,.009,LEATH2,parent=leg,rot=(.42,0,0))
    box("pe_"+tag,(0,-.055,-.955),(.105,.26,.075),BOOT,parent=leg,bevel=.03)
    box("sola_"+tag,(0,-.06,-.995),(.11,.28,.03),LEATH2,parent=leg,bevel=.012)

# ---- quadril / espartilho / blusa ----
lathe("quadril",[(.001,.86),(.135,.88),(.155,.96),(.145,1.04),(.001,1.06)],PANTS,parent=body,scale_xy=(1.1,.8))
# espartilho: cintura fina, abre no quadril e no busto
lathe("espartilho",[(.001,.94),(.165,.96),(.155,1.02),(.128,1.13),(.133,1.24),(.155,1.33),(.15,1.40),(.001,1.42)],
      CORSET,parent=body,scale_xy=(1.06,.76))
# costura vertical + ilhoses + cadarco na frente
for i in range(6):
    z=1.0+i*.07
    for sx in (-1,1):
        ellipsoid("ilhoses",(sx*.035,-.13+abs(z-1.2)*.10,z),(.011,.008,.011),BRASS,parent=body,seg=10)
    tube("cadarco",[(-.035,-.134+abs(z-1.2)*.10,z),(.035,-.134+abs(z+.07-1.2)*.10,z+.07)],.006,LEATH2,parent=body,bevel_res=1)
# ferramentas finas de relojoaria presas no espartilho
for i in range(5):
    x=-.11+i*.055
    cyl("ferramenta",(x,-.128,1.22),.008,.005,.20,BRASS,parent=body,rot=(.12,0,(i-2)*.06),verts=8)
    ellipsoid("ponta_ferr",(x+(i-2)*.012,-.14,1.33),(.016,.012,.016),COPPER,parent=body,seg=10)
# blusa bufante (busto/ombros) + gola
lathe("blusa",[(.001,1.30),(.15,1.32),(.16,1.40),(.152,1.48),(.12,1.55),(.065,1.58),(.001,1.59)],
      BLOUSE,parent=body,scale_xy=(1.1,.74))
torus("gola",(0,0,1.565),.075,.026,BLOUSE2,parent=body,rot=(.15,0,0))
# cinto + fivela + bolsinha de cristais + cantil
torus("cinto",(0,0,.99),.158,.03,LEATH2,parent=body)
box("fivela",(0,-.165,.99),(.09,.03,.07),BRASS,parent=body,bevel=.01)
box("bolsinha",(.20,-.05,.88),(.11,.09,.15),LEATHER,parent=body,rot=(0,0,-.1),bevel=.025)
box("bolsinha_tampa",(.20,-.055,.95),(.12,.095,.05),LEATH2,parent=body,bevel=.015)
cyl("cantil",(-.22,-.02,.86),.05,.045,.17,COPPER,parent=body,verts=16)
cyl("cantil_tampa",(-.22,-.02,.96),.028,.028,.04,BRASS,parent=body,verts=12)
torus("cantil_alca",(-.22,-.02,.99),.035,.008,LEATH2,parent=body,rot=(0,math.pi/2,0))

# ---- bolsa de viagem (quadril esquerdo, +X) com 2 reservatorios ----
bag=empty("Bolsa",(.30,-.02,.92),parent=body)
box("bolsa_corpo",(0,0,0),(.17,.34,.36),LEATHER,parent=bag,rot=(0,0,.04),bevel=.04)
box("bolsa_tampa",(.005,0,.14),(.185,.36,.13),CORSET,parent=bag,bevel=.035)
for sy in (-1,1):
    box("bolsa_fivela",(.095,sy*.09,.06),(.03,.045,.09),BRASS,parent=bag,bevel=.008)
    # reservatorio de vidro com cristal dentro, tampas de latao e tubinho em U
    cyl("reservatorio",(0,sy*.235,0),.046,.046,.30,GLASS,parent=bag,verts=18)
    cry=ellipsoid("cristal_bolsa",(0,sy*.235,-.02),(.028,.028,.085),CRY_C if sy<0 else CRY_A,parent=bag,seg=8)
    for cz in (-.17,.17):
        cyl("tampa_reserv",(0,sy*.235,cz),.056,.056,.055,BRASS,parent=bag,verts=18)
        torus("anel_reserv",(0,sy*.235,cz*1.12),.045,.009,COPPER,parent=bag)
    tube("tuboU_bolsa",[(0,sy*.235,.20),(0,sy*.17,.27),(0,sy*.08,.24)],.013,COPPER,parent=bag)
# alca atravessada no peito
tube("alca_bolsa",[(.30,-.10,1.08),(.12,-.20,1.28),(-.10,-.17,1.46),(-.20,-.06,1.52)],.026,LEATH2,parent=body)

# ---- bracos (pivo no ombro) ----
arms=[]
for sx,tag in ((-1,"ArmR"),(1,"ArmL")):
    arm=empty(tag,(sx*.21,0,1.475),parent=resh); arms.append(arm)
    arm.rotation_euler=(0,0,sx*.13)
    # manga bufante da blusa + engrenagenzinha de ajuste na manga
    ellipsoid("manga_"+tag,(sx*.028,0,-.10),(.085,.08,.11),BLOUSE,parent=arm)
    torus("punho_"+tag,(sx*.04,0,-.245),.055,.02,BLOUSE2,parent=arm)
    # antebraco pele + luva sem dedos
    capsule_between("antebraco_"+tag,(sx*.04,0,-.24),(sx*.05,-.01,-.50),.046,.038,SKIN,parent=arm)
    ellipsoid("luva_"+tag,(sx*.052,-.012,-.52),(.048,.044,.07),LEATHER,parent=arm)
    ellipsoid("mao_"+tag,(sx*.052,-.015,-.595),(.04,.038,.065),SKIN,parent=arm)
    capsule_between("polegar_"+tag,(sx*.028,-.04,-.57),(sx*.014,-.065,-.64),.016,.013,SKIN,parent=arm)
    for i in range(4):
        capsule_between("dedo_"+tag,(sx*.052+(i-1.5)*.018,-.02,-.64),(sx*.052+(i-1.5)*.019,-.028,-.72),.011,.009,SKIN,parent=arm)
    # engrenagem de ajuste da manga (detalhe do conceito)
    g=empty("eng_manga_"+tag,(sx*.115,-.02,-.14),parent=arm)
    torus("eng_manga_anel",(0,0,0),.04,.012,BRASS,parent=g,rot=(0,math.pi/2,0))
    for i in range(6):
        a=i*math.pi/3
        box("eng_manga_dente",(0,math.cos(a)*.05,math.sin(a)*.05),(.018,.022,.022),BRASS,parent=g,rot=(a,0,0))

# ---- pescoco / cabeca / rosto ----
head=empty("Cabeca",(0,0,1.56),parent=resh)
cyl("pescoco",(0,0,.015),.05,.055,.11,SKIN,parent=head,verts=16)
ellipsoid("rosto",(0,-.005,.155),(.118,.122,.142),SKIN,parent=head,seg=22)
ellipsoid("queixo",(0,-.045,.055),(.075,.08,.07),SKIN,parent=head,seg=20)
for sx in (-1,1):
    ellipsoid("orelha",(sx*.118,0,.15),(.022,.03,.042),SKIN,parent=head,seg=12)
    ellipsoid("bochecha",(sx*.066,-.102,.1),(.026,.012,.02),CHEEK,parent=head,seg=12)
    # olho: branco + iris + brilho + cilios/sobrancelha
    ellipsoid("olho_branco",(sx*.047,-.112,.175),(.027,.016,.021),WHITE,parent=head,seg=16)
    ellipsoid("iris",(sx*.047,-.126,.175),(.014,.008,.014),EYE,parent=head,seg=12)
    ellipsoid("brilho_olho",(sx*.042,-.133,.185),(.005,.004,.005),WHITE,parent=head,seg=8)
    tube("sobrancelha",[(sx*.02,-.118,.215),(sx*.05,-.124,.228),(sx*.078,-.112,.212)],.007,HAIR,parent=head,bevel_res=1)
    tube("cilios",[(sx*.024,-.12,.19),(sx*.05,-.128,.198),(sx*.074,-.118,.19)],.0045,DARK,parent=head,bevel_res=1)
ellipsoid("nariz",(0,-.128,.135),(.016,.024,.026),SKIN,parent=head,seg=12)
tube("boca",[(-.032,-.112,.082),(-.012,-.122,.072),(.014,-.122,.072),(.034,-.11,.084)],.006,mat("labio",0xb45a4a,.7),parent=head,bevel_res=1)
# cabelo: calota + coque cacheado + 2 mechinhas soltas
ellipsoid("cabelo_calota",(0,.04,.225),(.13,.13,.14),HAIR,parent=head,seg=22)
ellipsoid("cabelo_topo",(0,.015,.285),(.115,.115,.095),HAIR2,parent=head,seg=20)
for i in range(9):  # cachos da franja/laterais
    a=-1.15+i*.29
    ellipsoid("cacho",(math.sin(a)*.115,-math.cos(a)*.105+.01,.245+math.cos(a*1.7)*.02),
              (.04,.04,.045),HAIR if i%2 else HAIR2,parent=head,seg=14)
bun_c=(0,.045,.375)
ellipsoid("coque",bun_c,(.105,.10,.095),HAIR,parent=head,seg=24)
for i in range(8):
    a=i*math.pi/4
    ellipsoid("coque_cacho",(bun_c[0]+math.cos(a)*.085,bun_c[1]+math.sin(a)*.075,bun_c[2]+math.sin(a*2)*.035),
              (.045,.045,.045),HAIR2 if i%2 else HAIR,parent=head,seg=14)
for sx in (-1,1):  # mechinhas soltas caindo na frente
    tube("mecha",[(sx*.115,-.04,.27),(sx*.142,-.055,.15),(sx*.138,-.045,.02),(sx*.148,-.035,-.08)],
         .014,HAIR,parent=head)
    tube("mecha2",[(sx*.13,-.005,.23),(sx*.155,-.01,.09),(sx*.152,-.005,-.03)],.011,HAIR2,parent=head)
# diadema com 3 lentes recolhidas acima da orelha direita (-X)
torus("diadema",(0,.01,.27),.126,.013,LEATH2,parent=head,rot=(-.18,0,0))
for i,(lx,ly,lz,lr) in enumerate(((-.175,-.03,.36,.055),(-.195,.03,.28,.044),(-.18,.08,.205,.034))):
    torus("lente_anel",(lx,ly,lz),lr,.011,BRASS,parent=head,rot=(0,math.pi/2.3,.3))
    cyl("lente_vidro",(lx,ly,lz),lr*.92,lr*.92,.006,GLASS,parent=head,rot=(0,math.pi/2.3,0),verts=20)
    tube("lente_braco",[(-.12,0,.24),(lx,ly,lz)],.008,BRASS,parent=head,bevel_res=1)
    ellipsoid("lente_junta",(lx,ly,lz+lr),(.014,.014,.014),COPPER,parent=head,seg=10)

# ============================================================ 24 PECAS
pecas = empty("Pecas")

def gear(name, R, teeth, thick, material, parent, loc=(0,0,0), ring=False, spokes=5, hub_r=None):
    """Engrenagem no plano XZ (normal Y), dentes trapezoidais de verdade."""
    g=empty(name,loc,parent=parent)
    hub_r = hub_r or R*.22
    if not ring:
        cyl(name+"_disco",(0,0,0),R*.86,R*.86,thick*.82,material,parent=g,rot=(math.pi/2,0,0),verts=18)
    else:
        torus(name+"_aro",(0,0,0),R*.80,thick*.55,material,parent=g,rot=(math.pi/2,0,0),seg=28)
        for i in range(spokes):
            a=i*2*math.pi/spokes
            box(name+"_raio",(math.cos(a)*R*.42,0,math.sin(a)*R*.42),
                (R*.78,thick*.7,R*.13),material,parent=g,rot=(0,-a,0),bevel=.01)
    for i in range(teeth):
        a=i*2*math.pi/teeth
        tw=2*math.pi*R/teeth*.55
        box(name+"_dente",(math.cos(a)*R*.94,0,math.sin(a)*R*.94),
            (R*.20,thick,tw),material,parent=g,rot=(0,-a,0))
    cyl(name+"_cubo",(0,0,0),hub_r,hub_r,thick*1.5,material,parent=g,rot=(math.pi/2,0,0),verts=20)
    cyl(name+"_eixo",(0,0,0),hub_r*.45,hub_r*.45,thick*2.6,IRON,parent=g,rot=(math.pi/2,0,0),verts=14)
    for i in range(6):
        a=i*math.pi/3+.3
        ellipsoid(name+"_rebite",(math.cos(a)*R*.62,-thick*.46,math.sin(a)*R*.62),
                  (.02,.012,.02),COPPER,parent=g,seg=8)
    return g

def flange(parent, loc, r, material=BRASS, rot=(0,0,0)):
    cyl("flange",loc,r,r,.07,material,parent=parent,rot=rot,verts=18)
    # parafusos ao redor (no plano perpendicular ao eixo local Z do flange)
    return

def pipe_piece(name):
    return empty(name,parent=pecas)

# 1-8 engrenagens
gear("Peca01_EngrenagemGrande", .55,18,.13,BRASS,pecas)
gear("Peca02_EngrenagemMedia",  .38,14,.11,COPPER,pecas)
gear("Peca03_EngrenagemPequena",.24,10,.09,BRASS,pecas)
gear("Peca04_EngrenagemFina",   .45,26,.06,IRON,pecas)
gear("Peca05_EngrenagemGrossa", .34,12,.20,VERDI,pecas)
gear("Peca06_EngrenagemAnel",   .50,20,.09,BRASS,pecas,ring=True,spokes=6)
g7=pipe_piece("Peca07_EngrenagemDupla")
gear("dupla_a",.36,14,.10,BRASS,g7,loc=(-.30,0,.12))
gear("dupla_b",.25,10,.10,COPPER,g7,loc=(.28,0,-.16))
g8=pipe_piece("Peca08_EngrenagemConica")
cyl("conica_corpo",(0,0,0),.34,.16,.30,BRASS,parent=g8,rot=(math.pi/2,0,0),verts=20)
for i in range(14):
    a=i*2*math.pi/14
    box("conica_dente",(math.cos(a)*.30,0,math.sin(a)*.30),(.16,.26,.07),COPPER,parent=g8,rot=(0,-a,.5),bevel=.01)
cyl("conica_eixo",(0,0,0),.07,.07,.7,IRON,parent=g8,rot=(math.pi/2,0,0),verts=14)

# 9 cano reto com flanges e parafusos
p=pipe_piece("Peca09_CanoReto")
cyl("cano",(0,0,0),.11,.11,1.15,COPPER,parent=p,rot=(0,math.pi/2,0),verts=18)
for sx in (-1,1):
    cyl("flange",(sx*.58,0,0),.19,.19,.08,BRASS,parent=p,rot=(0,math.pi/2,0),verts=18)
    for i in range(6):
        a=i*math.pi/3
        cyl("parafuso",(sx*.63,math.cos(a)*.145,math.sin(a)*.145),.022,.022,.05,IRON,parent=p,rot=(0,math.pi/2,0),verts=8)
torus("anel_meio",(0,0,0),.125,.03,VERDI,parent=p,rot=(0,math.pi/2,0))

# 10 cotovelo 90
p=pipe_piece("Peca10_Cotovelo90")
tube("cotovelo",[(-.55,0,-.25),(-.18,0,-.25),(.12,0,-.05),(.18,0,.35),(.18,0,.62)],.11,COPPER,parent=p)
cyl("flange_a",(-.58,0,-.25),.18,.18,.08,BRASS,parent=p,rot=(0,math.pi/2,0),verts=18)
cyl("flange_b",(.18,0,.65),.18,.18,.08,BRASS,parent=p,verts=18)
torus("reforco",(.05,0,-.12),.13,.032,VERDI,parent=p,rot=(0,.7,0))

# 11 cano em U
p=pipe_piece("Peca11_CanoU")
tube("canoU",[(-.35,0,.55),(-.35,0,-.2),(-.18,0,-.45),(.18,0,-.45),(.35,0,-.2),(.35,0,.55)],.10,COPPER,parent=p)
for sx in (-1,1):
    cyl("flangeU",(sx*.35,0,.58),.17,.17,.08,BRASS,parent=p,verts=18)
    torus("anelU",(sx*.35,0,.18),.115,.028,VERDI,parent=p)

# 12 T
p=pipe_piece("Peca12_CanoT")
cyl("canoT_h",(0,0,-.15),.105,.105,1.15,COPPER,parent=p,rot=(0,math.pi/2,0),verts=18)
cyl("canoT_v",(0,0,.18),.105,.105,.75,COPPER,parent=p,verts=18)
ellipsoid("juncaoT",(0,0,-.15),(.15,.15,.15),BRASS,parent=p,seg=18)
for sx in (-1,1): cyl("flangeT",(sx*.58,0,-.15),.175,.175,.08,BRASS,parent=p,rot=(0,math.pi/2,0),verts=18)
cyl("flangeT_topo",(0,0,.58),.175,.175,.08,BRASS,parent=p,verts=18)

# 13 cruz
p=pipe_piece("Peca13_CanoCruz")
cyl("cruz_h",(0,0,0),.10,.10,1.15,COPPER,parent=p,rot=(0,math.pi/2,0),verts=18)
cyl("cruz_v",(0,0,0),.10,.10,1.15,VERDI,parent=p,verts=18)
ellipsoid("juncao_cruz",(0,0,0),(.16,.16,.16),BRASS,parent=p,seg=18)
for sx in (-1,1): cyl("flange_cruz",(sx*.58,0,0),.17,.17,.08,BRASS,parent=p,rot=(0,math.pi/2,0),verts=18)
for sz in (-1,1): cyl("flange_cruz_v",(0,0,sz*.58),.17,.17,.08,BRASS,parent=p,verts=18)

# 14 S sinuoso
p=pipe_piece("Peca14_CanoS")
tube("canoS",[(-.6,0,-.4),(-.25,0,-.42),(.05,0,-.1),(-.05,0,.22),(.3,0,.42),(.62,0,.4)],.095,COPPER,parent=p)
cyl("flangeS_a",(-.63,0,-.4),.16,.16,.08,BRASS,parent=p,rot=(0,math.pi/2,0),verts=18)
cyl("flangeS_b",(.65,0,.4),.16,.16,.08,BRASS,parent=p,rot=(0,math.pi/2,0),verts=18)

# 15 espiral
p=pipe_piece("Peca15_CanoEspiral")
pts=[]
for i in range(26):
    t=i/25; a=t*math.pi*5
    pts.append((math.cos(a)*.34, math.sin(a)*.34, -.55+t*1.1))
tube("espiral",pts,.065,COPPER,parent=p)
cyl("esp_eixo",(0,0,0),.05,.05,1.35,IRON,parent=p,verts=14)
gear("esp_engrenagem",.24,12,.08,BRASS,p,loc=(0,0,-.68))

# 16 valvula de roda
p=pipe_piece("Peca16_ValvulaRoda")
cyl("valv_corpo",(0,0,-.25),.17,.20,.42,VERDI,parent=p,verts=18)
cyl("valv_cano",(0,0,-.25),.105,.105,1.0,COPPER,parent=p,rot=(0,math.pi/2,0),verts=18)
for sx in (-1,1): cyl("valv_flange",(sx*.52,0,-.25),.17,.17,.08,BRASS,parent=p,rot=(0,math.pi/2,0),verts=18)
cyl("valv_haste",(0,0,.08),.04,.04,.35,IRON,parent=p,verts=12)
torus("valv_roda",(0,0,.30),.30,.035,COPPER,parent=p,seg=24)
for i in range(4):
    a=i*math.pi/4
    box("valv_raio",(0,0,.30),(.58,.045,.04),COPPER,parent=p,rot=(0,0,a),bevel=.01)
ellipsoid("valv_cubo",(0,0,.30),(.07,.07,.07),BRASS,parent=p,seg=14)

# 17 manometro
p=pipe_piece("Peca17_Manometro")
cyl("mano_cano",(0,0,-.42),.055,.055,.5,COPPER,parent=p,verts=16)
tube("mano_curva",[(0,0,-.2),(0,0,-.02),(.0,0,.1)],.045,BRASS,parent=p)
cyl("mano_caixa",(0,0,.28),.30,.30,.13,BRASS,parent=p,rot=(math.pi/2,0,0),verts=18)
cyl("mano_mostrador",(0,-.07,.28),.26,.26,.02,WHITE,parent=p,rot=(math.pi/2,0,0),verts=18)
torus("mano_aro",(0,-.075,.28),.275,.028,COPPER,parent=p,rot=(math.pi/2,0,0),seg=28)
for i in range(9):
    a=math.pi*.78-i*math.pi*1.56/8
    box("mano_marca",(math.cos(a)*.21,-.085,.28+math.sin(a)*.21),(.018,.012,.055),DARK,parent=p,rot=(0,-a+math.pi/2,0))
box("mano_ponteiro",(.07,-.09,.34),(.20,.014,.028),mat("vermelho",0xa83a2a,.6),parent=p,rot=(0,-.6,0))
ellipsoid("mano_pino",(0,-.095,.28),(.03,.02,.03),IRON,parent=p,seg=12)
cyl("mano_vidro",(0,-.088,.28),.255,.255,.008,GLASS,parent=p,rot=(math.pi/2,0,0),verts=18)

# 18 manifold 4 canos
p=pipe_piece("Peca18_Manifold")
cyl("mani_principal",(0,0,-.3),.13,.13,1.3,COPPER,parent=p,rot=(0,math.pi/2,0),verts=18)
for i in range(4):
    x=-.48+i*.32
    tube("mani_ramal",[(x,0,-.3),(x,0,-.02),(x,0,.28)],.07,COPPER,parent=p)
    cyl("mani_flange",(x,0,.33),.125,.125,.07,BRASS,parent=p,verts=20)
    torus("mani_anel",(x,0,.05),.085,.024,VERDI,parent=p)
    ellipsoid("mani_juncao",(x,0,-.3),(.105,.105,.105),BRASS,parent=p,seg=14)
for sx in (-1,1): cyl("mani_flange_h",(sx*.67,0,-.3),.20,.20,.09,BRASS,parent=p,rot=(0,math.pi/2,0),verts=18)

# 19 tubo de cristal
p=pipe_piece("Peca19_TuboCristal")
cyl("tubo_vidro",(0,0,0),.16,.16,.85,GLASS,parent=p,verts=20)
ellipsoid("cristal_tubo",(0,0,0),(.085,.085,.26),CRY_C,parent=p,seg=8)
for sz in (-1,1):
    cyl("tampa_tubo",(0,0,sz*.48),.20,.17,.14,BRASS,parent=p,verts=18)
    torus("anel_tubo",(0,0,sz*.38),.17,.028,COPPER,parent=p)
    tube("tubinhoU",[(.16,0,sz*.48),(.30,0,sz*.30),(.30,0,0)],.032,COPPER,parent=p)
gear("tubo_engrenagem",.20,12,.07,BRASS,p,loc=(0,0,.68))

# 20 chamine
p=pipe_piece("Peca20_Chamine")
lathe("chamine",[(.001,-.55),(.20,-.53),(.16,-.2),(.13,.25),(.17,.45),(.21,.55),(.001,.57)],COPPER,parent=p,seg=28)
torus("chamine_anel1",(0,0,-.35),.185,.035,BRASS,parent=p)
torus("chamine_anel2",(0,0,.32),.145,.03,VERDI,parent=p)
for i in range(10):
    a=i*math.pi/5
    ellipsoid("chamine_rebite",(math.cos(a)*.19,math.sin(a)*.19,-.48),(.026,.026,.026),BRASS,parent=p,seg=10)
tube("chamine_cano",[(.15,0,-.3),(.38,0,-.32),(.48,0,-.55)],.06,COPPER,parent=p)

# 21 tanque rebitado
p=pipe_piece("Peca21_Tanque")
lathe("tanque",[(.001,-.5),(.30,-.48),(.38,-.25),(.40,0),(.38,.25),(.30,.48),(.001,.5)],VERDI,parent=p,seg=22)
for z in (-.32,0,.32): torus("tanque_cinta",(0,0,z),.405,.032,COPPER,parent=p,seg=28)
for i in range(14):
    a=i*2*math.pi/14
    ellipsoid("tanque_rebite",(math.cos(a)*.40,math.sin(a)*.40,0),(.03,.03,.03),BRASS,parent=p,seg=10)
cyl("tanque_tampa",(0,0,.55),.14,.14,.10,BRASS,parent=p,verts=20)
tube("tanque_cano",[(.32,0,.35),(.55,0,.42),(.68,0,.15)],.06,COPPER,parent=p)
cyl("tanque_valvula",(-.42,0,-.3),.09,.09,.16,BRASS,parent=p,rot=(0,math.pi/2,0),verts=16)

# 22 bomba de pistao
p=pipe_piece("Peca22_BombaPistao")
box("bomba_base",(0,0,-.48),(.95,.5,.16),IRON,parent=p,bevel=.03)
cyl("bomba_cilindro",(-.18,0,-.05),.24,.24,.85,VERDI,parent=p,rot=(0,math.pi/2,0),verts=20)
for x in (-.52,.16): torus("bomba_anel",(x,0,-.05),.25,.035,BRASS,parent=p,rot=(0,math.pi/2,0))
cyl("bomba_haste",(.38,0,-.05),.045,.045,.55,IRON,parent=p,rot=(0,math.pi/2,0),verts=14)
gear("bomba_engrenagem",.30,14,.09,BRASS,p,loc=(.68,0,-.05))
tube("bomba_cano",[(-.4,0,.18),(-.42,0,.5),(-.1,0,.62)],.06,COPPER,parent=p)

# 23 cotovelo duplo (offset)
p=pipe_piece("Peca23_CotoveloDuplo")
tube("offset",[(-.65,0,-.35),(-.3,0,-.35),(-.05,0,-.08),(.08,0,.22),(.4,0,.35),(.68,0,.35)],.10,COPPER,parent=p)
for sx,zz in ((-1,-.35),(1,.35)):
    cyl("offset_flange",(sx*.68,0,zz),.17,.17,.08,BRASS,parent=p,rot=(0,math.pi/2,0),verts=18)
torus("offset_anel1",(-.28,0,-.34),.115,.028,VERDI,parent=p,rot=(0,math.pi/2,0))
torus("offset_anel2",(.38,0,.34),.115,.028,VERDI,parent=p,rot=(0,math.pi/2,0))

# 24 grade de tubos
p=pipe_piece("Peca24_GradeTubos")
for i in range(3):
    z=-.34+i*.34
    cyl("grade_h",(0,0,z),.075,.075,1.3,COPPER,parent=p,rot=(0,math.pi/2,0),verts=20)
    for sx in (-1,1): cyl("grade_flange",(sx*.67,0,z),.13,.13,.07,BRASS,parent=p,rot=(0,math.pi/2,0),verts=20)
for x in (-.42,0,.42):
    cyl("grade_v",(x,.09,0),.055,.055,.85,VERDI,parent=p,verts=16)
    for z in (-.34,0,.34):
        ellipsoid("grade_juncao",(x,.05,z),(.085,.085,.085),BRASS,parent=p,seg=12)
gear("grade_engrenagem",.22,12,.08,COPPER,p,loc=(0,-.12,0))

# ---- posicionar pecas em grade p/ render de conferencia (export zera posicao) ----
piece_roots=[o for o in pecas.children]
for i,o in enumerate(piece_roots):
    o.location=((i%6)*2.0-5.0, 6.0, (i//6)*2.0-3.0)

# ---- render de conferencia (Cycles CPU) ----
def setup_render(cam_loc, cam_rot, path, res=(900,700)):
    scene=bpy.context.scene
    scene.render.engine='CYCLES'; scene.cycles.samples=12; scene.cycles.device='CPU'
    scene.cycles.use_denoising=True
    scene.render.resolution_x,scene.render.resolution_y=res
    scene.render.filepath=path
    world=bpy.data.worlds['World']; world.use_nodes=True
    world.node_tree.nodes['Background'].inputs[0].default_value=(.93,.85,.72,1)
    world.node_tree.nodes['Background'].inputs[1].default_value=.9
    cam=bpy.data.objects.new("Cam",bpy.data.cameras.new("Cam"))
    bpy.context.collection.objects.link(cam); cam.location=cam_loc; cam.rotation_euler=cam_rot
    scene.camera=cam
    sun=bpy.data.objects.new("Sol",bpy.data.lights.new("Sol",'SUN'))
    bpy.context.collection.objects.link(sun); sun.rotation_euler=(math.radians(50),0,math.radians(-35))
    sun.data.energy=3.2
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam); bpy.data.objects.remove(sun)

resh.location=(0,0,0)
def set_hide(root,v):
    root.hide_render=v
    for c in root.children: set_hide(c,v)
set_hide(pecas,True)
setup_render((1.6,-3.4,1.35),(math.radians(84),0,math.radians(25)),
             os.path.join(OUT,"resh_render.png"),(700,900))
setup_render((0,-4.6,1.1),(math.radians(88),0,0),
             os.path.join(OUT,"resh_frente.png"),(700,900))
# pecas: vista de frente da grade (pecas em y=6, olhando +Y)
set_hide(pecas,False); set_hide(resh,True)
setup_render((0,-9.5,0.2),(math.radians(90),0,0),
             os.path.join(OUT,"pecas_render.png"),(1200,900))

# ---- juntar malhas estaticas por pai+material ----
def join_static(root):
    groups={}
    def walk(o):
        for c in list(o.children):
            if c.type=='MESH':
                key=(o.name, c.data.materials[0].name if c.data.materials else '')
                groups.setdefault(key,[]).append(c)
            walk(c)
    walk(root)
    for key,objs in groups.items():
        if len(objs)<2: continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active=objs[0]
        bpy.ops.object.join()
        objs[0].name=key[0]+"_"+key[1]
join_static(resh); join_static(pecas)
set_hide(resh,False)

# ---- export glTF ----
def export_glb(root, path):
    bpy.ops.object.select_all(action='DESELECT')
    def sel(o):
        o.select_set(True)
        for c in o.children: sel(c)
    saved=root.location.copy(); root.location=(0,0,0)
    sel(root); bpy.context.view_layer.objects.active=root
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True,
                              export_apply=True, export_yup=True)
    root.location=saved
    print("EXPORT",path,os.path.getsize(path))

# pecas: cada raiz na origem p/ clonar no jogo
for o in piece_roots: o.location=(0,0,0)
export_glb(resh, os.path.join(OUT,"resh.glb"))
export_glb(pecas, os.path.join(OUT,"pecas.glb"))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,"reshard.blend"))
tris=sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH')
print("OBJETOS",len(bpy.data.objects),"POLIGONOS",tris,"PECAS",len(piece_roots))
