# Reshardy — Cidade Flutuante, protótipo v7.2

Steampunk mágico em **aquarela**: cada construção é uma **nave** — balões e dirigíveis de
sucata (casco de navio, envelope de lona remendada, engrenagens de latão, asas de morcego,
cristal) amarrados por passarelas, cordas e **canos**. Sem casa, sem plataforma solta:
anda-se nos conveses e nas passarelas entre eles.

**v7.2 — Resh com UV + textura projetada** (`blender/bake_resh_v72.py` +
`blender/projecao_resh.py`): mesma mesh branca do Humanoit, agora com UV
atlas de verdade (xatlas, 1874 charts) e **textura 2048 assada por projeção**
das vistas aquarela frente/costas/lado — cada vista é uma câmera ortográfica
alinhada aos marcos do corpo (warp vertical por trechos) com **depth buffer
da própria mesh** decidindo oclusão, cor de papel rejeitada e buracos
preenchidos pela cor projetada do vértice válido mais próximo. Resultado:
rosto com feição e lente do diadema, espartilho com ferramentas e cadarço
nas costas, alça diagonal, bolsa com reservatório azul, cantil, tiras de
coxa e das botas — conferido em render frente/costas/lado/¾ + zoom do rosto
em `prints-v72/`. GLB segmentado com os mesmos pivôs
(`blender/resh-humanoit-v72.glb`, 2,9 MB; textura em
`blender/resh-textura-v72.png`), embutido no HTML único (4,7 MB) e
autoteste **26/26** no Chromium headless. Ressalvas: sem rig/skinning
(cotovelo/joelho não dobram), mechas laterais mais claras que a ilustração
e FPS/toque reais seguem pendentes do reteste no aparelho.

**v7.1 — Resh repintada por zonas** (`blender/repintar_resh_v71.py`): a projeção
 da v7 saiu lavada/rosa (blusa, calça e pele no mesmo tom, espartilho sumindo);
 repintura com cores cheias das vistas originais — cabelo cobre, blusa creme,
 espartilho e botas marrom escuro, calça oliva, bolsa marrom com reservatório
 azul — conferida em render frente/costas/lado/¾ em `prints-v71/`.

**v7 — Resh do Humanoit** (`blender/resh-humanoit.glb`): mesh branca enviada
(`resh_white_mesh.glb`, 167k triângulos, sem UV/material/rig) decimada pra ~70k,
pintada por projeção das vistas aquarela frente/costas/lado (cor de vértice,
suavizada na malha) e segmentada com pivôs — `ArmR/ArmL`, `LegR/LegL`, `Cabeca`,
`Bolsa` — pra animação de andar/tirolesa existente. Autoteste 26/26; prints em
`prints-v7/`. Ressalva: segmentação é por região (sem rig/skinning), então cotovelo
e joelho não dobram — braço e perna giram inteiros no ombro/quadril.

**v6 — Resh refeita sem low-poly** (`blender/modelar_resh_v6.py`): perfis densos
interpolados (Catmull-Rom) com sombreamento suave, **texturas aquarela pintadas
proceduralmente** por material (mancha de pigmento, pesponto, veio de cabelo/couro,
trama de tecido, grão de papel) e detalhe geométrico — cadarço frontal cruzado com
ilhoses, barbatanas do espartilho, cachos e coque em tubos espirais, dedos articulados
com unha, dobras de tecido, remendo costurado, tiras da bota em hélice. Export decimado
(110k triângulos) sem perda visível; autoteste 26/26 com ela carregada no jogo.

**v5 — Resh e peças modeladas no Blender de verdade** (não mais cone mocado):

- **Resh em glTF** (`blender/resh.glb`, script `blender/modelar_resh_pecas.py`, fonte
  `blender/reshard.blend`): ruiva de coque cacheado com 2 mechinhas, rosto com olhos/
  sobrancelha/bochecha, diadema com 3 lentes acima da orelha direita, blusa bufante,
  espartilho cadarçado com ferramentas de relojoaria, bolsa de viagem com 2 reservatórios
  de vidro + cristal e tubinhos em U, chaparreiras, calça bufante, botas com tiras em
  espiral, cantil. Braços/pernas com pivô (balança ao andar, braços pra cima na tirolesa),
  cabeça e bolsa com balanço. Cor assada por vértice com mancha quente (aquarela).
- **24 peças Blender** (`blender/pecas.glb`): 8 engrenagens (grande/média/pequena/fina/
  grossa/anel/dupla/cônica, dentes de verdade) e 16 tubulações (cano reto com flange e
  parafusos, cotovelo 90, U, T, cruz, S, espiral, válvula de roda, manômetro com
  mostrador, manifold, tubo de cristal, chaminé, tanque rebitado, bomba de pistão,
  cotovelo duplo, grade de tubos). As 24 colocadas nas 7 naves + 6 clones extras;
  engrenagens girando.
