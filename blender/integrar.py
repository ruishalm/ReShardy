#!/usr/bin/env python3
# Integra resh.glb + pecas.glb (Blender) no HTML unico da Cidade Flutuante.
import base64, gzip, pathlib, re, shutil

BASE = pathlib.Path.home() / "workspace/cidade-flutuante"
html_path = BASE / "cidade-flutuante.html"
html = html_path.read_text()
shutil.copy(html_path, BASE / "blender/backup-v4.html")

# --- GLTFLoader oficial r160 adaptado: import -> destructure do THREE embutido ---
loader = pathlib.Path("/tmp/GLTFLoader.js").read_text()
m = re.match(r"import \{([^}]*)\} from 'three';\nimport \{ toTrianglesDrawMode \} from '\.\./utils/BufferGeometryUtils\.js';\n", loader)
assert m, "cabecalho do GLTFLoader inesperado"
names = ",".join(n.strip() for n in m.group(1).split(",") if n.strip())
loader = loader[m.end():]
loader = loader.replace("export { GLTFLoader };", "")
loader = f"const {{{names}}} = THREE;\n" + """
function toTrianglesDrawMode(geometry, drawMode){
  if(drawMode===TrianglesDrawMode) return geometry;
  let index=geometry.getIndex();
  if(index===null){ const pos=geometry.getAttribute('position'); const idx=[];
    for(let i=0;i<pos.count;i++) idx.push(i); geometry.setIndex(idx); index=geometry.getIndex(); }
  const indices=[]; const array=index.array;
  if(drawMode===TriangleFanDrawMode){ for(let i=1;i<array.length-1;i++) indices.push(array[0],array[i],array[i+1]); }
  else if(drawMode===TriangleStripDrawMode){ for(let i=0;i<array.length-2;i++)
    i%2===0 ? indices.push(array[i],array[i+1],array[i+2]) : indices.push(array[i+1],array[i],array[i+2]); }
  else throw new Error('GLTFLoader: modo de desenho desconhecido: '+drawMode);
  geometry.setIndex(indices); return geometry;
}
""" + loader
assert "class GLTFLoader" in loader

anchor = "\n(()=>{\n// Reshardy"
assert anchor in html
html = html.replace(anchor, "\n// ---- GLTFLoader (three r160, embutido p/ arquivo unico) ----\n" + loader + anchor, 1)
html = html.replace("Cidade Flutuante v4:", "Cidade Flutuante v5 (Resh e pecas modeladas no Blender):", 1)

def gz_b64(p):
    return base64.b64encode(gzip.compress(p.read_bytes(), 9)).decode()

resh_b64 = gz_b64(BASE / "blender/resh.glb")
pecas_b64 = gz_b64(BASE / "blender/pecas.glb")

