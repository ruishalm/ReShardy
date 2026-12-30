# Reshardy — Mapa da Cidade, Pontos Clicáveis & Elenco de NPCs

> Guia de planejamento para as artes dos distritos, áreas interativas na tela e personagens (principais + amigos/comércios que podem sofrer consequências).  
> Base visual obrigatória: **sem casas de rua comuns** — tudo funciona dentro de **cascos de dirigíveis, gôndolas e balões remendados**, no padrão **aquarela com bordas abertas, nanquim em primeiro plano e manchas no fundo**.

---

## 1. Visão Geral: Navegação por Distrito

* **Mapa cartográfico:** escolhe o distrito.
* **Arte panorâmica do distrito:** é a tela clicável; os lugares entram com highlight e dá para entrar neles. Não existe panorâmico de região separado.
* **Iluminação Dinâmica (Web/CSS sobre 1 arte base):**
  * **Manhã:** filtro dourado quente do nascer do sol.
  * **Tarde:** arte original limpa.
  * **Noite:** filtro azulado + máscara de brilho quente nas janelas, caldeirões e lanternas.
* **Modo de Cena (Visual Novel):**
  * Fundo estático em aquarela (podendo receber máscara sutil de vapor/gente passando ao fundo).
  * **Hotspots clicáveis** fixos (portas de cascos, barracas, personagens parados).
  * Ao clicar num NPC, ele sobe para o **primeiro plano** com **busto respirando levemente** e **caixa de diálogo + opções** estilo Visual Novel clássica.

---

## 2. Os 6 Distritos, Depósito & Passarela das Estrelas

### 1. Centro — Cruzamento das Amarras (Mercado de Escambo)
* **O que precisa ter na arte:** O nó mais apertado e movimentado da cidade; 3–4 passarelas largas de madeira convergindo entre dois cascos grandes de dirigíveis; toldos de lona remendada, caixotes de escambo e o **Balão-Lámen** atracado soltando vapor.
* **Lugares / Hotspots clicáveis:**
  * **Balão-Lámen (Tio da Comida):** recupera Disposição (`+2` Bateria Social), vende/troca as **2 tigelas de lámen** (gatilho do ritual dos Cogs) e é fonte de fofocas da cidade.
  * **Barraca de Panos & Remendos:** troca retalhos, cordas e filtros simples; ponto de encontro de moradores.
  * **Passarela Principal (Fluxo de Cogs):** onde Cogs passam em marcha neutra (inclusive o *Cog Diferentão*).
* **NPCs presentes:**
  * **Kessel (Tio do Lámen):** simpático, tagarela, conhece todo mundo pelo estômago. *(Pode fechar a barraca ou ficar sem caldo se `tensao` subir.)*
  * **Mina (Costureira dos Balões, Amiga):** remenda lonas de balões pequenos; sempre preocupada com um parente que virou Cog. *(Alvo possível de retaliação em `riot`/alerta.)*
  * **O Cog Diferentão** *(em certos horários/dias — antigo "faz-tudo" da região e aprendiz do Sr. Torno antes de ser levado)*.

---

### 2. Leste — Cascos das Oficinas (Trabalho & Reparos)
* **O que precisa ter na arte:** Cascos de madeira e ferro rebitado inclinados, chaminés de bronze soltando vapor, guindastes manuais com correntes, prateleiras de engrenagens e uma vigia redonda voltada pro aglomerado de balões.
* **Lugares / Hotspots clicáveis:**
  * **Oficina de Quinquilharias (Casa/Trabalho da Resh):** bancada de leitura de cristais com as 3 lentes, estoque de peças e cama/descanso para encerrar o dia.
  * **Caldeiraria & Solda do Vizinho:** comércio de latão, rebites e conserto de válvulas de vapor.
  * **Quadro de Pedidos (Escambo):** encomendas de moradores que rendem peças, pasta ou cristais.
* **NPCs presentes:**
  * **Sr. Torno (Velhinho da Oficina)** *(sheet `12` aprovado)*: mentor da Resh, guarda registros antigos de cristais e o trauma de ter perdido o antigo aprendiz (o *Cog Diferentão*).
  * **Rebit (Ferreiro / Caldeireiro, Amigo):** amigo barulhento que fornece tubos de bronze e fofocas sobre peças estranhas que chegam do Depósito. *(Se `alerta` estourar por perto, pode ser levado e virar **Cog**!)*

---

### 3. Oeste — Ancoradouro dos Bicicletópteros (Vento & Coleta)
* **O que precisa ter na arte:** Plataformas de madeira em balanço na borda da cidade voltadas para o céu aberto; cabos de amarração, redes de pesca estendidas para secar, rampas de decolagem e dois **bicicletópteros** atracados com bolsas laterais.
* **Lugares / Hotspots clicáveis:**
  * **Doca dos Coletores:** onde o casal atraca após as caçadas de sucata.
  * **Varal de Redes & Triagem:** caixas recém-pescadas vindas dos 3 Colossos antes de irem pro Depósito.
  * **Mirante de Tirolesa:** atalho rápido de volta pro Centro/Sul.
* **NPCs presentes:**
  * **Biel & Brida (Casal de Coletores)** *(sheet `13`)*: melhores amigos da Resh; trazem sucata dos 3 Colossos e conhecem os limites do vento/altitude.
  * **Velho Guardião da História (Worldbuilding):** um senhor excêntrico que fica consertando redes na borda contando a lenda da Convenção das 3 Nações — tratado por todos como "velho doido".

