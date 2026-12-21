#!/usr/bin/env python3
"""Resh v7.2: UV de verdade (xatlas) + textura 2048 assada por projecao
das vistas frente/costas/lado com teste de oclusao por depth buffer.

Substitui a pintura por zonas da v7.1. Buracos onde nenhuma vista alcanca
(interior do cabelo, entre pernas) sao preenchidos pela cor projetada do
vertice valido mais proximo na superficie; margem dos islands e dilatada
pra nao sangrar no mipmap. Saida: resh-humanoit-v72.glb + textura PNG.
"""
import io, json, struct, sys
import numpy as np
from PIL import Image
from numba import njit
from scipy.spatial import cKDTree
from scipy import ndimage
import xatlas

sys.path.insert(0, '/home/hatch/workspace/cidade-flutuante/blender')
from projecao_resh import (BASE, LM_Y, LM_PY, load_glb_parts, combined,
                           prepare, sample_point, grade)

TEX = 2048
parts = load_glb_parts(f'{BASE}/blender/resh-humanoit-v71.glb')
pos, nrm, idx, owner, imgs, bufs, cxs, ss, scale = prepare(parts)
print('verts', len(pos), 'tris', len(idx))

# ---------- UV atlas ----------
atlas = xatlas.Atlas()
atlas.add_mesh(pos.astype(np.float32), idx.astype(np.uint32),
               nrm.astype(np.float32))
chart = xatlas.ChartOptions()
chart.max_iterations = 4
pack = xatlas.PackOptions()
pack.resolution = TEX
pack.padding = 6
pack.bilinear = True
atlas.generate(chart, pack)
vmapping, indices, uvs = atlas.get_mesh(0)
print('atlas', atlas.width, atlas.height, 'charts', atlas.chart_count,
      'util', round(float(atlas.utilization), 3),
      'uv max', uvs.max(0), 'new verts', len(vmapping))
if uvs.max() > 1.5:      # xatlas devolve em pixels quando resolution e dada
    uvs = uvs / np.array([atlas.width, atlas.height], np.float32)
tris = indices.reshape(-1, 3).astype(np.int64)
wpos = pos[vmapping]
wnrm = nrm[vmapping]
wowner = owner[vmapping]

# ---------- cores validas por vertice (pra preencher buracos) ----------
vcol = np.zeros((len(pos), 3)); vw = np.zeros(len(pos))
for i in range(len(pos)):
    c, w = sample_point(pos[i], nrm[i], imgs, bufs, cxs, ss, LM_Y, LM_PY, scale, 0.03)
    vcol[i] = c; vw[i] = w
print('vertices sem vista:', round(float((vw == 0).mean()), 4))
vcol = grade(vcol)


