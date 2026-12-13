"""True Quirks - Blender EEVEE test scene: Minecraft Ghast hook (Mon 14 Dec, myth #12).

Frame 1 of the video (from WEEK_14-18_DEC_SCRIPTS.md):
  dark red Nether, a giant white Ghast screams straight at the camera, a fireball shoots past.
This file builds only that 1-second shot (30 frames), so we can compare Blender with the Remotion engine.

Run it (Blender 4.2 or newer, made for a GTX 1650 4 GB):
  double-click truequirks/blender/run_ghast_test.bat         -> stills (frames 1, 8, 14)
  run_ghast_test.bat anim                                    -> all 30 frames + mp4 (needs ffmpeg)
  or open Blender > Scripting tab > Open this file > Run Script  -> builds the scene to look around in.
Output: truequirks/videos/ghast/blender_test/ (pngs/mp4 are not saved in git).
"""
import bpy, bmesh, math, os, random, shutil, subprocess, sys

FPS, FRAMES = 30, 30
RNG = random.Random(14)  # same scene every run

# ---------------------------------------------------------------- helpers
def sset(obj, attr, val):
    """Set a setting if this Blender version has it (settings move between versions)."""
    try:
        setattr(obj, attr, val)
        return True
    except Exception:
        return False

def sinput(node, names, val):
    for n in names:
        if n in node.inputs:
            node.inputs[n].default_value = val
            return

def key(obj, path, frame, val, idx=-1):
    if idx >= 0:
        getattr(obj, path)[idx] = val
    else:
        setattr(obj, path, val)
    obj.keyframe_insert(path, index=idx, frame=frame)

def linear(idblock):
    ad = idblock.animation_data
    if not ad or not ad.action:
        return
    try:
        curves = ad.action.fcurves
    except AttributeError:  # Blender 5 layered actions
        curves = [fc for l in ad.action.layers for s in l.strips for cb in s.channelbags for fc in cb.fcurves]
    for fc in curves:
        for kp in fc.keyframe_points:
            kp.interpolation = 'LINEAR'

# ---------------------------------------------------------------- pixel textures (16x16, Minecraft style)
def pix_image(name, rows, palette):
    img = bpy.data.images.new(name, 16, 16, alpha=False)
    px = []
    for r in reversed(rows):  # Blender images start bottom-left
        for ch in r:
            c = palette[ch]
            px += [c[0], c[1], c[2], 1.0]
    img.pixels = px
    img.pack()
    return img

def noise_rows(chars, weights):
    return ["".join(RNG.choices(chars, weights)[0] for _ in range(16)) for _ in range(16)]

PAL = {
    'W': (0.95, 0.95, 0.95), 'w': (0.84, 0.84, 0.86), 'k': (0.07, 0.05, 0.05), 'g': (0.42, 0.42, 0.46),
    'r': (0.80, 0.06, 0.04), 'R': (0.45, 0.02, 0.02),
    'n': (0.80, 0.12, 0.08), 'N': (0.62, 0.05, 0.06), 'm': (0.95, 0.28, 0.15), 'M': (0.48, 0.02, 0.05),
    'y': (1.0, 0.85, 0.45), 'Y': (0.95, 0.65, 0.25), 'o': (0.75, 0.45, 0.15),
    'f': (1.0, 0.95, 0.5), 'F': (1.0, 0.55, 0.05), 'h': (0.9, 0.2, 0.02),
    'p': (0.08, 0.04, 0.12), 'P': (0.15, 0.08, 0.22), 'q': (0.04, 0.02, 0.06),
    's': (0.45, 0.10, 0.20), 'S': (0.32, 0.06, 0.16), 'x': (0.70, 0.05, 0.05), 'X': (0.50, 0.02, 0.03),
}

