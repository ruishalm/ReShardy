import os
import math
import bpy
import bmesh
from mathutils import Vector, Matrix

OUT_GLB = r"C:\github\Reshardy\prototype\assets\workbench_kit.glb"
OUT_BLEND = r"C:\github\Reshardy\prototype\assets\workbench_kit.blend"
RENDER_DIR = r"C:\github\Reshardy\renders"
os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)
os.makedirs(RENDER_DIR, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, metallic=0.75, roughness=0.38, alpha=1.0):
    m = bpy.data.materials.new(name)
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        if "Transmission Weight" in bsdf.inputs:
            bsdf.inputs["Transmission Weight"].default_value = 0.75
        m.surface_render_method = "BLENDED"
    return m


mat_bronze = make_mat("Mat_Bronze_Cap", (0.58, 0.37, 0.18), metallic=0.82, roughness=0.36)
mat_brass = make_mat("Mat_Brass_Tube", (0.72, 0.50, 0.20), metallic=0.85, roughness=0.30)
mat_dark_brass = make_mat("Mat_Dark_Brass", (0.36, 0.22, 0.11), metallic=0.80, roughness=0.42)
mat_steel = make_mat("Mat_Steel_Trim", (0.50, 0.55, 0.58), metallic=0.88, roughness=0.28)
mat_gear_gold = make_mat("Mat_Gear_Gold", (0.82, 0.62, 0.22), metallic=0.88, roughness=0.26)
mat_glass = make_mat("Mat_Glass", (0.86, 0.95, 0.96), metallic=0.0, roughness=0.08, alpha=0.28)
mat_paste = make_mat("Mat_Paste", (0.24, 0.48, 0.28), metallic=0.0, roughness=0.65)
mat_dial_face = make_mat("Mat_Dial_Face", (0.95, 0.91, 0.80), metallic=0.0, roughness=0.55)
mat_dial_needle = make_mat("Mat_Dial_Needle", (0.68, 0.16, 0.12), metallic=0.2, roughness=0.40)


