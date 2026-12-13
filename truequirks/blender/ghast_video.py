"""True Quirks - Mon 14 Dec, myth #12: Minecraft Ghast. Full 25 s video, Blender EEVEE, 1080x1920, 30 fps.
Pictures only: captions, hook, CTA, badge and sound are added by ghast_finish.sh (ffmpeg).
Shots are timed to the downloaded Liam voice (E:/TrueQuirks/voices/Voice_1_Mon_Ghast.mp3, pauses measured with ffmpeg).

Sets (far apart in one scene, the camera cuts between them):
  Nether  at x=0     (built by ghast_test.py: the 1 s hook)
  Room    at x=300   composer's room: synth, monitors, speakers, mic, posters, plants, records, C418 sign, the cat, Quirk
  Jungle  at x=600   cat + ocelot + OCELOT job sign, blue sky
Run: blender -b -P ghast_video.py -- [--stills 1,40,100] [--half] [--anim]   (env TQ_OUT = output folder)
"""
import bpy, math, os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ghast_test as G
from ghast_test import boxes_object, box, pix_image, mat_pixel, mat_emit, key, sset, sinput

FPS, END = 30, 750
R = 300.0   # room x
J = 600.0   # jungle x
rng = random.Random(12)

# ---------------------------------------------------------------- helpers
def fcurves(idb):
    ad = idb.animation_data
    if not ad or not ad.action: return []
    try: return list(ad.action.fcurves)
    except AttributeError: return [fc for l in ad.action.layers for s in l.strips for cb in s.channelbags for fc in cb.fcurves]

def interp(idb, mode, path=None, extrap=None):
    for fc in fcurves(idb):
        if path and not fc.data_path.endswith(path): continue
        for kp in fc.keyframe_points: kp.interpolation = mode
        if extrap: fc.extrapolation = extrap

def show(ob, ranges, s=1.0):
    """visible (scale s) only inside the frame ranges, scale 0 elsewhere (hard cuts)."""
    ob.scale = (0, 0, 0); ob.keyframe_insert("scale", frame=1)
    for a, b in ranges:
        ob.scale = (s, s, s); ob.keyframe_insert("scale", frame=a)
        ob.scale = (0, 0, 0); ob.keyframe_insert("scale", frame=b + 1)
    interp(ob, 'CONSTANT', "scale")

def keys(ob, path, pts, mode=None):
    for f, v in pts: key(ob, path, f, v)
    if mode: interp(ob, mode, path)

def sockkey(sock, pts, mode='CONSTANT'):
    for f, v in pts: sock.default_value = v; sock.keyframe_insert("default_value", frame=f)
    return mode

def flat(name, color, emit=0.0, rough=0.6, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    sinput(b, ["Base Color"], (*color, 1)); sinput(b, ["Roughness"], rough); sinput(b, ["Metallic"], metal)
    if emit:
        sinput(b, ["Emission Color", "Emission"], (*color, 1)); sinput(b, ["Emission Strength"], emit)
    return m

def text3d(name, body, loc, size, mat, rot=(math.pi / 2, 0, 0), extrude=0.03):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = body; cu.size = size; cu.extrude = extrude
    cu.align_x, cu.align_y = 'CENTER', 'CENTER'; cu.materials.append(mat)
    ob = bpy.data.objects.new(name, cu); ob.location = loc; ob.rotation_euler = rot
    bpy.context.scene.collection.objects.link(ob)
    return ob

def area(name, loc, energy, color, size, target=None, rot=None, shadow=True):
    L = bpy.data.lights.new(name, 'AREA'); L.energy = energy; L.color = color; L.size = size; L.use_shadow = shadow
    o = bpy.data.objects.new(name, L); o.location = loc; bpy.context.scene.collection.objects.link(o)
    if target is not None:
        t = o.constraints.new('TRACK_TO'); t.target = target
    if rot: o.rotation_euler = rot
    return o

def empty(name, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); e.location = loc; bpy.context.scene.collection.objects.link(e); return e

def grid(base, rects):
    g = [list(r) for r in base]
    for x0, y0, x1, y1, c in rects:
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): g[y][x] = c
    return ["".join(r) for r in g]

