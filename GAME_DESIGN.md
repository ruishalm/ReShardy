# GDD — Reshardy: O Mistério do Cog que Hesitou (título provisório)

2026-12-21 · Rafael (brainstorm + protótipo validado)

> **Estado do documento:** rascunho vivo. Regras aprovadas estão como **Decidido**; números e sugestões estão como **Proposta**; pendências estão em **Questões em aberto**.  
> **Documentos complementares:** [`CONCEITO_DO_MUNDO.md`](./CONCEITO_DO_MUNDO.md) · [`WORKBENCH_SPEC.md`](./WORKBENCH_SPEC.md)

---

## 1. Visão Geral & Pilares

* **Fantasia Central:** Viver o cotidiano de uma reparadora de cristais e engenhocas numa cidade flutuante feita de balões e sucata — até que um único gesto impossível de um *Cog* acende sua curiosidade e a leva a desvendar o segredo silencioso dos 3 grandes dirigíveis acima das nuvens.
* **Pilar 1 — Curiosidade Humana (Sem Herói Escolhido):** A Resh não investiga para "salvar o mundo"; ela investiga porque é curiosa, observadora, teimosa e se importa com os *Cogs*.
* **Pilar 2 — Investigação Empírica (Medidor de Hipóteses):** Em vez de dica automática, cada hipótese vive no caderno da Resh com um **medidor de evidências** (`−2` a `+2/+3`): achados que **comprovam (`+`)** empurram até *Confirmada*, e achados que **reprovam (`−`)** riscam a hipótese como *Descartada*. O jogador pode **focar/seguir** uma hipótese ativa no caderno, **escolher** quais suspeitas anotar, **reaproveitar evidências** já na bolsa (`frag_implante`) e destravar **triggers de história** ao confirmar ou descartar uma hipótese (ex.: confirmar *Zóio no Zóio* libera saber com o Sr. Torno que o Cog era **Daro** e abre uma hipótese falsa sobre outros Cogs). O jogo deve misturar **hipóteses cotidianas de ofício** (*modo de trabalho* da Resh: "esse tanque/cilindro tá com a válvula empenada?", "esse lote veio trincado?"), **hipóteses erradas / pistas falsas** e as **hipóteses do mistério**. *(A antiga bancada 3D de [`prototype/index.html`](./prototype/index.html) foi descartada do loop principal da Visual Novel.)*
* **Pilar 3 — Estética Aquarela & Nanquim:** Estilo próximo a *Final Fantasy* clássico em **aquarela com manchas** (dissolvendo o horizonte das nuvens) e **contornos de nanquim**.

---

## Referências

| Referência | O que pegar | Fase |
| :--- | :--- | :--- |
| *Final Fantasy* (arte clássica) | Estética aquarela com manchas, silhuetas marcantes e atmosfera onírica | Núcleo |
| *Strange Horticulture* / *Papers, Please* | Bancada tátil de inspeção com lentes, catálogos/lousa e dedução sem ajuda automática | Núcleo (Oficina) |
| *Night in the Woods* / *A Short Hike* | Ritmo cotidiano acolhedor ("dias normais"), diálogos humanos e exploração vertical | Núcleo (Ato 1) |
| *Outer Wilds* | Investigação movida por pura curiosidade ligando pistas pelo mundo | Ato 2 e Ato 3 |

---

## 2. O Mundo & Suas Regras

* **Cidade nas Nuvens:** Aglomerado tridimensional de balões e dirigíveis de sucata em um bolsão onde cristais se estabilizam. Ligados por passarelas de madeira, cordas e tirolesas. Acima das nuvens, **não há clima**. A maioria nem acredita que exista "chão".
* **Economia de Escambo Puro:** Sem moeda formal — tudo funciona por troca direta de serviços, peças, sucata e porções de pasta.
* **Alimentação & Água (Cilindros Arcanotech):** Toda casa possui cilindros de vidro/bronze com cristais (vida/tempo/água) que produzem água potável ou pastas nutritivas (verde salgada, bege marinha, marrom doce coagulável) — além de cilindros cinzas raros de cogumelo invertido (preto/dourado, esporos 2h antes do amanhecer).
* **Os *Cogs* (*Biotômatos*) & Os *Autômatos*:**
  * Polícia mecânica (**Autômatos**) mantém controle civil básico sem lei nem julgamento — infratores são levados aos Machinomantes e retornam lobotomizados com implantes cerebrais (**Cogs**).
  * A população sente pena e não os marginaliza.
