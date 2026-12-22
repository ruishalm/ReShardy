# Reshardy v6 — Resh SEM low-poly: perfis densos interpolados, subdivisao suave,
# texturas aquarela pintadas proceduralmente (mancha/costura/veio/grao de papel)
# e detalhe geometrico (cadarco cruzado, espirais, cachos em tubo, dedos).
# Convencao: personagem encara -Y no Blender (= +Z no Three apos glTF).
import bpy, math, os, random
from mathutils import Vector

random.seed(42)
OUT = os.path.expanduser("~/workspace/cidade-flutuante/blender")

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
for coll in list(bpy.data.collections):
    if coll.name != "Collection":
        bpy.data.collections.remove(coll)

def hexrgb(h):
    return (((h>>16)&255)/255, ((h>>8)&255)/255, (h&255)/255)

# ------------------------------------------------ texturas aquarela
def make_texture(name, base, blotches, style="blotch", size=256, seed=1):
    """Pinta textura: pigmento manchado (fbm), veio, grao, costura opcional."""
    rng = random.Random(seed)
    grids = []
    for cells in (4, 8, 16, 32):
        grids.append((cells, [rng.random() for _ in range((cells+1)*(cells+1))]))
    def noise(u, v, cells, g):
        x, y = u*cells, v*cells
        ix, iy = int(x) % cells, int(y) % cells
        fx, fy = x-int(x), y-int(y)
        fx = fx*fx*(3-2*fx); fy = fy*fy*(3-2*fy)
        def at(i, j): return g[(j % cells)*(cells+1) + (i % cells)]
        return (at(ix,iy)*(1-fx)*(1-fy) + at(ix+1,iy)*fx*(1-fy)
                + at(ix,iy+1)*(1-fx)*fy + at(ix+1,iy+1)*fx*fy)
    bc = hexrgb(base)
    bl = [hexrgb(b) for b in blotches]
    img = bpy.data.images.new(name, size, size, alpha=False)
    px = [0.0]*(size*size*4)
    for y in range(size):
        v = y/size
        for x in range(size):
            u = x/size
            n = (noise(u, v, *grids[0])*.42 + noise(u, v, *grids[1])*.28
                 + noise(u, v, *grids[2])*.19 + noise(u, v, *grids[3])*.11)
            # mancha de pigmento: mistura base com cores de mancha conforme ruido
            t = max(0.0, min(1.0, (n-.38)*2.4))
            c2 = bl[int(n*len(bl)*1.7) % len(bl)]
            r = bc[0]*(1-t*.55) + c2[0]*t*.55
            g = bc[1]*(1-t*.55) + c2[1]*t*.55
            b = bc[2]*(1-t*.55) + c2[2]*t*.55
            lum = .82 + n*.36
            if style == "hair":      # veio vertical forte
                lum *= .86 + .28*abs(math.sin(u*150 + n*22))
            elif style == "weave":   # trama de tecido
                lum *= .94 + .06*math.sin(u*420)*math.sin(v*420)
            elif style == "leather": # grao + craquelado
                lum *= .90 + .16*noise(u, v, *grids[3])
                if abs(noise(u*1.7, v*1.7, *grids[2])-.5) < .012: lum *= .78
            elif style == "metal":   # escovado + patina
                lum *= .88 + .24*abs(math.sin(v*260 + n*30))
            elif style == "skin":
                lum *= .96 + .07*n
            # grao de papel
            grain = .965 + .07*((x*73 + y*149) % 17)/17
            r, g, b = r*lum*grain, g*lum*grain, b*lum*grain
            # costura: pesponto claro perto das bordas
            if style in ("weave", "leather", "stitch"):
                for edge in (.055, .945):
                    if abs(v-edge) < .006 and (u*26) % 1 < .62:
                        r, g, b = r*.35+.85*.65, g*.35+.74*.65, b*.35+.55*.65
                    if abs(u-edge) < .006 and (v*26) % 1 < .62:
                        r, g, b = r*.35+.85*.65, g*.35+.74*.65, b*.35+.55*.65
            i = (y*size+x)*4
            px[i], px[i+1], px[i+2], px[i+3] = min(r,1), min(g,1), min(b,1), 1.0
    img.pixels = px
    img.pack()
    return img

MATS = {}
def mat(name, base, blotches, style="blotch", rough=.92, metal=0.0,
        alpha=1.0, emission=None, estr=0.0, seed=1, tex=True):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if tex:
        img = make_texture("tex_"+name, base, blotches, style, seed=seed)
        node = m.node_tree.nodes.new("ShaderNodeTexImage"); node.image = img
        node.extension = 'REPEAT'
        m.node_tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
        bump = m.node_tree.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = .35
        bump.inputs["Distance"].default_value = .012
        m.node_tree.links.new(node.outputs["Color"], bump.inputs["Height"])
        m.node_tree.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    else:
        c = hexrgb(base)
        def f(v): return v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4
        bsdf.inputs["Base Color"].default_value = (f(c[0]), f(c[1]), f(c[2]), 1)
    if alpha < 1:
        bsdf.inputs["Alpha"].default_value = alpha
        m.surface_render_method = 'BLENDED'
    if emission is not None:
        c = hexrgb(emission)
        bsdf.inputs["Emission Color"].default_value = (c[0], c[1], c[2], 1)
        bsdf.inputs["Emission Strength"].default_value = estr
    MATS[name] = m; return m