def noise(chars, w): return [ "".join(rng.choices(chars, w)[0] for _ in range(16)) for _ in range(16)]
def stripes(a, b): return [(a if (y // 2) % 2 == 0 else b) * 16 for y in range(16)]

def face_mat(name, imgs, rough=0.7):
    """face that switches between up to 4 pixel images (keyed mix factors F1..F3, hard cuts)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]; sinput(bsdf, ["Roughness"], rough)
    def tex(img):
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = img; t.interpolation = 'Closest'; return t.outputs["Color"]
    col = tex(imgs[0])
    for i, img in enumerate(imgs[1:], 1):
        mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = 'RGBA'; mx.name = f"F{i}"
        ins = [s for s in mx.inputs if s.type == 'RGBA' and s.enabled]
        nt.links.new(col, ins[0]); nt.links.new(tex(img), ins[1])
        col = [s for s in mx.outputs if s.type == 'RGBA' and s.enabled][0]
    nt.links.new(col, bsdf.inputs["Base Color"])
    return m

def set_face(mat, frame, state):
    """state 0..3 -> F1..F3 factors (state k turns on F1..Fk... no: only Fk on, chain picks the last one on)."""
    nt = mat.node_tree
    for i in range(1, 4):
        n = nt.nodes.get(f"F{i}")
        if not n: continue
        s = n.inputs[0]; s.default_value = 1.0 if state == i else 0.0
        s.keyframe_insert("default_value", frame=frame)

PAL = dict(G.PAL)
PAL.update({
    'c': (0.66, 0.66, 0.70), 'C': (0.38, 0.38, 0.42), 'e': (0.25, 0.95, 0.35), 'l': (1.0, 0.45, 0.6), 'L': (0.35, 0.05, 0.1),
    'a': (1.0, 0.8, 0.25), 'A': (0.9, 0.62, 0.15), 'b': (0.15, 0.09, 0.04), 'd': (1, 1, 1), 'i': (0.96, 0.74, 0.56),
    'j': (0.36, 0.2, 0.1), 't': (0.62, 0.62, 0.65), 'T': (0.16, 0.16, 0.18), 'u': (0.78, 0.5, 0.26), 'U': (0.6, 0.36, 0.16),
    'v': (0.35, 0.9, 0.25), 'V': (0.22, 0.7, 0.18), 'z': (0.15, 0.75, 0.22), 'Z': (0.08, 0.52, 0.14), 'B': (0.2, 0.5, 1.0),
    'E': (0.95, 0.15, 0.15), 'K': (0.05, 0.05, 0.06), 'O': (0.98, 0.98, 0.98),
})
img = lambda name, rows: pix_image(name, rows, PAL)

# ---------------------------------------------------------------- characters (all face -Y, feet at z=0)
def cat_model(name, fur, faces, loc):
    root = empty(name, loc)
    m_fur = mat_pixel(name + "Fur", img(name + "_fur", fur), 0.8)
    m_face = face_mat(name + "Face", [img(f"{name}_face{i}", f) for i, f in enumerate(faces)])
    parts = [((-0.2, -0.25, 0), (0.2, 0.25, 0.5), 0, 'tile', None),               # sitting body
             ((-0.26, -0.42, 0.45), (0.26, -0.02, 0.85), 0, 'fit', {'-Y': 1}),     # head
             ((-0.24, -0.3, 0.85), (-0.1, -0.18, 1.0), 0, 'tile', None),           # ears
             ((0.1, -0.3, 0.85), (0.24, -0.18, 1.0), 0, 'tile', None),
             ((-0.17, -0.3, 0), (-0.07, -0.2, 0.32), 0, 'tile', None),             # front legs
             ((0.07, -0.3, 0), (0.17, -0.2, 0.32), 0, 'tile', None)]
    boxes_object(name + "Body", parts, [m_fur, m_face], parent=root)
    tail = boxes_object(name + "Tail", [((-0.05, 0, 0), (0.05, 0.6, 0.1), 0, 'tile', None)], [m_fur], loc=(0.12, 0.2, 0.05), parent=root)
    return root, m_face, tail

def player_model(name, shirt, faces, loc):
    root = empty(name, loc)
    skin = flat(name + "Skin", PAL['i']); hair = flat(name + "Hair", PAL['j'])
    shirt_m = flat(name + "Shirt", shirt); pants = flat(name + "Pants", (0.15, 0.2, 0.6))
    face = face_mat(name + "Face", [img(f"{name}_f{i}", f) for i, f in enumerate(faces)])
    parts = [((-0.25, -0.25, 1.5), (0.25, 0.25, 2.0), 0, 'fit', {'-Y': 4, '+Z': 1, '+Y': 1}),
             ((-0.25, -0.13, 0.75), (0.25, 0.13, 1.5), 2, 'tile', None),
             ((-0.5, -0.13, 0.8), (-0.25, 0.13, 1.5), 2, 'tile', None), ((0.25, -0.13, 0.8), (0.5, 0.13, 1.5), 2, 'tile', None),
             ((-0.25, -0.13, 0), (-0.01, 0.13, 0.75), 3, 'tile', None), ((0.01, -0.13, 0), (0.25, 0.13, 0.75), 3, 'tile', None)]
    boxes_object(name + "Mesh", parts, [skin, hair, shirt_m, pants, face], parent=root)
    return root, face

def runner_frames(root, f0, f1, y0, y1, x, phase=0.0):
    for f in range(f0, f1 + 1, 2):
        u = (f - f0) / max(1, f1 - f0)
        key(root, "location", f, (x + 0.15 * math.sin(f * 0.9 + phase), y0 + (y1 - y0) * u, 0.12 * abs(math.sin(f * 0.6 + phase))))
        key(root, "rotation_euler", f, (0.25, 0, 0.12 * math.sin(f * 0.6 + phase)))

# ---------------------------------------------------------------- build
def build():
    sc = G.build()                      # Nether set + Ghast + 1 s hook (frames 1-30)
    sc.frame_end = END
    G.FRAMES = END
    cam, aim, ghast = bpy.data.objects["Camera"], bpy.data.objects["CamAim"], bpy.data.objects["Ghast"]
    fire, FL = bpy.data.objects["Fireball"], bpy.data.lights["FireLight"]
    ghast_face = bpy.data.materials["GhastFace"].node_tree.nodes["FaceMix"].inputs[0]
    sc.frame_set(1); CAM1, AIM1, GH1 = cam.location.copy(), aim.location.copy(), ghast.location.copy()

    # fog only inside the Nether (the world volume would fog the room and jungle too)
    wn = sc.world.node_tree
    for l in list(wn.links):
        if l.to_socket.name == "Volume": wn.links.remove(l)
    fogm = bpy.data.materials.new("NetherFog"); fogm.use_nodes = True; fn = fogm.node_tree
    fn.nodes.remove(fn.nodes["Principled BSDF"])
    pv = fn.nodes.new("ShaderNodeVolumePrincipled"); sinput(pv, ["Color"], (1.0, 0.22, 0.04, 1)); sinput(pv, ["Density"], 0.006)
    fn.links.new(pv.outputs["Volume"], fn.nodes["Material Output"].inputs["Volume"])
    boxes_object("NetherFogBox", [((-21, -15, -7), (21, 45, 31), 0, 'tile', None)], [fogm])
    # world colour per set: Nether red, jungle sky blue (rooms are closed)
    bg = wn.nodes["Background"].inputs["Color"]
    sockkey(bg, [(1, (0.14, 0.012, 0.004, 1)), (518, (0.2, 0.45, 1.0, 1)), (645, (0.14, 0.012, 0.004, 1))])
    interp(sc.world.node_tree, 'CONSTANT')

    # embers all video long, lava keeps flowing
    ps = bpy.data.particles[0]; ps.frame_end = END; ps.count = 2200
    for mn in ("Lava", "Portal"): interp(bpy.data.materials[mn].node_tree, 'LINEAR', extrap='LINEAR')
    interp(bpy.data.objects["TQCoin"], 'LINEAR', extrap='LINEAR')

    # ghast tentacles sway all video
    for i in range(9):
        t = bpy.data.objects[f"Tentacle{i}"]; ph = rng.uniform(0, 6.28)
        for f in range(31, END + 1, 2):
            a = 0.12 + (0.12 if (221 <= f <= 268) else 0)
            key(t, "rotation_euler", f, (a * math.sin(f * 0.35 + ph), a * math.cos(f * 0.28 + ph), 0))

    # cat ears for the Ghast ("...and became the Ghast")
    m_white = bpy.data.materials["GhastBody"]
    ears = boxes_object("GhastCatEars", [((-1.9, -1.2, 2.0), (-0.9, -0.2, 3.1), 0, 'tile', None),
                                         ((0.9, -1.2, 2.0), (1.9, -0.2, 3.1), 0, 'tile', None)], [m_white], parent=ghast)
    pinkm = flat("EarPink", PAL['l'])
    inner = boxes_object("GhastCatEarsIn", [((-1.65, -1.25, 2.15), (-1.15, -1.2, 2.8), 0, 'tile', None),
                                            ((1.15, -1.25, 2.15), (1.65, -1.2, 2.8), 0, 'tile', None)], [pinkm], parent=ghast)
    whisk = boxes_object("GhastWhiskers", [((-2.9, -2.05, -0.6), (-1.6, -2.02, -0.52), 0, 'tile', None),
                                           ((-2.9, -2.05, -0.9), (-1.6, -2.02, -0.82), 0, 'tile', None),
                                           ((1.6, -2.05, -0.6), (2.9, -2.02, -0.52), 0, 'tile', None),
                                           ((1.6, -2.05, -0.9), (2.9, -2.02, -0.82), 0, 'tile', None)], [flat("Whisk", (0.1, 0.1, 0.1))], parent=ghast)
    for o in (ears, inner, whisk): show(o, [(648, 700)])

    # ================= ROOM SET (composer's room) =================
    wood = mat_pixel("Planks", img("planks", [("u" * 16 if y % 4 else "U" * 16) for y in range(16)]), 0.7)
    wallm = flat("Wall", (0.42, 0.3, 0.95))
    wall2 = flat("WallTeal", (0.1, 0.75, 0.8))
    room = [((R - 6, -3, -0.2), (R + 6, 10, 0), 0, 'tile', None),
            ((R - 6, 10, 0), (R + 6, 10.3, 6), 1, 'tile', None),
            ((R - 6.3, -3, 0), (R - 6, 10, 6), 2, 'tile', None), ((R + 6, -3, 0), (R + 6.3, 10, 6), 2, 'tile', None),
            ((R - 6, -3, 6), (R + 6, 10, 6.2), 1, 'tile', None), ((R - 6, -3.3, 0), (R + 6, -3, 6), 1, 'tile', None)]
    boxes_object("Room", room, [wood, wallm, wall2])
    desk = [box(R, 6, 0.9, 1.0, 6.0, 1.6), box(R - 2.8, 6, 0, 0.9, 0.2, 1.4), box(R + 2.8, 6, 0, 0.9, 0.2, 1.4)]
    boxes_object("Desk", desk, [wood])
    # synth keyboard
    keys_img = img("keys", [("dddKdddKdddKdddd" if y < 9 else "ddddddddddddddd" + "d") for y in range(16)])
    synth = [((R - 1.3, 5.4, 1.0), (R + 0.6, 6.0, 1.12), 0, 'tile', {'+Z': 1})]
    boxes_object("Synth", synth, [flat("SynthBody", (0.08, 0.08, 0.1)), mat_pixel("SynthKeys", keys_img, 0.4)])
    # monitors with a moving sound wave
    wave = bpy.data.images.new("wave", 64, 16, alpha=False); px = []
    for y in range(16):
        for x in range(64):
            amp = 2 + 5 * abs(math.sin(x * 0.45) * math.sin(x * 0.11 + 1))
            on = abs(y - 7.5) < amp
            px += ([0.1, 1.0, 0.9, 1] if on else [0.02, 0.03, 0.12, 1])
    wave.pixels = px; wave.pack()
    scr = bpy.data.materials.new("Screen"); scr.use_nodes = True; nt = scr.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"])
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = 3.0
    tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = wave; tx.interpolation = 'Closest'
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.name = "Scroll"
    nt.links.new(tc.outputs["UV"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], tx.inputs["Vector"])
    nt.links.new(tx.outputs["Color"], em.inputs["Color"]); nt.links.new(em.outputs["Emission"], nt.nodes["Material Output"].inputs["Surface"])
    loc_in = mp.inputs["Location"]
    loc_in.default_value = (0, 0, 0); loc_in.keyframe_insert("default_value", frame=1)
    loc_in.default_value = (6, 0, 0); loc_in.keyframe_insert("default_value", frame=END)
    interp(nt, 'LINEAR')
    blk = flat("Black", (0.04, 0.04, 0.05))
    mons = []
    for mx in (-1.6, 0.4):
        mons += [((R + mx - 0.75, 6.3, 1.25), (R + mx + 0.75, 6.4, 2.15), 0, 'fit', {'-Y': 1}),
                 ((R + mx - 0.06, 6.35, 1.0), (R + mx + 0.06, 6.45, 1.3), 0, 'tile', None)]
    boxes_object("Monitors", mons, [blk, scr])
    # speakers
    cone = flat("Cone", (0.3, 0.3, 0.33))
    for sx in (-2.6, 2.0):
        boxes_object("Speaker", [((R + sx - 0.3, 6.0, 1.0), (R + sx + 0.3, 6.5, 2.0), 0, 'tile', None),
                                 ((R + sx - 0.18, 5.98, 1.15), (R + sx + 0.18, 6.0, 1.5), 1, 'tile', None),
                                 ((R + sx - 0.1, 5.98, 1.65), (R + sx + 0.1, 6.0, 1.85), 1, 'tile', None)], [blk, cone])
    # mic + REC light (blinks)
    boxes_object("Mic", [((R + 1.05, 5.0, 1.0), (R + 1.15, 5.1, 1.55), 0, 'tile', None),
                         ((R + 0.98, 4.93, 1.55), (R + 1.22, 5.17, 1.9), 1, 'tile', None)], [blk, flat("MicHead", (0.75, 0.75, 0.8), metal=0.8, rough=0.3)])
    rec = boxes_object("RecLight", [box(R + 1.6, 5.2, 1.0, 1.12, 0.12, 0.12)], [mat_emit("Rec", (1, 0.05, 0.05), 12)])
    rec_on = [(f, f + 7) for f in range(402, END, 16)]
    show(rec, rec_on)
    # neon "C418" sign + posters + shelf with records + plants + lamp
    text3d("C418Sign", "C418", (R, 9.85, 3.9), 1.3, mat_emit("Neon", (0.1, 1.0, 1.0), 8.0))
    for i, (px_, col) in enumerate([(-4.2, (1.0, 0.25, 0.6)), (4.2, (1.0, 0.85, 0.1)), (-2.2, (0.3, 1.0, 0.4))]):
        boxes_object(f"Poster{i}", [((R + px_ - 0.7, 9.95, 2.3 + (i == 2) * 1.6), (R + px_ + 0.7, 10, 3.9 + (i == 2) * 1.0), 0, 'tile', None)],
                     [mat_emit(f"PosterM{i}", col, 1.6)])
    shelf = [box(R + 4.6, 9.4, 0, 0.1, 2.2, 1.0), box(R + 4.6, 9.4, 1.1, 1.2, 2.2, 1.0), box(R + 4.6, 9.4, 2.2, 2.3, 2.2, 1.0)]
    rec_cols = [(1, 0.3, 0.3), (0.3, 0.6, 1), (1, 0.8, 0.2), (0.6, 0.3, 1), (0.2, 0.9, 0.5)]
    boxes_object("Shelf", shelf, [wood])
    for k in range(10):
        c = rec_cols[k % 5]
        boxes_object(f"Record{k}", [box(R + 3.65 + k * 0.2, 9.4, 0.1 + (k >= 5) * 1.1, 1.0 + (k >= 5) * 1.1, 0.12, 0.85)], [flat(f"RecM{k}", c)])
    leafm = mat_pixel("Leaves", img("leaves", noise("zZ", [3, 2])), 0.8); potm = flat("Pot", (0.85, 0.4, 0.2))
    for i, (pxx, pyy) in enumerate([(-5.2, 8.6), (5.3, 3.0), (-5.3, 2.0)]):
        boxes_object(f"Plant{i}", [box(R + pxx, pyy, 0, 0.6, 0.6, 0.6, mi=1), box(R + pxx, pyy, 0.6, 1.6, 0.9, 0.9),
                                   box(R + pxx, pyy, 1.6, 2.2, 0.6, 0.6)], [leafm, potm])
    boxes_object("Lamp", [box(R - 2.4, 6.6, 1.0, 1.9, 0.08, 0.08), box(R - 2.4, 6.4, 1.8, 2.1, 0.5, 0.4, mi=1)],
                 [blk, mat_emit("LampGlow", (1, 0.85, 0.5), 6.0)])
    # cushion (cat bed) on the desk
    boxes_object("Cushion", [box(R + 2.2, 5.6, 1.0, 1.15, 0.9, 0.8)], [flat("CushionM", (1.0, 0.35, 0.55))])
    # floating music notes (background motion)
    notem = mat_emit("Notes", (1, 0.9, 0.3), 5.0)
    for k in range(7):
        n = boxes_object(f"Note{k}", [((-0.09, -0.02, 0), (0.09, 0.02, 0.12), 0, 'tile', None),
                                     ((0.05, -0.02, 0.1), (0.09, 0.02, 0.45), 0, 'tile', None)], [notem])
        x0, z0, ph = R + rng.uniform(-3, 3), rng.uniform(1.2, 2.5), rng.uniform(0, 6)
        n.location = (x0, 7.0, z0); n.keyframe_insert("location", frame=1)
        n.location = (x0 + 0.6, 7.0, z0 + 2.8); n.keyframe_insert("location", frame=END)
        interp(n, 'LINEAR')
    # room lights: warm ceiling + pink and cyan colour lights
    area("RoomTop", (R, 3, 5.8), 900, (1, 0.92, 0.8), 7, rot=(0, 0, 0))
    area("RoomPink", (R - 5.5, 2, 3), 220, (1, 0.3, 0.7), 3, target=empty("RoomAim", (R, 6, 1.4)))
    area("RoomCyan", (R + 5.5, 2, 3), 500, (0.2, 0.9, 1), 3, target=bpy.data.objects["RoomAim"])
    area("RoomFront", (R, -2.5, 3.2), 700, (1, 1, 1), 4, target=bpy.data.objects["RoomAim"])

    # ---- cat (grey tabby) and ocelot
    fur = stripes("c", "C")
    base = [r for r in noise("c", [1])]
    base = grid(base, [(5, 9, 10, 12, 'd')])
    closed = [(3, 7, 5, 7, 'k'), (10, 7, 12, 7, 'k')]
    opened = [(3, 5, 5, 8, 'e'), (4, 5, 4, 8, 'k'), (10, 5, 12, 8, 'e'), (11, 5, 11, 8, 'k')]
    nose = [(7, 9, 8, 10, 'l')]
    mouth_open = [(5, 11, 10, 14, 'L'), (6, 13, 9, 14, 'l')]
    cat_faces = [grid(base, closed + nose), grid(base, closed + nose + mouth_open),
                 grid(base, opened + nose), grid(base, opened + nose + mouth_open)]   # 0 sleep, 1 yawn, 2 awake, 3 meow
    cat, catface, cattail = cat_model("Cat", fur, cat_faces, (R + 2.2, 5.6, 1.15))
    oc_base = grid(noise("aA", [4, 1]), [(1, 1, 2, 2, 'b'), (13, 2, 14, 3, 'b'), (5, 9, 10, 12, 'd')])
    ocel, ocface, _ = cat_model("Ocelot", grid(noise("aA", [4, 1]), [(2, 3, 3, 4, 'b'), (9, 1, 10, 2, 'b'), (12, 9, 13, 10, 'b'), (5, 12, 6, 13, 'b')]),
                                [grid(oc_base, opened + nose)], (J + 1.0, 0, 0))

    # ---- Quirk the raccoon (yellow TQ cap, red shirt, bandit mask, striped tail)
    q = empty("Quirk", (R - 2.6, 4.2, 0))
    qbase = grid(noise("t", [1]), [(0, 5, 15, 8, 'T'), (4, 6, 5, 7, 'd'), (10, 6, 11, 7, 'd'), (5, 9, 10, 13, 'd'), (7, 9, 8, 10, 'k')])
    qface = face_mat("QuirkFace", [img("quirk_f0", grid(qbase, [(6, 12, 9, 12, 'k')])), img("quirk_f1", grid(qbase, [(6, 11, 9, 14, 'L')]))])
    qfur = flat("QuirkFur", (0.42, 0.42, 0.46)); qred = flat("QuirkShirt", PAL['E']); qcap = flat("QuirkCap", (1, 0.85, 0.1)); qdark = flat("QuirkDark", PAL['T'])
    qparts = [((-0.35, -0.35, 1.25), (0.35, 0.35, 1.85), 0, 'fit', {'-Y': 4}),
              ((-0.36, -0.36, 1.85), (0.36, 0.36, 2.05), 2, 'tile', None), ((-0.3, -0.66, 1.85), (0.3, -0.36, 1.92), 2, 'tile', None),
              ((-0.35, -0.1, 2.05), (-0.18, 0.1, 2.25), 0, 'tile', None), ((0.18, -0.1, 2.05), (0.35, 0.1, 2.25), 0, 'tile', None),
              ((-0.3, -0.2, 0.55), (0.3, 0.2, 1.25), 1, 'tile', None),
              ((-0.55, -0.15, 0.7), (-0.3, 0.15, 1.2), 1, 'tile', None), ((0.3, -0.15, 0.7), (0.55, 0.15, 1.2), 1, 'tile', None),
              ((-0.28, -0.15, 0), (-0.03, 0.15, 0.55), 0, 'tile', None), ((0.03, -0.15, 0), (0.28, 0.15, 0.55), 0, 'tile', None)]
    for k in range(5):  # striped tail sticking out to the side
        qparts.append(((0.3 + k * 0.16, 0.1, 0.35 + k * 0.08), (0.46 + k * 0.16, 0.3, 0.55 + k * 0.08), 0 if k % 2 == 0 else 3, 'tile', None))
    boxes_object("QuirkMesh", qparts, [qfur, qred, qcap, qdark, qface], parent=q)
    capt = text3d("QuirkTQ", "TQ", (0, -0.37, 1.95), 0.17, flat("CapText", (0.9, 0.1, 0.1)))
    capt.parent = q

    # ================= JUNGLE SET =================
    grass = mat_pixel("Grass", img("grass", noise("vV", [3, 1])), 0.8)
    trunk = mat_pixel("Trunk", img("trunk", [("uUuu" * 4) for _ in range(16)]), 0.8)
    ground = []
    for ix in range(-14, 15):
        for iy in range(-8, 22):
            h = 0 if (abs(ix) < 5 and iy < 6) else rng.choice([0, 0, 1])
            ground.append(box(J + ix, iy, -2, h))
    boxes_object("JungleGround", ground, [grass])
    for i, (tx_, ty_) in enumerate([(-5, 6), (6, 7), (-9, 12), (10, 14), (0, 16), (-3, 11), (4, 12)]):
        hgt = rng.randint(6, 10)
        boxes_object(f"Tree{i}", [box(J + tx_, ty_, 0, hgt, mi=0)] +
                     [box(J + tx_ + dx, ty_ + dy, hgt - 1 + dz, hgt + dz, mi=1) for dx in (-2, -1, 0, 1, 2) for dy in (-2, -1, 0, 1, 2) for dz in (0, 1)
                      if abs(dx) + abs(dy) < 4], [trunk, leafm])
    for k in range(14):  # flowers
        c = [(1, 0.2, 0.3), (1, 0.9, 0.1), (0.9, 0.3, 1), (1, 1, 1)][k % 4]
        fx, fy = rng.uniform(-6, 6), rng.uniform(-3, 8)
        boxes_object(f"Flower{k}", [box(J + fx, fy, 0, 0.35, 0.06, 0.06, mi=1), box(J + fx, fy, 0.35, 0.5, 0.22, 0.22)], [flat(f"Fl{k}", c), leafm])
    cloudm = flat("Cloud", (1, 1, 1), emit=1.2)
    for k in range(5):
        cl = boxes_object(f"Cloud{k}", [box(0, 0, 0, 1.2, 6, 3), box(1.5, 0.5, 1.0, 2.0, 4, 2.5)], [cloudm])
        cl.location = (J - 20 + k * 9, 40, 14 + k % 2 * 3); cl.keyframe_insert("location", frame=1)
        cl.location = (J - 10 + k * 9, 40, 14 + k % 2 * 3); cl.keyframe_insert("location", frame=END); interp(cl, 'LINEAR')
    area("JungleSun", (J, -6, 25), 9000, (1, 0.97, 0.9), 30, target=empty("JAim", (J, 2, 0)))
    area("JungleFill", (J, -8, 3), 800, (0.8, 0.9, 1), 6, target=bpy.data.objects["JAim"])
    # OCELOT job sign (moves from cat to ocelot) + red X
    sign = empty("JobSign", (J - 1.0, 0.0, 1.9))
    boxes_object("SignBoard", [((-0.9, -0.06, -0.25), (0.9, 0.06, 0.25), 0, 'tile', None), ((-0.05, 0, -1.9), (0.05, 0.1, -0.25), 0, 'tile', None)],
                 [wood], parent=sign)
    st = text3d("SignText", "OCELOT", (0, -0.09, 0), 0.28, flat("SignInk", (0.1, 0.05, 0.02)))
    st.parent = sign
    redx_m = mat_emit("RedX", (1, 0.02, 0.02), 2.2)
    def red_x(name, loc, s):
        e = empty(name, loc)
        for k, ang in enumerate((math.pi / 4, -math.pi / 4)):
            b = boxes_object(f"{name}{k}", [((-s, -0.05, -s * 0.15), (s, 0.05, s * 0.15), 0, 'tile', None)], [redx_m], parent=e)
            b.rotation_euler = (0, ang, 0)
        return e
    for o in [sign] + list(sign.children):
        if o is sign: show(o, [(518, 561), (599, 750)])
    xcat = red_x("CatX", (J - 1.0, -0.6, 0.6), 0.75)
    xghast = red_x("GhastX", (0, -1.6, 7.0), 3.2)
    show(xcat, [(630, 644)])
    keys(xghast, "scale", [(1, (0, 0, 0)), (366, (0, 0, 0)), (370, (1.15, 1.15, 1.15)), (373, (1, 1, 1)), (387, (0, 0, 0))], 'LINEAR')

    # ---- floating texts
    zm = mat_emit("ZzzM", (0.7, 0.85, 1.0), 4.0)
    zzz = text3d("Zzz", "Zzz", (R + 2.5, 5.5, 2.3), 0.35, zm)
    keys(zzz, "location", [(31, (R + 2.5, 5.5, 2.2)), (75, (R + 2.6, 5.5, 2.6)), (402, (R + 2.5, 5.5, 2.2)), (454, (R + 2.7, 5.5, 2.7))])
    show(zzz, [(31, 60), (402, 454)])
    excl = mat_emit("ExclM", (1, 0.85, 0.1), 6.0)
    bang_cat = text3d("BangCat", "!", (R + 2.2, 5.4, 2.4), 0.6, excl)
    show(bang_cat, [(456, 489)])
    bang_q = text3d("BangQuirk", "!!", (R - 2.6, 4.0, 2.75), 0.6, excl)
    show(bang_q, [(494, 517)])
    qm = text3d("Huh", "???", (J - 1.0, -0.3, 1.45), 0.4, excl)
    show(qm, [(570, 598)])

    # ---- scream rings (Nether)
    ringm = mat_emit("Ring", (1, 0.85, 0.6), 6.0)
    for k in range(3):
        bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.06, location=(0, 12, 8), rotation=(math.pi / 2, 0, 0))
        r = bpy.context.object; r.name = f"Ring{k}"; r.data.materials.append(ringm)
        a = 192 + k * 7
        keys(r, "scale", [(1, (0, 0, 0)), (a - 1, (0, 0, 0)), (a, (0.4, 0.4, 0.4)), (a + 18, (7, 7, 7)), (a + 19, (0, 0, 0))], 'LINEAR')
        keys(r, "location", [(a, (0, 12, 8)), (a + 18, (0, -2, 6))], 'LINEAR')

    # ---- crowd of players + hero
    pface = grid([("j" * 16 if y < 4 else "i" * 16) for y in range(16)],
                 [(0, 4, 0, 6, 'j'), (15, 4, 15, 6, 'j'), (3, 7, 5, 8, 'd'), (4, 7, 5, 8, 'B'), (10, 7, 12, 8, 'd'), (10, 7, 11, 8, 'B'), (6, 12, 9, 12, 'L')])
    panic = grid([("j" * 16 if y < 4 else "i" * 16) for y in range(16)],
                 [(2, 5, 5, 9, 'd'), (3, 7, 4, 8, 'k'), (10, 5, 13, 9, 'd'), (11, 7, 12, 8, 'k'), (5, 11, 10, 14, 'L'), (14, 3, 14, 6, 'B')])
    shirts = [(0.1, 0.7, 1), (1, 0.3, 0.2), (0.2, 0.9, 0.3), (1, 0.8, 0.1), (0.8, 0.3, 1), (1, 0.5, 0.1), (0.1, 0.9, 0.8), (1, 0.3, 0.7)]
    for k in range(10):
        p, _ = player_model(f"Runner{k}", shirts[k % 8], [pface, panic], (0, 0, -300))
        set_face(bpy.data.materials[f"Runner{k}Face"], 1, 1)
        x = -4.5 + k * 1.0 + rng.uniform(-0.3, 0.3)
        key(p, "location", 75, (x, 6, -300))
        runner_frames(p, 76, 121, 6 + rng.uniform(-2, 3), -4 + rng.uniform(-1, 1), x, rng.uniform(0, 6))
        key(p, "location", 122, (x, 0, -300))
    hero, heroface = player_model("Hero", (0.1, 0.7, 1), [pface, panic], (0, 0, -300))
    set_face(heroface, 1, 1)
    key(hero, "location", 268, (3, -6, -300))
    for f in range(269, 282):  # "You panic": face shakes
        key(hero, "location", f, (3 + rng.uniform(-0.04, 0.04), -6, rng.uniform(-0.03, 0.03)))
    key(hero, "rotation_euler", 269, (0, 0, 0)); key(hero, "rotation_euler", 281, (0, 0, 0))
    runner_frames(hero, 282, 300, -3.5, -10.5, 3.0)
    key(hero, "location", 301, (3, 0, -300))

    # front fill for the players (panic + run shots)
    area("PlayerFill", (3.5, -10, 2.5), 110, (1, 0.95, 0.9), 2, target=hero)

    # ================= ANIMATION: shots =================
    # cam / aim / ghast: (frame, value) lists; a key at the first frame of each shot makes a hard cut.
    C, A, GH = [], [], []
    def shot(f0, f1, c0, c1, a0, a1, g0=None, g1=None):
        C.extend([(f0, c0), (f1, c1)]); A.extend([(f0, a0), (f1, a1)])
        if g0: GH.extend([(f0, g0), (f1, g1 or g0)])
    FAR = (0, 60, 14)  # ghast parked in the fog
    shot(31, 75, (R + 2.2, 3.7, 1.75), (R + 2.2, 3.95, 1.7), (R + 2.2, 5.6, 1.75), (R + 2.2, 5.6, 1.75), FAR)          # B cat yawns
    shot(76, 121, (0, -7.5, 1.6), (0, -7.0, 1.7), (0, 6, 4.0), (0, 6, 4.4), (0, 16, 9.5), (0, 12, 9))              # C crowd runs
    shot(122, 158, (-2, -12, 4.0), (-2, 6, 5.0), (-2, 30, 6), (-1, 40, 7), FAR)                                      # D deep in the Nether
    shot(159, 191, (0, 1, 6.0), (-2, 3, 6.2), (-6, 22, 5), (-9, 25, 6), FAR)                                      # E lava everywhere
    shot(192, 220, (0, -6, 4.5), (0, -5.5, 4.7), (0, 12, 8), (0, 12, 8), (0, 30, 10))                                # F that scream
    shot(221, 232, (0, -5.6, 5.5), (0, -5.0, 5.6), (0, 2, 7.2), (0, 2, 7.2), (0, 2.5, 7.2), (0, 1.5, 7.2))           # G a Ghast
    shot(233, 268, (3, -8, 3), (2.6, -7.5, 3.2), (0, 4, 6.5), (0, 4, 6.5), (0, 6, 8))                                # H fireballs
    shot(269, 281, (3, -7.6, 1.8), (3, -7.5, 1.8), (3, -6, 1.75), (3, -6, 1.75), (2, 8, 8))                      # I you panic
    shot(282, 300, (3.4, -12.5, 1.5), (3.4, -12.8, 1.6), (3, -4, 2.2), (3, -6, 2.4), (2, 8, 8), (2, 4, 8))             # J you run
    shot(301, 363, (R, -1.8, 2.5), (R, 0.6, 2.3), (R, 8, 2.6), (R, 8, 2.5), FAR)                                     # K composer's room
    shot(364, 386, (0, -7.5, 5.2), (0, -7, 5.3), (0, 2, 7), (0, 2, 7), (0, 2, 7))                                    # L no monster
    shot(387, 401, (R + 1.6, 3.6, 1.6), (R + 1.75, 3.9, 1.6), (R + 2.2, 5.6, 1.6), (R + 2.2, 5.6, 1.6), FAR)         # M just his cat
    shot(402, 489, (R + 0.2, 2.6, 2.1), (R + 1.0, 3.4, 1.9), (R + 1.8, 5.6, 1.4), (R + 2.0, 5.6, 1.5), FAR)          # N recorded the nap
    shot(490, 517, (R - 2.6, 1.0, 1.7), (R - 2.6, 2.2, 1.75), (R - 2.6, 4.2, 1.6), (R - 2.6, 4.2, 1.6), FAR)         # O the twist + Quirk
    shot(518, 561, (J, -4.2, 1.3), (J, -3.6, 1.2), (J, 0, 0.8), (J, 0, 0.8), FAR)                                    # P cat vs ocelot
    shot(562, 598, (J - 1.0, -2.0, 0.85), (J - 1.0, -1.8, 0.85), (J - 1.0, 0, 0.7), (J - 1.0, 0, 0.7), FAR)          # Q never meowed clearly
    shot(599, 644, (J, -4.6, 1.5), (J, -4.4, 1.5), (J, 0, 1.0), (J, 0, 1.0), FAR)                                    # R lost the job
    shot(645, 673, (0, -6.2, 5.6), (0, -5.6, 5.7), (0, 2, 7.6), (0, 2, 7.6), (0, 2, 7.3))                            # S became the Ghast
    shot(674, END, (0, -6.0, 5.6), tuple(CAM1), (0, 2, 7.6), tuple(AIM1), (0, 2, 7.3), tuple(GH1))                   # T glide back = frame 1
    for f, v in C: key(cam, "location", f, v)
    for f, v in A: key(aim, "location", f, v)
    for f, v in GH: key(ghast, "location", f, v)
    key(ghast, "scale", 31, (1, 1, 1))
    FL.energy = 0; FL.keyframe_insert("energy", frame=19)  # hook fireball light off once it has passed

    # ghast face: 0 closed, 1 scream
    sockkey(ghast_face, [(31, 0.0), (76, 1.0), (122, 0.0), (221, 0.0), (223, 1.0), (364, 0.0)])
    interp(bpy.data.materials["GhastFace"].node_tree, 'CONSTANT')

    # extra fireballs (H) from the mouth past the camera
    m_fire = bpy.data.materials["Fireball"]
    for k, (s, end_x) in enumerate([(234, 4.5), (241, -2.5), (249, 1.0)]):
        fb = boxes_object(f"Fire{k}", [((-0.55, -0.55, -0.55), (0.55, 0.55, 0.55), 0, 'fit', None)], [m_fire])
        L = bpy.data.lights.new(f"FireL{k}", 'POINT'); L.energy = 2500; L.color = (1, 0.5, 0.1)
        lo = bpy.data.objects.new(f"FireL{k}", L); lo.parent = fb; sc.collection.objects.link(lo)
        keys(fb, "location", [(s, (0, 4, 7.2)), (s + 12, (end_x, -9, 3.0))], 'LINEAR')
        keys(fb, "scale", [(1, (0, 0, 0)), (s - 1, (0, 0, 0)), (s, (0.8, 0.8, 0.8)), (s + 12, (1.3, 1.3, 1.3)), (s + 13, (0, 0, 0))], 'LINEAR')
        keys(fb, "rotation_euler", [(s, (0, 0, 0)), (s + 12, (2.5, 1.5, 0.5))], 'LINEAR')
        for f, e in ((1, 0), (s - 1, 0), (s, 2500), (s + 12, 2500), (s + 13, 0)): L.energy = e; L.keyframe_insert("energy", frame=f)

    # cat: room until the jungle, then back; faces per shot
    keys(cat, "location", [(1, (R + 2.2, 5.6, 1.15)), (518, (J - 1.0, 0, 0)), (645, (R + 2.2, 5.6, 1.15))], 'CONSTANT')
    set_face(catface, 1, 0); set_face(catface, 40, 1); set_face(catface, 66, 0)                # yawn
    set_face(catface, 387, 2); set_face(catface, 402, 0); set_face(catface, 456, 2)           # awake, nap, woken up
    set_face(catface, 518, 2); set_face(catface, 566, 3); set_face(catface, 582, 2); set_face(catface, 588, 3); set_face(catface, 599, 2)
    interp(catface.node_tree, 'CONSTANT')
    keys(cat, "rotation_euler", [(1, (0, 0, 0)), (456, (0, 0, 0)), (459, (0, 0, 0.25)), (463, (0, 0, -0.2)), (467, (0, 0, 0))])
    for f in range(1, END + 1, 3):
        key(cattail, "rotation_euler", f, (0.3 * math.sin(f * 0.25), 0, 0.4 * math.sin(f * 0.18)))
    # wake-up jump
    keys(cat, "location", [(455, (R + 2.2, 5.6, 1.15)), (458, (R + 2.2, 5.6, 1.45)), (462, (R + 2.2, 5.6, 1.15)),
                            (517, (R + 2.2, 5.6, 1.15)), (644, (J - 1.0, 0, 0))])
    # Quirk jumps in shock
    keys(q, "location", [(490, (R - 2.6, 4.2, 0)), (493, (R - 2.6, 4.2, 0.45)), (498, (R - 2.6, 4.2, 0)), (517, (R - 2.6, 4.2, 0))])
    set_face(qface, 1, 0); set_face(qface, 492, 1)
    interp(qface.node_tree, 'CONSTANT')
    # job sign moves from the cat to the ocelot
    keys(sign, "location", [(599, (J - 1.0, 0.0, 1.9)), (606, (J - 1.0, 0.0, 2.6)), (618, (J + 1.0, 0.0, 2.6)), (624, (J + 1.0, 0.0, 1.9))])
    # ocelot bobs happily after getting the job
    keys(ocel, "location", [(1, (J + 1.0, 0, 0)), (624, (J + 1.0, 0, 0)), (628, (J + 1.0, 0, 0.25)), (632, (J + 1.0, 0, 0))])
    # people + Quirk are drawn by the old engine as flat cartoon stickmen (channel look), not in Blender
    for ob in bpy.data.objects:
        if ob.name.startswith(("Runner", "Hero", "Quirk", "BangQuirk", "PlayerFill")):
            ob.hide_render = True
    return sc

def export_cam(sc, path):
    """camera per frame for the engine, in three.js axes (x, z, -y), vertical fov in degrees."""
    import json
    cam = sc.camera; out = []
    for f in range(1, END + 1):
        sc.frame_set(f); m = cam.matrix_world; p = m.translation; d = -m.col[2].xyz
        look = p + d * 10
        out.append([round(v, 4) for v in (p.x, p.z, -p.y, look.x, look.z, -look.y)])
    fov = math.degrees(2 * math.atan(18 / cam.data.lens))
    json.dump({"fov": round(fov, 3), "frames": out}, open(path, "w"))
    print("TQ: camera saved", path)

# ---------------------------------------------------------------- run
if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    sc = build()
    d = os.environ.get("TQ_OUT") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "videos", "ghast", "render")
    os.makedirs(d, exist_ok=True)
    if "--half" in args: sc.render.resolution_percentage = 50
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(d, "ghast_video.blend"))
    sc.render.image_settings.file_format = 'PNG'
    if "--cam" in args:
        export_cam(sc, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "engine", "app", "public", "ghast", "cam.json"))
    if "--stills" in args:
        for f in [int(x) for x in args[args.index("--stills") + 1].split(",")]:
            sc.frame_set(f); sc.render.filepath = os.path.join(d, "check", f"f{f:03d}.png")
            bpy.ops.render.render(write_still=True)
        print("TQ: stills done")
    if "--anim" in args:
        if "--from" in args: sc.frame_start = int(args[args.index("--from") + 1])
        sc.render.filepath = os.path.join(d, "frames", "f_")
        sc.render.use_overwrite = "--redo" in args
        bpy.ops.render.render(animation=True)
        print("TQ: frames done")
