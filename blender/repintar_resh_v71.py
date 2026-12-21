#!/usr/bin/env python3
"""Repinta a Resh v7 (mesh Humanoit segmentada) por zonas saturadas.

A v7 saiu lavada/rosa: projecao das ilustracoes misturada com fundo branco
apagou o contraste entre blusa/calca/pele e o espartilho quase sumiu.
Aqui cada zona recebe cor cheia tirada das vistas originais
(resh_front/back/side.png), com variacao por ruido + luminancia antiga
so como sombreamento. Saida: resh-humanoit-v71.glb (COLOR_0 linear, glTF).
"""
import struct, json, shutil
import numpy as np

SRC = '/home/hatch/workspace/cidade-flutuante/blender/resh-humanoit.glb'
BAK = '/home/hatch/workspace/cidade-flutuante/blender/resh-humanoit-v7.glb'
DST = '/home/hatch/workspace/cidade-flutuante/blender/resh-humanoit-v71.glb'
shutil.copyfile(SRC, BAK)

d = bytearray(open(SRC, 'rb').read())
ln = struct.unpack('<I', d[12:16])[0]
j = json.loads(d[20:20+ln])
off = 20 + ln
bln = struct.unpack('<I', d[off:off+4])[0]
buf_off = off + 8

def acc(i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
    dt = {5126:'f4',5123:'u2',5125:'u4',5121:'u1'}[a['componentType']]
    n = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    start = buf_off + bv.get('byteOffset',0) + a.get('byteOffset',0)
    return np.frombuffer(bytes(d), dtype=dt, count=a['count']*n,
                         offset=start).reshape(-1,n), start

def hexc(h):
    return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)], float)

PAL = {
 'hair':   hexc('a8320d'), 'hair_hi': hexc('d95d1e'),
 'skin':   hexc('d99a6c'), 'blouse':  hexc('d9c08d'),
 'corset': hexc('6e3b1e'), 'strap':   hexc('54300f'),
 'belt':   hexc('47260e'), 'pants':   hexc('87743f'),
 'cuff':   hexc('66582c'), 'boot':    hexc('5d341c'),
 'boot_strap': hexc('3a1e0c'), 'sole': hexc('2e1a0e'),
 'bag':    hexc('7c4a24'), 'flap':    hexc('5a3416'),
 'glove':  hexc('6e4022'), 'glass':   hexc('4f93a8'),
 'bottle': hexc('5f737d'), 'brass':   hexc('c9973f'),
 'dark':   hexc('3a2412'),
}

