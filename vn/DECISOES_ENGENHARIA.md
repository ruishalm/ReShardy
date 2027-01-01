# Decisões de Engenharia & UX — Reshardy VN

Estado unificado em `vn/` a partir da sessão Muse `2026-12-30`.

## Arquitetura da Interface
- **Objeto do mundo é imagem; o que move, acende ou gira é código por cima**:
  - `assets/ui/moldura-9slice.webp` aplicada via `border-image` 9-slice (`244 / 72px stretch`) sobre `pergaminho.webp`, com cantos fixos (`canto-tubos.webp`) e bordas esticando responsivamente.
  - **Carga Social** (5 tubos de nixie): renderizada por código (`.nixie-tube.on`, brilho e flicker em CSS) acompanhada das engrenagens (`engrenagem.webp`) girando via CSS.
  - **Alerta e Tensão**: formam um bloco só no topo da caixa de diálogo e ficam ocultos até a Resh começar a investigar o Cog: o desbloqueio acontece em `evento_zoio_5`, quando ela anota a primeira hipótese do Cog no caderno (efeito `unlockGauges`). Nesse momento uma revelação animada mostra um medidor grande com o ponteiro varrendo as zonas de cor e voltando ao verde, e o bloco encolhe pro lugar dele na HUD; com movimento reduzido, o bloco só aparece no lugar, sem animação. Daí em diante os medidores ficam visíveis pra sempre (`gaugesUnlocked` no save; saves antigos que já passaram da investigação desbloqueiam direto, sem animação). Usam `gauge.webp` (verde/amarelo/vermelho) e ponteiro em código (`needleAngle`: `-105deg` a `+105deg`, leitura pela posição mesmo sem cor).
- **Caixa de diálogo em camadas**: texto embaixo → moldura 9-slice → instrumentos/botões por cima. Contêiner externo com `pointer-events: none` (interativos com `pointer-events: auto`) para a borda transparente não interceptar cliques.
- **Palco `16:9` e HUD de exploração nas bordas**: `#scene-layer` é travado em `16:9` (sem `object-fit: cover` nem `bgDrift` zoom) para nunca cortar ou deslocar a arte. No modo exploração (`#stage.exploring` / `#dialogue-box.console-only`), **não há barra inferior**: nome do local + dia/período ficam no **topo centralizado**, **Carga Social** no **canto superior direito** (ao lado de Menu), **Alerta/Tensão** na **lateral esquerda** e **Saquinho/Livrinho** na **lateral direita**, deixando 100% da pintura e dos pinos originais de `data/world.js` livres. A **Passarela das Estrelas** fica dentro do **Depósito** (fora do mapa central).

## Livrinho (Caderno da Resh) & Inventário
- **Navegação**: abas **Mapa**, **Hipóteses** e **Inventários** integradas à borda do caderno (`livrinho-aberto.webp`), sem post-it liso.
- **Show, not tell**: sem legendas explicativas de IA (removido `"do jeito que eu lembro, sem capricho"` do cabeçalho do mapa).
- **Mapa**: 8 croquis clicáveis (`assets/sketches/*.svg` atualmente), com marcador `"tô aqui!"` no distrito atual.
- **Inventários em rabisco técnico**:
  - **Favores**: tally manual (`tallyHTML`); favor ganho adiciona risca, favor gasto apaga riscas (sem riscar por cima). Saquinho na HUD mostra o total em código.
  - **Ferramentas**: rabisco técnico (chave combinada, alicate, lentes) que entorta/lasca conforme desgaste (`tools`), sem barra de porcentagem.
  - **Na bolsa & Coisas estranhas**: croquis em SVG com anotações à mão (`Caveat`). Páginas extras de *"Coisas estranhas"* são criadas dinamicamente conforme itens do mistério são coletados.

