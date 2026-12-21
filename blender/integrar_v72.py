import base64, gzip, pathlib, re, shutil, hashlib
BASE=pathlib.Path.home()/"workspace/cidade-flutuante"
html_path=BASE/"cidade-flutuante.html"
html=html_path.read_text()
shutil.copy(html_path, BASE/"blender/backup-v71.html")
glb=(BASE/"blender/resh-humanoit-v72.glb").read_bytes()
b64=base64.b64encode(gzip.compress(glb,9)).decode()
new,n=re.subn(r'const RESH_GLB_GZ="[^"]*";', f'const RESH_GLB_GZ="{b64}";', html, count=1)
assert n==1, n
new=new.replace("Cidade Flutuante v6 (Resh refeita no Blender: subdivisao suave + textura aquarela):",
                "Cidade Flutuante v7.2 (Resh da mesh Humanoit com UV + textura 2048 projetada das vistas aquarela):",1)
html_path.write_text(new)
shutil.copy(html_path, BASE/"index.html")
# verificacao: extrai e confere byte a byte
m=re.search(r'const RESH_GLB_GZ="([^"]*)";', new)
back=gzip.decompress(base64.b64decode(m.group(1)))
print('html bytes',len(new),'b64',len(b64),'glb confere',back==glb,
      hashlib.md5(html_path.read_bytes()).hexdigest(),
      hashlib.md5((BASE/"index.html").read_bytes()).hexdigest())
