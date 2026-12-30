window.KORBIA_SCENES = {
  intro_1: {
    district: "leste",
    speaker: "Reshardy (Resh)",
    portrait: "resh",
    pos: "left",
    text: "Mais uma manhã acima das nuvens de Korbia. Os balões rangem lá fora, o vapor das caldeiras sobe pelo Leste, e minhas ferramentas já estão na cintura. Hora de ver o que o Sr. Torno separou na bancada.",
    next: "intro_2"
  },
  intro_2: {
    district: "leste",
    speaker: "Sr. Torno",
    portrait: "torno",
    pos: "right",
    text: "Bom dia, menina. Chegou um cilindro de pasta entupido do Sul, uma válvula do Rebit e uns cristais quase opacos. Faz o teu corre pela cidade — só não gasta toda a tua carga social antes da noite — gente demais cansa mais que caldeira.",
    choices: [
      { label: "Começar a explorar Korbia pelo Mapa", next: null, gotoDistrict: "mapa" },
      { label: "Já conversar com o Sr. Torno na oficina", next: "leste_torno" }
    ]
  },

  leste_torno: {
    district: "leste",
    speaker: "Sr. Torno",
    portrait: "torno",
    pos: "right",
    text: () => {
      if (window.VN.state.flags.zoioNoZoio) {
        return "Você voltou calada demais pra quem não para quieta, Resh. O que aconteceu lá no Centro?";
      }
      return "A oficina tá cheia hoje. Se precisar de peças finas, passa no Orin lá no Depósito. Se tuas ferramentas começarem a cegar, o Rebit aqui do lado dá um jeito por 1 Favor.";
    },
    choices: [
      {
        label: "Examinar o lote de cristais gastos com as 3 lentes",
        cost: "-1 Carga Social · -15% Ferramentas · +1 Cristal Gasto",
        requires: { battery: 1, tools: 15, flagNot: "examinedDay1Crystals" },
        effects: { battery: -1, tools: -15, addBag: { id: "cristal_gasto", name: "Cristal Quase Opaco", qty: 1 }, setFlag: "examinedDay1Crystals" },
        next: "leste_torno_lentes"
      },
      {
        label: "Discutir hipótese sobre o Cog que hesitou",
        cost: "-1 Carga Social · Avança Hipótese",
        requires: { battery: 1, flag: "zoioNoZoio", flagNot: "tornoTestedHyp" },
        effects: { battery: -1, setFlag: "tornoTestedHyp", advanceHyp: { id: "hyp_cristal_gasto", stage: "tested", note: "Sr. Torno confirmou que cristais de meia-vida programada perdem o brilho madrepérola e começam a falhar." } },
        next: "leste_torno_hipotese"
      },
      {
        label: "Papear sobre o movimento do bairro",
        cost: "Grátis",
        next: "leste_torno_papo"
      },
      { label: "Voltar ao distrito", next: null }
    ]
  },

  leste_torno_lentes: {
    district: "leste",
    speaker: "Sr. Torno",
    portrait: "torno",
    pos: "right",
    text: "Olho afiado igual ao do... enfim, bom trabalho, Resh. Guarda esse cristal opaco — nunca se sabe quando serve de comparação.",
    next: null
  },

  leste_torno_hipotese: {
    district: "leste",
    speaker: "Sr. Torno",
    portrait: "torno",
    pos: "right",
    text: "Escuta bem: alguns cristais dos Machinomantes têm meia-vida programada. Quando o arco-íris apaga, a função enfraquece. Se um implante tiver com o cristal morto... não comenta isso alto perto de Autômato, pelo amor do céu.",
    next: null
  },

  leste_torno_papo: {
    district: "leste",
    speaker: "Sr. Torno",
    portrait: "torno",
    pos: "right",
    text: "O movimento do Depósito anda esquisito essa semana — o Orin disse que caiu sucata repetida demais, igualzinha à do mês passado. E eu sigo achando que você devia almoçar direito lá no Kessel.",
    next: null
  },

  leste_rebit: {
    district: "leste",
    speaker: "Rebit",
    portrait: "rebit",
    pos: "right",
    text: "E aí, faz-tudo! A forja tá tinindo hoje. Trouxe serviço, quer trocar peça ou precisa afiar e calibrar essas tuas ferramentas?",
    choices: [
      {
        label: "Ajudar o Rebit a calafetar uma válvula de bronze",
        cost: "-1 Carga Social · -15% Ferramentas · +2 Favores",
        requires: { battery: 1, tools: 15, flagNot: "helpedRebitToday" },
        effects: { battery: -1, tools: -15, favors: 2, setFlag: "helpedRebitToday", advancePeriod: true },
        next: "leste_rebit_ajudou"
      },
      {
        label: "Consertar e calibrar minhas ferramentas (volta para 100%)",
        cost: "-1 Favor",
        requires: { favors: 1, toolsBelow: 100 },
        effects: { favors: -1, setTools: 100 },
        next: "leste_rebit_consertou"
      },
      { label: "Sair da caldeiraria", next: null }
    ]
  },

  leste_rebit_ajudou: {
    district: "leste",
    speaker: "Rebit",
    portrait: "rebit",
    pos: "right",
    text: "Mão de ouro! Toma aqui seus 2 Favores em crédito — se precisar de conserto nas ferramentas ou latão, já tá pago.",
    next: null
  },

  leste_rebit_consertou: {
    district: "leste",
    speaker: "Rebit",
    portrait: "rebit",
    pos: "right",
    text: "Pronto: paquímetro alinhado, pinça sem folga e rosca limpa. Novinha em folha!",
    next: null
  },

  oeste_coletores: {
    district: "oeste",
    speaker: "Biel & Brida",
    portrait: "coletores",
    pos: "right",
    text: "Resh!! Chegou bem na hora — acabamos de puxar a rede da beirada oeste antes do vento virar. Quer ajudar a soltar os cabos ou só dar um alô?",
    choices: [
      {
        label: "Ajudar a soltar os cabos da rede e ouvir do voo",
        cost: "-1 Carga Social · +1 Favor · +1 Peça Fina",
        requires: { battery: 1, flagNot: "helpedColetoresToday" },
        effects: { battery: -1, favors: 1, trustColetores: 1, addBag: { id: "peca_fina", name: "Engrenagem Fina", qty: 1 }, setFlag: "helpedColetoresToday", advancePeriod: true },
        next: "oeste_coletores_ajudou"
      },
      {
        label: "Só trocar uma ideia rápida sobre os 3 Colossos",
        cost: "Grátis",
        next: "oeste_coletores_papo"
      },
      { label: "Voltar ao Ancoradouro", next: null }
    ]
  },

  oeste_coletores_ajudou: {
    district: "oeste",
    speaker: "Brida",
    portrait: "coletores",
    text: "Valeu demais! Separei essa engrenagem fina da rede pra você. Aliás, se tiver um tempinho, passa ali na biblioteca improvisada do velho doido — ele tá contando uma história mais maluca que a de ontem.",
    next: null
  },

  oeste_coletores_papo: {
    district: "oeste",
    speaker: "Biel",
    portrait: "coletores",
    text: "Lá em cima é tudo igual há anos, Resh. As mesmas caixas, os mesmos ciclos de descarte... às vezes parece que nem tem gente olhando pelas janelas dos Colossos.",
    next: null
  },

  oeste_velho_doido: {
    district: "oeste",
    speaker: "Velho Guardião da História",
    portrait: "torno",
    text: () => {
      const visits = window.VN.state.flags.bibliotecaVisits || 0;
      const stories = [
        "Entra, moça! Cuidado com os pergaminhos! Sabia que no começo existiam três grandes nações guerreando lá embaixo, e uns piratas mantinham a paz nessa área neutra antes de tudo subir?",
        "Eles ergueram uma máquina colossal pra provar a paz! Um feixe de luz criou essa bolha acima das nuvens... e quando o feixe apagou um ano depois, os cristais fora daqui morriam em minutos!",
        "Os que saíram voltaram em pânico: não tinha mais ilha, nem máquina, nem chão nenhum lá embaixo — só essa camada eterna de nuvens. Ninguém acredita num velho doido... mas tá tudo anotado nesses trapos de papel!"
      ];
      return stories[visits % stories.length];
    },
    effects: { incFlag: "bibliotecaVisits" },
    choices: [
      { label: "Ouvir outro trecho dos pergaminhos", cost: "Grátis", next: "oeste_velho_doido" },
      {
        label: "Pedir um trapo de pergaminho pra guardar",
        cost: "Grátis · +1 Trapo de Pergaminho",
        requires: { flagNot: "pergaminhoVelho" },
        effects: { setFlag: "pergaminhoVelho", addBag: { id: "pergaminho_trapo", name: "Trapo de Pergaminho", qty: 1 } },
        next: "oeste_velho_pergaminho"
      },
      { label: "Sair da biblioteca", next: null }
    ]
  },

  oeste_velho_pergaminho: {
    district: "oeste",
    speaker: "Velho Guardião da História",
    portrait: "torno",
    text: "Leva esse trapo, moça. Desenhei os três grandes e o feixe do jeito que meu avô contava, tudo torto, mas é o que sobrou. Guarda no teu caderno, entre as páginas, que papel velho some fácil nessa cidade.",
    next: null
  },

  centro_kessel: {
    district: "centro",
    speaker: "Kessel (Balão-Lámen)",
    portrait: "kessel",
    pos: "right",
    text: "Chegou com cara de quem andou a cidade inteira! O caldo tá borbulhando no ponto. Vai querer o combo de 2 tigelas de sempre?",
    choices: [
      {
        label: "Trocar 1 Favor por 2 tigelas de lámen (come 1, guarda 1 pro Cog)",
        cost: "-1 Favor · +2 Carga Social · +1 Tigela pro Cog",
        requires: { favors: 1, bagNot: "tigela_cog" },
        effects: { favors: -1, battery: 2, addBag: { id: "tigela_cog", name: "Tigela de Lámen Quente", qty: 1 } },
        next: "centro_kessel_comprou"
      },
      {
        label: "Só papear e ouvir as fofocas da praça",
        cost: "Grátis",
        next: "centro_kessel_papo"
      },
      { label: "Sair do Balão-Lámen", next: null }
    ]
  },

  centro_kessel_comprou: {
    district: "centro",
    speaker: "Reshardy (Resh)",
    portrait: "resh",
    pos: "left",
    text: "Caldo quente no estômago dá outra vida! Agora é só entregar a segunda tigela pro primeiro Cog que passar aqui na ponte.",
    next: null
  },

  centro_kessel_papo: {
    district: "centro",
    speaker: "Kessel",
    portrait: "kessel",
    pos: "right",
    text: () => window.VN.state.flags.zoioNoZoio
      ? "Cê viu aquele Cog mais cedo? Estranho... normalmente eles nem viram o pescoço direito."
      : "Hoje passou um Autômato cedo aqui pelo Centro. Todo mundo congelou até ele dobrar a ponte pro Norte.",
    next: null
  },

  centro_mina: {
    district: "centro",
    speaker: "Mina (Costureira)",
    portrait: "mina",
    pos: "left",
    text: "Oi, Resh! Tô remendando umas lonas rasgadas de balão menor. Se tiver alguma costura ou tirante solto da sua bolsa, me avisa.",
    choices: [
      {
        label: "Perguntar sobre os Cogs que passam pelo Centro",
        cost: "Grátis",
        next: "centro_mina_cogs"
      },
      { label: "Voltar ao Cruzamento", next: null }
    ]
  },

  centro_mina_cogs: {
    district: "centro",
    speaker: "Mina",
    portrait: "mina",
    pos: "left",
    text: "Aquele ali de casaco cinza... era o antigo aprendiz do Sr. Torno, sabia? Todo mundo gostava dele antes dos Autômatos levarem. Dá um aperto no peito ver ele passar assim, mas fazer o quê...",
    next: null
  },

  centro_cog_ritual: {
    district: "centro",
    speaker: "Reshardy (Resh)",
    portrait: "cog",
    text: () => {
      const hasBowl = window.VN.hasBag("tigela_cog");
      if (!hasBowl) {
        return "Dois Cogs cruzam a passarela em marcha idêntica e olhar completamente vazio. Se quiser fazer o ritual das 2 tigelas, passa antes no Kessel.";
      }
      const entregas = window.VN.state.flags.cogBowlsDelivered || 0;
      if ((entregas >= 1 || window.VN.state.day >= 3) && !window.VN.state.flags.zoioNoZoio) {
        return "Você estende a segunda tigela quente de lámen para um Cog de meia-idade com o implante de 1/4 do crânio bem gasto...";
      }
      return "Você estende a segunda tigela de lámen para o Cog que passa com um caixote nos braços.";
    },
    choices: [
      {
        label: "Entregar a 2ª tigela de lámen",
        requires: { bag: "tigela_cog" },
        next: () => {
          const entregas = window.VN.state.flags.cogBowlsDelivered || 0;
          if ((entregas >= 1 || window.VN.state.day >= 3) && !window.VN.state.flags.zoioNoZoio) {
            return "evento_zoio_no_zoio_1";
          }
          return "cog_entrega_normal";
        }
      },
      {
        label: "Comparar o implante dele usando as 3 lentes (Teste de Hipótese)",
        cost: "-1 Carga Social · -10% Ferramentas · +1 Alerta",
        requires: { battery: 1, tools: 10, flag: "zoioNoZoio", flagNot: "confirmedCogCenter" },
        effects: {
          battery: -1, tools: -10, alert: 1, setFlag: "confirmedCogCenter",
          advanceHyp: { id: "hyp_cristal_gasto", stage: "confirmed", note: "CONFIRMADO: o cristal dentro do implante de 1/4 do crânio desse Cog perdeu o brilho madrepérola — está quase todo opaco!" }
        },
        next: "cog_confirmacao_lentes"
      },
      { label: "Apenas observar e seguir", next: null }
    ]
  },

  cog_entrega_normal: {
    district: "centro",
    speaker: "Reshardy (Resh)",
    portrait: "cog",
    effects: { removeBag: { id: "tigela_cog", qty: 1 }, incFlag: "cogBowlsDelivered", advancePeriod: true },
    text: "Ele pega a tigela sem mudar um único músculo do rosto, senta encostado numa corda e come em silêncio absoluto. Zero reação. \"Não é porque não respondem que não merecem algo gostoso! Se eu um dia terminar assim, quero comer bem também.\"",
    next: null
  },

  evento_zoio_no_zoio_1: {
    district: "centro",
    speaker: "Narrador",
    portrait: "cog",
    pos: "center",
    effects: { removeBag: { id: "tigela_cog", qty: 1 }, incFlag: "cogBowlsDelivered", setFlag: "zoioNoZoio", advancePeriod: true },
    text: "O Cog segura a cumbuca quente... e trava no meio do passo. O barulho da praça parece abaixar por um instante. Ele vira o rosto devagar e crava os olhos direto nos seus — ZÓIO NO ZÓIO.",
    next: "evento_zoio_no_zoio_2"
  },

  evento_zoio_no_zoio_2: {
    district: "centro",
    speaker: "Reshardy (Resh)",
    portrait: "resh",
    pos: "left",
    text: "Não era olho de vidro vazio. Tinha alguém ali dentro olhando pra mim! Antes que eu conseguisse abrir a boca, o brilho apagou e ele saiu 'cogando' pela ponte como se nada tivesse acontecido...",
    next: "evento_zoio_no_zoio_3"
  },

  evento_zoio_no_zoio_3: {
    district: "centro",
    speaker: "Reshardy (Resh)",
    portrait: "resh",
    pos: "left",
    effects: {
      addHyp: {
        id: "hyp_cristal_gasto",
        title: "Hipótese 1: Cristal do implante desgastado",
        stage: "supposition",
        note: "O implante de 1/4 do crânio dele parecia velho. Se o cristal perdeu a carga madrepérola, a diretiva mecânica pode estar falhando."
      },
      addHyp2: {
        id: "hyp_sabotagem",
        title: "Hipótese 2: Alguém mexeu/sabotou esse Cog",
        stage: "supposition",
        note: "Será que alguém de baixo tentou abrir ou alterar o mecanismo dele? (Preciso checar se há sinais de ferramenta no Depósito ou nos Cogs.)"
      }
    },
    text: "Abri meu Quadro de Hipóteses. Preciso ir ao Depósito garimpar mecanismos descartados de Cogs, conversar com o Sr. Torno e comparar o implante dos Cogs pelas minhas 3 lentes!",
    next: null
  },

  cog_confirmacao_lentes: {
    district: "centro",
    speaker: "Reshardy (Resh)",
    portrait: "resh",
    pos: "left",
    text: "Puxo as 3 lentes rápido antes do Autômato virar a ponte: bingo! O cristal no implante dele tá praticamente opaco, sem quase nada de madrepérola — diferente dos outros Cogs! Mas senti o olhar frio da patrulha perto (+1 Alerta).",
    next: null
  },

  norte_varek: {
    district: "norte",
    speaker: "Varek",
    portrait: "varek",
    pos: "right",
    text: "Fala baixo, Resh. Aqui em cima os cabos cantam mais alto e os Autômatos passam sem avisar. Precisa de alguma coisa?",
    choices: [
      {
        label: "Ajustar a tensão de um cabo de amarração pro Varek",
        cost: "-1 Carga Social · -10% Ferramentas · +1 Favor",
        requires: { battery: 1, tools: 10, flagNot: "helpedVarekToday" },
        effects: { battery: -1, tools: -10, favors: 1, setFlag: "helpedVarekToday" },
        next: "norte_varek_ajudou"
      },
      { label: "Voltar ao Setor Alto", next: null }
    ]
  },

  norte_varek_ajudou: {
    district: "norte",
    speaker: "Varek",
    portrait: "varek",
    pos: "right",
    text: "Valeu. Um conselho grátis: se um dia vir um Autômato abrindo aquelas asas de libélula madrepérola pra subir, sai da ponte na hora.",
    next: null
  },

  norte_automato: {
    district: "norte",
    speaker: "Narrador",
    portrait: "automato",
    pos: "left",
    text: "A figura sem cabeça avança pela ponte de cordas. O poste central no peito pulsa um azul frio enquanto os três braços e as pinças balançam no ritmo mecânico, envoltos pelas asas iridescentes.",
    choices: [
      {
        label: "Observar à distância em silêncio",
        cost: "Grátis",
        next: null
      },
      {
        label: "Seguir o trajeto dele até a borda superior",
        cost: "-2 Carga Social · +1 Alerta",
        requires: { battery: 2, flagNot: "pegouLasca" },
        effects: { battery: -2, alert: 1, advancePeriod: true, setFlag: "pegouLasca", addBag: { id: "lasca_asa", name: "Lasca de Asa", qty: 1 } },
        next: "norte_automato_seguiu"
      }
    ]
  },

  norte_automato_seguiu: {
    district: "norte",
    speaker: "Reshardy (Resh)",
    portrait: "automato",
    text: "Ele abriu os dois pares de asas madrepérola e subiu reto na direção dos 3 Colossos sem olhar pra trás... e quase me notou na última ponte. Na corda onde ele pousou ficou presa uma lasca da asa, brilhando mesmo na sombra. Guardei na bolsa, vai que serve pro mistério.",
    next: null
  },

  sul_rito_cilindro: {
    district: "sul",
    speaker: "Vizinha do Sul",
    portrait: "resh",
    text: "Resh, que bom que você passou! A gente tá fazendo o rito do cilindro pra vizinha nova que acabou de se mudar, mas o tubinho de pasta bege tá pingando na válvula!",
    choices: [
      {
        label: "Consertar a válvula do cilindro (bico de faz-tudo)",
        cost: "-1 Carga Social · -10% Ferramentas · +2 Favores",
        requires: { battery: 1, tools: 10, flagNot: "helpedSulToday" },
        effects: { battery: -1, tools: -10, favors: 2, setFlag: "helpedSulToday", advancePeriod: true },
        next: "sul_rito_feito"
      },
      { label: "Depois eu passo aqui", next: null }
    ]
  },

  sul_rito_feito: {
    district: "sul",
    speaker: "Vizinha do Sul",
    portrait: "resh",
    text: "Salvou o rito! Agora o cilindro novo dela vai carregar direitinho. Toma seus 2 Favores!",
    next: null
  },

  deposito_orin: {
    district: "deposito",
    speaker: "Orin (Ferro-Velho)",
    portrait: "orin",
    pos: "left",
    text: "Bem-vinda ao Largo da Sucata. Aqui quase não desce Autômato, dá pra trabalhar em paz. Quer comprar alguma peça ou saber do que caiu?",
    choices: [
      {
        label: "Comprar Cristal Carregado pequeno",
        cost: "-2 Favores · +1 Cristal Carregado",
        requires: { favors: 2 },
        effects: { favors: -2, addBag: { id: "cristal_bom", name: "Cristal Carregado", qty: 1 } },
        next: "deposito_orin_comprou"
      },
      {
        label: "Perguntar sobre peças diferentes nos últimos dias",
        cost: "Grátis",
        next: "deposito_orin_papo"
      },
      { label: "Voltar ao Depósito", next: null }
    ]
  },

  deposito_orin_comprou: {
    district: "deposito",
    speaker: "Orin",
    portrait: "orin",
    pos: "left",
    text: "Esse tá com o brilho madrepérola inteiro ainda. Cuida bem dele.",
    next: null
  },

  deposito_orin_papo: {
    district: "deposito",
    speaker: "Orin",
    portrait: "orin",
    pos: "left",
    text: "Caiu bastante carcaça fina e uns soquetes curvos de metal nessa rede da direita. Se quiser fuçar lá, fica à vontade.",
    next: null
  },

  deposito_garimpo: {
    district: "deposito",
    speaker: "Reshardy (Resh)",
    portrait: "resh",
    pos: "left",
    text: "Pilhas enormes de engrenagens, cilindros rachados e restos vindos dos Colossos. Um lugar perfeito pra procurar pistas sem Autômato fungando no cangote.",
    choices: [
      {
        label: "Garimpar restos de mecanismo de Cog na pilha",
        cost: "-1 Carga Social · -10% Ferramentas · +1 Fragmento de Implante",
        requires: { battery: 1, tools: 10, flagNot: "garimpouHoje" },
        effects: {
          battery: -1, tools: -10,
          addBag: { id: "frag_implante", name: "Fragmento de Implante (1/4 crânio)", qty: 1 },
          setFlag: "garimpouHoje",
          advanceHyp: { id: "hyp_sabotagem", stage: "discarded", note: "DESCARTADA: os soquetes do depósito mostram desgaste natural de meia-vida, não há sinal de sabotagem manual." }
        },
        next: "deposito_garimpo_achou"
      },
      { label: "Voltar ao Depósito", next: null }
    ]
  },

  deposito_garimpo_achou: {
    district: "deposito",
    speaker: "Reshardy (Resh)",
    portrait: "resh",
    pos: "left",
    text: "Achei um soquete curvo de implante craniano! Não tem marca de arrombamento nenhum — é desgaste puro de fábrica. Já dá pra riscar sabotagem das minhas suspeitas.",
    next: null
  },

  dormir_casa: {
    district: "sul",
    speaker: "Reshardy (Resh)",
    portrait: "resh",
    pos: "left",
    effects: { sleep: true },
    text: "Chego no meu casco no Sul, tiro as botas e o espartilho. Amanhã o corre por Korbia continua.",
    next: "acordar_dia"
  },

  dormir_estrelas: {
    district: "estrelas",
    speaker: "Reshardy (Resh)",
    portrait: "resh",
    pos: "left",
    effects: { sleep: true },
    text: "Estico a manta na Passarela das Estrelas, tiro a diadema e deixo o silêncio acima das nuvens limpar a cabeça. É aqui que o mundo finalmente para de falar.",
    next: "acordar_dia"
  },

  acordar_dia: {
    district: "leste",
    speaker: "Narrador",
    portrait: "resh",
    text: () => {
      const s = window.VN.state;
      if (s.day >= 4 && !s.flags.zoioNoZoio) {
        return `Dia ${s.day} · Manhã. Ao abrir a porta da oficina, você toma um susto leve: um Cog parado na passarela de frente parece estar olhando na direção da sua janela antes de seguir andando. (Empurrãozinho: vale passar no Kessel e entregar a 2ª tigela hoje!)`;
      }
      return `Dia ${s.day} · Manhã. Carga social recarregada (5/5). O cheiro de vapor e caldo quente já sobe pelas passarelas de Korbia.`;
    },
    next: null
  }
};