## Sistema & Persistência
- **Save/Load/Reset**: centralizados no menu de pausa (`ESC` no desktop, botão discreto `#btn-menu` no mobile), persistidos em `localStorage` (`reshardy_vn_save_v1`).
- **Camada CG (`#cg-layer`)**: cenas dramáticas de tela cheia (como o *Zóio no Zóio* em 3 quadros: `zoio-entrega.webp` → `zoio-cabisbaixo.webp` → `zoio-olho-firme.webp` com vinheta `.cg-stare` → `zoio-cabisbaixo.webp`) usam um contêiner dedicado dentro de `#scene-layer` com pré-carregamento no boot para trocas instantâneas sem flicker.
- **Medidor de Hipóteses + Seguir/Triggers**: cada hipótese guarda `kind` (`oficio` | `misterio`), `score`, `confirmAt`, `discardAt` e lista de `evidences` (`+`/`−` sem duplicar por `evId`). Jogador pode marcar uma hipótese ativa (`focusedHypId`, botão **Seguir / ★ Seguindo**), escolher quais suspeitas anotar no fim do 1º *Zóio no Zóio*, reaproveitar `frag_implante` na bancada e destravar cenas via `hypConfirmed` / `hypDiscarded` / `hypNotResolved` (ex.: confirmar `hyp_olhou_olho` → Sr. Torno revela **Daro** → abre hipótese falsa `hyp_outros_cogs`).
- **Cadeia do Zóio no Zóio**: `cog_entrega_normal` (VN padrão + rasgo na roupa) → `centro_mina_costura` (fecha após concluir e seta `zoioArmed`) → `evento_zoio_1..5` (CGs + cooldown `zoioWait = 1..3`) → `evento_zoio_repeat_1..5` (reforça `hyp_olhou_olho` em `+1`).
- **Dados**: `data/world.js` (8 distritos, 15 retratos, hotspots e luzes noturnas) e `data/story_act1.js` (cenas do Ato 1, CGs, medidor de hipóteses, efeitos de Carga Social, Favores, Ferramentas, Alerta, Tensão e flags diárias).

## Pendências Conhecidas (Arte / Próximos Passos)
- **Sketches do Mapa**: hoje o mapa usa os 8 croquis em `assets/sketches/*.svg`. Há uma versão simples aprovada do Centro em `referencias/sketch-centro-simples.webp`; quando os 8 `.webp` estiverem prontos no padrão simples, trocar `assets/sketches/${sk.id}.svg` por `.webp` em `vn/engine.js`.
- **Artes de distrito/sprites**: revisar `referencias/17_distrito_centro_cruzamento.jpg` (bonecos de teste) e retoques nos sprites da Mina e do Autômato.
- **Áudio procedural (`music-lab/`)**: já existe no repo `music-lab/` (`audio-suite.js` + presets no formato `audio-suite-arrangement-v1`, ex.: `reshardy-passrela.json`), um gerador matemático de música e ambiência (phi, pi, beatty, thue, logistic). *Em ajuste pelo Rui — planejar futuramente integrar um player Web Audio headless leve lendo os JSONs por distrito/período.*
- **Estante & Pontos Colecionáveis no Quarto da Resh (`38_lugar_quarto_resh.jpg`)**: planejar a integração das quinquilharias / *"coisas estranhas"* do caderninho com a prateleira e outros cantos do quarto — cada item colecionável encontrado por Korbia passa a decorar fisicamente o quarto.
- **Interiores Completos (11/11 jogáveis)**: os 11 interiores definidos em `data/world.js` (`torno`, `rebit`, `kessel`, `mina`, `coletores`, `velho`, `varek`, `vizinha`, `casa_resh`, `orin`, `garimpo`) estão ligados em `story_act1.js`, com 80 pontos de luz suaves integrados (`35_lugar_casco_lacrado` fica sem luz; `referencias/frame_oficina_aquarela.jpg` fica reservado para match-cut).
- **Rotina Diária, Comer & Pacing (Ato 1)**:
  - **Livrinho com 3 abas intactas**: a lista **"Hoje · Dia X"** fica rabiscada no topo da página esquerda da aba **Hipóteses** (pasta do dia, comer, encomenda rotativa do Sr. Torno e bico pela cidade), resetando ao dormir.
  - **Regra de Comer**: apenas o **Balão-Lámen do Kessel** recupera Carga Social (`+2`, ou `+3` no caldo especial com **Cogumelo Dourado** do Sul); comer a pasta nutritiva no quarto só mata a fome (`+0`). Ao dormir sem ter comido, a Resh consome a pasta antes de se deitar (e a carga do dia expira na troca de ciclo).
  - **Segredos / Late Game**: a pista de *"Colossos no piloto automático / ciclo fixo"* fica guardada para o **late game** (não antecipar no Ato 1). O **Diapasão Mudo de Madrepérola** (encontrado no garimpo) é o *Chekhov's Gun* colecionável para o final. Ex-aprendiz do Sr. Torno mantido como **Daro**.
  - **Colecionáveis `44`/`44b` (6/6 com rota in-game)**: `bussola_ceu` e `ampulheta_cristal` (Orin), `chave_corda` e `diapasao_mudo` (Garimpo), `dirigivel_garrafa` (Casa dos Coletores `34`) e `cogumelo_pote` (Kessel `30` com Cogumelo Dourado do Sul `43`). **Exibição física no quarto pausada por enquanto**: ao pegar/achar cada item, aparece um cartão centralizado de pergaminho (`cgEffect: "prop"`) *"ela achou isso"*, e o registro fica em *Coisas estranhas* no Livrinho com os sketches `44b`.