* **Os 3 Grandes Dirigíveis & O Grande Segredo:**
  * Inacessíveis lá em cima (limitação de voo, falha mágica na aproximação e barreira dos Autômatos).
  * **Segredo de Final de História:** Não há ninguém lá em cima — são **3 fábricas autônomas** programadas há séculos cujos operadores já morreram, contrastando frieza mecânica com a vida quente lá embaixo.

---

## 3. Elenco Principal

* **Reshardy ("Resh"):** 25–30 anos, ruiva, alta e espoleta. Trabalha na oficina do velhinho. Usa diadema com **3 lentes articuladas**, blusa bufante com engrenagem na manga, espartilho com ferramentas de joalheria, calça-vestido com chaparreiras (cantil + bolsinha), botas em tiras espiraladas e bolsa com 2 reservatórios (água e pasta doce).
* **O Velhinho da Oficina:** Dono da oficina de quinquilharias arcanas; fonte de pedidos, escambo e memória antiga da cidade.
* **O Casal de Coletores:** Grandes amigos da Resh; pilotam bicicletópteros com redes para pescar lixo caindo dos 3 dirigíveis.
* **O Cog Diferentão:** O catalisador da história — o único *Cog* que quebra o comportamento mecânico absoluto.

---

## 4. Loop Principal de Gameplay

### A. Rotina Diária, Bateria Social (`5/5`) & Favores
1. **Movimento Livre + Bateria Social (`5/5`):** Mover-se entre distritos e conversar trivialmente é grátis; investigações densas, inspeções com lentes e situações tensas gastam Bateria Social. Comer no **Balão-Lámen** recupera fôlego; em `0`, a Resh só quer dormir em **casa (Sul)** ou na **Passarela das Estrelas**.
2. **Favores (engrenagemzinha) & Ferramentas:** Fazer bicos de "faz-tudo" rende Favores para comprar peças no Depósito, trocar com o **Rebit** ou **reparar as ferramentas da Resh** quando desgastam.
3. **Almoço / Balão-Lámen:** Trocar pasta/Favores por **2 tigelas de lámen** com **Kessel** e entregar uma ao **primeiro *Cog* que encontrar** (observando o comportamento neutro absoluto deles).
4. **Sem Punição por Tempo (Gatilhos de Empurrãozinho):** O jogador pode explorar Korbia por quantos dias quiser (inclusive visitando a **Biblioteca do Velho Doido** no Oeste); se enrolar demais, o mundo dá empurrõezinhos orgânicos (acordar vendo o *Cog Diferentão* na passarela, achar peças, repetir um micro-incidente).

### B. Bancada Tátil — O Sistema Modular (`4 × 4 × 4 = 64 Variações`)
Baseado na regra de que cada etapa só exige o que já está visível para o jogador (validado no protótipo em [`prototype/index.html`](./prototype/index.html)):

1. **Etapa 1 — Tampo Clockwork & Reloginho Final (4 modelos de Tampa):**
   * O jogador observa os pinos (4 ou 5 engrenagens, incluindo eixos concêntricos) e a cor do aro do reloginho no topo, compara com a **Lousa da Oficina (`4×4×4`)** e encaixa engrenagens da pilha nos pinos faltando até o **Reloginho** girar na cadência **"OK"**.
   * **Efeito físico:** As **4 portinhas** na borda do tampo se abrem.
2. **Etapa 2 — 4 Tubinhos-Ampola (4 modelos de Corpo):**
   * Com as portinhas abertas, o jogador vê a **cor da pasta dentro do vidro** + os formatos de encaixe (`● Fino`, `◆ Médio`, `▲ Largo`, `■ Válvula`), consulta a Lousa e encaixa cada tubinho no slot correspondente.
   * **Efeito físico:** A trava do cristal na **base do tubo em U** destrava.
3. **Etapa 3 — Cristal Longo & Lente Caleidoscópica (4 modelos de Cristal):**
   * **A olho nu:** Todos os cristais têm formato alongado de dedo e **madrepérola plena** (iguais à primeira vista).
   * **Pela Lente de Cristal (borda caleidoscópica):** A refração revela a **cor real**, o **desgaste verdadeiro** (vivo vs sólido opaco) e as **arestas compridas** (`6`, `8`, `10` ou `12` faces laterais) para comparar com o encaixe facetado do U.
   * **Efeito físico:** Encaixado o cristal certo e carregado, o circuito fecha e **os 4 tubinhos-ampola enchem gradualmente com a pasta**.

---

## 5. Estrutura Narrativa (3 Atos)

* **Ato 1 — Dias Normais (Dias 1 a 3):**
  * O jogador aprende a bancada, o escambo, os bicicletópteros e repete o ritual das **2 tigelas** — internalizando que *Cogs* têm **zero reação humana**.