SKIN   = mat("pele",    0xeab98f, [0xdfa678,0xf2c9a2,0xd99a72], "skin", .72, seed=11)
CHEEK  = mat("blush",   0xe2956f, [0xd97f5c,0xeda582], "skin", .9, seed=12)
HAIR   = mat("cabelo",  0xa84a1c, [0x8a3812,0xc05e24,0x7a2f0e], "hair", .88, seed=13)
HAIR2  = mat("cabelo2", 0xc2612a, [0xa84a1c,0xd67c3a,0x93400f], "hair", .88, seed=14)
BLOUSE = mat("blusa",   0xe9d9b8, [0xdcc49c,0xf4e8cc,0xcdb488], "weave", .96, seed=15)
BLOUSE2= mat("blusa2",  0xd8c096, [0xc4a878,0xe6d2ac], "weave", .96, seed=16)
CORSET = mat("espartilho",0x8a5a34,[0x6f4426,0xa06c40,0x5d3a20], "leather", .82, seed=17)
LEATHER= mat("couro",   0x7a4c2c, [0x5f3a20,0x8f6038,0x4e2f1a], "leather", .85, seed=18)
LEATH2 = mat("couro2",  0x5a3820, [0x452a16,0x6e482a], "leather", .88, seed=19)
PANTS  = mat("calca",   0xb3a07e, [0x9c8862,0xc4b28e,0x8a7550], "weave", .96, seed=20)
PANTS2 = mat("calca2",  0x9a8560, [0x84704c,0xac9670], "weave", .96, seed=21)
BOOT   = mat("bota",    0x86562f, [0x6b4222,0x9c6c3c,0x59371e], "leather", .84, seed=22)
BRASS  = mat("latao",   0xc29a4e, [0xa87f38,0xd8b468,0x8a6a30], "metal", .42, .85, seed=23)
COPPER = mat("cobre",   0xb46a3c, [0x96522c,0xcc8450,0x7a4022], "metal", .48, .85, seed=24)
IRON   = mat("ferro",   0x6a6e72, [0x54585c,0x7e8286], "metal", .55, .8, seed=25)
DARK   = mat("escuro",  0x38281c, [0x2a1e14,0x463424], "leather", .9, seed=26)
EYE    = mat("iris",    0x2e5a44, [0x1e4030,0x3f7a5c], "blotch", .3, seed=27)
WHITE  = mat("branco",  0xf6eeda, [0xe8dcc0,0xffffff], "blotch", .55, seed=28)
LIP    = mat("labio",   0xb45a4a, [0x9c483c,0xc46c58], "skin", .65, seed=29)
GLASS  = mat("vidro",   0x9fd8d2, [], tex=False, rough=.12, metal=.1, alpha=.34)
CRY_C  = mat("cristalC",0x7fd4c9, [], tex=False, rough=.18, emission=0x4fc4b4, estr=1.7)
CRY_A  = mat("cristalA",0xffc46b, [], tex=False, rough=.18, emission=0xe89a3c, estr=1.5)
ROPE   = mat("corda",   0xa8885c, [0x8f7048,0xbc9c6e], "hair", .96, seed=30)
PATCH  = mat("remendo", 0x7d8a6a, [0x667354,0x92a07c], "weave", .96, seed=31)

# ------------------------------------------------ helpers geometricos densos
def finish(obj, material, parent=None, smooth=True, uv_rep=(2,2), subsurf=0):
    if material: obj.data.materials.append(material)
    if smooth:
        for p in obj.data.polygons: p.use_smooth = True
    if subsurf:
        mod = obj.modifiers.new("sub", 'SUBSURF')
        mod.levels = subsurf; mod.render_levels = subsurf
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
    # UV: garante camada e aplica repeticao (wrap)
    me = obj.data
    if not me.uv_layers:
        uv = me.uv_layers.new(name="UVMap")
        for loop in me.loops:
            v = me.vertices[loop.vertex_index].co
            uv.data[loop.index].uv = ((v.x+v.y)*2.2, v.z*2.2)
    else:
        uv = me.uv_layers.active
        for d in uv.data:
            d.uv = (d.uv[0]*uv_rep[0], d.uv[1]*uv_rep[1])
    if parent: obj.parent = parent
    return obj

def empty(name, loc=(0,0,0), parent=None):
    o = bpy.data.objects.new(name, None); o.empty_display_size = .05
    o.location = loc; bpy.context.collection.objects.link(o)
    if parent: o.parent = parent
    return o

def ellipsoid(name, loc, scale, material, parent=None, rot=(0,0,0), seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(20, seg*3//4),
                                         location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, material, parent, uv_rep=(3,2))

def box(name, loc, size, material, parent=None, rot=(0,0,0), bevel=0.0, subsurf=0):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        mod = o.modifiers.new("bev", 'BEVEL'); mod.width = bevel; mod.segments = 4
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return finish(o, material, parent, smooth=(bevel > 0), uv_rep=(2,2), subsurf=subsurf)

def cyl(name, loc, r1, r2, depth, material, parent=None, rot=(0,0,0), verts=28):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth,
                                    location=loc, rotation=rot)
    o = bpy.context.object; o.name = name
    o = finish(o, material, parent, smooth=False, uv_rep=(4,1))
    for p in o.data.polygons: p.use_smooth = abs(p.normal.z) < .92
    return o