blender_code = r"""
// ---------- modelos do Blender (glTF embutido gzip+base64) ----------
const blenderStats={resh:false,pecas:0,distintas:0};
const RESH_GLB_GZ="__RESH__";
const PECAS_GLB_GZ="__PECAS__";
async function gunzipB64(b64){
  const bin=atob(b64), bytes=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(stream).arrayBuffer();
}
function prepBlenderModel(root){
  root.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true;
    const ms=Array.isArray(o.material)?o.material:[o.material];
    for(const mt of ms){ if(mt.metalness!==undefined) mt.metalness*=.55;
      if(mt.transparent) o.castShadow=false; } } });
  return root;
}
const gltfLoader=new GLTFLoader();
async function loadBlender(){
  try{
    const [reshBuf,pecasBuf]=await Promise.all([gunzipB64(RESH_GLB_GZ),gunzipB64(PECAS_GLB_GZ)]);
    const reshGltf=await gltfLoader.parseAsync(reshBuf,'');
    const model=prepBlenderModel(reshGltf.scene);
    model.scale.setScalar(.94);
    hero.add(model);
    const byName=n=>model.getObjectByName(n);
    hero.userData.arms=[byName('ArmR'),byName('ArmL')].filter(Boolean);
    hero.userData.legs=[byName('LegR'),byName('LegL')].filter(Boolean);
    hero.userData.head=byName('Cabeca'); hero.userData.bag=byName('Bolsa');
    hero.userData.scarf=null; blenderStats.resh=true;
    const pecasGltf=await gltfLoader.parseAsync(pecasBuf,'');
    placePecas(prepBlenderModel(pecasGltf.scene));
  }catch(err){ console.warn('Modelos Blender nao carregaram, usando reserva:',err);
    if(!blenderStats.resh&&!hero.children.length) hero.add(heroFallback); }
  if(params.get('selftest')&&window.__runSelftest) window.__runSelftest();
}
function placePecas(root){
  // [nome, x,y,z, rotY, escala, giro] — as 24 pecas + clones extras p/ densidade
  const P=[
   ['Peca01_EngrenagemGrande',-8.5,.88,2.2,.3,1.55,.5],
   ['Peca02_EngrenagemMedia',-17.4,3.25,-8.4,.8,1.45,-.85],
   ['Peca03_EngrenagemPequena',7.8,.38,2.45,0,1.35,1.25],
   ['Peca04_EngrenagemFina',5.6,5.35,-20.8,-.4,1.55,.42],
   ['Peca05_EngrenagemGrossa',-6.6,-1.78,18.9,.5,1.65,-.62],
   ['Peca06_EngrenagemAnel',-21.6,7.35,9.8,.7,1.75,.36],
   ['Peca07_EngrenagemDupla',23.6,2.35,-9.4,-.6,1.45,.72],
   ['Peca08_EngrenagemConica',20.2,-.85,17.6,1.25,1.5,.95],
   ['Peca09_CanoReto',-.5,.2,2.78,0,1.7,0],
   ['Peca10_Cotovelo90',-24.2,3.35,-13.6,.5,1.45,0],
   ['Peca11_CanoU',.4,-1.68,23.6,-.4,1.55,0],
   ['Peca12_CanoT',-4.2,.58,-2.72,.15,1.45,0],
   ['Peca13_CanoCruz',-1.2,5.5,-25.2,-.2,1.45,0],
   ['Peca14_CanoS',12.8,-.95,10.8,1.4,1.55,0],
   ['Peca15_CanoEspiral',-17.9,3.75,-14.2,.4,1.55,.55],
   ['Peca16_ValvulaRoda',3.4,.58,2.62,0,1.55,0],
   ['Peca17_Manometro',-19.8,3.7,-7.6,.65,1.55,0],
   ['Peca18_Manifold',-3.2,-1.72,17.8,.3,1.55,0],
   ['Peca19_TuboCristal',9.6,1.0,-1.9,0,1.65,0],
   ['Peca20_Chamine',21.2,-.62,11.8,1.1,1.75,0],
   ['Peca21_Tanque',16.4,2.5,-14.6,-.5,1.75,0],
   ['Peca22_BombaPistao',-23.6,3.42,-8.8,.75,1.55,0],
   ['Peca23_CotoveloDuplo',-14.8,7.0,14.6,2.2,1.55,0],
   ['Peca24_GradeTubos',-9.2,.58,-2.42,.1,1.55,0],
   // clones extras (mesmas pecas, mais clockwork nas naves)
   ['Peca01_EngrenagemGrande',1.8,-1.55,24.6,-.3,1.35,-.45],
   ['Peca06_EngrenagemAnel',14.2,-.75,17.2,1.5,1.45,-.4],
   ['Peca17_Manometro',6.2,1.05,-2.55,-.15,1.35,0],
   ['Peca16_ValvulaRoda',22.8,2.15,-14.8,-.7,1.4,0],
   ['Peca02_EngrenagemMedia',-15.2,7.0,9.6,1.1,1.3,.8],
   ['Peca19_TuboCristal',-24.6,3.85,-10.6,.5,1.45,0],
  ];
  const seen=new Set();
  for(const [name,x,y,z,ry,s,spin] of P){
    const src=root.getObjectByName(name); if(!src){ console.warn('peca nao achada',name); continue; }
    seen.add(name);
    const wrap=new THREE.Group(); wrap.position.set(x,y,z); wrap.rotation.y=ry; wrap.scale.setScalar(s);
    const inst=src.clone(true); wrap.add(inst); scene.add(wrap);
    blenderStats.pecas++;
    if(spin) anim.gears.push({g:inst,sp:spin});
  }
  blenderStats.distintas=seen.size;
}
"""

old_hero = """const hero=person({cloth:0xe8dcc0,cloth2:0x7a6248,bun:true,resh:true,scarf:true,skin:0xd8a878,hair:0xa8481e});
scene.add(hero);"""
assert old_hero in html
new_hero = blender_code.replace("__RESH__", resh_b64).replace("__PECAS__", pecas_b64) + """
const hero=new THREE.Group();
hero.userData={arms:[],legs:[],scarf:null,head:null,bag:null};
const heroFallback=person({cloth:0xe8dcc0,cloth2:0x7a6248,bun:true,resh:true,scarf:true,skin:0xd8a878,hair:0xa8481e});
scene.add(hero);
loadBlender();"""
html = html.replace(old_hero, new_hero, 1)

