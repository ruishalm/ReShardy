# Prompts Prontos para Próxima Leva de Imagens

> Fila preparada para gerar assim que a cota de geração de imagens resetar.

## Regras Aprendidas (Para Geração de Imagens & Vídeo no Wan2GP)

- **Padrão Oficial das Ilustrações (Desenho):**
  - **Bordas abertas sobre papel texturizado** (vinheta orgânica de aquarela, não quadro fechado de borda a borda).
  - **Primeiro plano em nanquim nítido + aquarela:** personagens e objetos principais bem definidos no traço de nanquim.
  - **Fundo e cordas em manchas soltas:** conforme a profundidade aumenta, o traço vai dissolvendo em manchas fluidas de pigmento/aquarela.
- **Física do Mundo nas Artes:** **NUNCA** desenhar decks, plataformas ou passarelas apoiados em estacas/palafitas no nada — toda estrutura precisa estar **visivelmente suspensa por balões/dirigíveis ou amarrada entre cascos** por cabos e redes.
- **Evitar objetos muito colados ao rosto em frames que serão animados:** acessórios próximos demais da face (ex: as 3 lentes abaixadas bem na frente do olho) tendem a "entrar"/fundir no rosto durante o *Image-to-Video*. Para cenas animadas, preferir as lentes **recolhidas acima da orelha direita** na diadema (ou usar as lentes abaixadas apenas em ilustrações estáticas / closes controlados).
- **Silhueta da Resh:** manter sempre fiel ao character sheet (`02_reshardy_character_sheet.jpg`) — alta, esguia e **peituda** (cuidar para o espartilho não achatar o busto).
- **Continuidade e Personagens no Wan2GP (Match-Cut):**
  - O objeto-âncora precisa estar **no mesmo ambiente** (interno vs. externo) da cena seguinte.
  - **Nunca deixar o vídeo inventar personagens do zero** no meio de um take: gerar sempre uma **foto live-action base** da cena com os personagens antes, e usar *Image-to-Video* só para animar.
- **Novel em aquarela × cutscene fotorrealista:**
  - A visual novel em si fica no estilo **aquarela + nanquim**. As cutscenes serão **fotorrealistas**, numa lógica parecida com a diferença entre o jogo e as cutscenes de FF7.
  - Para não dar choque de transição, usar **objetos-âncora**: a câmera foca num objeto desenhado, ele **morfa para o mesmo objeto realista**, roda a cutscene, depois foca em outro objeto real que **volta a virar desenho**.
  - Na transição, muda o **material/renderização**, não o objeto: manter forma, tamanho, posição no quadro, luz, câmera e ambiente. Cristal madrepérola, tigela de lámen/vapor, engrenagem, lente e chaminé-apito são objetos-âncora preferenciais.
  - **Consistência de lugar:** cena interna leva a cena interna e cena externa leva a cena externa. Entrar e sair de lugares é uma transição separada e precisa de solução própria, como porta/escotilha, cortina, vapor, escuridão breve ou passagem pela lente, sem trocar interno/externo no meio do morph desenho × live.
  - **Outpainting do frame desenho:** para gerar o desenho de transição do jogo para a cutscene, pegar o primeiro frame desenho e o último frame desenho, colocar cada um pequeno no centro ou num canto de uma tela maior e completar ao redor dele, no estilo Photoshop, preservando o frame original como região da imagem. Animar com zoom da cena completa até o objeto/frame inicial, morph para live, cena live, morph de volta para o frame desenho final e zoom out para a cena completa ao redor dele. Não é trocar por outra imagem que apenas contenha o mesmo objeto.
  - **Processo reverso de frames no Muse:** como no Muse não dá para travar frame inicial e final, gerar primeiro o **vídeo do meio em live**, começando num objeto-âncora e terminando em outro objeto-âncora. Depois extrair o **primeiro e o último frame reais desse vídeo** e transformar os dois em desenho, mantendo composição e enquadramento. A sequência final fica: morph do primeiro frame desenho para live, vídeo live do meio, morph do último frame live para desenho. No **Wan2GP local**, onde dá para determinar frame inicial e final, essa regra reversa não é necessária: definir os frames antes e gerar direto.

## 1. Turnaround da Resh (Frente, Costas, Lado) — [CONCLUÍDA]
- **Arquivo salvo:** [`./referencias/02d_resh_turnaround_frente_costas_lado.jpg`](./referencias/02d_resh_turnaround_frente_costas_lado.jpg)

## 2. Folha de Expressões da Resh + Lentes Abaixadas
- **Arquivo alvo:** `02e_resh_expressoes_e_lentes.jpg`
- **Referência visual a usar:** `./referencias/02_reshardy_character_sheet.jpg`
- **Prompt:** 6-expression bust portrait sheet of Reshardy ("Resh") in classic Final Fantasy ink-and-watercolor style: (1) bright spunky grin, (2) focused squint with the 3 brass magnifying lenses swung down over her right eye inspecting a tiny finger-sized iridescent mother-of-pearl crystal, (3) warm gentle smile offering a steaming ramen bowl, (4) playful smirk / teasing laugh, (5) quiet melancholic concern looking at a Cog, (6) peaceful sleepy expression under starlight. Loose watercolor smudges around the edges, no text labels.