GHAST_CLOSED = [  # calm face: closed eyes with tear lines (end frame = frame 1)
    "WWWWWWWWWWWWWWWW", "WWwWWWWWWWWWwWWW", "WWWWWWWWWWWWWWWW", "WWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWW", "WWWWWWWWWWWWWWWW", "WWgggWWWWWWgggWW", "WWWgWWWWWWWWgWWW",
    "WWWgWWWWWWWWgWWW", "WWWgWWWWwWWWgWWW", "WWWWWWWWWWWWWWWW", "WWWWWWkkkkWWWWWW",
    "WWWWWWkkkkWWWWWW", "WWWWWWWWWWWWWWWW", "WwWWWWWWWWWWWWwW", "WWWWWWWWWWWWWWWW"]
GHAST_SCREAM = [  # scream face: open eyes with red glow, big mouth
    "WWWWWWWWWWWWWWWW", "WWwWWWWWWWWWwWWW", "WWWWWWWWWWWWWWWW", "WWWWWWWWWWWWWWWW",
    "WkkkkWWWWWWkkkkW", "WkrrkWWWWWWkrrkW", "WkkkkWWWWWWkkkkW", "WWgWWWWWWWWWWgWW",
    "WWgWWWWWWWWWWgWW", "WWWWkkkkkkkkWWWW", "WWWWkRRRRRRkWWWW", "WWWWkRrrrrRkWWWW",
    "WWWWkRRRRRRkWWWW", "WWWWkkkkkkkkWWWW", "WwWWWWWWWWWWWWwW", "WWWWWWWWWWWWWWWW"]