def create_lathe_object(name, profile_rz, mat, segs=48, loc=(0, 0, 0)):
    """Revolve (r, z) profile around Z axis in Blender, then rotate -90 deg X so Y is up (glTF Y-up)."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts = [bm.verts.new((r, 0.0, z)) for r, z in profile_rz]
    edges = [bm.edges.new((verts[i], verts[i + 1])) for i in range(len(verts) - 1)]
    bmesh.ops.spin(
        bm,
        geom=verts + edges,
        cent=(0, 0, 0),
        axis=(0, 0, 1),
        angle=math.tau,
        steps=segs,
    )
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    obj.location = loc
    bpy.context.scene.collection.objects.link(obj)
    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


def add_rivet_ring(parent_name, radius, z_height, count, mat, rivet_r=0.012):
    bm = bmesh.new()
    for i in range(count):
        a = (i / count) * math.tau
        mat_t = Matrix.Translation((math.cos(a) * radius, math.sin(a) * radius, z_height))
        bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=6, radius=rivet_r, matrix=mat_t)
    mesh = bpy.data.meshes.new(parent_name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(parent_name, mesh)
    obj.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(obj)
    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


def create_spoked_gear(name, teeth, mat, pitch=0.0046, thickness=0.036):
    """Create a watchmaker spoked gear in XY plane (Z-up in Blender, Y-up after glTF export)."""
    pitch_r = teeth * pitch
    outer_r = pitch_r + 0.006
    root_r = max(0.018, pitch_r - 0.007)
    inner_rim_r = max(0.012, root_r * 0.72)
    hub_r = max(0.008, root_r * 0.34)

    bm = bmesh.new()
    half_t = thickness * 0.5

    # Build outer ring + teeth cleanly
    segs = teeth * 4
    ring_top_out = []
    ring_top_in = []
    ring_bot_out = []
    ring_bot_in = []
    for i in range(segs):
        a = (i / segs) * math.tau
        phase = i % 4
        r_out = outer_r if phase in (1, 2) else root_r
        ring_top_out.append(bm.verts.new((math.cos(a) * r_out, math.sin(a) * r_out, half_t)))
        ring_bot_out.append(bm.verts.new((math.cos(a) * r_out, math.sin(a) * r_out, -half_t)))
        ring_top_in.append(bm.verts.new((math.cos(a) * inner_rim_r, math.sin(a) * inner_rim_r, half_t)))
        ring_bot_in.append(bm.verts.new((math.cos(a) * inner_rim_r, math.sin(a) * inner_rim_r, -half_t)))

    for i in range(segs):
        j = (i + 1) % segs
        bm.faces.new((ring_top_in[i], ring_top_out[i], ring_top_out[j], ring_top_in[j]))
        bm.faces.new((ring_bot_in[j], ring_bot_out[j], ring_bot_out[i], ring_bot_in[i]))
        bm.faces.new((ring_top_out[i], ring_bot_out[i], ring_bot_out[j], ring_top_out[j]))
        bm.faces.new((ring_top_in[j], ring_bot_in[j], ring_bot_in[i], ring_top_in[i]))

    # Central hub
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=18,
        radius1=hub_r, radius2=hub_r, depth=thickness * 1.15
    )

    # Spokes (4 spokes for 8/12/16, 6 spokes for 24)
    num_spokes = 6 if teeth >= 20 else 4
    spoke_len = inner_rim_r - hub_r + 0.004
    spoke_w = max(0.006, hub_r * 0.42)
    for s in range(num_spokes):
        sa = (s / num_spokes) * math.tau
        rot = Matrix.Rotation(sa, 4, "Z")
        trans = Matrix.Translation((math.cos(sa) * (hub_r + spoke_len * 0.45), math.sin(sa) * (hub_r + spoke_len * 0.45), 0))
        bmesh.ops.create_cube(bm, size=1.0, matrix=trans @ rot @ Matrix.Diagonal((spoke_len, spoke_w, thickness * 0.78, 1.0)))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def create_curve_tube(name, points, radius, mat):
    curve_data = bpy.data.curves.new(name, type="CURVE")
    curve_data.dimensions = "3D"
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = 5
    spline = curve_data.splines.new("NURBS")
    spline.points.add(len(points) - 1)
    for i, p in enumerate(points):
        spline.points[i].co = (p[0], p[1], p[2], 1.0)
    spline.use_endpoint_u = True
    obj = bpy.data.objects.new(name, curve_data)
    obj.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(obj)
    # Convert to mesh for clean glTF export
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj.select_set(False)
    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


def build_all():
    # NOTE: Build in Blender Z-up, centered at origin (0,0,0) = center of glass cylinder!
    # 1. Turned Bronze Top Cap (Z = 0.62 .. 0.78)
    top_profile = [
        (0.00, 0.62), (0.43, 0.62), (0.45, 0.64), (0.49, 0.64),
        (0.51, 0.66), (0.51, 0.74), (0.49, 0.76), (0.45, 0.77),
        (0.42, 0.78), (0.00, 0.78),
    ]
    create_lathe_object("Cap_Top", top_profile, mat_bronze, segs=48)
    add_rivet_ring("Rivets_Top", 0.475, 0.762, 20, mat_brass, 0.011)

    # 2. Turned Bronze Bottom Cap (Z = -0.78 .. -0.62)
    bot_profile = [
        (0.00, -0.78), (0.47, -0.78), (0.50, -0.76), (0.50, -0.66),
        (0.47, -0.64), (0.43, -0.62), (0.00, -0.62),
    ]
    create_lathe_object("Cap_Bottom", bot_profile, mat_bronze, segs=48)
    add_rivet_ring("Rivets_Bottom", 0.475, -0.645, 20, mat_brass, 0.011)

    # 3. Glass Cylinder & Inner Paste Core
    glass_prof = [(0.39, -0.62), (0.42, -0.62), (0.42, 0.62), (0.39, 0.62)]
    create_lathe_object("Glass_Body", glass_prof, mat_glass, segs=48)
    paste_prof = [(0.0, -0.59), (0.36, -0.59), (0.36, 0.57), (0.34, 0.59), (0.0, 0.59)]
    create_lathe_object("Paste_Core", paste_prof, mat_paste, segs=36)

    # 4. External Curved U-Tube (on -Y front in Blender, which becomes +Z front in Three.js!)
    # Wait: in Blender Z-up -> glTF Y-up, Blender (X, -Y, Z) maps to glTF (X, Z, +Y)!
    # So front in Three.js (+Z) corresponds to -Y in Blender!
    u_pts = [
        (-0.16, -0.38, 0.67),
        (-0.16, -0.52, 0.67),
        (-0.16, -0.53, 0.45),
        (-0.16, -0.53, 0.10),
        (-0.13, -0.53, -0.14),
        (0.00, -0.53, -0.20),
        (0.13, -0.53, -0.14),
        (0.16, -0.53, 0.10),
        (0.16, -0.53, 0.45),
        (0.16, -0.52, 0.67),
        (0.16, -0.38, 0.67),
    ]
    create_curve_tube("UTube_Pipe", u_pts, 0.026, mat_brass)

    # Hexagonal brass nuts at top elbows + turned cup at bottom of U
    for sx in (-0.16, 0.16):
        create_lathe_object("UTube_Nut_" + ("L" if sx < 0 else "R"), [
            (0.025, -0.025), (0.045, -0.025), (0.045, 0.025), (0.025, 0.025)
        ], mat_dark_brass, segs=6, loc=(sx, -0.45, 0.67))
    create_lathe_object("UTube_Cup", [
        (0.0, -0.22), (0.042, -0.22), (0.062, -0.17), (0.066, -0.13), (0.048, -0.13), (0.048, -0.16), (0.0, -0.16)
    ], mat_dark_brass, segs=24, loc=(0.0, -0.53, 0.0))

    # 5. Turned Ampoule Bulbs (4 distinct silhouettes!) at origin so Three.js can instance/slot them
    bulb_profiles = {
        "Bulb_Fino": [
            (0.0, 0.0), (0.048, 0.0), (0.048, 0.03), (0.038, 0.04),
            (0.038, 0.20), (0.028, 0.24), (0.015, 0.29), (0.0, 0.30)
        ],
        "Bulb_Medio": [
            (0.0, 0.0), (0.052, 0.0), (0.052, 0.03), (0.046, 0.04),
            (0.046, 0.19), (0.052, 0.22), (0.038, 0.25), (0.0, 0.26)
        ],
        "Bulb_Largo": [
            (0.0, 0.0), (0.056, 0.0), (0.056, 0.03), (0.062, 0.05),
            (0.062, 0.18), (0.068, 0.20), (0.045, 0.23), (0.0, 0.24)
        ],
        "Bulb_Valvula": [
            (0.0, 0.0), (0.052, 0.0), (0.052, 0.03), (0.046, 0.04),
            (0.046, 0.19), (0.022, 0.21), (0.022, 0.25), (0.058, 0.26), (0.058, 0.28), (0.0, 0.28)
        ],
    }
    for bname, prof in bulb_profiles.items():
        b = create_lathe_object(bname, prof, mat_glass, segs=24, loc=(1.2, 0.0, 0.0))

    # 6. Spoked Watchmaker Gears (8, 12, 16, 24 teeth) parked aside for Three.js library
    for idx, t in enumerate([8, 12, 16, 24]):
        g = create_spoked_gear(f"Gear_{t}", t, mat_gear_gold)
        g.location = (1.6 + idx * 0.28, 0.0, 0.0)

    # 7. Curved Brass Tweezers
    for side, sname in ((-1, "Tweezer_L"), (1, "Tweezer_R")):
        pts = [
            (side * 0.015, 0.0, -0.45),
            (side * 0.038, 0.0, -0.22),
            (side * 0.042, 0.0, -0.04),
            (side * 0.026, 0.0, 0.02),
        ]
        t_obj = create_curve_tube(sname, pts, 0.008, mat_brass)
        t_obj.location = (1.2, -0.6, 0.0)

    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
    bpy.ops.export_scene.gltf(filepath=OUT_GLB, export_format="GLB", export_apply=True)
    print(f"[EXPORTED] {OUT_GLB}")

    # Render preview of Cylinder Assembly
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("W"); scene.world = w
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.94, 0.91, 0.85, 1)
    w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.75
    sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
    sun.data.energy = 2.6; sun.rotation_euler = (math.radians(52), math.radians(-18), math.radians(28))
    scene.collection.objects.link(sun)
    cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
    cam.data.lens = 50; scene.collection.objects.link(cam); scene.camera = cam

    for fn, p, t in [("kit_3q.png", (1.2, -2.4, 1.3), (0.0, 0.0, 0.05)), ("kit_gears.png", (2.0, -0.6, 1.1), (2.0, 0.0, 0.0))]:
        cam.location = Vector(p)
        cam.rotation_euler = (Vector(t) - cam.location).to_track_quat("-Z", "Y").to_euler()
        scene.render.resolution_x = 768
        scene.render.resolution_y = 768
        scene.render.filepath = os.path.join(RENDER_DIR, fn)
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    build_all()