## 3. Cidade — Passarela Esquecida Sob as Estrelas (Noite)
- **Arquivo alvo:** `01c_cidade_noite_estrelas_passarela.jpg`
- **Prompt:** Wide 16:9 Final Fantasy ink-and-watercolor illustration of a quiet, unused wooden sky-walkway and small moored patchwork balloon on the outer edge of the floating sky-city at night, high above endless moonlit clouds with zero weather. Crystal-clear starry sky filled with galaxies and soft watercolor pigment washes on the horizon. Resh rests peacefully on a blanket on the walkway looking up at the stars beside her dual-reservoir satchel and a faint glowing lantern.

## 4. Cidade — Nível Médio, Tirolesas e Tráfego de Mini-Dirigíveis
- **Arquivo alvo:** `01d_cidade_interior_tirolesas_e_oficina.jpg`
- **Prompt:** Bustling vertical cross-section street view inside the mid-altitude tangle of the floating sky-city—no rocks, strictly patched balloons, old airship hulls, suspended catwalks, ropes, and long zip-lines crisscrossing at steep angles. Car-sized mini-dirigibles and Da Vinci geared bicicletópteros with side buoyancy bags weave between levels; far above through hazy watercolor blotches loom the three colossal elite airships.

## 5. Os 3 Grandes Dirigíveis Lá de Cima — [CONCLUÍDA]
- **Arquivo salvo:** [`./referencias/07_tres_grandes_dirigiveis_elite.jpg`](./referencias/07_tres_grandes_dirigiveis_elite.jpg)

---

## 6. Character Sheets Pendentes (Consistência de Elenco)

> Mesma abordagem usada com a Resh (`02_reshardy_character_sheet.jpg`, `02d_resh_turnaround`, `02e_resh_expressoes`): garantir consistência visual antes de animar/gerar cenas.

- [x] **Cogs (*Biotômatos*) — V1 & V2 CONCLUÍDAS:** [`./referencias/11_cog_character_sheet.jpg`](./referencias/11_cog_character_sheet.jpg) e [`./referencias/11b_cogs_varias_idades_implante_1_4.jpg`](./referencias/11b_cogs_varias_idades_implante_1_4.jpg) (várias idades + implante cobrindo ~1/4 do crânio).
- [x] **O Velhinho da Oficina — CONCLUÍDA:** [`./referencias/12_velhinho_oficina_character_sheet.jpg`](./referencias/12_velhinho_oficina_character_sheet.jpg)
- [x] **O Casal de Coletores — CONCLUÍDA:** [`./referencias/13_coletores_character_sheet.jpg`](./referencias/13_coletores_character_sheet.jpg)
- [x] **Autômato (Polícia Mecânica) — V2 / V3 PENDENTE:** [`./referencias/14_automato_character_sheet.jpg`](./referencias/14_automato_character_sheet.jpg) — **Ajustes pendentes (V3):** garantir **2 cotovelos nos 3 braços** (inclusive o de cima) e ampliar os **2 pares de asas mecanizadas** nascendo **dos ombros até os pés** como uma capa longa, com brilho **madrepérola/iridescente tipo asa de mosca**.
- [ ] **Versão Cog de Cada Personagem:** gerar variações Cog (implante de 1/4 do crânio + olhar 100% neutro/vazio) para o **Velhinho**, os **Coletores** e a própria **Resh** (para as cenas de consequência irreversível e final *Mais Uma Engrenagem*).
- [x] **Sheets Individuais + Expressões dos Secundários — CONCLUÍDAS:** **Rebit (`25`)**, **Kessel (`26`)**, **Mina (`27`)**, **Orin (`28`)** e **Varek (`29`)** (e `23`/`24` mantidas como **Moradores/Clientes Rotativos**).
- [ ] **3–4 Arquétipos de Moradores de Korbia:** bustos em aquarela/nanquim (operário, senhora de xale, jovem de capa/óculos, piloto de balsa) para clientes rotativos e bicos.
- [ ] **Correção dos Cogs "manequins" em `21` (Sul) e `17`:** trocar os dois manequins de madeira por Cogs humanos usando a `11b` como referência.
- [ ] **Distritos Concluídos (para referência rápida):**
  - Mapa Cartográfico: [`./referencias/15_mapa_cartografico_cidade.jpg`](./referencias/15_mapa_cartografico_cidade.jpg)
  - Depósito (sem montanha): [`./referencias/16_distrito_deposito_sucata.jpg`](./referencias/16_distrito_deposito_sucata.jpg)
  - Leste (Oficinas): [`./referencias/18_distrito_leste_oficinas.jpg`](./referencias/18_distrito_leste_oficinas.jpg)
  - Oeste (Ancoradouro): [`./referencias/19_distrito_oeste_ancoradouro.jpg`](./referencias/19_distrito_oeste_ancoradouro.jpg)
  - Sul (Residencial): [`./referencias/21_distrito_sul_residencial.jpg`](./referencias/21_distrito_sul_residencial.jpg)
  - Centro Denso: [`./referencias/22_distrito_centro_cruzamento_denso.jpg`](./referencias/22_distrito_centro_cruzamento_denso.jpg)
  - Norte (Encontro Autômato): [`./referencias/20_distrito_norte_setor_alto.jpg`](./referencias/20_distrito_norte_setor_alto.jpg) *(falta gerar a versão ampla clicável do distrito)*