def paint(name, w, nrm, old):
    x, y, z = w[:,0], w[:,1], w[:,2]
    col = np.tile(PAL['pants'], (len(w),1))
    def setz(mask, key):
        col[mask] = PAL[key]
    if name == 'Cabeca':
        setz(np.ones(len(w),bool), 'hair')
        # rosto: frente, faixa dos olhos/bochecha, centro
        face = (z > 0.005) & (np.abs(x) < 0.095) & (y > 1.46) & (y < 1.73)
        setz(face, 'skin')
        # pescoco
        setz((y < 1.50) & (z > -0.06) & (np.abs(x) < 0.07), 'skin')
        # orelhas
        setz((np.abs(x) > 0.105) & (y > 1.52) & (y < 1.66) & (z > -0.03), 'skin')
        # diadema: faixa na testa (frente/laterais, altura da franja)
        band = (y > 1.665) & (y < 1.735) & (z > -0.10)
        setz(band, 'strap')
        # lentes do diadema: lado +x da testa, salientes
        setz(band & (x > 0.05) & (z > 0.03), 'brass')
        # mechas claras do coque
        hi = (np.sin(x*55 + y*40) + np.sin(z*60 - y*25)) > 1.15
        col[hi & (col == PAL['hair']).all(1)] = PAL['hair_hi']
    elif name in ('ArmR','ArmL'):
        setz(np.ones(len(w),bool), 'blouse')          # manga bufante
        setz((y > 1.12) & (y < 1.165), 'strap')        # tira do braco
        setz((y <= 1.10) & (y > 1.005), 'skin')       # antebraco
        setz(y <= 1.005, 'glove')                     # luva
        setz(y < 0.955, 'skin')                       # dedos
        # engrenagem de latao na manga (detecta pelo brilho antigo)
        setz((y > 1.17) & (y < 1.32) & (np.abs(x) > 0.24) & (old[:,2] > 0.62), 'brass')
    elif name in ('LegR','LegL'):
        setz(np.ones(len(w),bool), 'pants')
        setz((y > 0.775) & (y < 0.845), 'strap')      # tira da coxa
        setz((y >= 0.375) & (y < 0.45), 'cuff')       # punho da calca
        setz((y >= 0.335) & (y < 0.368), 'skin')      # canela
        setz(y < 0.325, 'boot')
        # tiras cruzadas da bota
        ang = np.arctan2(z - np.median(z[y<0.3]), x - np.median(x[y<0.3]))
        cross = (y < 0.325) & (np.sin(y*34 + ang*2.2) > 0.55)
        setz(cross, 'boot_strap')
        setz(y < 0.035, 'sole')
        # cantil/pochete pendurados no quadril externo
        side = (np.abs(x) > 0.27) & (y > 0.62) & (y < 0.95)
        setz(side, 'bottle')
        setz(side & (y > 0.80), 'strap')
    elif name == 'Bolsa':
        setz(np.ones(len(w),bool), 'bag')
        setz(y > 0.93, 'flap')                        # tampa
        setz(y < 0.70, 'flap')                        # fundo/pochete
        # reservatorio de vidro: frente, cilindro (cor antiga azulada)
        glass = (z > 0.12) & (y > 0.72) & (y < 0.90) & (old[:,2] > old[:,0]*0.9)
        setz(glass, 'glass')
        setz((z > 0.145) & (y > 0.74) & (y < 0.88) & (x < 0.19), 'glass')
    else:  # Corpo
        setz(np.ones(len(w),bool), 'pants')           # quadril/calca
        setz(y >= 1.30, 'blouse')                     # peito/ombros
        corset = (y >= 0.985) & (y < 1.30) & (np.abs(x) < 0.20)
        setz(corset, 'corset')
        # recorte da blusa acima do espartilho na frente
        setz((y >= 1.24) & (y < 1.34) & (z > 0.05) & (np.abs(x) < 0.10), 'blouse')
        setz((y >= 1.40) & (z > -0.02) & (np.abs(x) < 0.06), 'skin')  # colo/pescoco
        setz((y >= 0.925) & (y < 0.985), 'belt')      # cinto
        # alca diagonal da bolsa (frente: ombro -x -> quadril +x; costas invertida)
        for sgn, zmask in ((1, z > 0.03), (-1, z < -0.03)):
            line_x = sgn * (0.30 - (y - 0.95) * 0.62)
            strap = zmask & (y > 0.95) & (y < 1.44) & (np.abs(x - line_x) < 0.035)
            setz(strap, 'strap')
        # pochete/cantil laterais abaixo do cinto
        side = (np.abs(x) > 0.20) & (y < 0.95)
        setz(side, 'bag')
        setz(side & (x < -0.27) & (y > 0.68), 'bottle')
        setz((y < 0.72) & (x < -0.15), 'flap')
    # variacao aquarela: ruido fino + luminancia antiga como sombreamento
    noise = 0.92 + 0.10*np.sin(x*47 + y*31) * np.sin(z*53 - y*17)
    lum = np.clip(old @ np.array([0.35,0.5,0.15]), 0, 1)
    shade = np.clip(0.80 + 0.45*lum, 0.78, 1.10) * noise
    shade *= np.clip(0.92 + 0.25*nrm[:,1], 0.80, 1.08)   # topo clareia
    return np.clip(col * shade[:,None], 0, 1)

for node in j['nodes']:
    if 'mesh' not in node: continue
    pr = j['meshes'][node['mesh']]['primitives'][0]
    pos,_ = acc(pr['attributes']['POSITION'])
    nrm,_ = acc(pr['attributes']['NORMAL'])
    old_raw, cstart = acc(pr['attributes']['COLOR_0'])
    w = pos.astype(float) + np.array(node.get('translation',[0,0,0]))
    old_lin = old_raw[:,:3].astype(float)/255
    old_srgb = np.where(old_lin <= 0.0031308, old_lin*12.92,
                        1.055*np.power(old_lin, 1/2.4) - 0.055)
    srgb = paint(node['name'], w, nrm.astype(float), old_srgb)
    lin = np.where(srgb <= 0.04045, srgb/12.92,
                   np.power((srgb+0.055)/1.055, 2.4))
    rgba = np.hstack([np.round(lin*255), np.full((len(w),1),255)]).astype(np.uint8)
    d[cstart:cstart+rgba.size] = rgba.tobytes()
    print(node['name'], 'media sRGB', srgb.mean(0).round(3))

open(DST,'wb').write(bytes(d))
print('ok', DST, len(d))