# ---------------------------------------------------------------- materials
def mat_pixel(name, img, rough=0.85, emit=0.0, img_b=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    t = nt.nodes.new("ShaderNodeTexImage"); t.image = img; t.interpolation = 'Closest'
    col = t.outputs["Color"]
    if img_b:  # mix closed/open face, factor is animated
        t2 = nt.nodes.new("ShaderNodeTexImage"); t2.image = img_b; t2.interpolation = 'Closest'
        mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = 'RGBA'; mix.name = "FaceMix"
        ins = [s for s in mix.inputs if s.type == 'RGBA' and s.enabled]
        nt.links.new(col, ins[0]); nt.links.new(t2.outputs["Color"], ins[1])
        col = [s for s in mix.outputs if s.type == 'RGBA' and s.enabled][0]
    nt.links.new(col, bsdf.inputs["Base Color"])
    sinput(bsdf, ["Roughness"], rough)
    if emit:
        nt.links.new(col, bsdf.inputs["Emission Color"] if "Emission Color" in bsdf.inputs else bsdf.inputs["Emission"])
        sinput(bsdf, ["Emission Strength"], emit)
    return m

def mat_emit(name, color, strength, img=None, noise_w=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes.get("Principled BSDF"))
    out = nt.nodes.get("Material Output")
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = strength
    em.inputs["Color"].default_value = (*color, 1)
    if img:
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = img; t.interpolation = 'Closest'
        nt.links.new(t.outputs["Color"], em.inputs["Color"])
    elif noise_w:  # moving lava / portal swirl
        tc = nt.nodes.new("ShaderNodeTexCoord")
        nz = nt.nodes.new("ShaderNodeTexNoise"); nz.name = "Flow"
        sset(nz, "noise_dimensions", '4D')
        nz.inputs["Scale"].default_value = 0.35
        sinput(nz, ["Detail"], 4.0)
        nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        cr = ramp.color_ramp
        cr.interpolation = 'CONSTANT'  # blocky bands, Minecraft feel
        cr.elements[0].position = 0.0; cr.elements[0].color = (*[c * 0.55 for c in color], 1)
        cr.elements[1].position = 0.5; cr.elements[1].color = (*color, 1)
        e = cr.elements.new(0.62); e.color = (1.0, 0.92, 0.55, 1)
        nt.links.new(nz.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return m

# ---------------------------------------------------------------- voxel mesh builder
# cube corner i: x = i&1, y = (i>>1)&1, z = (i>>2)&1 ; faces wound outward, UV upright when seen from outside
FACES = [('-Y', (0, 1, 5, 4), (0, 2)), ('+Y', (3, 2, 6, 7), (0, 2)), ('-X', (2, 0, 4, 6), (1, 2)),
         ('+X', (1, 3, 7, 5), (1, 2)), ('+Z', (4, 5, 7, 6), (0, 1)), ('-Z', (2, 3, 1, 0), (0, 1))]

def boxes_object(name, boxes, mats, loc=(0, 0, 0), parent=None):
    """boxes: (min xyz, max xyz, mat index, uv 'tile' or 'fit', {face: mat index} overrides)."""
    verts, faces, uvs, mids = [], [], [], []
    for mn, mx, mi, uvm, over in boxes:
        base = len(verts)
        size = [mx[a] - mn[a] for a in range(3)]
        for i in range(8):
            verts.append((mx[0] if i & 1 else mn[0], mx[1] if i & 2 else mn[1], mx[2] if i & 4 else mn[2]))
        for fname, idx, (ua, va) in FACES:
            faces.append(tuple(base + j for j in idx))
            su, sv = (1, 1) if uvm == 'fit' else (size[ua], size[va])
            uvs += [0, 0, su, 0, su, sv, 0, sv]
            mids.append(over.get(fname, mi) if over else mi)
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    me.uv_layers.new(name="UVMap").data.foreach_set("uv", uvs)
    me.polygons.foreach_set("material_index", mids)
    for m in mats:
        me.materials.append(m)
    ob = bpy.data.objects.new(name, me)
    ob.location = loc
    if parent:
        ob.parent = parent
    bpy.context.collection.objects.link(ob)
    return ob

def box(cx, cy, z0, z1, w=1.0, d=1.0, mi=0, uvm='tile', over=None):
    return ((cx - w / 2, cy - d / 2, z0), (cx + w / 2, cy + d / 2, z1), mi, uvm, over)

# ---------------------------------------------------------------- scene
def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = 1, FRAMES
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, 100
    if not sset(sc.render, "engine", 'BLENDER_EEVEE_NEXT'):
        sc.render.engine = 'BLENDER_EEVEE'
    ee = sc.eevee
    sset(ee, "taa_render_samples", 32)          # GTX 1650: 32 is clean enough and fast
    sset(ee, "volumetric_tile_size", '8')
    sset(ee, "volumetric_start", 0.5); sset(ee, "volumetric_end", 90.0)
    sset(ee, "use_gtao", True); sset(ee, "use_bloom", True)  # bloom only exists before 4.2
    sset(ee, "use_shadows", True); sset(ee, "shadow_ray_count", 1)
    sset(sc.view_settings, "view_transform", "Standard")  # Standard = bright, saturated colours (AgX washes them out)

    # world: very dark red, red fog that hides the far walls
    w = bpy.data.worlds.new("Nether"); sc.world = w; w.use_nodes = True
    wn = w.node_tree
    wn.nodes["Background"].inputs["Color"].default_value = (0.14, 0.012, 0.004, 1)
    wn.nodes["Background"].inputs["Strength"].default_value = 1.0
    vol = wn.nodes.new("ShaderNodeVolumePrincipled")
    sinput(vol, ["Color"], (1.0, 0.22, 0.04, 1)); sinput(vol, ["Density"], 0.006)
    wn.links.new(vol.outputs["Volume"], wn.nodes["World Output"].inputs["Volume"])

    # textures + materials
    img = lambda n, ch, wt: pix_image(n, noise_rows(ch, wt), PAL)
    m_rack = mat_pixel("Netherrack", img("netherrack", "nNmM", [5, 4, 2, 2]), 0.9)
    m_glow = mat_emit("Glowstone", (1, 0.8, 0.4), 6.0, img("glowstone", "yYo", [4, 4, 2]))
    m_lava = mat_emit("Lava", (1.0, 0.42, 0.0), 9.0, noise_w=True)
    m_ghast = mat_pixel("GhastBody", img("ghast_body", "Ww", [9, 1]), 0.6)
    m_face = mat_pixel("GhastFace", pix_image("ghast_closed", GHAST_CLOSED, PAL), 0.6,
                       img_b=pix_image("ghast_scream", GHAST_SCREAM, PAL))
    m_fire = mat_emit("Fireball", (1, 0.6, 0.1), 18.0, img("fireball", "fFh", [3, 4, 2]))
    m_obsid = mat_pixel("Obsidian", img("obsidian", "pPq", [5, 2, 3]), 0.25)
    m_portal = mat_emit("Portal", (0.7, 0.15, 1.0), 9.0, noise_w=True)
    m_stem = mat_pixel("CrimsonStem", img("crimson_stem", "sS", [1, 1]), 0.8)
    m_wart = mat_pixel("WartBlock", img("wart", "xX", [3, 1]), 0.8)
    m_shroom = mat_emit("Shroomlight", (1, 0.55, 0.2), 8.0, img("shroomlight", "FYo", [2, 3, 1]))

    # ---- ground: netherrack columns, lava lake in the middle distance, cliffs at the sides
    ground, lava_cells = [], []
    for ix in range(-20, 21):
        for iy in range(-14, 44):
            lake = ((ix + 2) / 7.5) ** 2 + ((iy - 12) / 9.0) ** 2 < 1
            if lake:
                ground.append(box(ix, iy, -6, -2.0)); continue
            h = 1.3 * math.sin(ix * 0.37) + 1.1 * math.cos(iy * 0.29 + ix * 0.13) + RNG.uniform(0, 1.6)
            if abs(ix) > 9: h += 3 + (abs(ix) - 9) * 1.4 + RNG.uniform(0, 3)   # cliffs frame the shot
            if iy < 3 and abs(ix) < 6: h = min(h, 1)                          # low foreground
            if iy < -6 and abs(ix) < 5: h = min(h, -1)                        # keep the camera clear
            ground.append(box(ix, iy, -6, round(h)))
    boxes_object("Ground", ground, [m_rack])
    lava = boxes_object("LavaLake", [box(-2, 12, -1.6, -1.35, 16, 19)], [m_lava])

    # ---- ceiling with hanging netherrack + glowstone clusters
    ceil, glow = [], []
    for ix in range(-20, 21):
        for iy in range(-14, 44):
            hang = max(0, RNG.gauss(1.2, 1.6)) + (2.5 if RNG.random() < 0.06 else 0)
            ceil.append(box(ix, iy, 24 - round(hang), 30))
    for gx, gy in [(-7, 6), (6, 2), (-3, 20), (9, 18), (-11, 30), (2, 34)]:
        for _ in range(7):
            ox, oy, oz = RNG.randint(-1, 1), RNG.randint(-1, 1), RNG.randint(0, 2)
            glow.append(box(gx + ox, gy + oy, 21 - oz, 22.5 - oz))
        glow.append(box(gx, gy, 21, 25))  # stalk up into the ceiling
        L = bpy.data.lights.new("GlowLight", 'POINT'); L.energy = 1500; L.color = (1, 0.75, 0.4); L.shadow_soft_size = 1.5; L.use_shadow = False
        lo = bpy.data.objects.new("GlowLight", L); lo.location = (gx, gy, 19.5); sc.collection.objects.link(lo)
    boxes_object("Ceiling", ceil, [m_rack])
    boxes_object("Glowstone", glow, [m_glow])

    # ---- lava falls (background motion)
    boxes_object("Lavafalls", [box(-14, 26, -1, 24, 2, 1), box(13, 32, 2, 24, 2, 1)], [m_lava])

    # ---- nether portal (props), crimson fungus tree
    portal = [box(-9, 24, 2, 3, 4, 1), box(-9, 24, 7, 8, 4, 1), box(-10.5, 24, 3, 7, 1, 1), box(-7.5, 24, 3, 7, 1, 1),
              box(-9, 24, 3, 7, 2, 0.25, mi=1)]
    boxes_object("Portal", portal, [m_obsid, m_portal])
    tree = [box(8, 15, 1, 8, mi=0)]
    for dx in range(-2, 3):
        for dy in range(-2, 3):
            if abs(dx) == 2 and abs(dy) == 2: continue
            tree.append(box(8 + dx, 15 + dy, 8, 9.5 if (dx, dy) != (0, 0) else 10, mi=1))
    for dx, dy, z in [(-2, 0, 7), (2, 1, 7), (0, -2, 7), (1, 2, 7.2)]:
        tree.append(box(8 + dx, 15 + dy, z, z + 1, mi=2))
    boxes_object("CrimsonTree", tree, [m_stem, m_wart, m_shroom])

    # ---- lava light from below (orange underglow on everything)
    for x, y in [(-2, 12), (-6, 8), (3, 16)]:
        L = bpy.data.lights.new("LavaGlow", 'AREA'); L.energy = 6000; L.color = (1, 0.38, 0.08); L.size = 8; L.use_shadow = False
        lo = bpy.data.objects.new("LavaGlow", L); lo.location = (x, y, -0.6); sc.collection.objects.link(lo)
        lo.rotation_euler = (math.pi, 0, 0)  # area lights shine down -Z; flip to shine up

    # ---- GHAST: 4x4x4 body, 9 tentacles, scream face
    ghast = bpy.data.objects.new("Ghast", None); sc.collection.objects.link(ghast)
    boxes_object("GhastBody", [((-2, -2, -2), (2, 2, 2), 0, 'fit', {'-Y': 1})], [m_ghast, m_face], parent=ghast)
    tentacles = []
    for i, (tx, ty) in enumerate([(x, y) for x in (-1.25, 0, 1.25) for y in (-1.25, 0, 1.25)]):
        L = RNG.uniform(2.2, 4.2)
        t = boxes_object(f"Tentacle{i}", [((-0.25, -0.25, -L), (0.25, 0.25, 0), 0, 'tile', None)], [m_ghast],
                         loc=(tx, ty, -2), parent=ghast)
        tentacles.append((t, RNG.uniform(0, 6.28)))

    # key light: cool white from camera side so the white Ghast pops against the red
    K = bpy.data.lights.new("Key", 'AREA'); K.energy = 2200; K.color = (0.85, 0.9, 1.0); K.size = 6
    ko = bpy.data.objects.new("Key", K); ko.location = (-6, -8, 12); sc.collection.objects.link(ko)
    tr = ko.constraints.new('TRACK_TO'); tr.target = ghast
    R = bpy.data.lights.new("Rim", 'AREA'); R.energy = 3500; R.color = (1, 0.35, 0.1); R.size = 5
    ro = bpy.data.objects.new("Rim", R); ro.location = (4, 12, 14); sc.collection.objects.link(ro)
    tr = ro.constraints.new('TRACK_TO'); tr.target = ghast

    # ---- fireball + its light
    fire = boxes_object("Fireball", [((-0.55, -0.55, -0.55), (0.55, 0.55, 0.55), 0, 'fit', None)], [m_fire])
    FL = bpy.data.lights.new("FireLight", 'POINT'); FL.energy = 4000; FL.color = (1, 0.5, 0.1); FL.shadow_soft_size = 0.6
    flo = bpy.data.objects.new("FireLight", FL); flo.parent = fire; sc.collection.objects.link(flo)

    # ---- hidden TQ coin (small, on a block in the lower left of the frame)
    boxes_object("CoinBlock", [box(-0.9, -4.0, -2, 1)], [m_rack])
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.15, depth=0.04, location=(-0.9, -4.0, 1.18),
                                        rotation=(math.pi / 2, 0, 0))
    coin = bpy.context.object; coin.name = "TQCoin"
    gold = bpy.data.materials.new("Gold"); gold.use_nodes = True
    gb = gold.node_tree.nodes["Principled BSDF"]
    sinput(gb, ["Base Color"], (1.0, 0.72, 0.15, 1)); sinput(gb, ["Metallic"], 1.0); sinput(gb, ["Roughness"], 0.25)
    coin.data.materials.append(gold)
    cu = bpy.data.curves.new("TQ", 'FONT'); cu.body = "TQ"; cu.size = 0.15; cu.extrude = 0.008
    cu.align_x, cu.align_y = 'CENTER', 'CENTER'
    txt = bpy.data.objects.new("TQText", cu); txt.parent = coin; sc.collection.objects.link(txt)
    txt.location = (0, 0, 0.022); txt.rotation_euler = (0, 0, 0)  # coin's local +Z faces the camera
    dark = bpy.data.materials.new("DarkGold"); dark.use_nodes = True
    sinput(dark.node_tree.nodes["Principled BSDF"], ["Base Color"], (0.45, 0.25, 0.02, 1))
    cu.materials.append(dark)
    coin.rotation_euler = (math.pi / 2, 0, 0)  # +Z -> -Y (toward camera)
    key(coin, "rotation_euler", 1, 0.0, 2); key(coin, "rotation_euler", FRAMES, 0.5, 2)

    # ---- embers rising (background motion)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -60)); ember = bpy.context.object; ember.name = "Ember"
    ember.data.materials.append(mat_emit("EmberMat", (1, 0.45, 0.08), 25.0))
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 14, 3.0)); em = bpy.context.object; em.name = "EmberEmitter"
    em.scale = (36, 56, 1)
    psys = em.modifiers.new("Embers", 'PARTICLE_SYSTEM').particle_system
    ps = psys.settings
    ps.count = 700; ps.frame_start = -300; ps.frame_end = FRAMES; ps.lifetime = 300; ps.lifetime_random = 0.3
    psys.point_cache.frame_start = -300  # embers already fill the air on frame 1
    ps.normal_factor = 0.6; ps.brownian_factor = 0.4; ps.effector_weights.gravity = 0.0
    ps.render_type = 'OBJECT'; ps.instance_object = ember; ps.particle_size = 0.09; ps.size_random = 0.6
    em.show_instancer_for_render = False; em.show_instancer_for_viewport = False

    # ---- camera: low, looking up at the Ghast; shakes when it screams
    cam_d = bpy.data.cameras.new("Cam"); cam_d.lens = 26
    cam = bpy.data.objects.new("Camera", cam_d); sc.collection.objects.link(cam); sc.camera = cam
    aim = bpy.data.objects.new("CamAim", None); sc.collection.objects.link(aim)
    tr = cam.constraints.new('TRACK_TO'); tr.target = aim

    # ================= ANIMATION (30 fps, frame 1 = video frame 1) =================
    # Ghast: floats close, mouth shut (matches end frame) -> frame 3 SCREAM + lunge at camera
    for f, (y, z) in {1: (3.0, 7.6), 3: (2.6, 7.8), 9: (-1.8, 7.0), 18: (-0.8, 7.3), 30: (0.0, 7.5)}.items():
        key(ghast, "location", f, (0, y, z))
    for f, s in {1: 1.0, 3: 1.0, 5: 1.12, 9: 1.0}.items():
        key(ghast, "scale", f, (s, s, s))
    face = bpy.data.materials["GhastFace"].node_tree.nodes["FaceMix"].inputs[0]
    for f, v in {1: 0.0, 2: 0.0, 3: 1.0}.items():
        face.default_value = v; face.keyframe_insert("default_value", frame=f)
    for t, ph in tentacles:  # tentacles sway every frame
        for f in range(1, FRAMES + 1):
            a = 0.12 + (0.12 if 3 <= f <= 12 else 0.0)  # thrash while screaming
            key(t, "rotation_euler", f, (a * math.sin(f * 0.35 + ph), a * math.cos(f * 0.28 + ph), 0))

    # fireball: out of the mouth at frame 5, past the camera's right shoulder by frame 16
    path = {1: (0, 0.6, 7.3), 4: (0, 0.6, 7.3), 5: (0.1, -0.6, 7.0), 11: (1.6, -8.0, 4.6), 15: (2.4, -12.5, 3.6),
            18: (3.0, -17, 3.0)}
    for f, p in path.items():
        key(fire, "location", f, p)
    for f, s in {1: 0.0, 4: 0.0, 5: 0.7, 8: 1.1, 18: 1.1}.items():
        key(fire, "scale", f, (s, s, s))
    key(fire, "rotation_euler", 5, (0, 0, 0)); key(fire, "rotation_euler", 18, (3.0, 2.0, 1.0))
    for f, e in {1: 0, 4: 0, 6: 4000, 18: 4000}.items():
        FL.energy = e; FL.keyframe_insert("energy", frame=f)

    # camera: slow push-in, hard shake on the scream, aim follows the Ghast
    for f in range(1, FRAMES + 1):
        amp = 0.0 if f < 3 else 0.16 * max(0.0, 1 - (f - 3) / 16)
        key(cam, "location", f, (0.8 + RNG.uniform(-amp, amp), -11.0 + f * 0.04, 2.2 + RNG.uniform(-amp, amp)))
        key(aim, "location", f, (0.3 + RNG.uniform(-amp, amp) * 0.5, 2.0, 6.2 + RNG.uniform(-amp, amp) * 0.5))

    # lava + portal flow
    for mname in ("Lava", "Portal"):
        n = bpy.data.materials[mname].node_tree.nodes["Flow"].inputs["W"]
        n.default_value = 0.0; n.keyframe_insert("default_value", frame=1)
        n.default_value = 0.6; n.keyframe_insert("default_value", frame=FRAMES)
        linear(bpy.data.materials[mname].node_tree)

    for ob in (cam, aim, coin):
        linear(ob)
    bloom(sc)
    return sc

