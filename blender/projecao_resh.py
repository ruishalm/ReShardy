#!/usr/bin/env python3
"""Projecao das vistas aquarela (frente/costas/lado) sobre a mesh da Resh.

Cada vista e uma camera ortografica alinhada a mao aos marcos do corpo
(cabeca, ombro, cinto, punho da calca, bota) com warp vertical por trechos,
porque a ilustracao e a mesh nao tem exatamente as mesmas proporcoes.
Um depth buffer por vista (rasterizado da propria mesh) decide oclusao:
so amostra a vista onde o ponto e a superficie mais a frente nela.
Cor de papel/fundo e rejeitada; o que sobra sem vista e preenchido depois
por dilatacao no espaco UV (inpainting), nao por cor de zona.
"""
import struct, json
import numpy as np
from PIL import Image
from numba import njit

BASE = '/home/hatch/workspace/cidade-flutuante'
IMG = '/home/hatch/workspace/user/media_library/image'

# marcos verticais: y da mesh -> py na imagem (741px de altura)
LM_Y = np.array([0.0, 0.325, 0.41, 0.55, 0.95, 1.30, 1.42, 1.58, 1.847])
LM_PY = np.array([708., 600., 575., 520., 358., 245., 185., 138., 36.])

# vista: (imagem, cx_px, escala_x_px_por_unidade, eixo_horizontal, sinal)
# frente: px = cx + x*s | costas: px = cx - x*s | lado (+X): px = cx - z*s
VIEWS = {
    'front': ('resh_front.png', 207.0, 365.0),
    'back':  ('resh_back.png',  161.0, 365.0),
    'side':  ('resh_side.png',  154.0, 350.0),
}


def load_glb_parts(path):
    d = open(path, 'rb').read()
    ln = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + ln])
    off = 20 + ln
    bo = off + 8

    def acc(i):
        a = j['accessors'][i]
        bv = j['bufferViews'][a['bufferView']]
        dt = {5126: 'f4', 5123: 'u2', 5125: 'u4', 5121: 'u1'}[a['componentType']]
        n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        start = bo + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(d, dtype=dt, count=a['count'] * n,
                             offset=start).reshape(-1, n).copy(), start

    parts = []
    for node in j['nodes']:
        if 'mesh' not in node:
            continue
        pr = j['meshes'][node['mesh']]['primitives'][0]
        pos, _ = acc(pr['attributes']['POSITION'])
        nrm, _ = acc(pr['attributes']['NORMAL'])
        idx, _ = acc(pr['indices'])
        tr = np.array(node.get('translation', [0, 0, 0]), float)
        parts.append(dict(name=node['name'], tr=tr, pos=pos.astype(np.float64),
                          nrm=nrm.astype(np.float64),
                          world=pos.astype(np.float64) + tr,
                          idx=idx.reshape(-1, 3).astype(np.int64)))
    return parts


def combined(parts):
    pos, nrm, idx, owner = [], [], [], []
    base = 0
    for pi, p in enumerate(parts):
        pos.append(p['world']); nrm.append(p['nrm']); idx.append(p['idx'] + base)
        owner.append(np.full(len(p['world']), pi))
        base += len(p['world'])
    return (np.vstack(pos), np.vstack(nrm), np.vstack(idx),
            np.concatenate(owner))


def load_images():
    imgs = {}
    for view, (fn, cx, s) in VIEWS.items():
        a = np.asarray(Image.open(f'{IMG}/{fn}')).astype(np.float64) / 255.0
        imgs[view] = a
    return imgs


@njit(cache=True)
def warp_py(y, lm_y, lm_py):
    if y <= lm_y[0]:
        return lm_py[0] + (y - lm_y[0]) * (lm_py[1] - lm_py[0]) / (lm_y[1] - lm_y[0])
    for i in range(len(lm_y) - 1):
        if y <= lm_y[i + 1]:
            t = (y - lm_y[i]) / (lm_y[i + 1] - lm_y[i])
            return lm_py[i] + t * (lm_py[i + 1] - lm_py[i])
    i = len(lm_y) - 2
    return lm_py[i + 1] + (y - lm_y[i + 1]) * (lm_py[i + 1] - lm_py[i]) / (lm_y[i + 1] - lm_y[i])


@njit(cache=True)
def project(view_id, x, y, z, cx, s, lm_y, lm_py):
    """Retorna px, py, profundidade (maior = mais perto da camera)."""
    py = warp_py(y, lm_y, lm_py)
    if view_id == 0:    # frente, camera em +Z
        return cx + x * s, py, z
    if view_id == 1:    # costas, camera em -Z
        return cx - x * s, py, -z
    if view_id == 2:    # lado esquerdo dela, camera em +X (bolsa)
        return cx - z * s, py, x
    return cx - z * s, py, -x  # lado direito: mesma ilustracao espelhada em oclusao