@njit(cache=True)
def raster_bake(tris, uvs_px, wpos, wnrm, wowner, imgs, bufs, cxs, ss, lm_y, lm_py,
                scale, tex, wbuf, covered, texpos, texowner):
    H = tex.shape[0]; W = tex.shape[1]
    for t in range(len(tris)):
        a, b, c = tris[t, 0], tris[t, 1], tris[t, 2]
        x0 = max(int(np.floor(min(uvs_px[a, 0], uvs_px[b, 0], uvs_px[c, 0]))), 0)
        x1 = min(int(np.ceil(max(uvs_px[a, 0], uvs_px[b, 0], uvs_px[c, 0]))), W - 1)
        y0 = max(int(np.floor(min(uvs_px[a, 1], uvs_px[b, 1], uvs_px[c, 1]))), 0)
        y1 = min(int(np.ceil(max(uvs_px[a, 1], uvs_px[b, 1], uvs_px[c, 1]))), H - 1)
        den = ((uvs_px[b, 1] - uvs_px[c, 1]) * (uvs_px[a, 0] - uvs_px[c, 0])
               + (uvs_px[c, 0] - uvs_px[b, 0]) * (uvs_px[a, 1] - uvs_px[c, 1]))
        if abs(den) < 1e-9:
            continue
        for yy in range(y0, y1 + 1):
            for xx in range(x0, x1 + 1):
                cxp = xx + 0.5; cyp = yy + 0.5
                w0 = ((uvs_px[b, 1] - uvs_px[c, 1]) * (cxp - uvs_px[c, 0])
                      + (uvs_px[c, 0] - uvs_px[b, 0]) * (cyp - uvs_px[c, 1])) / den
                w1 = ((uvs_px[c, 1] - uvs_px[a, 1]) * (cxp - uvs_px[c, 0])
                      + (uvs_px[a, 0] - uvs_px[c, 0]) * (cyp - uvs_px[c, 1])) / den
                w2 = 1.0 - w0 - w1
                if w0 < -0.001 or w1 < -0.001 or w2 < -0.001:
                    continue
                p = w0 * wpos[a] + w1 * wpos[b] + w2 * wpos[c]
                n = w0 * wnrm[a] + w1 * wnrm[b] + w2 * wnrm[c]
                nl = np.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2])
                if nl > 0:
                    n = n / nl
                covered[yy, xx] = True
                texpos[yy, xx] = p
                texowner[yy, xx] = wowner[a]
                col, w = sample_point(p, n, imgs, bufs, cxs, ss, lm_y, lm_py, scale, 0.03)
                if w > wbuf[yy, xx]:
                    wbuf[yy, xx] = w
                    tex[yy, xx] = col


tex = np.zeros((TEX, TEX, 3))
wbuf = np.zeros((TEX, TEX))
covered = np.zeros((TEX, TEX), bool)
texowner = np.full((TEX, TEX), -1, np.int64)
texpos = np.zeros((TEX, TEX, 3), np.float32)
uvs_px = uvs.astype(np.float64) * TEX
# glTF: v=0 no topo da imagem; xatlas ja entrega v crescendo pra baixo na
# imagem do atlas, entao rasterizamos direto nas linhas da textura.
raster_bake(tris, uvs_px, wpos, wnrm, wowner, imgs, bufs, cxs, ss, LM_Y, LM_PY,
            scale, tex, wbuf, covered, texpos, texowner)
valid = covered & (wbuf > 0)
print('texels cobertos', round(float(covered.mean()), 3),
      'validos', round(float(valid.mean()), 3),
      'buracos', round(float((covered & ~valid).mean()), 4))
tex[valid] = grade(tex[valid])

# ---------- preencher buracos: vertice valido mais proximo ----------
holes = covered & ~valid
if holes.any():
    tree = cKDTree(pos[vw > 0])
    _, nn = tree.query(texpos[holes], workers=4)
    tex[holes] = vcol[vw > 0][nn]
    # buraco na cabeca acima dos ombros: cabelo, nao blusa/pele de baixo
    head_pi = [i for i, p in enumerate(parts) if p['name'] == 'Cabeca'][0]
    hair_v = (vw > 0) & (owner == head_pi) & (pos[:, 1] > 1.52) & \
             (vcol[:, 0] > vcol[:, 1] * 1.35)
    hh = holes & (texowner == head_pi) & (texpos[:, :, 1] > 1.45)
    if hh.any() and hair_v.any():
        htree = cKDTree(pos[hair_v])
        _, hn = htree.query(texpos[hh], workers=4)
        tex[hh] = vcol[hair_v][hn]
        print('buracos cabeca->cabelo', int(hh.sum()))
    # suaviza so a regiao preenchida (2 passadas 3x3)
    filled = holes.copy()
    for _ in range(2):
        blur = ndimage.uniform_filter(tex, size=(3, 3, 1))
        tex[filled] = 0.55 * tex[filled] + 0.45 * blur[filled]

# ---------- dilatar margem dos islands (mipmap) ----------
dist, inds = ndimage.distance_transform_edt(~covered, return_indices=True)
margin = (~covered) & (dist <= 14)
tex[margin] = tex[inds[0][margin], inds[1][margin]]