def bloom(sc):
    """Glow on lava/fire/glowstone. Compositor API differs between Blender 4.x and 5.x."""
    try:
        if hasattr(sc, "compositing_node_group"):  # Blender 5
            nt = bpy.data.node_groups.new("TQ_Bloom", 'CompositorNodeTree'); sc.compositing_node_group = nt
            nt.interface.new_socket("Image", in_out='OUTPUT', socket_type='NodeSocketColor')
            out = nt.nodes.new("NodeGroupOutput")
        else:
            sc.use_nodes = True; nt = sc.node_tree; nt.nodes.clear()
            out = nt.nodes.new("CompositorNodeComposite")
        rl = nt.nodes.new("CompositorNodeRLayers")
        gl = nt.nodes.new("CompositorNodeGlare")
        if not sset(gl, "glare_type", 'BLOOM'):
            sset(gl, "glare_type", 'FOG_GLOW')
            if "Type" in gl.inputs: gl.inputs["Type"].default_value = 'Bloom'
        sset(gl, "quality", 'MEDIUM'); sset(gl, "threshold", 1.0); sset(gl, "size", 8)
        sinput(gl, ["Threshold"], 1.0); sinput(gl, ["Strength"], 0.8)
        nt.links.new(rl.outputs["Image"], gl.inputs["Image"])
        nt.links.new(gl.outputs["Image"], out.inputs[0])
        print("TQ: bloom on")
    except Exception as e:
        print("TQ: bloom skipped:", e)