- [ ] **Artes dos Lugares ("Entrar" dentro de cada ponto clicável):**
  - [x] Oficina do Velhinho & Resh (`renders/frame_oficina_aquarela.jpg`) — *frame de match-cut com a Resh em cena (não serve como fundo vazio de VN)*
  - [x] Interior vazio da Oficina do Sr. Torno (`referencias/39_lugar_oficina_torno.jpg`)
  - [x] Ateliê da Mina — Costureira (`referencias/40_lugar_atelie_mina.jpg`)
  - [x] Ferro-Velho / Depósito de Peças do Orin (`referencias/41_lugar_ferrovelho_orin.jpg`)
  - [x] Posto de Vigia do Varek (`referencias/42_lugar_posto_varek.jpg`)
  - [x] Casa da Vizinha / Rito do Cilindro no Sul (`referencias/43_lugar_casa_vizinha_sul.jpg`)
  - [x] Balcão do Balão-Lámen (`referencias/30_lugar_balao_lamen.jpg`)
  - [x] Biblioteca do Velho Doido (`referencias/31_lugar_biblioteca_velho_doido.jpg`)
  - [x] Caldeiraria / Forja do Rebit (`referencias/32_lugar_caldeiraria_rebit.jpg`)
  - [x] Doca / Galpão de Redes dos Coletores (`referencias/33_lugar_doca_coletores.jpg`)
  - [x] Casa dos Coletores (`referencias/34_lugar_casa_coletores.jpg`)
  - [x] Casco Lacrado (`referencias/35_lugar_casco_lacrado.jpg`)
  - [x] Bancada Clandestina / Triagem Especial (`referencias/36_lugar_pilha_mecanismos.jpg`)
  - [x] Quarto da Resh (`referencias/38_lugar_quarto_resh.jpg`)
  - [x] Passarela das Estrelas (`referencias/01c_cidade_noite_estrelas_passarela.jpg`)
  - [ ] Pilha de Sucata externa do Depósito (baseada na `16_distrito_deposito_sucata.jpg`)
- [ ] **CGs Especiais:** Cena do *Zóio no Zóio* (close dramático) e Interior de 1 dos 3 Colossos (fábrica vazia no automático).

---

## 7. Teste Match-Cut (8 Imagens: Aquarela → Live-Action → Aquarela)

Fluxo de transição: **Splash 1 → Desenho 1 → Objeto Entrada (Cristal Madrepérola: desenho → realista) → Cena Live-Action (Resh entregando tigela de lámen pro Cog) → Objeto Saída (Chaminé de Vapor tipo apito: realista → desenho) → Desenho 2 → Splash 2**.

1. **Splash 1 (Aquarela):** Passarela movimentada da cidade amontoada com o Balão-Lámen soltando vapor.
2. **Desenho 1 (Aquarela):** Resh segurando a tigela/olhando o cristal antes da entrega.
3. **Objeto Entrada — Desenho (Aquarela):** Close extremo num **cristal madrepérola iridescente** (tamanho de um dedo, múltiplas faces, brilho arco-íris).
4. **Objeto Entrada — Realista (35mm):** Close extremo do **mesmo cristal madrepérola** fotorrealista, refratando luz quente.
5. **Objeto Saída — Realista (35mm):** Close numa **chaminé/válvula de vapor de bronze tipo apito** soltando um jato denso de vapor branco.
6. **Objeto Saída — Desenho (Aquarela):** Close da **mesma chaminé de vapor** em nanquim e aquarela, com o vapor virando mancha de pigmento/nuvem.
7. **Desenho 2 (Aquarela):** Cog segurando a tigela na passarela enquanto o vapor se dissipa.
8. **Splash 2 (Aquarela):** Plano aberto da passarela ao entardecer com o Cog sumindo na multidão ("saindo cogando").

---

## Coisas Pendentes para Gerar (Sessão 2026-12-30)

- [x] **Placa / Painel estilizado para nome dos lugares (aquarela + latão):** recortada em `vn/assets/ui/placa-local.webp` e aplicada em `#speaker-tag` com engrenagens girando nas alças laterais.
- [x] **Character sheet + sprite do Velho Doido (Velho Guardião da História):** `character-sheet-veio-doido.webp` recortado em `vn/assets/sprites/velho_doido.png` e ligado com o fundo `31_lugar_biblioteca_velho_doido.jpg`. *Pendente de roteiro: desenvolver melhor a história, personalidade e arco dele.*