- Modelos embutidos no HTML único (gzip+base64, GLTFLoader r160 embutido): arquivo
  ~1,6 MB, abre clicando, offline. Se o navegador não tiver DecompressionStream,
  cai pra Resh antiga de reserva.
- Blender 4.2 headless em `~/workspace/tools/blender-4.2.0-linux-x64/` (baixado de
  mirror; não vinha instalado). Rebuild: rodar o script no Blender e depois
  `blender/integrar.py` **sobre a v4** (`blender/backup-v4.html`) — o integrador é
  de mão única, não rodar sobre a v5 já integrada.

**v4 — nada liso, muita informação:**

- **Texturas carregadas**: envelopes com 34 remendos costurados, pesponto, ilhoses, carimbos
  e rabiscos ("não puxar", "cristal?"); cascos de chapas reaproveitadas com fileiras de
  rebites, placas aparafusadas, ferrugem escorrendo e nome pintado; conveses de tábua
  emendada com chapa. Bump map quebra a luz pra nada parecer plástico liso.
- **Rede de corda** abraçando cada envelope (meridianos, paralelos e diagonais), rede de
  carga sob o casco com caixote/barril/saco pendurados, sucata pendurada por corda,
  varal de roupa, fio de lanterninhas, bandeirolas, toldo de lona listrada remendada,
  prateleira de potes, escada de corda, âncora, antenas, periscópio, entulho no convés.
- **Tubo, cano e engrenagem em tudo**: manifold de 4 canos com cotovelos, válvulas e
  manômetros em cada nave jogável; trem de engrenagens engrenando na borda do convés;
  engrenagens grandes no costado ligadas por correia; cano em arco sobre a cabine;
  **canos de vapor ligando nave a nave** com válvula, manômetro e cristal no meio;
  relógios de cobre com pêndulo, tubos longitudinais e ramais (v3).
- **Gente**: ~30 moradores nos conveses e atravessando passarelas, **Cogs** de mecanismo
  no pescoço carregando caixote (aperta **E** perto de um e a Resh oferece uma tigela),
  autômato da polícia patrulhando a passarela a pé, cozinheiro no balcão de lámen.
- **Resh de verdade**: ruiva de coque com 2 mechinhas, diadema com 3 lentes recolhidas
  acima da orelha direita, espartilho com ferramentas finas, bolsa com 2 reservatórios
  de vidro e cristal, chaparreiras, botas de tiras enroladas, cantil.
- **Comida do conceito**: cilindros de pasta nutritiva de bronze (cap com engrenagem,
  torneira em J, 2 tubinhos externos com cristal no meio, tigela fumegando), cilindro de
  cogumelo invertido dourado/preto soltando esporos, balcão de **lámen das nuvens** no
  mercado, bancada da oficina com ferramentas e engrenagens de reserva.
- **Aquarela reforçada**: grão de papel mais presente, manchas de pigmento escorrendo
  nas bordas da tela, céu com faixas de cor e véus manchados, neblina mais perto pra
  horizonte dissolver em mancha, contorno de tinta nos volumes.

Lá em cima, inacessíveis, os 3 grandes (Arcanistas, Machinomantes, Metalmantes) descartam
restos que despencam pra cidade de baixo. Tu é a Resh, da oficina de quinquilharias do
velhinho: junta 8 restos/cristais.

## Como jogar
Abre `cidade-flutuante.html` direto no navegador (arquivo único, funciona offline).
- WASD anda **relativo à câmera** · arrasta o mouse pra olhar · Espaço pula · Shift corre ·
  rodinha zoom
- E: falar com o velhinho/coletores, oferecer tigela a um Cog, descer de tirolesa
- Toque: joystick + botões PULAR/USAR
- Cair não mata: a rede dos coletores te pesca e devolve pro convés

## Conferência
- Autoteste `?selftest=1`: **26/26** (os 23 da v4 + Resh do Blender carregada, 24 peças
  distintas, 30 peças colocadas)
- Prints conferidos um a um em `prints-v5/` (+ renders Cycles em `blender/resh_render.png`,
  `blender/pecas_render.png`); vistas novas `?view=resh|reshcostas|pecas`, e `?freeze=1`
  congela o loop após carregar os modelos (pra captura headless)
- Captura headless SwiftShader (sem GPU): FPS/mouse/toque reais faltam o reteste no
  aparelho. Se engasgar no celular, o primeiro corte é simplificar as naves de fundo.