# ---------------------------------------------------------------- run
def out_dir():
    here = os.path.dirname(os.path.abspath(__file__)) if "__file__" in globals() else ""
    root = os.path.normpath(os.path.join(here, "..")) if here and os.path.isdir(os.path.join(here, "..", "videos")) \
        else os.path.expanduser("~")
    d = os.environ.get("TQ_OUT") or os.path.join(root, "videos", "ghast", "blender_test")  # TQ_OUT: render to another drive
    os.makedirs(d, exist_ok=True)
    return d

if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    sc = build()
    d = out_dir()
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(d, "ghast_test.blend"))
    sc.render.image_settings.file_format = 'PNG'
    if "--still" in args:
        for f in (1, 8, 14):
            sc.frame_set(f)
            sc.render.filepath = os.path.join(d, f"still_{f:02d}.png")
            bpy.ops.render.render(write_still=True)
        print("TQ: stills saved in", d)
    if "--anim" in args:
        sc.render.filepath = os.path.join(d, "frames", "f_")
        bpy.ops.render.render(animation=True)
        ff = shutil.which("ffmpeg")
        if ff:
            subprocess.run([ff, "-y", "-loglevel", "error", "-framerate", str(FPS), "-i",
                            os.path.join(d, "frames", "f_%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p",
                            "-crf", "16", os.path.join(d, "ghast_test.mp4")])
            print("TQ: video saved:", os.path.join(d, "ghast_test.mp4"))
        else:
            print("TQ: frames saved; install ffmpeg to join them into an mp4")
