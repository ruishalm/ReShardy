# Reshardy — Malha de Eventos (Teia por Estado)

> Estrutura narrativa não-determinística para Visual Novel de mistério e múltiplos finais reais.  
> Documentos base: [`CONCEITO_DO_MUNDO.md`](./CONCEITO_DO_MUNDO.md) · [`GAME_DESIGN.md`](./GAME_DESIGN.md)

---

## 1. Princípio de Design: Teia por Estado (Não Árvore Cladística)

Em vez de galhos rígidos onde escolher `A` no início tranca o jogador no caminho `A` para sempre, o jogo funciona sobre **Nós Âncora** conectados por **4 Variáveis Vivas de Estado**.  
Você pode começar investigando o lado humano (o Cog), pivotar para os Coletores após uma perda ou boato, provocar uma revolta no meio do caminho, e chegar ao Ato 3 com combinações completamente diferentes de **provas**, **aliados** e **clima da cidade**.

### As 4 Variáveis Vivas

| Variável | O que mede | Como muda na prática |
| :--- | :--- | :--- |
| **Ciclo de Investigação (Medidor de Hipóteses)** | Cada hipótese tem um **medidor de evidências** (`−2` a `+2/+3`): achados **a favor (`+`)** levam até *Confirmada*; achados **contra (`−`)** levam até *Descartada* (riscada no caderno).<br>• **Hipóteses de Ofício (cotidianas):** usadas como *modo de trabalho* da Resh no dia a dia (ex.: *"Cilindro do Sul: válvula empenada?"*, *"Tanque com peça errada?"*).<br>• **Hipóteses Erradas / Pistas Falsas:** hipóteses que parecem plausíveis, mas acumulam evidências `−` ao testar com as 3 lentes ou no Depósito (ex.: *"Lote do Torno: cristal trincado?"*, *"Sabotagem manual no implante?"*).<br>• **Hipóteses de Mistério:** o núcleo dos Cogs e dos 3 Colossos (`P1` Implante, `P2` Padrão do Lixo, `P3` Zona de Falha Arcana). *(A lenda do "velho doido" fica só como **worldbuilding/boato**, não como pista obrigatória.)* | Você pode formular, testar e **reprovar** hipóteses erradas (ou resolver bicos cotidianos de oficina) antes de confirmar pistas reais. |
| **Alianças & Perdas** (`aliados`) | Confiança e integridade física de:<br>• **Velhinho da Oficina**<br>• **Casal de Coletores**<br>• **O Cog Diferentão** | Cada um pode ajudar em funções únicas — ou ser **capturado pelos Autômatos** (virando uma **versão Cog** de si mesmo no mundo!) ou perder a confiança em você. |
| **Alerta dos Autômatos** (`alerta`, 0–3) | Quão visada a Resh está pela polícia mecânica sem cabeça. | Sobe ao bisbilhotar setores proibidos, mexer em Cogs em público ou espalhar acusações. Em `3`, ocorre **retaliação irreversível**. |
| **Tensão da Cidade** (`tensao`, 0–3) | Clima social dos bairros amontoados:<br>`0` Calma → `1` Boatos → `2` Conflito → `3` Ebulição/*Riot* | Muda o comportamento das ruas, fecha/abre escambo e define se o Clímax vai pra negociação, *riot*, dispersão ou incêndio. |

### Regra de Disposição / Bateria Social (`0–5` Pontos) & Escambo
* **Mover-se pela cidade não gasta nada:** você circula livremente pelas passarelas e tirolesas.
* **Interagir e investigar gasta Disposição (base `5` por dia):** conversas longas, inspeções com as 3 lentes e investigações consomem fôlego/bateria social.
* **Recuperação parcial:** comer no **Balão-Lámen** ou usar a pasta/água da bolsa recupera um pouco de disposição no meio do dia.
* **Exaustão (`0`):** quando a disposição zera, a Resh fica **exausta demais para conversar** — as interações fecham e ela só quer ir dormir **em casa** ou na **passarela das estrelas** (se estiver por perto).
* **Escambo real:** tigelas de lámen, cristais carregados e peças raras são **recursos finitos** usados para sobreviver, ajudar ou destravar investigações.

---

## 2. Mapa Visual da Teia

```mermaid
flowchart TD
    A1["Ato 1: Dias 1 a 3<br/>(Rotina, Escambo, 2 Tigelas)"] --> Z["Evento-Âncora: ZÓIO NO ZÓIO<br/>(Cog olha e sai 'cogando')"]
    Z --> F1["Fio A: O Cog<br/>(Identidade & Implante 1/4)"]
    Z --> F2["Fio B: O Velhinho<br/>(Meia-vida & Arquivo Antigo)"]
    Z --> F3["Fio C: Coletores & Velho Doido<br/>(Ciclo do Lixo & Lenda)"]
    Z --> F4["Fio D: Autômatos<br/>(Patrulhas & Zona Proibida)"]

    F1 <-->|"Pista cruza / Implante"| F2
    F1 <-->|"Cog levado / Alerta alto"| F4
    F2 <-->|"Peça dos Colossos"| F3
    F3 <-->|"Rota de voo / Altitude"| F4

    F1 --> C["Ato 3: Ponto de Virada<br/>(Cidade em Ebulição / Decisão Final)"]
    F2 --> C
    F3 --> C
    F4 --> C

    C --> E1["Nada Mudou / Rotina"]
    C --> E2["Mudança Silenciosa"]
    C --> E3["Despertar dos Cogs"]
    C --> E4["Riot Completa"]
    C --> E5["Cidade se Dispersando"]
    C --> E6["Tudo em Chamas (Apocalipse)"]
    C --> E7["Mais Uma Engrenagem (Resh vira Cog)"]
    C --> E8["A Verdade Silenciosa (Subida aos 3 Colossos)"]
```

---

## 3. Ato 1 — O Cotidiano e a Fissura (Dias 1 a 3)

Objetivo: o jogador **vive** a cidade amontoada, os personagens e a regra absoluta de que **Cogs não têm reação alguma** — antes de quebrá-la.

* **Dia 1 (Apresentação do Mundo & Oficina):**
  * Manhã: Oficina no casco do dirigível com o **Velhinho**; primeiras leituras de cristais pelas faces e madrepérola.
  * Tarde: Travessia pelas passarelas apertadas e tirolesas; chegada do **Casal de Coletores** nos bicicletópteros com sucata.
  * Noite: Passada no **Balão-Lámen** (ritual das **2 tigelas**: entrega uma pro primeiro Cog que passa — *zero reação*). Opção: dormir na passarela esquecida sob as estrelas ou ajudar o Velhinho.
* **Dia 2 (A Cidade e os Cogs):**
  * Turnos livres para estreitar laço com o Velhinho, voar/acompanhar os Coletores ou explorar o rito de um morador iniciando seu cilindro de pasta.
  * Primeiro contato tenso com um **Autômato** (sem cabeça, 3 braços de 2 cotovelos, asas de libélula madrepérola fechadas como capa) levando alguém em silêncio absoluto.
  * Momento reflexivo da Resh com os Cogs.
* **Dia 3 (O Evento-Âncora — *Zóio no Zóio*):**
  * Ao entregar a 2ª tigela de lámen na passarela lotada, o **Cog Diferentão** para, **olha fundo direto no olho da Resh** num silêncio absoluto… e logo depois **sai "cogando"** normalmente.
  * A Resh volta pra oficina matutando nisso — **Ato 2 abre os 4 Fios**.

---

## 4. Ato 2 — Os 4 Fios do Mistério (Dias 4 a 10+)

O jogador escolhe onde investir seus turnos diários. Os fios **se alimentam e se cruzam**:

### Fio A — O Cog que Hesitou (Lado Humano)
* **Objetivo:** descobrir por que ele hesitou usando o ciclo **Suposição → Teste → Confirmação**.
* **Nós principais:**
  1. *Suposição (Gatilho do Lixo):* após o *Zóio no Zóio*, a Resh pega um mecanismo descartado no depósito/lixo e formula hipóteses (*cristal gasto? modelo antigo? sabotagem?*).
  2. *Teste Comparativo:* observa outros Cogs na passarela para ver se a hipótese é infundada ou não.
  3. *Confirmação com as 3 Lentes:* examina o cristal dentro do **implante de 1/4 do crânio** do *Cog Diferentão* (comparando com outros Cogs) para confirmar a discrepância real.
  4. **Momento "Sem Escapatória" (2 opções péssimas):** Um Autômato se aproxima enquanto você mexe no implante instável do Cog.
     * *Opção 1:* **Arrancar/forçar o cristal** para apagar o rastro na hora (mata ou frita o pouco de mente que restava no Cog).
     * *Opção 2:* **Fugir e deixá-lo exposto** (o Autômato captura o Cog na hora ou sua ficha sobe pro radar).

### Fio B — O Velhinho & A Ciência dos Cristais (Oficina)
* **Objetivo:** entender como os Machinomantes fabricam cristais de duração limitada.
* **Nós principais:**
  1. *Cristais de Meia-Vida:* analisar lotes descartados e perceber que **todos os implantes de Cogs têm meia-vida programada** (mas o lixo lá de cima anda falhando/atrasando).
  2. *O Passado do Velhinho:* descobrir que alguém próximo ao Velhinho sumiu há décadas ao tentar investigar os Colossos — o que explica por que ele tenta proteger a Resh.
  3. *Teste de Bancada:* fabricar um filtro/lente melhor ou um cristal estabilizado (custa peças raras de escambo).
  4. **Momento "Sem Escapatória" (2 opções péssimas):** Um cliente desesperado ou agente traz um **cristal instável de 2L** / peça marcada dos Machinomantes e os Autômatos batem à porta.
     * *Opção 1:* **Entregar os registros/peças do Velhinho** para livrar a oficina agora (quebra a confiança dele e incrimina contatos do bairro).
     * *Opção 2:* **Assumir a posse / esconder tudo na sua bolsa** (protege o Velhinho, mas seu `alerta` dispara e você perde metade do seu estoque de peças).

### Fio C — Os Coletores & O Céu (Lixo e Altitude)
* **Objetivo:** investigar a mudança no padrão dos 3 Colossos e preparar a subida *(a lenda do "velho doido" aparece aqui apenas como worldbuilding/sabor de rua)*.
* **Nós principais:**
  1. *Anomalia na Coleta:* os Coletores mostram que o lixo despejado lá de cima segue um **ritmo mecânico repetitivo idêntico há gerações** — nada novo, zero sinais de vida humana.
  2. *O Boato do "Velho Doido":* ouvir histórias da Convenção das 3 Nações como folclore de passarela (worldbuilding atmosférico).
  3. *Modificação de Altitude:* convencer os Coletores a preparar um bicicletóptero/mini-balão reforçado para tentar romper a altura (exige cristais raros + confiança alta deles).
  4. **Momento "Sem Escapatória" (2 opções péssimas):** Durante um voo de teste com os Coletores, a magia começa a falhar e a rede/bicicletóptero perde sustentação perto de um Autômato em patrulha.
     * *Opção 1:* **Cortar a carga/rede inteira** para ganhar altitude e fugir (perde os cristais raros da coleta e deixa um setor sem suprimento).
     * *Opção 2:* **Forçar o cristal até queimar** para salvar a carga e os Coletores (pousa em emergência num setor hostil e um dos Coletores se fere/fica visado).

### Fio D — Os Autômatos & A Zona Proibida (Risco e Barreira)
* **Objetivo:** mapear o comportamento da polícia mecânica e o limite onde a magia falha.
* **Nós principais:**
  1. *Rotas das Libélulas:* seguir à distância para onde os Autômatos levam os capturados — descobrindo que sobem direto ao colosso dos Machinomantes e nunca descem acompanhados por humanos vivos no retorno.
  2. *A Zona de Falha Arcana:* testar até que altitude os cristais funcionam antes de perderem carga rápido demais.
  3. **Momento "Sem Escapatória" (2 opções péssimas):** Em `alerta` alto, um Autômato cerca uma passarela onde um morador/aliado está encurralado.
     * *Opção 1:* **Ficar em silêncio e assistir** para não se entregar (alguém próximo é levado e reaparece depois em sua **versão Cog**).
     * *Opção 2:* **Intervir/sabotar o Autômato** no meio da rua (salva a pessoa na hora, mas explode `alerta` e `tensao` no bairro inteiro).

### Exemplos de Cruzamentos (Como você muda de caminho no meio)
* **Começou no Fio A (Cog), mas deu errado (`alerta` estoura):** o Cog é levado pelos Autômatos → você perde a pista direta dele e precisa correr pro **Fio C (Coletores)** ou **Fio D** para tentar interceptar/subir atrás da verdade.
* **Começou no Fio C (Coletores), mas espalhou a lenda cedo demais (`tensao` sobe):** bairros param de entregar pasta, o Balão-Lámen fecha por medo e o povo começa a cercar Autômatos → o jogo vira uma crise social antes mesmo de você subir.
* **Fio B + Fio A:** o conhecimento de meia-vida do Velhinho é o que permite à Resh entender *por que* o Cog do *Zóio no Zóio* olhou para ela.

---

## 5. Ato 3 — Clímax Combinatório & Espectro de Finais

No ponto de virada final, não há um "menu de 4 botões": o clímax se desenrola conforme **(1) o que você provou**, **(2) quem está ao seu lado** e **(3) os níveis de `alerta` e `tensao`**.

| Desfecho | Condição Principal (Estado) | O que acontece |
| :--- | :--- | :--- |
| **1. A Verdade Silenciosa** | `P2` + `P4` provados, Coletores aliados e plano de subida bem-sucedido | Resh atravessa a barreira e entra em um dos **3 Colossos**: descobre que **não há ninguém lá há séculos** — são fábricas autônomas vazias despejando lixo e mantendo Cogs no automático. *(Escolha final interna: desligar, tentar assumir ou manter em segredo para não matar a cidade.)* |
| **2. O Despertar dos Cogs** | `P1` + `P2` provados, foco no Fio A sem estourar `alerta` fatal | Resh consegue restaurar/substituir o cristal do implante sem matar o Cog, provando que a lobotomia é reversível em falhas antigas — mudando o olhar da cidade inteira sobre os Cogs. |
| **3. Mudança Silenciosa** | Algumas pistas provadas, `tensao` controlada (`1` ou `2`) | Sem grande revolução, a verdade começa a circular entre oficinas e coletores; a sociedade começa a se reorganizar aos poucos. |
| **4. *Riot* Completa** | `tensao = 3` sem controle + pistas espalhadas para a multidão | A revolta explode nas passarelas; moradores atacam Autômatos e bloqueiam tirolesas, mergulhando a cidade num caos armado sem saber que não há governantes lá em cima. |
| **5. A Cidade se Dispersando** | `tensao >= 2` + crise nos Colossos / perda de sustentação ou decisão coletiva após `P3` | Bairros inteiros cortam as amarras e pontes que prendem os balões entre si — a amálgama se desfaz e cada grupo parte pelo céu eterno, arriscando cristais fora do bolsão. |
| **6. Tudo em Chamas (Apocalipse)** | `tensao = 3` + sabotagem/combate perto dos balões de gás ou colapso dos cristais | Um incêndio em cadeia toma lonas, cascos de madeira e balões amontoados — a cidade inteira arde e despenca pelas nuvens abaixo. |
| **7. Mais Uma Engrenagem** | `alerta = 3` sem aliados ou rota de fuga no Ato 3 | Resh é capturada pelos Autômatos e levada ao colosso dos Machinomantes. Epílogo: outro morador entrega uma tigela de lámen para uma nova Cog ruiva na passarela… que para por meio segundo antes de seguir andando. |
| **8. Nada Mudou** | Poucas pistas provadas / jogador priorizou apenas sobreviver | O cristal do Cog se apaga de vez; ele volta ao vazio absoluto e a cidade segue sua rotina quente sob os 3 gigantes mudos. |