---

### 4. Norte — Setor Alto (Sombra dos Colossos)
* **O que precisa ter na arte:** Os balões e cascos mais altos da cidade amontoada, mais silenciosos, balões e cascos altos amontoados na densidade do Sul, com cabos esticados para cima, passarela estreita e exposta, sem os 3 Grandes no quadro.
* **Lugares / Hotspots clicáveis:**
  * **Posto de Vigia / Borda Superior:** ponto mais alto permitido antes da barreira dos Autômatos; dá pra observar rotas de descida e subida.
  * **Casco Lacrado / Abandono:** antigo abrigo desativado ligado ao passado de um dos Cogs.
* **NPCs presentes:**
  * **Autômatos & Cogs** *(presentes por toda a cidade, inclusive aqui)*: patrulham em silêncio absoluto.
  * **Varek (Vigia das Cordas):** sujeito desconfiado que mede a tensão dos cabos altos e sabe os horários em que os Autômatos descem.

---

### 5. Sul — Setor Residencial Baixo (Varais & Cascos Pequenos)
* **O que precisa ter na arte:** Aglomerado denso e aconchegante de balões menores e cascos residenciais ligados por pontes curtas, varais de roupa entre balões, lanternas de rua, pessoas de verdade andando nas passarelas e cogumelos dourados nas cestas — não há cenouras nesse mundo *(cilindros de pasta existem dentro de praticamente todas as casas pela cidade, e os raros cilindros cinzas de cogumelo ficam com quem tem mais condição)*.
* **Lugares / Hotspots clicáveis:**
  * **Casa da Resh / Quarto:** opção segura de dormir quando a Bateria Social zera.
  * **Varanda do Rito de Cilindro:** moradores compartilhando tubinhos de pasta com vizinhos que estão indo morar sozinhos.
  * **Cultivo de Cogumelo Invertido:** nicho sombreado ativo principalmente 2h antes do amanhecer (esporos fluorescentes).
* **NPCs presentes:**
  * **Jovem Recém-Mudada (Amiga):** passando pelo rito de iniciar seu próprio cilindro de pasta; traz o lado humano e cotidiano da cidade. *(Pode se envolver numa briga/desespero se faltar pasta ou estourar `riot`.)*
  * **Cultivadora de Cogumelos:** troca esporos/cogumelos raros por reparos nos cilindros cinzas dela.
  * *(Autômatos e Cogs também circulam normalmente pelas passarelas do Sul.)*

---

### 6. Depósito — Área Larga de Sucata (+ Passarela das Estrelas)
* **O que precisa ter na arte:** Grande plataforma formada por **redes metálicas reforçadas**, cascos abertos sem teto e montanhas organizadas de engrenagens, cilindros quebrados, pedaços de porcelana e mecanismos descartados pelos 3 Colossos. **Autômatos e Cogs aparecem bem menos por aqui** do que no resto da cidade — e na ponta externa mais isolada do Largo da Sucata fica a **Passarela das Estrelas**.
* **Lugares / Hotspots clicáveis:**
  * **Pilha de Mecanismos Finos:** onde a Resh garimpa peças descartadas de **implantes de Cogs** para formular suas hipóteses.
  * **Bancada de Triagem de Cristais:** cristais quase gastos ou rachados descartados de cima.
  * **Passarela das Estrelas (Borda do Depósito):** passarela antiga e esquecida saindo do largo da sucata ([`./referencias/01c_cidade_noite_estrelas_passarela.jpg`](./referencias/01c_cidade_noite_estrelas_passarela.jpg)), onde a Resh dorme vendo o céu quando quer paz ou quando a Bateria Social acaba por perto.
* **NPCs presentes:**
  * **Orin (Garimpeiro Chefe):** figura prática que cataloga o lixo por peso e material; sabe quando "caiu coisa estranha" lá de cima.
  * **Cogs Carregadores (raros/poucos):** 1 ou 2 Cogs movendo caixotes, tornando aqui o lugar mais discreto para comparar implantes sem tantos Autômatos vigiando.

---

## 3. Resumo do Elenco & Risco de "Virar Cog"

| Personagem | Papel | Versão Cog no Sheet? |
| :--- | :--- | :--- |
| **Reshardy ("Resh")** | Protagonista | Sim (para o final *Mais Uma Engrenagem*) |
| **O Velhinho da Oficina** | Mentor & Ciência dos Cristais | Sim (consequência grave de `alerta = 3`) |
| **Casal de Coletores** | Melhores Amigos & Acesso ao Céu | Sim (se perderem um voo ou forem pegos) |
| **O Cog Diferentão** | Catalisador do Mistério | Já é Cog (com estudo de micro-hesitação) |
| **Tio do Lámen** | Comércio / Recupera Bateria | Opcional (ou fecha barraca na crise) |
| **Ferreiro / Caldeireiro** | Amigo de Ofício / Escambo | Sim (ótimo "amigo pra ferrar" no Ato 2!) |
| **Costureira / Jovem do Cilindro** | Amigos do Bairro | Sim (mostra o impacto real nas ruas) |
| **Garimpeiro & Vigia** | Informantes do Lixo / Altura | Não obrigatório (podem sumir/fechar acesso) |