@njit(cache=True)
def depth_buffer(pos, idx, view_id, cx, s, lm_y, lm_py, w, h, scale):
    buf = np.empty((h, w), np.float64)
    for i in range(h):
        for k in range(w):
            buf[i, k] = -1e9
    for t in range(len(idx)):
        px = np.empty(3); py = np.empty(3); dp = np.empty(3)
        for v in range(3):
            p = pos[idx[t, v]]
            a, b, c = project(view_id, p[0], p[1], p[2], cx, s, lm_y, lm_py)
            px[v] = a * scale; py[v] = b * scale; dp[v] = c
        x0 = max(int(np.floor(min(px[0], px[1], px[2]))), 0)
        x1 = min(int(np.ceil(max(px[0], px[1], px[2]))), w - 1)
        y0 = max(int(np.floor(min(py[0], py[1], py[2]))), 0)
        y1 = min(int(np.ceil(max(py[0], py[1], py[2]))), h - 1)
        den = (py[1] - py[2]) * (px[0] - px[2]) + (px[2] - px[1]) * (py[0] - py[2])
        if abs(den) < 1e-9:
            continue
        for yy in range(y0, y1 + 1):
            for xx in range(x0, x1 + 1):
                w0 = ((py[1] - py[2]) * (xx - px[2]) + (px[2] - px[1]) * (yy - py[2])) / den
                w1 = ((py[2] - py[0]) * (xx - px[2]) + (px[0] - px[2]) * (yy - py[2])) / den
                w2 = 1.0 - w0 - w1
                if w0 < -0.02 or w1 < -0.02 or w2 < -0.02:
                    continue
                d = w0 * dp[0] + w1 * dp[1] + w2 * dp[2]
                if d > buf[yy, xx]:
                    buf[yy, xx] = d
    return buf


@njit(cache=True)
def sample_bilinear(img, px, py):
    h = img.shape[0]; w = img.shape[1]
    x = min(max(px, 0.0), w - 1.001); y = min(max(py, 0.0), h - 1.001)
    x0 = int(x); y0 = int(y); fx = x - x0; fy = y - y0
    out = np.empty(3)
    for c in range(3):
        out[c] = (img[y0, x0, c] * (1 - fx) * (1 - fy) + img[y0, x0 + 1, c] * fx * (1 - fy)
                  + img[y0 + 1, x0, c] * (1 - fx) * fy + img[y0 + 1, x0 + 1, c] * fx * fy)
    return out


@njit(cache=True)
def valid_color(col, y):
    mx = max(col[0], col[1], col[2]); mn = min(col[0], col[1], col[2])
    mean = (col[0] + col[1] + col[2]) / 3.0
    sat = mx - mn
    if mean > 0.87 and sat < 0.15:      # papel/fundo (incl. mancha clara)
        return False
    if y < 0.12 and sat < 0.09:   # sombra do chao / papel nos pes
        return False
    return True


@njit(cache=True)
def sample_point(p, n, imgs, bufs, cxs, ss, lm_y, lm_py, scale, eps):
    """Cor sRGB projetada + peso total (0 = nenhuma vista valida)."""
    col = np.zeros(3); wsum = 0.0
    dots = np.empty(4)
    dots[0] = n[2]; dots[1] = -n[2]; dots[2] = n[0]; dots[3] = -n[0]
    for v in range(4):
        px, py, dep = project(v, p[0], p[1], p[2], cxs[v], ss[v], lm_y, lm_py)
        img = imgs[v]; buf = bufs[v]
        if px < 1 or py < 1 or px > img.shape[1] - 2 or py > img.shape[0] - 2:
            continue
        bx = int(px * scale); by = int(py * scale)
        if bx < 0 or by < 0 or bx >= buf.shape[1] or by >= buf.shape[0]:
            continue
        if dep < buf[by, bx] - eps:      # ocluido nesta vista
            continue
        if v == 3 and ((188 < px < 245 and 295 < py < 435) or
                       (192 < px < 218 and 238 < py < 272)):
            continue  # bolsa/engrenagem so existem no lado esquerdo dela
        c = sample_bilinear(img, px, py)
        if not valid_color(c, p[1]):
            continue
        d = dots[v]
        w = 0.04 + (d if d > 0 else 0.0) ** 1.5
        col += c * w; wsum += w
    if wsum > 0:
        col /= wsum
    return col, wsum


def prepare(parts):
    pos, nrm, idx, owner = combined(parts)
    imgs_d = load_images()
    order = ['front', 'back', 'side', 'side']
    H = max(imgs_d[v].shape[0] for v in order)
    W = max(imgs_d[v].shape[1] for v in order)
    imgs = np.ones((4, H, W, 3))
    for vi, v in enumerate(order):
        a = imgs_d[v]; imgs[vi, :a.shape[0], :a.shape[1]] = a
    cxs = np.array([VIEWS[v][1] for v in order])
    ss = np.array([VIEWS[v][2] for v in order])
    scale = 2.0
    bufs = np.empty((4, int(H * scale), int(W * scale)))
    for vi, v in enumerate(order):
        bufs[vi] = depth_buffer(pos, idx, vi, cxs[vi], ss[vi], LM_Y, LM_PY,
                                int(W * scale), int(H * scale), scale)
        print('depth', v, 'ok')
    return pos, nrm, idx, owner, imgs, bufs, cxs, ss, scale


def grade(col):
    """Saturacao/contraste suaves: a aquarela e clara, no jogo lavava."""
    lum = col @ np.array([0.299, 0.587, 0.114])
    col = lum[:, None] + (col - lum[:, None]) * 1.12
    col = (col - 0.5) * 1.03 + 0.5
    return np.clip(col, 0, 1)