def torus(name, loc, R, r, material, parent=None, rot=(0,0,0), seg=36, scale=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_segments=seg, minor_segments=10,
        major_radius=R, minor_radius=r, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, material, parent, uv_rep=(6,1))

def smooth_profile(profile, subdiv=4):
    """Catmull-Rom sobre (r,z): perfil organico sem quinas."""
    pts = [profile[0]] + list(profile) + [profile[-1]]
    out = []
    for i in range(1, len(pts)-2):
        p0, p1, p2, p3 = pts[i-1], pts[i], pts[i+1], pts[i+2]
        for j in range(subdiv):
            t = j/subdiv; t2, t3 = t*t, t*t*t
            r = .5*((2*p1[0]) + (-p0[0]+p2[0])*t + (2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2
                    + (-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3)
            z = .5*((2*p1[1]) + (-p0[1]+p2[1])*t + (2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2
                    + (-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)
            out.append((max(r, .0008), z))
    out.append(profile[-1])
    return out

def lathe(name, profile, material, parent=None, loc=(0,0,0), seg=44, scale_xy=(1,1),
          uv_rep=(4,2), flat=False):
    prof = profile if flat else smooth_profile(profile)
    verts, faces = [], []
    for (r, z) in prof:
        for i in range(seg):
            a = 2*math.pi*i/seg
            verts.append((r*scale_xy[0]*math.cos(a), r*scale_xy[1]*math.sin(a), z))
    for j in range(len(prof)-1):
        for i in range(seg):
            a = j*seg+i; b = j*seg+(i+1)%seg; c = (j+1)*seg+(i+1)%seg; d = (j+1)*seg+i
            faces.append((a, b, c, d))
    cb = len(verts); verts.append((0, 0, prof[0][1]))
    ct = len(verts); verts.append((0, 0, prof[-1][1]))
    for i in range(seg):
        faces.append((cb, (i+1)%seg, i))
        top = (len(prof)-1)*seg
        faces.append((ct, top+i, top+(i+1)%seg))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    uv = me.uv_layers.new(name="UVMap")
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi = me.loops[li].vertex_index
            if vi < len(prof)*seg:
                ring, idx = divmod(vi, seg)
                uv.data[li].uv = (idx/seg*uv_rep[0], ring/(len(prof)-1)*uv_rep[1])
            else:
                uv.data[li].uv = (.5, 0 if vi == cb else 1)
    o = bpy.data.objects.new(name, me); o.location = loc
    bpy.context.collection.objects.link(o)
    return finish(o, material, parent, smooth=not flat, uv_rep=(1,1))

def tube(name, points, radius, material, parent=None, res=6):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = radius; cu.bevel_resolution = 3; cu.resolution_u = res
    cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(points)-1)
    for bp, p in zip(sp.bezier_points, points):
        bp.co = p; bp.handle_left_type = 'AUTO'; bp.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.convert(target='MESH'); o = bpy.context.object; o.name = name
    o.select_set(False)
    return finish(o, material, parent, uv_rep=(3,1))

def capsule_between(name, a, b, r1, r2, material, parent=None, bulge=1.0):
    a, b = Vector(a), Vector(b); d = b-a; L = d.length
    prof = [(.001,-L/2),(r1*.62,-L/2+r1*.5),(r1*.94,-L/2+r1*1.05),
            ((r1+r2)/2*bulge, 0),(r2*.94, L/2-r2*1.05),(r2*.62, L/2-r2*.5),(.001, L/2)]
    o = lathe(name, prof, material, parent=None, seg=32, uv_rep=(3,2))
    o.location = (a+b)/2
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector((0,0,1)).rotation_difference(d.normalized())
    if parent: o.parent = parent
    return o

def stitch_row(name, a, b, n, material, parent, size=.012):
    a, b = Vector(a), Vector(b)
    for i in range(n):
        p = a.lerp(b, (i+.5)/n)
        box(name, tuple(p), (size*1.8, size*.55, size*.55), material, parent=parent,
            rot=(0, 0, math.atan2(b.y-a.y, b.x-a.x)), bevel=size*.2)

# ============================================================ RESH v6
resh = empty("Resh")
body = empty("Corpo", parent=resh)

# ---- pernas (pivo quadril) ----
for sx, tag in ((-1, "LegR"), (1, "LegL")):
    leg = empty(tag, (sx*.098, 0, .99), parent=resh)
    # calca larga bufante com drapeado: perfil denso + dobras em tubo
    lathe("calca_"+tag,
          [(.001,-.60),(.082,-.585),(.10,-.52),(.093,-.42),(.104,-.30),(.112,-.17),(.115,-.05),(.10,.015),(.001,.035)],
          PANTS, parent=leg, scale_xy=(1,.9))
    for k in range(5):  # dobras verticais onduladas
        a = -.9 + k*.45
        pts = [(math.sin(a)*.105, -math.cos(a)*.095, -.06),
               (math.sin(a+.12)*.112, -math.cos(a+.12)*.10, -.26),
               (math.sin(a-.08)*.10, -math.cos(a-.08)*.09, -.46),
               (math.sin(a)*.088, -math.cos(a)*.08, -.575)]
        tube("dobra_calca_"+tag, pts, .0052, PANTS2, parent=leg)
    torus("barra_"+tag, (0,0,-.565), .086, .026, PANTS2, parent=leg, scale=(1,.9,1))
    for k in range(10):  # franzido da barra
        a = k*2*math.pi/10
        ellipsoid("franzido_"+tag, (math.cos(a)*.088, math.sin(a)*.079, -.565),
                  (.02,.018,.03), PANTS, parent=leg, seg=20)
    # remendo costurado na coxa
    box("remendo_"+tag, (sx*.055,-.088,-.30), (.085,.016,.11), PATCH, parent=leg,
        rot=(.06,0,sx*.1), bevel=.006)
    stitch_row("costura_rem_"+tag, (sx*.055-.038,-.098,-.355), (sx*.055+.038,-.098,-.355),
               6, BLOUSE, leg, .008)
    # chaparreira curta + correia + fivela
    box("chap_"+tag, (sx*.07,-.04,-.20), (.105,.15,.30), LEATHER, parent=leg,
        rot=(.05,0,sx*.06), bevel=.032, subsurf=1)
    torus("cinto_coxa_"+tag, (0,0,-.345), .108, .016, LEATH2, parent=leg, scale=(1,.9,1))
    box("fivela_coxa_"+tag, (sx*.045,-.105,-.345), (.045,.02,.04), BRASS, parent=leg, bevel=.006)
    # bota: cano + espiral de tiras (helice de verdade) + pe modelado
    lathe("cano_"+tag,
          [(.001,-.975),(.076,-.965),(.072,-.86),(.078,-.74),(.084,-.63),(.088,-.575),(.001,-.555)],
          BOOT, parent=leg, scale_xy=(1,.9))
    helix = []
    for i in range(61):
        t = i/60; a = t*math.pi*9 + sx
        helix.append((math.cos(a)*.082, math.sin(a)*.074, -.94 + t*.345))
    tube("tira_espiral_"+tag, helix, .0105, LEATH2, parent=leg, res=3)
    ellipsoid("pe_"+tag, (0,-.055,-.945), (.052,.115,.042), BOOT, parent=leg)
    box("sola_"+tag, (0,-.058,-.985), (.105,.27,.032), LEATH2, parent=leg, bevel=.014)
    box("salto_"+tag, (0,.045,-.975), (.09,.07,.05), LEATH2, parent=leg, bevel=.012)
    torus("correia_bota_"+tag, (0,0,-.60), .088, .013, LEATH2, parent=leg, scale=(1,.9,1))
    box("fivela_bota_"+tag, (sx*.088,-.01,-.60), (.02,.045,.04), BRASS, parent=leg, bevel=.005)

# ---- quadril / espartilho / blusa ----
lathe("quadril", [(.001,.845),(.125,.865),(.148,.94),(.14,1.02),(.001,1.04)],
      PANTS, parent=body, scale_xy=(1.08,.8))
corset_prof = [(.001,.925),(.155,.945),(.148,1.0),(.122,1.10),(.124,1.20),(.146,1.30),(.142,1.375),(.001,1.395)]
lathe("espartilho", corset_prof, CORSET, parent=body, scale_xy=(1.05,.75))
def corset_r(z):
    for (r1,z1),(r2,z2) in zip(corset_prof, corset_prof[1:]):
        if z1 <= z <= z2 and z2 > z1:
            return r1 + (r2-r1)*(z-z1)/(z2-z1)
    return .13
# barbatanas verticais seguindo o perfil (frente, lados, costas)
for k in range(14):
    a = k*2*math.pi/14 + .12
    if abs(math.sin(a)) < .16 and math.cos(a) < 0:  # pula o centro da frente (cadarco)
        continue
    pts = []
    for z in (.955, 1.05, 1.15, 1.25, 1.365):
        r = corset_r(z)
        pts.append((math.sin(a)*r*1.05, -math.cos(a)*r*.75, z))
    tube("barbatana", pts, .0068, LEATH2, parent=body)
torus("debrum_inf", (0,0,.95), .15, .016, LEATH2, parent=body, scale=(1.05,.75,1))
torus("debrum_sup", (0,0,1.372), .14, .015, LEATH2, parent=body, scale=(1.05,.75,1))
# cadarco frontal cruzado sobre painel
box("painel_cadarco", (0,-.104,1.165), (.085,.03,.40), LEATH2, parent=body,
    rot=(.05,0,0), bevel=.012, subsurf=1)
for i in range(7):
    z = .995 + i*.056
    y = -(corset_r(z)*.75 + .012)
    for sx in (-1,1):
        torus("ilhos", (sx*.037, y, z), .0095, .0038, BRASS, parent=body,
              rot=(math.pi/2,0,0), seg=20)
    if i < 6:
        z2 = z + .056; y2 = -(corset_r(z2)*.75 + .014)
        tube("cadarco_x", [(-.037,y-.004,z),(.037,y2-.004,z2)], .0058, BLOUSE2, parent=body)
        tube("cadarco_x", [(.037,y-.004,z),(-.037,y2-.004,z2)], .0058, BLOUSE2, parent=body)
tube("laco1", [(0,-.125,.985),(-.05,-.15,.93),(-.035,-.13,.875)], .006, BLOUSE2, parent=body)
tube("laco2", [(0,-.125,.985),(.05,-.15,.93),(.04,-.135,.87)], .006, BLOUSE2, parent=body)
# ferramentas finas de relojoaria nos passadores
for i in range(5):
    x = -.105 + i*.0525
    if abs(x) < .03: x += .02
    torus("passador", (x,-.118,1.30), .017, .005, LEATH2, parent=body, rot=(math.pi/2,0,0), seg=24)
    cyl("ferramenta", (x,-.124,1.205), .0068, .004, .19, BRASS, parent=body,
        rot=(.10,0,(i-2)*.05), verts=16)
    ellipsoid("cabo_ferr", (x+(i-2)*.01,-.132,1.315), (.0135,.011,.02), COPPER, parent=body, seg=20)
# blusa bufante: busto, gola franzida, dobras
lathe("blusa", [(.001,1.28),(.142,1.30),(.153,1.37),(.146,1.45),(.118,1.52),(.062,1.555),(.001,1.565)],
      BLOUSE, parent=body, scale_xy=(1.08,.73))
for k in range(9):
    a = -.85 + k*.21
    pts = [(math.sin(a)*.145, -math.cos(a)*.104, 1.33),
           (math.sin(a)*.152, -math.cos(a)*.108, 1.42),
           (math.sin(a*.7)*.10, -math.cos(a*.7)*.075, 1.525)]
    tube("dobra_blusa", pts, .006, BLOUSE2, parent=body)
torus("gola", (0,0,1.545), .068, .024, BLOUSE2, parent=body, rot=(.12,0,0), scale=(1.05,.85,1))
for k in range(12):
    a = k*2*math.pi/12
    ellipsoid("rufo_gola", (math.cos(a)*.072, math.sin(a)*.06, 1.552),
              (.018,.016,.02), BLOUSE, parent=body, seg=18)
# pingente de cristal
tube("cordao", [(-.055,-.045,1.545),(-.03,-.095,1.475),(0,-.108,1.452),(.03,-.095,1.475),(.055,-.045,1.545)],
     .004, LEATH2, parent=body)
lathe("pingente", [(.001,-.045),(.016,-.02),(.02,.008),(.01,.032),(.001,.042)],
      CRY_C, parent=body, loc=(0,-.112,1.43), seg=8, flat=True)
# cinto, fivela, bolsinha, cantil
torus("cinto", (0,0,.972), .15, .027, LEATH2, parent=body, scale=(1.06,.78,1))
box("fivela", (0,-.128,.972), (.085,.028,.065), BRASS, parent=body, bevel=.01)
box("fivela_furo", (0,-.14,.972), (.055,.012,.04), LEATH2, parent=body, bevel=.006)
box("bolsinha", (.195,-.045,.865), (.105,.085,.145), LEATHER, parent=body,
    rot=(0,0,-.08), bevel=.03, subsurf=1)
box("bolsinha_tampa", (.195,-.05,.93), (.115,.09,.05), LEATH2, parent=body, bevel=.018)
ellipsoid("botao_bolsinha", (.195,-.098,.905), (.014,.008,.014), BRASS, parent=body, seg=18)
lathe("cantil", [(.001,-.085),(.045,-.08),(.052,-.03),(.048,.04),(.03,.075),(.001,.082)],
      COPPER, parent=body, loc=(-.215,-.015,.845))
cyl("cantil_tampa", (-.215,-.015,.94), .026, .026, .038, BRASS, parent=body, verts=24)
torus("cantil_alca", (-.215,-.015,.97), .033, .0075, LEATH2, parent=body, rot=(0,math.pi/2,0), seg=28)
tube("cantil_correia", [(-.215,-.015,.95),(-.17,-.09,1.06),(-.145,-.105,.99)], .009, LEATH2, parent=body)

# ---- bolsa de viagem com reservatorios ----
bag = empty("Bolsa", (.30,-.01,.89), parent=body)
box("bolsa_corpo", (0,0,0), (.15,.30,.32), LEATHER, parent=bag, rot=(0,0,.03),
    bevel=.045, subsurf=1)
box("bolsa_tampa", (.008,0,.125), (.165,.32,.115), CORSET, parent=bag, bevel=.04, subsurf=1)
stitch_row("costura_bolsa", (.10,-.155,.075), (.10,.155,.075), 12, BLOUSE, bag, .009)
for sy in (-1,1):
    box("bolsa_correia", (.088,sy*.09,.02), (.028,.05,.30), LEATH2, parent=bag, bevel=.01)
    torus("bolsa_fivela", (.105,sy*.09,.055), .032, .009, BRASS, parent=bag,
          rot=(0,math.pi/2,0), seg=28, scale=(1,1,1.25))
    cyl("reservatorio", (0,sy*.21,0), .037, .037, .26, GLASS, parent=bag, verts=36)
    lathe("cristal_bolsa", [(.001,-.10),(.026,-.055),(.031,0),(.024,.06),(.001,.105)],
          CRY_C if sy < 0 else CRY_A, parent=bag, loc=(0,sy*.21,-.01), seg=8, flat=True)
    for cz in (-.148,.148):
        lathe("tampa_reserv", [(.001,-.028),(.052,-.024),(.058,0),(.052,.024),(.001,.028)],
              BRASS, parent=bag, loc=(0,sy*.21,cz))
        torus("anel_reserv", (0,sy*.21,cz*1.14), .037, .0085, COPPER, parent=bag, seg=36)
    tube("tuboU_bolsa", [(0,sy*.21,.185),(0,sy*.155,.25),(0,sy*.07,.225)], .0125, COPPER, parent=bag)
    tube("tuboU_bolsa2", [(0,sy*.21,-.185),(0,sy*.155,-.24),(0,sy*.075,-.185)], .011, COPPER, parent=bag)
tube("alca_bolsa", [(.29,-.07,1.04),(.13,-.165,1.24),(-.08,-.145,1.42),(-.185,-.03,1.485),
                    (-.16,.10,1.42),(-.02,.145,1.22),(.16,.12,1.05),(.29,.05,.99)],
     .015, LEATHER, parent=body)

# ---- bracos ----
for sx, tag in ((-1, "ArmR"), (1, "ArmL")):
    arm = empty(tag, (sx*.20, 0, 1.465), parent=resh)
    arm.rotation_euler = (0, 0, sx*.12)
    # manga bufante afunilada (lathe ao longo do braco) + dobras
    lathe("manga_"+tag,
          [(.001,-.265),(.044,-.255),(.052,-.20),(.066,-.115),(.068,-.045),(.052,.012),(.001,.032)],
          BLOUSE, parent=arm, loc=(sx*.032,-.003,0), scale_xy=(1,.92))
    for k in range(3):
        torus("dobra_manga_"+tag, (sx*(.018+k*.010),-.002,-.09-k*.06), .058-k*.006, .0075,
              BLOUSE2, parent=arm, rot=(0,sx*.16,0), seg=36)
    torus("punho_"+tag, (sx*.048,-.006,-.262), .05, .019, BLOUSE2, parent=arm, seg=36)
    for k in range(8):
        a = k*2*math.pi/8
        ellipsoid("franz_punho_"+tag, (sx*.048+math.cos(a)*.05, -.006+math.sin(a)*.05, -.262),
                  (.014,.014,.017), BLOUSE, parent=arm, seg=16)
    capsule_between("antebraco_"+tag, (sx*.05,-.006,-.26), (sx*.058,-.014,-.495),
                    .042, .033, SKIN, parent=arm, bulge=1.06)
    # luva sem dedos + mao com dedos articulados
    capsule_between("luva_"+tag, (sx*.055,-.01,-.44), (sx*.06,-.016,-.545), .046, .042,
                    LEATHER, parent=arm, bulge=1.05)
    torus("luva_borda_"+tag, (sx*.055,-.01,-.445), .045, .008, LEATH2, parent=arm, seg=32)
    ellipsoid("palma_"+tag, (sx*.062,-.018,-.575), (.04,.032,.052), SKIN, parent=arm)
    for i in range(4):
        fx = sx*.062 + (i-1.5)*.0175
        fl = .062 - abs(i-1.5)*.008
        capsule_between("dedo_"+tag, (fx,-.02,-.615), (fx,-.026,-.615-fl*.55), .0105, .0095,
                        SKIN, parent=arm)
        capsule_between("dedo2_"+tag, (fx,-.026,-.615-fl*.55), (fx,-.038,-.615-fl), .009, .0075,
                        SKIN, parent=arm)
        ellipsoid("unha_"+tag, (fx,-.033,-.618-fl), (.007,.004,.01), WHITE, parent=arm, seg=14)
    capsule_between("polegar_"+tag, (sx*.032,-.035,-.555), (sx*.018,-.058,-.625), .014, .011,
                    SKIN, parent=arm)
    # engrenagenzinha de ajuste da manga
    g = empty("eng_manga_"+tag, (sx*.105,-.02,-.135), parent=arm)
    torus("eng_manga_anel", (0,0,0), .037, .011, BRASS, parent=g, rot=(0,math.pi/2,0), seg=32)
    for i in range(8):
        a = i*math.pi/4
        box("eng_manga_dente", (0,math.cos(a)*.047,math.sin(a)*.047), (.016,.02,.02),
            BRASS, parent=g, rot=(a,0,0), bevel=.004)
    cyl("eng_manga_eixo", (0,0,0), .012, .012, .05, COPPER, parent=g, rot=(0,math.pi/2,0), verts=18)

# ---- cabeca / rosto ----
head = empty("Cabeca", (0,0,1.545), parent=resh)
capsule_between("pescoco", (0,.005,-.03), (0,0,.075), .047, .043, SKIN, parent=head)
ellipsoid("cranio", (0,.012,.175), (.104,.108,.128), SKIN, parent=head, seg=48)
ellipsoid("rosto", (0,-.028,.135), (.092,.09,.105), SKIN, parent=head, seg=48)
ellipsoid("queixo", (0,-.048,.045), (.052,.055,.045), SKIN, parent=head, seg=36)
for sx in (-1,1):
    ellipsoid("mandibula", (sx*.055,-.02,.075), (.04,.045,.05), SKIN, parent=head, seg=32)
    ellipsoid("orelha", (sx*.102,.005,.145), (.018,.026,.038), SKIN, parent=head, seg=28)
    ellipsoid("orelha_int", (sx*.112,-.002,.145), (.008,.016,.024), CHEEK, parent=head, seg=20)
    ellipsoid("bochecha", (sx*.062,-.084,.098), (.024,.010,.018), CHEEK, parent=head, seg=28)
    # olho: branco, iris, pupila, brilho, palpebra, cilios, sobrancelha
    ellipsoid("olho_branco", (sx*.042,-.097,.168), (.029,.016,.023), WHITE, parent=head, seg=36)
    ellipsoid("iris", (sx*.042,-.111,.168), (.016,.008,.016), EYE, parent=head, seg=28)
    ellipsoid("pupila", (sx*.042,-.115,.168), (.006,.004,.006), DARK, parent=head, seg=18)
    ellipsoid("brilho_olho", (sx*.037,-.117,.178), (.0045,.003,.0045), WHITE, parent=head, seg=12)
    tube("palpebra", [(sx*.018,-.102,.182),(sx*.042,-.11,.19),(sx*.066,-.1,.18)],
         .0055, SKIN, parent=head)
    tube("cilios", [(sx*.02,-.104,.178),(sx*.043,-.113,.186),(sx*.068,-.102,.176)],
         .0042, DARK, parent=head)
    for k in range(4):
        cx = sx*(.026+k*.013)
        tube("cilio", [(cx,-.108,.183),(cx+sx*.004,-.116,.192)], .0022, DARK, parent=head)
    tube("sobrancelha", [(sx*.016,-.1,.208),(sx*.045,-.108,.22),(sx*.074,-.098,.205)],
         .0068, HAIR, parent=head)
    # sardas
    for k in range(7):
        fx = sx*(.02+k*.009); fz = .118 - (k % 3)*.009
        ellipsoid("sarda", (fx,-.104+abs(fx)*.28,fz), (.0032,.0018,.0032), CHEEK,
                  parent=head, seg=10)
ellipsoid("nariz_ponte", (0,-.104,.145), (.013,.02,.032), SKIN, parent=head, seg=28)
ellipsoid("nariz_ponta", (0,-.116,.122), (.015,.014,.014), SKIN, parent=head, seg=24)
for sx in (-1,1):
    ellipsoid("narina", (sx*.011,-.11,.112), (.007,.006,.006), CHEEK, parent=head, seg=14)
ellipsoid("labio_sup", (0,-.097,.077), (.021,.009,.007), LIP, parent=head, seg=28)
ellipsoid("labio_inf", (0,-.095,.066), (.018,.009,.008), LIP, parent=head, seg=28)
tube("boca_linha", [(-.03,-.1,.072),(-.01,-.106,.068),(.012,-.106,.068),(.032,-.098,.074)],
     .0035, DARK, parent=head)

# ---- cabelo: calota, cachos em tubo, coque espiral, mechinhas ----
ellipsoid("cabelo_calota", (0,.038,.215), (.116,.118,.128), HAIR, parent=head, seg=48)
ellipsoid("cabelo_topo", (0,.016,.264), (.102,.102,.08), HAIR2, parent=head, seg=44)
for i in range(13):  # cachos da franja, repartidos e com comprimentos variados
    a = -1.3 + i*.217
    cx, cy = math.sin(a)*.102, -math.cos(a)*.094+.014
    drop = .205 + .028*abs(math.sin(i*1.7)) + (0.02 if abs(a) > .9 else 0)
    pts = [(cx*.82,cy+.03,.292),(cx,cy,.252),(cx+math.sin(a)*.014,cy-.012,drop)]
    tube("cacho_franja", pts, .0138, HAIR if i % 2 else HAIR2, parent=head)
for sx in (-1,1):  # laterais descendo ate a orelha
    for k in range(3):
        pts = [(sx*(.1-k*.012), -.03+k*.045, .27),
               (sx*(.122-k*.01), -.028+k*.045, .19),
               (sx*(.116-k*.008), -.02+k*.042, .115)]
        tube("cacho_lateral", pts, .017, HAIR2 if k % 2 else HAIR, parent=head)
bun = (0,.052,.352)
ellipsoid("coque_base", bun, (.104,.098,.072), HAIR, parent=head, seg=44)
for ring in range(3):  # espirais de cacho enrolando o coque
    pts = []
    for i in range(25):
        t = i/24; a = t*math.pi*4.4 + ring*2.1
        rr = .088 - ring*.02
        pts.append((bun[0]+math.cos(a)*rr, bun[1]+math.sin(a)*rr*.92,
                    bun[2]+math.sin(t*math.pi)*(0.05-ring*.012)-ring*.028))
    tube("coque_espiral", pts, .019-ring*.003, HAIR2 if ring % 2 else HAIR, parent=head, res=3)
for sx in (-1,1):  # 2 mechinhas soltas onduladas
    pts = [(sx*.108,-.035,.26),(sx*.136,-.05,.16),(sx*.126,-.04,.05),(sx*.14,-.03,-.055)]
    tube("mecha", pts, .0135, HAIR, parent=head)
    pts2 = [(sx*.12,.005,.225),(sx*.148,0,.115),(sx*.142,.008,.005)]
    tube("mecha2", pts2, .0105, HAIR2, parent=head)
    ellipsoid("mecha_ponta", (sx*.14,-.03,-.06), (.013,.013,.02), HAIR2, parent=head, seg=18)
# presilha de engrenagem no coque
torus("presilha", (-.07,-.045,.40), .03, .009, BRASS, parent=head, rot=(.5,.4,0), seg=32)
for i in range(8):
    a = i*math.pi/4
    box("presilha_dente", (-.07+math.cos(a)*.038,-.052,.40+math.sin(a)*.038),
        (.014,.014,.014), BRASS, parent=head, rot=(0,0,a), bevel=.003)

# ---- diadema com 3 lentes recolhidas acima da orelha direita (-X) ----
torus("diadema", (0,.008,.262), .117, .0125, LEATH2, parent=head, rot=(-.16,0,0), seg=52,
      scale=(1,1.02,1))
box("diadema_placa", (-.112,-.01,.275), (.03,.085,.055), BRASS, parent=head,
    rot=(0,0,.15), bevel=.008)
for i,(lx,ly,lz,lr) in enumerate(((-.168,-.035,.355,.052),(-.19,.025,.272,.042),(-.176,.075,.20,.032))):
    torus("lente_anel", (lx,ly,lz), lr, .0105, BRASS, parent=head,
          rot=(0,math.pi/2.25,.28), seg=40)
    cyl("lente_vidro", (lx,ly,lz), lr*.9, lr*.9, .005, GLASS, parent=head,
        rot=(0,math.pi/2.25,0), verts=36)
    tube("lente_braco", [(-.115,-.005,.26),((lx-.115)/2-.06,ly*.6,(lz+.26)/2),(lx,ly,lz)],
         .0075, BRASS, parent=head)
    ellipsoid("lente_junta", (lx,ly,lz+lr), (.013,.013,.013), COPPER, parent=head, seg=18)
    torus("lente_engrenagem", (lx+.012,ly,lz+lr), .016, .0055, COPPER, parent=head,
          rot=(0,math.pi/2,0), seg=24)

# ---- render de conferencia ----
def setup_render(cam_loc, cam_rot, path, res=(760,1000)):
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'; scene.cycles.samples = 28; scene.cycles.device = 'CPU'
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = res
    scene.render.filepath = path
    world = bpy.data.worlds['World']; world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (.94,.86,.73,1)
    world.node_tree.nodes['Background'].inputs[1].default_value = .85
    cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
    bpy.context.collection.objects.link(cam); cam.location = cam_loc; cam.rotation_euler = cam_rot
    scene.camera = cam
    sun = bpy.data.objects.new("Sol", bpy.data.lights.new("Sol", 'SUN'))
    bpy.context.collection.objects.link(sun)
    sun.rotation_euler = (math.radians(52), 0, math.radians(-32)); sun.data.energy = 3.4
    fill = bpy.data.objects.new("Fill", bpy.data.lights.new("Fill", 'SUN'))
    bpy.context.collection.objects.link(fill)
    fill.rotation_euler = (math.radians(70), 0, math.radians(140)); fill.data.energy = 1.1
    bpy.ops.render.render(write_still=True)
    for o in (cam, sun, fill): bpy.data.objects.remove(o)

setup_render((1.35,-3.1,1.32), (math.radians(84),0,math.radians(24)),
             os.path.join(OUT, "resh_v6_render.png"))
setup_render((0,-4.3,1.05), (math.radians(88),0,0),
             os.path.join(OUT, "resh_v6_frente.png"))
setup_render((1.5,3.0,1.4), (math.radians(82),0,math.radians(155)),
             os.path.join(OUT, "resh_v6_costas.png"))

# ---- juntar estaticos por pai+material (mantem pivos) ----
def join_static(root):
    groups = {}
    def walk(o):
        for c in list(o.children):
            if c.type == 'MESH':
                key = (o.name, c.data.materials[0].name if c.data.materials else '')
                groups.setdefault(key, []).append(c)
            walk(c)
    walk(root)
    for key, objs in groups.items():
        if len(objs) < 2: continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.join()
        objs[0].name = key[0]+"_"+key[1]
join_static(resh)

bpy.ops.object.select_all(action='DESELECT')
def sel(o):
    o.select_set(True)
    for c in o.children: sel(c)
sel(resh); bpy.context.view_layer.objects.active = resh
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "resh.glb"), export_format='GLB',
                          use_selection=True, export_apply=True, export_yup=True,
                          export_image_format='JPEG', export_image_quality=78)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "reshard.blend"))
tris = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH')
print("RESH_V6 objetos", len(bpy.data.objects), "poligonos", tris,
      "glb", os.path.getsize(os.path.join(OUT, "resh.glb")))