* **O Incidente — Zóio no Zóio (Cadeia de Gatilhos + CG 3-Quadros):**
  * A 1ª entrega de tigela é normal (VN padrão, `Cog: "..."`) e rasga a barra da roupa da Resh numa rebarba da passarela.
  * Levar o rasgo para a **Mina** costurar dispara a fala sobre o **ex-aprendiz do Sr. Torno** e arma o **Zóio no Zóio** (o evento de costura se fecha para não repetir).
  * Na entrega seguinte, roda a sequência épica de 3 CGs (`entrega` → `cabisbaixo` → `olho firme` → `cabisbaixo`) + fala final da Resh, abrindo a hipótese no caderno. Depois disso, o evento entra em cooldown (**mínimo de 1 entrega normal** + sorteio de **1 a 3 entregas**) antes de poder repetir e somar evidência `+1` no medidor.
* **Ato 2 — Investigação por Curiosidade:**
  * Seguir o *Cog* pelas passarelas, inspecionar implantes com as **3 lentes** em campo, analisar sucata dos Machinomantes e descobrir que cristais desgastados no cérebro deixam fragmentos humanos vazarem.
* **Ato 3 — A Verdade Lá de Cima:**
  * A descoberta final de que os 3 dirigíveis são fábricas autônomas sem ninguém a bordo há séculos.

---

## 6. Estado Atual dos Assets & Próximos Passos

* **Documentação & Lore:** [`CONCEITO_DO_MUNDO.md`](./CONCEITO_DO_MUNDO.md) · [`WORKBENCH_SPEC.md`](./WORKBENCH_SPEC.md)
* **Referências Visuais:** 15 ilustrações em aquarela em [`./referencias/`](./referencias/) (cidade, Resh, bicicletópteros, Cogs, cilindros, cristais/kit e Balão-Lámen).
* **Modelos 3D:**
  * Personagem: [`Resh_mesh.glb`](./Resh_mesh.glb) (309k vértices via Hunyuan3D-2mv).
  * Kit da Bancada: [`prototype/assets/workbench_kit.glb`](./prototype/assets/workbench_kit.glb) (cilindro torneado com rebites, vidro, U externo, engrenagens vazadas, 4 ampolas e pinça).
* **Protótipo Jogável:** [`prototype/index.html`](./prototype/index.html) (bancada modular de 3 etapas em Three.js).
---

## 7. Decomposição em Módulos

| # | Módulo | Custo | Depende de | Observação |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Bancada Modular (`4×4×4` + Lentes) | M | — | **Protótipo validado** em [`prototype/index.html`](./prototype/index.html) + [`workbench_kit.glb`](./prototype/assets/workbench_kit.glb) |
| 2 | Travessia & Cenário da Cidade | G | — | Passarelas, tirolesas, balões remendados e shader aquarela/nanquim |
| 3 | Sistema de Escambo & Pedidos Diários | P | 1 | Quadro da oficina, entrega em domicílio e recompensas em pasta/peças |
| 4 | Rotina dos Cogs & Ritual das 2 Tigelas | M | 2, 3 | Balão-Lámen, entrega da 2ª tigela, comportamento neutro e cena do Olhar |
| 5 | Investigação & Uso das Lentes em Campo | M | 1, 4 | Inspecionar Cogs, rastrear mecanismos e ler cristais descartados |
| 6 | Bicicletópteros & Coleta com Redes | G | 2 | Voos com o casal de coletores pescando sucata dos 3 dirigíveis |

---

## 8. Vertical Slice Mínimo (Proposta)

* **Objetivo:** Validar se a transição de **"3 dias de rotina aconchegante → o Cog olha para a Resh"** emociona e fisga a curiosidade do jogador antes de construir a cidade inteira.
* **Recorte de Teste:** Oficina do velhinho (bancada já pronta) + 1 passarela longa com tirolesa + 1 Balão-Lámen + 2 a 3 Cogs circulando.

---

## 9. Questões em Aberto

- [ ] **Nome oficial do jogo** *(cidade nas nuvens oficializada como **Korbia**).*
- [x] **Nomes próprios do elenco:** **Sr. Torno** (oficina), **Biel & Brida** (coletores), **Kessel** (lámen), **Rebit** (ferreiro), **Mina** (costureira), **Orin** (garimpeiro), **Varek** (vigia).
- [ ] **Engine definitiva:** Three.js/Web vs Godot 4 (3D aquarela com *outline* e shader customizado).
- [ ] **Polimento da Bancada:** texturas pintadas em aquarela e partículas (vapor/esporos) no `workbench_kit.glb`.
