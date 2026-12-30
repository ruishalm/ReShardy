# Decisões de Engenharia & UX — Reshardy VN

Estado unificado em `vn/` a partir da sessão Muse `2026-12-30`.

## Arquitetura da Interface
- **Objeto do mundo é imagem; o que move, acende ou gira é código por cima**:
  - `assets/ui/moldura-9slice.webp` aplicada via `border-image` 9-slice (`244 / 72px stretch`) sobre `pergaminho.webp`, com cantos fixos (`canto-tubos.webp`) e bordas esticando responsivamente.
  - **Carga Social** (5 tubos de nixie): renderizada por código (`.nixie-tube.on`, brilho e flicker em CSS) acompanhada das engrenagens (`engrenagem.webp`) girando via CSS.
  - **Alerta e Tensão**: sempre visíveis no topo da caixa de diálogo, usando `gauge.webp` (verde/amarelo/vermelho) e ponteiro em código (`needleAngle`: `-105deg` a `+105deg`, leitura pela posição mesmo sem cor).
- **Caixa de diálogo em camadas**: texto embaixo → moldura 9-slice → instrumentos/botões por cima. No modo de exploração (`console-only`), a caixa recolhe para não cobrir o cenário.
- **Hotspots de mapa e distritos**: pinos mantidos acima da faixa inferior da caixa de diálogo (`y <= 62%`) e botão `"Voltar ao Mapa"` no canto superior esquerdo (`x: 8%, y: 6%`) para não colidir com a moldura nem com o saquinho/livrinho no canto inferior direito.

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
- **Dados**: `data/world.js` (8 distritos, 10 retratos, hotspots e luzes noturnas) e `data/story_act1.js` (39 cenas, efeitos de Carga Social, Favores, Ferramentas, Alerta, Tensão, Hipóteses e flags diárias).

## Pendências Conhecidas (Arte / Próximos Passos)
- **Sketches do Mapa**: `vn-muse/sketches/` tem `sketch-centro-simples.webp` (aprovado) e `sketch-leste-simples.webp` (precisa refazer com palitinhos). Quando os 8 `.webp` estiverem prontos no padrão simples, trocar `assets/sketches/${sk.id}.svg` por `.webp` em `vn/engine.js`.
- **Artes de distrito/sprites**: revisar `referencias/20b_distrito_norte_clicavel.jpg` vs `20_distrito_norte_setor_alto.jpg`, bonecos de teste na arte `17_distrito_centro_cruzamento.jpg`, e retoques nos sprites da Mina e do Autômato.