tex_img = Image.fromarray(np.round(np.clip(tex, 0, 1) * 255).astype(np.uint8))
tex_img.save(f'{BASE}/blender/resh-textura-v72.png')
print('textura salva')
np.savez(f'{BASE}/blender/resh-v72-uv.npz', vmapping=vmapping, tris=tris, uvs=uvs)

# ---------- montar GLB segmentado com textura ----------
jpg = io.BytesIO()
tex_img.save(jpg, 'JPEG', quality=88)
jpg = jpg.getvalue()

bin_parts = []
views = []
accessors = []


def add_buffer(data, target=None):
    off = sum(len(b) for b in bin_parts)
    pad = (4 - len(data) % 4) % 4
    bin_parts.append(data + b'\0' * pad)
    v = dict(buffer=0, byteOffset=off, byteLength=len(data))
    if target:
        v['target'] = target
    views.append(v)
    return len(views) - 1


def add_accessor(view, ctype, count, typ, mn=None, mx=None):
    a = dict(bufferView=view, componentType=ctype, count=int(count), type=typ)
    if mn is not None:
        a['min'] = [float(x) for x in mn]; a['max'] = [float(x) for x in mx]
    accessors.append(a)
    return len(accessors) - 1


nodes, meshes = [], []
for pi, part in enumerate(parts):
    tri_mask = wowner[tris[:, 0]] == pi
    pt = tris[tri_mask]
    used = np.unique(pt)
    remap = -np.ones(len(wpos), np.int64)
    remap[used] = np.arange(len(used))
    local = (wpos[used] - part['tr']).astype(np.float32)
    ln_ = np.round(np.clip(wnrm[used], -1, 1) * 127).astype(np.int8)
    luv = np.round(np.clip(uvs[used], 0, 1) * 65535).astype(np.uint16)
    lidx = remap[pt].reshape(-1).astype(np.uint16)
    pa = add_accessor(add_buffer(local.tobytes(), 34962), 5126, len(local),
                      'VEC3', local.min(0), local.max(0))
    na = add_accessor(add_buffer(ln_.tobytes(), 34962), 5120, len(ln_), 'VEC3')
    accessors[na]['normalized'] = True
    ta = add_accessor(add_buffer(luv.tobytes(), 34962), 5123, len(luv), 'VEC2')
    accessors[ta]['normalized'] = True
    ia = add_accessor(add_buffer(lidx.tobytes(), 34963), 5123, len(lidx), 'SCALAR')
    meshes.append(dict(name=part['name'], primitives=[dict(
        attributes=dict(POSITION=pa, NORMAL=na, TEXCOORD_0=ta),
        indices=ia, material=0)]))
    nodes.append(dict(name=part['name'], mesh=pi,
                      translation=[float(x) for x in part['tr']]))
    print(part['name'], 'verts', len(used), 'tris', len(pt))

img_view = add_buffer(jpg)
gltf = dict(
    asset=dict(version='2.0', generator='bake_resh_v72'),
    scene=0,
    scenes=[dict(nodes=[len(nodes)])],
    nodes=nodes + [dict(name='Resh', children=list(range(len(nodes))))],
    meshes=meshes,
    materials=[dict(name='AquarelaTextura', doubleSided=True,
                    pbrMetallicRoughness=dict(
                        baseColorTexture=dict(index=0),
                        metallicFactor=0.0, roughnessFactor=0.92))],
    textures=[dict(source=0, sampler=0)],
    images=[dict(bufferView=img_view, mimeType='image/jpeg', name='resh-v72')],
    samplers=[dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)],
    accessors=accessors, bufferViews=views,
    buffers=[dict(byteLength=sum(len(b) for b in bin_parts))],
)
js = json.dumps(gltf).encode()
js += b' ' * ((4 - len(js) % 4) % 4)
blob = b''.join(bin_parts)
out = (struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob))
       + struct.pack('<II', len(js), 0x4E4F534A) + js
       + struct.pack('<II', len(blob), 0x004E4942) + blob)
dst = f'{BASE}/blender/resh-humanoit-v72.glb'
open(dst, 'wb').write(out)
print('GLB', dst, len(out), 'jpeg', len(jpg))