# animacao: pernas alternadas + cabeca/bolsa; bracos podem ainda nao ter carregado
html = html.replace(
 "    hero.userData.arms[0].rotation.x=-2.9; hero.userData.arms[1].rotation.x=-2.9;",
 "    for(const a of hero.userData.arms) a.rotation.x=-2.9;", 1)
old_swing = """    const swing=m>.08?Math.sin(player.walkPh)*.65:Math.sin(t*1.8)*.06;
    hero.userData.arms[0].rotation.x=swing; hero.userData.arms[1].rotation.x=-swing;"""
assert old_swing in html
html = html.replace(old_swing, """    const swing=m>.08?Math.sin(player.walkPh)*.65:Math.sin(t*1.8)*.06;
    if(hero.userData.arms.length>1){ hero.userData.arms[0].rotation.x=swing; hero.userData.arms[1].rotation.x=-swing; }
    if(hero.userData.legs.length>1){ const ls=m>.08?Math.sin(player.walkPh)*.55:0;
      hero.userData.legs[0].rotation.x=ls; hero.userData.legs[1].rotation.x=-ls; }
    if(hero.userData.head) hero.userData.head.rotation.x=m>.08?Math.sin(player.walkPh*2)*.045:Math.sin(t*1.8)*.03;
    if(hero.userData.bag) hero.userData.bag.rotation.x=m>.08?Math.sin(player.walkPh)*.09:Math.sin(t*1.8)*.02;""", 1)

# vistas de conferencia da Resh e das pecas
html = html.replace("  centralperto:{cam:V3(13.5,4.6,10.5),look:V3(-1,2.6,-1)},",
"""  centralperto:{cam:V3(13.5,4.6,10.5),look:V3(-1,2.6,-1)},
  resh:{cam:V3(7.4,1.55,3.4),look:V3(4.5,.98,0)},
  reshcostas:{cam:V3(1.8,1.7,-3.2),look:V3(4.5,.98,0)},
  pecas:{cam:V3(-1.5,2.6,10.5),look:V3(1.5,.4,0)},""", 1)
html = html.replace("if(view&&views[view]){ $('hud').style.display='none'; $('hint').style.display='none'; }",
"""if(view&&views[view]){ $('hud').style.display='none'; $('hint').style.display='none'; }
if(view==='resh'||view==='reshcostas') player.yaw=.7;""", 1)

# autoteste reexecutavel quando os modelos chegam
old_st = """if(params.get('selftest')){
  const checks=["""
assert old_st in html
html = html.replace(old_st, """if(params.get('selftest')){
  window.__runSelftest=()=>{
  const checks=[""", 1)
old_end = """  const pass=checks.filter(c=>c[1]).length;
  document.title=`SELFTEST ${pass}/${checks.length}`;
  console.log('SELFTEST',pass,'/',checks.length,checks.filter(c=>!c[1]).map(c=>c[0]));
  toast(`Autoteste: ${pass}/${checks.length}`,6);
}"""
assert old_end in html
html = html.replace(old_end, """    ['Resh do Blender',blenderStats.resh],
    ['24 pecas Blender',blenderStats.distintas>=24],
    ['pecas colocadas',blenderStats.pecas>=24],
  ];
  const pass=checks.filter(c=>c[1]).length;
  document.title=`SELFTEST ${pass}/${checks.length}`;
  console.log('SELFTEST',pass,'/',checks.length,checks.filter(c=>!c[1]).map(c=>c[0]),
    'BLENDER',JSON.stringify(blenderStats));
  toast(`Autoteste: ${pass}/${checks.length}`,6);
  };
  window.__runSelftest();
}""", 1)
# remove o fechamento duplicado da lista original de checks
html = html.replace("""    ['cilindros de comida',detailStats.cilindros>=6],
  ];
    ['Resh do Blender'""", """    ['cilindros de comida',detailStats.cilindros>=6],
    ['Resh do Blender'""", 1)

html_path.write_text(html)
shutil.copy(html_path, BASE / "index.html")
print("html bytes", len(html), "resh b64", len(resh_b64), "pecas b64", len(pecas_b64))
