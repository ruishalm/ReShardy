# Cidade Flutuante / Reshardy — pacote da sessão Muse 2026-12-30

Tudo aqui é **novo**, em pasta nova `vn-muse/`. Nada do `vn/` original, das `referencias/` ou de qualquer arquivo do Rui/Antigravity foi sobrescrito.

## O que tem

- `cidade-flutuante-space.html` — export do Space `cidade-flutuante` (HTML único, assets embutidos). É a versão jogável com toda a UX da sessão. Abrir no navegador. Ressalva: o export reportou 1 asset dinâmico não resolvido (`assets/sketches/${sk.id}.webp`, template de sketch carregado por JS) — os sketches do mapa podem não carregar neste HTML solto; no Space eles funcionam.
- `artes-ux/` — artes isoladas aprovadas:
  - `moldura-recorte-9.webp` — moldura steampunk pensada pra fatiar em 9 pedaços (border-image, cantos fixos, bordas esticam).
  - `engrenagens-conjunto.webp` — conjunto de engrenagens em imagem (código só gira).
  - `gauges-alerta-tensao-menor-claro.webp` — gauges menores e claros, verde/amarelo/vermelho na fatia toda, quarto de baixo vazio, sem ponteiro (ponteiro é código).
  - `livrinho-caderno.webp` — caderno fechado/aberto.
  - `saquinho-favores-pequeno.webp` — saquinho pequeno com 4 engrenagenzinhas (Favores, número por cima em código).
- `sketches/` — `sketch-centro-simples.webp` (aprovado: "perfeito") e `sketch-leste-simples.webp` (pessoinhas ainda detalhadas nos lugares da arte real; refazer com palitinhos em lugares trocados + nomes rabiscados).

## Decisões da sessão (UX)

- Recurso do dia: **Carga Social** (EN: Social Charge), não Fôlego. Tubo de nixie, não neon. 5 tubos, brilho em código.
- Regra: **objeto do mundo é imagem; o que move, acende ou gira é código por cima.**
- Caixa em camadas: texto embaixo > moldura 9-slice > UX por cima. Responsivo: cantos fixos, bordas esticam, centro pergaminho livre; mobile moldura mais fina.
- **Alerta e Tensão sempre visíveis**, gauges de ponteiro verde/amarelo/vermelho, leitura pela posição do ponteiro (cor só reforça).
- Salvar no menu ESC (pausa), botão Menu discreto no mobile.
- Livrinho = caderno da Resh, ícone fechado ao lado da caixa, fundo creme com silhueta de engrenagem (pouca informação). Abas **Mapa, Hipóteses, Inventários** escritas na própria aba do caderno, sem post-it liso.
- Mapa: sketches simplificados pra caralho dos distritos, pessoinhas de palito fora dos lugares da arte real, nome de cada lugar rabiscado, "tô aqui!" circulado. Navegação continua: mapa cartográfico escolhe distrito, arte panorâmica do distrito é a tela clicável com highlight. Sem panorâmico de região.
- Inventários em rabisco técnico de relojoeira (chave combinada legível, alicate, lentes em leque com ampliação, cota/linha de centro/hachura). Favores em tally: ganhou risca, gastou **apaga** (não risca por cima). Ferramentas entortam/lascam/trincam conforme gastam, sem barra de porcentagem. Itens desenhados com anotação, sem caixinha de menu. Páginas extras "Coisas estranhas" nascem conforme ela pega itens do mistério. Porção de Pasta Doce = cilindro alto de vidro tipo fusível, tampas metálicas nas pontas.
- Show, not tell: saquinho mostra Favores, gauge mostra tensão, livrinho mostra caderno. Sem legenda explicando a piada ("do jeito que eu lembro, sem capricho" é overexplicação de IA — tirar, deixar só "Mapa de Korbia").
- Live/cutscene: ideia boa com disciplina de raridade. Âncora interna→interna, externa→externa. Live só em momento de peso, senão vira AI slop. No Muse processo reverso de frames; no Wan2GP local frames definidos antes; outpaint com máscara é no Wan.

## Pendente

- Norte/Sul aprovados (densidade do Sul, pessoas + cogumelos dourados, sem cenoura) **não** foram salvos por cima de `referencias/20_...`/`21_...` — lock de arquivo aberto + existe `20b_distrito_norte_clicavel.jpg` novo (atualizado no PC em 2026-12-30, 1.199.997 bytes). Confirmar se 20b supersede antes de sobrescrever.
- Centro: bonecos de teste ainda por trocar na arte 17.
- Mina sprite com manchas creme na saia; furinhos de recorte em camisa/asa do autômato — só fecha com arte original.
- Sketches dos outros distritos no traço do Centro, já montados no Space; isolados aqui só Centro/Leste.
