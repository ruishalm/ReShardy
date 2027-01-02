window.KORBIA_SCENES = {
  abertura_1: {
    district: "leste",
    bg: "../referencias/07_tres_grandes_dirigiveis_elite.jpg",
    speaker: "Korbia",
    portrait: null,
    text: "Acima de um oceano eterno de nuvens, milhares de balões remendados e cascos de antigos dirigíveis se amarram uns aos outros em cordas e passarelas. Essa é Korbia, uma cidade que aprendeu a viver pendurada no céu. E bem lá no alto, acima de tudo, flutuam mudos os 3 Colossos.",
    next: "abertura_cogs"
  },
  // Frame 2 da abertura (narração): os Cogs ganham frame próprio, com a
  // arte da separação de sucata aprovada pelo Rui (50_cogs_sucata) e a
  // lore canônica nova — Cog é gente que a polícia automática levou e
  // que volta oca (ver DECISOES_ENGENHARIA.md).
  abertura_cogs: {
    district: "sul",
    bg: "../referencias/50_cogs_sucata.jpg",
    speaker: "Korbia",
    portrait: null,
    text: "Pelas pontes, em silêncio, passam os Cogs. Um dia foram gente como todo mundo, até a polícia automática levar. Quem volta, volta oco: casca do que era, só uma engrenagem funcionando no grande maquinário social. Ninguém espera resposta deles. Nem um olhar de volta.",
    next: "abertura_2"
  },
  abertura_2: {
    district: "sul",
    bg: "../referencias/21_distrito_sul_cogumelos_dourados.jpg",
    speaker: "Korbia",
    portrait: null,
    text: "Em Korbia, a cidade suspensa, o dia começa com vapor de caldeira, cheiro de pasta nutritiva e o rangido de mil cordas. É nessa rotina quente e barulhenta que vive Reshardy, a faz-tudo que Korbia chama quando alguma coisa quebra.",
    next: "casa_manha_1"
  },
  intro_1: {
    solo: true,
    district: "leste",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Mais uma manhã acima das nuvens de Korbia. Os balões rangem lá fora, o vapor das caldeiras sobe pelo Leste, e minhas ferramentas já estão na cintura. Hora de ver o que o Sr. Torno separou na bancada.",
    next: "intro_2"
  },
  intro_2: {
    district: "leste",
    bg: "../referencias/39_lugar_oficina_torno.jpg",
    speaker: "Sr. Torno",
    portrait: "torno",
    pos: "right",
    effects: {
      setFlag: "openingDone",
      addHyp: {
        id: "hyp_cilindro_sul",
        kind: "oficio",
        title: "Cilindro do Sul: válvula empenada?",
        score: 0,
        confirmAt: 2,
        discardAt: -2,
        note: "Sr. Torno comentou que o cilindro do Sul tá pingando. Checar a válvula na casa da vizinha."
      },
      addHyp2: {
        id: "hyp_lote_rachado",
        kind: "oficio",
        title: "Lote do Torno: cristal trincado?",
        score: 0,
        confirmAt: 2,
        discardAt: -2,
        note: "Os cristais do lote tão quase opacos. Será que trincaram no transporte? Examinar com as 3 lentes na oficina."
      }
    },
    text: "Bom dia, menina. Chegou um cilindro de pasta entupido do Sul, uma válvula do Rebit e uns cristais quase opacos. Faz o teu corre pela cidade, só não gasta toda a tua carga social antes da noite. Gente demais cansa mais que caldeira.",
    choices: [
      { label: "Começar a explorar Korbia pelo Mapa", next: null, gotoDistrict: "mapa" },
      { label: "Já conversar com o Sr. Torno na oficina", next: "leste_torno" }
    ]
  },

  // Abertura reformulada: o dia começa na casa dela, no Sul. Os três
  // frames de narração de mundo (abertura_1, abertura_cogs, abertura_2)
  // caem neste beat dela acordando — a virada narração → primeira
  // pessoa acontece exatamente aqui, na entrada do quarto;
  // daqui ela entra no quarto clicável (gotoInterior) em modo abertura
  // (flag "opening") e a saída da casa dispara a viagem de câmera até
  // a oficina, onde a intro_2 acontece. Textos novos = PROPOSTA aceita
  // pelo Rui em 02/jan/2027 (texto oficial, sem cortes).
  casa_manha_1: {
    solo: true,
    district: "sul",
    bg: "../referencias/38_lugar_quarto_resh.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    effects: { setFlag: "opening" },
    text: "O sol entra pela escotilha junto com o vapor das caldeiras e o rangido dos cabos. Acordo devagar, no meu quarto de casco no Sul, com a cidade inteira balançando embaixo da cama. Mais um dia de corre em Korbia.",
    next: "casa_manha_2"
  },
  casa_manha_2: {
    solo: true,
    district: "sul",
    bg: "../referencias/38_lugar_quarto_resh.jpg",
    speaker: "Reshardy",
    portrait: "resh_seria",
    pos: "left",
    text: "Levanto, lavo o rosto na bacia e prendo as ferramentas na cintura. O Sr. Torno me espera na oficina dele, lá no Leste, e chefe de oficina não gosta de esperar. Antes de sair, deixa eu me ajeitar por aqui.",
    gotoInterior: "casa_resh"
  },
  // Clicar na cama durante a manhã da abertura não dorme o dia inteiro:
  // ela mesma se recusa e o jogador volta pro quarto.
  casa_manha_cama: {
    solo: true,
    district: "sul",
    bg: "../referencias/38_lugar_quarto_resh.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Nem pensar. Acabei de levantar e a cama já quer me convencer a ficar. O Torno me espera do outro lado da cidade, e essa cama que me aguarde até a noite.",
    next: null
  },

  leste_torno: {
    district: "leste",
    bg: "../referencias/39_lugar_oficina_torno.jpg",
    speaker: "Sr. Torno",
    portrait: "torno",
    pos: "right",
    text: () => {
      const f = window.VN.state.flags;
      const order = window.VN.getDailyOrder();
      if (f.zoioNoZoio) {
        return "Você voltou calada demais pra quem não para quieta, Resh. O que aconteceu lá no Centro?";
      }
      if (!f.entregouPecaHoje) {
        return `A oficina tá cheia hoje. Tô precisando de 1 ${order.name} pra fechar os reparos — o Orin lá no Depósito costuma ter. Se tuas ferramentas começarem a cegar, o Rebit aqui do lado dá um jeito por 1 Favor.`;
      }
      return "Valeu pela peça de hoje! Se precisar de mais coisa, passa no Orin lá no Depósito. Se tuas ferramentas começarem a cegar, o Rebit aqui do lado dá um jeito por 1 Favor.";
    },
    choices: () => {
      const order = window.VN.getDailyOrder();
      return [
        {
          label: `Entregar ${order.name} pro Sr. Torno`,
          cost: `-1 ${order.name} · +2 Favores`,
          requires: { bag: order.id, flagNot: "entregouPecaHoje" },
          effects: { removeBag: { id: order.id, qty: 1 }, favors: 2, setFlag: "entregouPecaHoje" },
          next: "leste_torno_entregou_peca"
        },
        {
          label: "Examinar o lote de cristais gastos com as 3 lentes",
          cost: "-1 Carga Social · -15% Ferramentas · +1 Cristal Gasto",
          requires: { battery: 1, tools: 15, flagNot: "examinedDay1Crystals" },
          effects: { battery: -1, tools: -15, addBag: { id: "cristal_gasto", name: "Cristal Quase Opaco", qty: 1 }, setFlag: "examinedDay1Crystals" },
          next: "leste_torno_lentes"
        },
        {
          label: "Discutir hipótese sobre o Cog que hesitou",
          cost: "-1 Carga Social · +1 em Cristal desgastado",
          requires: { battery: 1, flag: "zoioNoZoio", flagNot: "tornoTestedHyp", hypExists: "hyp_cristal_gasto" },
          effects: {
            battery: -1,
            setFlag: "tornoTestedHyp",
            hypEvidence: {
              id: "hyp_cristal_gasto",
              evId: "torno_meia_vida",
              delta: 1,
              text: "Sr. Torno confirmou que cristais de meia-vida programada enfraquecem ao apagar.",
              note: "Sr. Torno confirmou que cristais de meia-vida programada perdem o brilho madrepérola e começam a falhar."
            }
          },
          next: "leste_torno_hipotese"
        },
        {
          label: "Revisar o Fragmento de Implante da bolsa nas 3 lentes",
          cost: "Grátis · -2 em Sabotagem",
          requires: { bag: "frag_implante", hypNotResolved: "hyp_sabotagem" },
          effects: {
            hypEvidence: {
              id: "hyp_sabotagem",
              evId: "bancada_frag_desgaste",
              delta: -2,
              text: "Revisado na bancada com as 3 lentes: desgaste natural puro, sem marca de arrombamento.",
              note: "Os restos do implante mostram apenas desgaste de meia-vida — sem sinal de sabotagem manual."
            }
          },
          next: "leste_torno_revisa_frag"
        },
        {
          label: "Contar pro Sr. Torno que o ex-aprendiz dele olhou nos meus olhos de novo",
          cost: "Grátis · Hipótese confirmada",
          requires: { hypConfirmed: "hyp_olhou_olho", flagNot: "tornoRevelouNome" },
          effects: {
            setFlag: "tornoRevelouNome",
            addHyp: {
              id: "hyp_outros_cogs",
              kind: "misterio",
              title: "Outros Cogs também reagem assim?",
              score: 0,
              confirmAt: 3,
              discardAt: -2,
              parent: "hyp_olhou_olho",
              note: "Se o Daro olhou nos meus olhos, será que outros Cogs na passarela também estão reagindo?"
            },
            focusHyp: "hyp_outros_cogs"
          },
          next: "leste_torno_nome_cog"
        },
        {
          label: "Papear sobre o movimento do bairro",
          cost: "Grátis",
          next: "leste_torno_papo"
        },
        { label: "Encerrar papo", next: null }
      ];
    }
  },

  leste_torno_entregou_peca: {
    district: "leste",
    bg: "../referencias/39_lugar_oficina_torno.jpg",
    speaker: "Sr. Torno",
    portrait: "torno",
    pos: "right",
    text: "Mão de ouro, Resh! Encaixa certinho no serviço de hoje. Toma aqui 2 Favores pelo corre.",
    next: null
  },

  leste_torno_lentes: {
    district: "leste",
    bg: "../referencias/39_lugar_oficina_torno.jpg",
    speaker: "Sr. Torno",
    portrait: "torno",
    pos: "right",
    effects: {
      hypEvidence: {
        id: "hyp_lote_rachado",
        evId: "lente_sem_trinca",
        delta: -2,
        text: "Sem trinca nas faces — desgaste puro de carga.",
        note: "Achei que podia ser trinca de impacto, mas com as 3 lentes vi que o corpo tá íntegro — só perdeu a carga madrepérola."
      }
    },
    text: "Olho afiado igual ao do... enfim, bom trabalho, Resh. Guarda esse cristal opaco — nunca se sabe quando serve de comparação.",
    next: null
  },

  leste_torno_revisa_frag: {
    district: "leste",
    bg: "../referencias/39_lugar_oficina_torno.jpg",
    speaker: "Reshardy",
    portrait: "resh_seria",
    pos: "left",
    text: "Boto o fragmento que trouxe do Depósito embaixo das 3 lentes na bancada. Nenhuma marca de chave, alicate ou arrombamento — é desgaste natural puro. Dá pra riscar sabotagem do caderno.",
    next: null
  },

  leste_torno_nome_cog: {
    district: "leste",
    bg: "../referencias/39_lugar_oficina_torno.jpg",
    speaker: "Sr. Torno",
    portrait: "torno",
    pos: "right",
    text: "Ele... olhou mesmo? O nome dele era Daro, Resh. O melhor olho pra cristal que já passou por essa bancada antes dos Autômatos levarem ele... Se o Daro tá reagindo assim, será que os outros Cogs da passarela também estão? Toma cuidado se for testar isso.",
    next: null
  },

  leste_torno_hipotese: {
    district: "leste",
    bg: "../referencias/39_lugar_oficina_torno.jpg",
    speaker: "Sr. Torno",
    portrait: "torno",
    pos: "right",
    text: "Escuta bem: alguns cristais dos Machinomantes têm meia-vida programada. Quando o arco-íris apaga, a função enfraquece. Se um implante tiver com o cristal morto... não comenta isso alto perto de Autômato, pelo amor do céu.",
    next: null
  },

  leste_torno_papo: {
    district: "leste",
    bg: "../referencias/39_lugar_oficina_torno.jpg",
    speaker: "Sr. Torno",
    portrait: "torno",
    pos: "right",
    text: "O movimento do Depósito anda esquisito essa semana — o Orin disse que caiu sucata repetida demais, igualzinha à do mês passado. E eu sigo achando que você devia almoçar direito lá no Kessel.",
    next: null
  },

  leste_rebit: {
    district: "leste",
    bg: "../referencias/32_lugar_caldeiraria_rebit.jpg",
    speaker: "Rebit",
    portrait: "rebit",
    pos: "right",
    text: () => {
      if (!window.VN.state.flags.metRebit) {
        return "Opa, visita! Só um segundo, que essa válvula não pode esfriar no meio do calafeto.";
      }
      return "E aí, faz-tudo! A forja tá tinindo hoje. Trouxe serviço, quer trocar peça ou precisa afiar e calibrar essas tuas ferramentas?";
    },
    // Primeira visita: sem menu. A apresentação do Rebit é obrigatória
    // (next abaixo); o menu só existe depois que a Resh o conhece
    // (flag metRebit, setada na intro).
    next: "leste_rebit_intro_1",
    choices: () => {
      if (!window.VN.state.flags.metRebit) return [];
      return [
      {
        label: "Ajudar o Rebit a calafetar uma válvula de bronze",
        cost: "-1 Carga Social · -15% Ferramentas · +2 Favores",
        requires: { battery: 1, tools: 15, flagNot: "helpedRebitToday" },
        effects: { battery: -1, tools: -15, favors: 2, setFlag: "helpedRebitToday", advancePeriod: true },
        next: "leste_rebit_ajudou"
      },
      {
        label: "Consertar e calibrar minhas ferramentas",
        cost: "-1 Favor",
        requires: { favors: 1, toolsBelow: 100 },
        effects: { favors: -1, setTools: 100 },
        next: "leste_rebit_consertou"
      },
      { label: "Encerrar papo", next: null }
      ];
    }
  },

  leste_rebit_intro_1: {
    district: "leste",
    bg: "../referencias/32_lugar_caldeiraria_rebit.jpg",
    speaker: "Rebit",
    portrait: "rebit",
    pos: "right",
    text: "Pronto, válvula no jeito! Sou o Rebit, dono dessa caldeiraria aqui do Leste. Latão, válvula e rosca: o que Korbia tem de metal quente passa pela minha bancada.",
    next: "leste_rebit_intro_2"
  },

  leste_rebit_intro_2: {
    district: "leste",
    bg: "../referencias/32_lugar_caldeiraria_rebit.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Reshardy, faz-tudo da oficina do Sr. Torno, aqui do lado. Ele vive falando que ferramenta cega só volta a prestar depois que passa pela tua mão.",
    next: "leste_rebit_intro_3"
  },

  leste_rebit_intro_3: {
    district: "leste",
    bg: "../referencias/32_lugar_caldeiraria_rebit.jpg",
    speaker: "Rebit",
    portrait: "rebit",
    pos: "right",
    effects: { setFlag: "metRebit" },
    text: "E volta mesmo! Ferramenta tua gastou, traz pra cá que eu afio e calibro. E se quiser ganhar uns Favores, sempre tem uma válvula pedindo calafeto nessa forja.",
    next: "leste_rebit"
  },

  leste_rebit_ajudou: {
    district: "leste",
    bg: "../referencias/32_lugar_caldeiraria_rebit.jpg",
    speaker: "Rebit",
    portrait: "rebit",
    pos: "right",
    text: "Mão de ouro! Toma aqui seus 2 Favores em crédito — se precisar de conserto nas ferramentas ou latão, já tá pago.",
    next: null
  },

  leste_rebit_consertou: {
    district: "leste",
    bg: "../referencias/32_lugar_caldeiraria_rebit.jpg",
    speaker: "Rebit",
    portrait: "rebit",
    pos: "right",
    text: "Pronto: paquímetro alinhado, pinça sem folga e rosca limpa. Novinha em folha!",
    next: null
  },

  oeste_coletores: {
    district: "oeste",
    bg: "../referencias/33_lugar_doca_coletores.jpg",
    speaker: "Biel & Brida",
    portrait: "coletores",
    pos: "right",
    text: () => {
      if (!window.VN.state.flags.metColetores) {
        return "Segura essa ponta com a gente, Resh! Depressa, antes que o vento vire!";
      }
      return "Resh!! Chegou bem na hora — acabamos de puxar a rede da beirada oeste antes do vento virar. Quer ajudar a soltar os cabos ou só dar um alô?";
    },
    // Primeira visita: sem menu. A apresentação de Biel & Brida é
    // obrigatória (next abaixo); o menu só existe depois que a Resh
    // os conhece (flag metColetores, setada na intro).
    next: "oeste_coletores_intro_1",
    choices: () => {
      if (!window.VN.state.flags.metColetores) return [];
      return [
      {
        label: "Ajudar a soltar os cabos da rede e ouvir do voo",
        cost: "-1 Carga Social · +1 Favor · +1 Peça Fina",
        requires: { battery: 1, flagNot: "helpedColetoresToday" },
        effects: { battery: -1, favors: 1, trustColetores: 1, addBag: { id: "peca_fina", name: "Engrenagem Fina", qty: 1 }, setFlags: ["helpedColetoresToday", "ajudouColetores"], advancePeriod: true },
        next: "oeste_coletores_ajudou"
      },
      {
        label: "Aceitar o convite e conhecer a casa de Biel & Brida",
        cost: "Grátis",
        requires: { flag: "ajudouColetores" },
        next: "oeste_casa_coletores"
      },
      {
        label: "Só trocar uma ideia rápida sobre os 3 Colossos",
        cost: "Grátis",
        next: "oeste_coletores_papo"
      },
      { label: "Encerrar papo", next: null }
      ];
    }
  },

  oeste_coletores_intro_1: {
    district: "oeste",
    bg: "../referencias/33_lugar_doca_coletores.jpg",
    speaker: "Brida",
    portrait: "coletores",
    pos: "right",
    text: "Ufa, segurou! Valeu, Resh. Eu sou a Brida, e esse de braço comprido segurando o outro cabo é o Biel. A gente coleta o que as redes puxam na beirada oeste de Korbia.",
    next: "oeste_coletores_intro_2"
  },

  oeste_coletores_intro_2: {
    district: "oeste",
    bg: "../referencias/33_lugar_doca_coletores.jpg",
    speaker: "Biel",
    portrait: "coletores",
    pos: "right",
    text: "Madeira de casco, lona, peça que cai de navio grande: parou na rede, a gente recolhe. O que presta de verdade a gente leva lá pra casa, no casco aqui do lado.",
    next: "oeste_coletores_intro_3"
  },

  oeste_coletores_intro_3: {
    district: "oeste",
    bg: "../referencias/33_lugar_doca_coletores.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    effects: { setFlag: "metColetores" },
    text: "Reshardy, faz-tudo do Leste. Bom conhecer quem segura a beirada da cidade. Se um cabo arrebentar por aqui, é só me chamar.",
    next: "oeste_coletores"
  },

  oeste_casa_coletores: {
    district: "oeste",
    bg: "../referencias/34_lugar_casa_coletores.jpg",
    speaker: "Biel & Brida",
    portrait: "coletores",
    pos: "right",
    text: "Entra sem cerimônia, Resh! Casco apertado, mas a vista da escotilha compensa. Fica à vontade — passa um cafezinho se quiser.",
    choices: [
      {
        label: "Olhar o mini-dirigível dentro da garrafa na mesinha",
        cost: "Grátis · Colecionável",
        requires: { flagNot: "pegou_dirigivel_garrafa" },
        effects: { setFlag: "pegou_dirigivel_garrafa", addBag: { id: "dirigivel_garrafa", name: "Mini-Dirigível em Garrafa", qty: 1 } },
        next: "oeste_casa_coletores_garrafa"
      },
      {
        label: "Conversar sobre os ventos e as rotas nas beiradas de Korbia",
        cost: "Grátis",
        next: "oeste_casa_coletores_voo"
      },
      { label: "Voltar pra Doca", next: null }
    ]
  },

  oeste_casa_coletores_garrafa: {
    district: "oeste",
    bg: "../referencias/34_lugar_casa_coletores.jpg",
    speaker: "Brida",
    cg: "assets/props/dirigivel_garrafa.webp",
    cgEffect: "prop",
    text: "Achou meu xodó! Fiz com sobra de lona e fio de latão num dia de vento parado. Leva contigo, Resh — você tá sempre ajudando a gente a segurar os cabos!",
    next: "oeste_casa_coletores"
  },

  oeste_casa_coletores_voo: {
    district: "oeste",
    bg: "../referencias/34_lugar_casa_coletores.jpg",
    speaker: "Biel",
    portrait: "coletores",
    pos: "right",
    text: "A corrente do oeste é boa de manhã, mas à tarde ela puxa pro vazio embaixo das nuvens. Se um dia quiser dar uma volta no bicicletóptero, avisa antes — só não deixa o Sr. Torno saber!",
    next: "oeste_casa_coletores"
  },

  oeste_coletores_ajudou: {
    district: "oeste",
    bg: "../referencias/33_lugar_doca_coletores.jpg",
    speaker: "Brida",
    portrait: "coletores",
    text: "Valeu demais! Separei essa engrenagem fina da rede pra você. Aliás, se tiver um tempinho, passa ali na biblioteca improvisada do velho doido — ele tá contando uma história mais maluca que a de ontem.",
    next: null
  },

  oeste_coletores_papo: {
    district: "oeste",
    bg: "../referencias/33_lugar_doca_coletores.jpg",
    speaker: "Biel",
    portrait: "coletores",
    text: "A gente só vê as pontes de carga soltando os fardos lá do alto — quem mora aqui embaixo nunca chegou perto de uma janela daquelas.",
    next: null
  },

  oeste_velho_doido: {
    district: "oeste",
    bg: "../referencias/31_lugar_biblioteca_velho_doido.jpg",
    speaker: "Velho Guardião da História",
    portrait: "velho_doido",
    pos: "right",
    text: () => {
      if (!window.VN.state.flags.metVelho) {
        return "Hein?! Quem tá aí? Não é o vento, não... o vento não usa bota!";
      }
      const visits = window.VN.state.flags.bibliotecaVisits || 0;
      const stories = [
        "Entra, moça! Cuidado com os pergaminhos! Sabia que no começo existiam três grandes nações guerreando lá embaixo, e uns piratas mantinham a paz nessa área neutra antes de tudo subir?",
        "Eles ergueram uma máquina colossal pra provar a paz! Um feixe de luz criou essa bolha acima das nuvens... e quando o feixe apagou um ano depois, os cristais fora daqui morriam em minutos!",
        "Os que saíram voltaram em pânico: não tinha mais ilha, nem máquina, nem chão nenhum lá embaixo — só essa camada eterna de nuvens. Ninguém acredita num velho doido... mas tá tudo anotado nesses trapos de papel!",
        "Eu mesmo pesco papel velho da rede quando o vento traz! Ninguém mais lembra o nome antigo das três nações — só que cada uma tinha um jeito diferente de lapidar cristal... e um dia ainda vou juntar todas as páginas!"
      ];
      return stories[visits % stories.length];
    },
    // Primeira visita: sem menu. A apresentação do velho é obrigatória
    // (next abaixo); os trechos de lore viram opção depois dela.
    // O contador de trechos avança só no "Ouvir outro trecho" — antes ele
    // avançava ao entrar na cena e pulava o trecho de boas-vindas.
    next: "oeste_velho_intro_1",
    choices: () => {
      if (!window.VN.state.flags.metVelho) return [];
      return [
      { label: "Ouvir outro trecho dos pergaminhos", cost: "Grátis", effects: { incFlag: "bibliotecaVisits" }, next: "oeste_velho_doido" },
      {
        label: "Pedir um trapo de pergaminho pra guardar",
        cost: "Grátis · +1 Trapo de Pergaminho",
        requires: { flagNot: "pergaminhoVelho" },
        effects: { setFlag: "pergaminhoVelho", addBag: { id: "pergaminho_trapo", name: "Trapo de Pergaminho", qty: 1 } },
        next: "oeste_velho_pergaminho"
      },
      {
        label: "Perguntar se os pergaminhos falam de Cogs que voltam a olhar nos olhos",
        cost: "Grátis",
        requires: { flag: "zoioNoZoio", flagNot: "velhoFalouCog" },
        effects: {
          setFlag: "velhoFalouCog",
          hypEvidence: {
            id: "hyp_cristal_gasto",
            evId: "velho_selos_silencio",
            delta: 1,
            onlyIfExists: true,
            text: "O Velho Guardião disse que textos antigos chamavam os implantes de 'selos de silêncio'."
          }
        },
        next: "oeste_velho_cog"
      },
      {
        label: "Mostrar o Diapasão Mudo de Madrepérola",
        cost: "Grátis",
        requires: { bag: "diapasao_mudo", flagNot: "velhoViuDiapasao" },
        effects: { setFlag: "velhoViuDiapasao" },
        next: "oeste_velho_diapasao"
      },
      { label: "Encerrar papo", next: null }
      ];
    }
  },

  oeste_velho_intro_1: {
    district: "oeste",
    bg: "../referencias/31_lugar_biblioteca_velho_doido.jpg",
    speaker: "Velho Guardião da História",
    portrait: "velho_doido",
    pos: "right",
    text: "Ora ora ora, para tudo! Faz anos que ninguém atravessa essa porta sem ser o vento! Deixa eu ajeitar os óculos... uma moça de verdade, de três lentes na testa e pressa no olhar!",
    next: "oeste_velho_intro_2"
  },

  oeste_velho_intro_2: {
    district: "oeste",
    bg: "../referencias/31_lugar_biblioteca_velho_doido.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Reshardy, faz-tudo do Leste. O pessoal do Ancoradouro fala do senhor como quem fala de um museu que respira: o Guardião da História.",
    next: "oeste_velho_intro_3"
  },

  oeste_velho_intro_3: {
    district: "oeste",
    bg: "../referencias/31_lugar_biblioteca_velho_doido.jpg",
    speaker: "Velho Guardião da História",
    portrait: "velho_doido",
    pos: "right",
    effects: { setFlag: "metVelho" },
    text: "Guardião, sim, e com muito orgulho! O que Korbia esqueceu, eu guardei: tá tudo nesses pergaminhos, nas margens e nas entrelinhas. Senta aqui, moça. Quer ouvir de onde veio essa cidade toda?",
    next: "oeste_velho_doido"
  },

  oeste_velho_cog: {
    district: "oeste",
    bg: "../referencias/31_lugar_biblioteca_velho_doido.jpg",
    speaker: "Velho Guardião da História",
    portrait: "velho_doido",
    pos: "right",
    text: "Olhou mesmo?! Ah... nos trapos mais gastos falam de uns 'selos de silêncio' feitos de cristal madrepérola — dizem que enquanto a pedra brilha, o silêncio segura firme. Mas não fala isso na frente de ninguém de lata!",
    next: "oeste_velho_doido"
  },

  oeste_velho_diapasao: {
    district: "oeste",
    bg: "../referencias/31_lugar_biblioteca_velho_doido.jpg",
    speaker: "Velho Guardião da História",
    portrait: "velho_doido",
    pos: "right",
    text: "Opa... guarda isso direito, menina! Meu avô falava de hastes de afinação que não tocavam pro ouvido de gente, só pra pedra velha. Não joga fora de jeito nenhum!",
    next: "oeste_velho_doido"
  },

  oeste_velho_pergaminho: {
    district: "oeste",
    bg: "../referencias/31_lugar_biblioteca_velho_doido.jpg",
    speaker: "Velho Guardião da História",
    portrait: "velho_doido",
    pos: "right",
    text: "Leva esse trapo, moça. Desenhei os três grandes e o feixe do jeito que meu avô contava, tudo torto, mas é o que sobrou. Guarda no teu caderno, entre as páginas, que papel velho some fácil nessa cidade.",
    next: null
  },

  centro_kessel: {
    district: "centro",
    bg: "../referencias/30_lugar_balao_lamen.jpg",
    speaker: "Kessel",
    portrait: "kessel",
    pos: "right",
    text: () => {
      if (!window.VN.state.flags.metKessel) {
        return "Só um segundinho, Resh! Tô explicando pro garoto aqui como funciona o balão.";
      }
      return "Oi, Resh! Vai querer o de sempre pelo de sempre, ou finalmente vai inovar?!";
    },
    // Primeira visita: sem menu. A conversa do Kessel com o garoto é obrigatória
    // e entra direto pelo "Continuar" (next abaixo); o menu só existe depois
    // que a Resh conhece o Kessel (flag metKessel, setada na intro).
    next: "centro_kessel_intro_1",
    choices: () => {
      if (!window.VN.state.flags.metKessel) return [];
      const list = [];
      if (!window.VN.hasBag("tigela_cog")) {
        if (window.VN.hasBag("pasta_nutritiva")) {
          list.push({
            label: "O de sempre pelo de sempre",
            cost: "-1 Favor · -1 Pasta Nutritiva · +2 Carga Social · +1 Tigela pro Cog",
            requires: { favors: 1, bag: "pasta_nutritiva", bagNot: "tigela_cog" },
            effects: { favors: -1, battery: 2, setFlag: "comeuHoje", removeBag: { id: "pasta_nutritiva", qty: 1 }, addBag: { id: "tigela_cog", name: "Tigela de Lámen Quente", qty: 1 } },
            next: "centro_kessel_comprou"
          });
        } else {
          list.push({
            label: "O de sempre pelo de sempre",
            cost: "Falta sua pasta nutritiva",
            next: "centro_kessel_sem_pasta"
          });
        }
      }
      list.push(
        {
          label: "Inovar hoje! Entregar Cogumelo Dourado pro Kessel fazer um caldo especial",
          cost: "-1 Cogumelo Dourado · +3 Carga Social · Mata a fome",
          requires: { bag: "cogumelo_dourado" },
          effects: { removeBag: { id: "cogumelo_dourado", qty: 1 }, battery: 3, setFlag: "comeuHoje" },
          next: () => window.VN.state.flags.pegou_cogumelo_pote ? "centro_kessel_especial_repeat" : "centro_kessel_especial_primeiro"
        },
        {
          label: "Perguntar o que tem pra 'inovar'",
          cost: "Grátis",
          effects: { setFlag: "kesselInovarHook" },
          next: "centro_kessel_inovar"
        },
        {
          label: "Só papear e ouvir as fofocas da praça",
          cost: "Grátis",
          next: "centro_kessel_papo"
        },
        { label: "Encerrar papo", next: null }
      );
      return list;
    }
  },

  centro_kessel_sem_pasta: {
    district: "centro",
    bg: "../referencias/30_lugar_balao_lamen.jpg",
    speaker: "Kessel",
    portrait: "kessel",
    pos: "right",
    text: "Ué, Resh, cadê tua pasta? O de sempre funciona assim, esqueceu? Você carrega a pasta do dia no cilindro lá da tua casa, no Sul, traz pra cá, e eu junto com a pasta de todo mundo e faço aquele caldão. Aí é só 1 Favor pelas tigelas. Passa em casa, enche tua carga e volta aqui que eu deixo tudo no jeito!",
    next: null
  },

  centro_kessel_intro_1: {
    district: "centro",
    bg: "../referencias/30_lugar_balao_lamen.jpg",
    speaker: "Kessel",
    portrait: "kessel",
    pos: "right",
    text: "...pois é, garoto: se o teu cilindro já tá ativo lá no Sul, você traz suas porções de pasta nutritiva pra mim e, por mais 1 Favor, eu te dou as tigelas preparadas! Eu junto o que todo mundo traz, pasta verde, bege, doce, e faço um caldo bem mais gostoso usando um pouco de cada!",
    next: "centro_kessel_intro_2"
  },

  centro_kessel_intro_2: {
    district: "centro",
    bg: "../referencias/30_lugar_balao_lamen.jpg",
    speaker: "Kessel",
    portrait: "kessel",
    pos: "right",
    effects: { setFlag: "metKessel" },
    text: "Inclusive, oi, Resh! Garoto, essa aqui é quem você chama caso o teu cilindro quebre ou dê problema, tá ouvindo? E aí, Resh, o que eu posso te ajudar hoje? O de sempre pelo de sempre?",
    next: "centro_kessel_intro_2b"
  },

  centro_kessel_intro_2b: {
    district: "centro",
    bg: "../referencias/30_lugar_balao_lamen.jpg",
    speaker: "Jovem Morador",
    portrait: "jovem_kessel",
    pos: "left",
    text: "Ah, prazer, Resh! Acabei de me mudar pro Sul — os vizinhos até tão organizando uma festa de casa nova pra carregar meu cilindro. Se ele engasgar, já sei quem chamar!",
    next: "centro_kessel_intro_3"
  },

  centro_kessel_intro_3: {
    district: "centro",
    bg: "../referencias/30_lugar_balao_lamen.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Oi, tio! Pode deixar comigo, garoto — se o cilindro novo engasgar lá no Sul, só me chamar!",
    next: "centro_kessel"
  },

  centro_kessel_inovar: {
    district: "centro",
    bg: "../referencias/30_lugar_balao_lamen.jpg",
    speaker: "Kessel",
    portrait: "kessel",
    pos: "right",
    text: "Aha! Já tá cansada do caldo de sempre, né? Quando você descolar cogumelo dourado daqueles cilindros raros, ou qualquer coisa diferente, traz aqui que eu invento um prato especial pra você.",
    next: null
  },

  centro_kessel_especial_primeiro: {
    district: "centro",
    bg: "../referencias/30_lugar_balao_lamen.jpg",
    speaker: "Kessel",
    cg: "assets/props/cogumelo_pote.webp",
    cgEffect: "prop",
    effects: {
      setFlag: "pegou_cogumelo_pote",
      addBag: { id: "cogumelo_pote", name: "Cogumelo Dourado no Pote", qty: 1 }
    },
    text: "Êita, cheirinho bom da serra das nuvens! Esse caldo ficou dos deuses, Resh! E toma esse potinho com um cogumelo seco que guardei pra você — guarda contigo, no escuro ele brilha baixinho!",
    next: null
  },

  centro_kessel_especial_repeat: {
    district: "centro",
    bg: "../referencias/30_lugar_balao_lamen.jpg",
    speaker: "Kessel",
    portrait: "kessel",
    pos: "right",
    text: "Hoje sim saiu do de sempre! Caldo dourado quentinho na veia. Volta sempre que descolar mais!",
    next: null
  },

  centro_kessel_comprou: {
    district: "centro",
    bg: "../referencias/30_lugar_balao_lamen.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Caldo quente no estômago dá outra vida! Agora é só entregar a segunda tigela pro primeiro Cog que passar aqui na ponte.",
    next: null
  },

  centro_kessel_papo: {
    district: "centro",
    bg: "../referencias/30_lugar_balao_lamen.jpg",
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
    bg: "../referencias/40_lugar_atelie_mina.jpg",
    speaker: "Mina",
    portrait: "mina",
    pos: "left",
    text: () => {
      if (!window.VN.state.flags.metMina) {
        return "Só um instantinho, Resh! Se eu soltar essa lona agora, perco o ponto inteiro.";
      }
      if (window.VN.state.flags.roupaRasgou && !window.VN.state.flags.minaCosturou) {
        return "Ui, Resh! Que rasguinho chato bem no cotovelo da manga — deixa eu ver isso aqui antes que abra mais.";
      }
      return "Oi, Resh! Tô remendando umas lonas rasgadas de balão menor. Se tiver alguma costura ou tirante solto da sua bolsa, me avisa.";
    },
    // Primeira visita: sem menu. A apresentação da Mina é obrigatória
    // (next abaixo); o menu só existe depois que a Resh a conhece
    // (flag metMina, setada na intro).
    next: "centro_mina_intro_1",
    choices: () => {
      if (!window.VN.state.flags.metMina) return [];
      return [
      {
        label: "Pedir pra Mina costurar o rasgo na roupa",
        cost: "Grátis",
        requires: { flag: "roupaRasgou", flagNot: "minaCosturou" },
        next: "centro_mina_costura"
      },
      {
        label: "Perguntar sobre os Cogs que passam pelo Centro",
        cost: "Grátis",
        requires: { flag: "minaCosturou" },
        next: "centro_mina_cogs"
      },
      { label: "Encerrar papo", next: null }
      ];
    }
  },

  centro_mina_intro_1: {
    district: "centro",
    bg: "../referencias/40_lugar_atelie_mina.jpg",
    speaker: "Mina",
    portrait: "mina",
    pos: "left",
    text: "Pronto, ponto salvo! Chega mais, Resh. Hoje o ateliê tá tomado de lona de balão menor: rasga fácil, e todo dono quer voar amanhã cedo.",
    next: "centro_mina_intro_2"
  },

  centro_mina_intro_2: {
    district: "centro",
    bg: "../referencias/40_lugar_atelie_mina.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Você é a única em Korbia que remenda lona de balão e roupa de gente com a mesma agulha, Mina. Metade da cidade voa e se veste por tua causa.",
    next: "centro_mina_intro_3"
  },

  centro_mina_intro_3: {
    district: "centro",
    bg: "../referencias/40_lugar_atelie_mina.jpg",
    speaker: "Mina",
    portrait: "mina",
    pos: "left",
    effects: { setFlag: "metMina" },
    text: "E com o mesmo capricho! Lona, vela, tirante, manga de camisa: furou, eu costuro. Se rasgar qualquer coisa tua, traz pra cá antes que abra de vez, ouviu?",
    next: "centro_mina"
  },

  centro_mina_costura: {
    district: "centro",
    bg: "../referencias/40_lugar_atelie_mina.jpg",
    speaker: "Mina",
    portrait: "mina",
    pos: "left",
    effects: { setFlags: ["minaCosturou", "zoioArmed"] },
    text: "Deixa comigo, Resh, dois pontinhos e nem aparece! Sabe aquele Cog de casaco remendado que passou agora há pouco? Era o antigo aprendiz do Sr. Torno antes dos Autômatos levarem... Dá um aperto no peito ver ele assim.",
    next: null
  },

  centro_mina_cogs: {
    district: "centro",
    bg: "../referencias/40_lugar_atelie_mina.jpg",
    speaker: "Mina",
    portrait: "mina",
    pos: "left",
    text: "Aquele de casaco remendado que eu te falei... antes dele virar Cog, vivia descendo pro Depósito com o Sr. Torno. Ninguém nunca mais ouviu a voz dele.",
    next: null
  },

  centro_cog_ritual: {
    solo: true,
    district: "centro",
    speaker: "Reshardy",
    portrait: "cog",
    text: () => {
      const hasBowl = window.VN.hasBag("tigela_cog");
      if (!hasBowl) {
        return "Dois Cogs cruzam a passarela em marcha idêntica e olhar completamente vazio. Se quiser fazer o ritual das 2 tigelas, passa antes no Kessel.";
      }
      const s = window.VN.state;
      if (s.flags.zoioArmed && !s.flags.zoioNoZoio) {
        return "Um Cog de casaco remendado se aproxima devagar pela passarela. Aquele casaco... eu conheço aquele remendo.";
      }
      return "Você segura a segunda tigela quente de lámen enquanto um Cog passa carregando um caixote nos braços.";
    },
    choices: [
      {
        label: "Entregar a 2ª tigela de lámen",
        requires: { bag: "tigela_cog" },
        next: () => {
          const f = window.VN.state.flags;
          if (f.zoioArmed && !f.zoioNoZoio) {
            return "evento_zoio_1";
          }
          if (f.zoioNoZoio && (f.zoioWait || 0) <= 0) {
            return "evento_zoio_repeat_1";
          }
          return "cog_entrega_normal_1";
        }
      },
      {
        label: "Comparar o implante dele usando as 3 lentes",
        cost: "-1 Carga Social · -10% Ferramentas · +1 Alerta · +2 em Cristal desgastado",
        requires: { battery: 1, tools: 10, flag: "zoioNoZoio", flagNot: "confirmedCogCenter" },
        effects: {
          battery: -1, tools: -10, alert: 1, setFlag: "confirmedCogCenter"
        },
        next: "cog_confirmacao_lentes"
      },
      {
        label: "Testar se outros Cogs na passarela também reagem",
        cost: "-1 Carga Social · Testa hipótese",
        requires: { battery: 1, hypNotResolved: "hyp_outros_cogs", flagNot: "testouOutrosCogs" },
        effects: {
          battery: -1,
          setFlag: "testouOutrosCogs",
          hypEvidence: {
            id: "hyp_outros_cogs",
            evId: "passarela_zero_reacao",
            delta: -2,
            text: "Testei com vários outros Cogs no Centro: olhar 100% vazio. Só o Daro reagiu.",
            note: "Nenhum outro Cog quebrou a postura — o vazio mecânico continua absoluto neles. Só o Daro reagiu."
          }
        },
        next: "cog_testou_outros"
      },
      { label: "Apenas observar e seguir", next: null }
    ]
  },

  cog_entrega_normal_1: {
    solo: true,
    district: "centro",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    effects: { removeBag: { id: "tigela_cog", qty: 1 }, incFlag: "cogBowlsDelivered", decFlag: "zoioWait", advancePeriod: true },
    text: "Toma. Algo melhor pra comer, que todo mundo merece.",
    next: "cog_entrega_normal_2"
  },

  cog_entrega_normal_2: {
    district: "centro",
    speaker: "Cog",
    portrait: "cog",
    pos: "right",
    text: "...Ele segura a tigela sem mudar um único músculo do rosto. Senta encostado numa corda e come em silêncio absoluto.",
    next: "cog_entrega_normal_3"
  },

  cog_entrega_normal_3: {
    district: "centro",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    solo: true,
    text: "Se um dia eu terminar assim... que ao menos eu continue comendo bem.",
    next: () => (!window.VN.state.flags.roupaRasgou ? "cog_entrega_rasgou" : null)
  },

  cog_entrega_rasgou: {
    solo: true,
    district: "centro",
    speaker: "Reshardy",
    cg: "assets/cg/resh-rasgo-cotovelo.webp",
    cgEffect: "insert",
    effects: { setFlag: "roupaRasgou" },
    text: "Puts! Enroscou a manga no parafuso desse cano e rasgou bem no cotovelo... Vou levar lá na Mina pra costurar antes que abra mais.",
    next: null
  },

  evento_zoio_1: {
    solo: true,
    district: "centro",
    speaker: "Reshardy",
    cg: "assets/cg/zoio-entrega.webp",
    effects: {
      removeBag: { id: "tigela_cog", qty: 1 },
      incFlag: "cogBowlsDelivered",
      setFlag: "zoioNoZoio",
      setZoioWaitRandom: true,
      advancePeriod: true
    },
    text: "Pega algo melhor pra comer, todos merecem.",
    next: "evento_zoio_2"
  },

  evento_zoio_2: {
    district: "centro",
    speaker: "Cog",
    cg: "assets/cg/zoio-cabisbaixo.webp",
    text: "...",
    next: "evento_zoio_3"
  },

  evento_zoio_3: {
    district: "centro",
    speaker: "Narrador",
    cg: "assets/cg/zoio-olho-firme.webp",
    cgEffect: "stare",
    text: "O barulho da praça some por um segundo inteiro. Ele para no meio do passo, ergue devagar o rosto e crava os olhos direto nos seus.",
    next: "evento_zoio_4"
  },

  evento_zoio_4: {
    district: "centro",
    speaker: "Narrador",
    cg: "assets/cg/zoio-cabisbaixo.webp",
    text: "No instante seguinte, o olhar apaga de volta pro vazio. Ele abaixa a cabeça e sai 'cogando' pela passarela como se nada tivesse acontecido.",
    next: "evento_zoio_5"
  },

  cog_testou_outros: {
    solo: true,
    district: "centro",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Observei e chamei de perto três outros Cogs na passarela. Nenhum piscou diferente, nenhum mudou o passo. Olhar completamente vazio, igual ao de sempre. Não é algo geral... foi só o Daro mesmo.",
    next: null
  },

  evento_zoio_5: {
    solo: true,
    district: "centro",
    speaker: "Reshardy",
    portrait: "resh_tensa",
    pos: "left",
    effects: {
      addHyp: {
        id: "hyp_olhou_olho",
        kind: "misterio",
        title: "Ele realmente olhou nos meus olhos",
        score: 1,
        confirmAt: 3,
        discardAt: -2,
        note: "Um Cog quebrou o vazio absoluto na entrega do lámen. Preciso continuar entregando tigelas pra ver se acontece de novo.",
        evidences: [{ evId: "zoio_1", delta: 1, text: "Cravou o olhar firme nos meus olhos ao receber o lámen." }]
      },
      focusHyp: "hyp_olhou_olho",
      unlockGauges: true
    },
    text: "Foi coisa da minha cabeça ou ele realmente me olhou nos olhos?! Não. Eu vi. Preciso anotar isso antes que eu mesma me convença de que sonhei.",
    next: null
  },

  evento_zoio_repeat_1: {
    solo: true,
    district: "centro",
    speaker: "Reshardy",
    cg: "assets/cg/zoio-entrega.webp",
    effects: {
      removeBag: { id: "tigela_cog", qty: 1 },
      incFlag: "cogBowlsDelivered",
      setZoioWaitRandom: true,
      advancePeriod: true
    },
    text: "Pega algo melhor pra comer, todos merecem.",
    next: "evento_zoio_repeat_2"
  },

  evento_zoio_repeat_2: {
    district: "centro",
    speaker: "Cog",
    cg: "assets/cg/zoio-cabisbaixo.webp",
    text: "...",
    next: "evento_zoio_repeat_3"
  },

  evento_zoio_repeat_3: {
    district: "centro",
    speaker: "Reshardy",
    cg: "assets/cg/zoio-olho-firme.webp",
    cgEffect: "stare",
    text: "De novo. Ele parou no meio do passo e olhou pra mim. Um segundo só, mas longo demais pra ser o vazio de sempre. Ou eu quero tanto que seja verdade que tô vendo coisa?",
    next: "evento_zoio_repeat_4"
  },

  evento_zoio_repeat_4: {
    district: "centro",
    speaker: "Narrador",
    cg: "assets/cg/zoio-cabisbaixo.webp",
    text: "E então a cortina cai outra vez. Ele abaixa o rosto e segue andando em linha reta.",
    next: "evento_zoio_repeat_5"
  },

  evento_zoio_repeat_5: {
    solo: true,
    district: "centro",
    speaker: "Reshardy",
    portrait: "resh_tensa",
    pos: "left",
    effects: {
      incFlag: "zoioRepeats",
      hypEvidence: {
        id: "hyp_olhou_olho",
        evId: () => `zoio_repeat_${window.VN.state.flags.zoioRepeats || 1}`,
        delta: 1,
        text: "Aconteceu DE NOVO na entrega do lámen — não é coisa da minha cabeça!"
      }
    },
    text: "Aconteceu de novo! Não foi coisa da minha cabeça... tem alguém ali dentro tentando piscar pra fora!",
    next: null
  },

  cog_confirmacao_lentes: {
    solo: true,
    district: "centro",
    speaker: "Reshardy",
    portrait: "resh_seria",
    pos: "left",
    // DESDOBRAMENTO: é aqui que a pergunta muda de "ele olhou?" pra
    // "POR QUE ele olhou?". As duas filhas rivais nascem juntas e
    // herdam a evidência das lentes: +2 na de cristal (é a evidência
    // dela) e contexto delta 0 na de sabotagem.
    effects: {
      addHyp: {
        id: "hyp_cristal_gasto",
        kind: "misterio",
        title: "Cristal do implante desgastado",
        confirmAt: 3,
        discardAt: -2,
        parent: "hyp_olhou_olho",
        rivalGroup: "causa_cog",
        note: "O implante de 1/4 do crânio parecia velho. Se o cristal perdeu a carga madrepérola, a diretiva pode estar falhando."
      },
      addHyp2: {
        id: "hyp_sabotagem",
        kind: "misterio",
        title: "Alguém sabotou esse Cog?",
        confirmAt: 3,
        discardAt: -2,
        parent: "hyp_olhou_olho",
        rivalGroup: "causa_cog",
        note: "Será que alguém de baixo mexeu no implante dele com ferramentas? Vale checar os restos no Depósito.",
        evidences: [{ evId: "lentes_centro_opaco", delta: 0, text: "O cristal tava opaco; desgaste ou mão de alguém, ainda não sei." }]
      },
      hypEvidence: {
        id: "hyp_cristal_gasto",
        evId: "lentes_centro_opaco",
        delta: 2,
        text: "Nas 3 lentes, o cristal do implante tá quase todo opaco, sem madrepérola.",
        note: "O cristal dentro do implante de 1/4 do crânio desse Cog perdeu o brilho madrepérola — está quase todo opaco!"
      }
    },
    text: "Puxo as 3 lentes rápido antes do Autômato virar a ponte: bingo! O cristal no implante dele tá praticamente opaco, quase sem madrepérola nenhuma. Diferente dos outros Cogs. Mas senti o olhar frio da patrulha perto, melhor não demorar.",
    choices: [
      {
        label: "Começar pelo cristal desgastado",
        effects: { focusHyp: "hyp_cristal_gasto" },
        next: null
      },
      {
        label: "Começar pela suspeita de sabotagem",
        effects: { focusHyp: "hyp_sabotagem" },
        next: null
      }
    ]
  },

  norte_varek: {
    district: "norte",
    bg: "../referencias/42_lugar_posto_varek.jpg",
    speaker: "Varek",
    portrait: "varek",
    pos: "right",
    text: () => {
      if (!window.VN.state.flags.metVarek) {
        return "Shh. Espera o cabo parar de cantar antes de pisar aqui em cima.";
      }
      return "Fala baixo, Resh. Aqui em cima os cabos cantam mais alto e os Autômatos passam sem avisar. Precisa de alguma coisa?";
    },
    // Primeira visita: sem menu. A apresentação do Varek é obrigatória
    // (next abaixo); o menu só existe depois que a Resh o conhece
    // (flag metVarek, setada na intro).
    next: "norte_varek_intro_1",
    choices: () => {
      if (!window.VN.state.flags.metVarek) return [];
      return [
      {
        label: "Ajustar a tensão de um cabo de amarração pro Varek",
        cost: "-1 Carga Social · -10% Ferramentas · +1 Favor",
        requires: { battery: 1, tools: 10, flagNot: "helpedVarekToday" },
        effects: { battery: -1, tools: -10, favors: 1, setFlag: "helpedVarekToday" },
        next: "norte_varek_ajudou"
      },
      { label: "Encerrar papo", next: null }
      ];
    }
  },

  norte_varek_intro_1: {
    district: "norte",
    bg: "../referencias/42_lugar_posto_varek.jpg",
    speaker: "Varek",
    portrait: "varek",
    pos: "right",
    text: "Pronto, pode vir. Sou o Varek, vigia do Setor Alto. Meu trabalho é olhar pra cima, pra ninguém aqui embaixo precisar olhar.",
    next: "norte_varek_intro_2"
  },

  norte_varek_intro_2: {
    district: "norte",
    bg: "../referencias/42_lugar_posto_varek.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Reshardy, faz-tudo. O pessoal lá de baixo fala que você percebe Autômato chegando antes de qualquer barulho.",
    next: "norte_varek_intro_3"
  },

  norte_varek_intro_3: {
    district: "norte",
    bg: "../referencias/42_lugar_posto_varek.jpg",
    speaker: "Varek",
    portrait: "varek",
    pos: "right",
    effects: { setFlag: "metVarek" },
    text: "Percebo pelo cabo e pelo ar. Cabo frouxo canta diferente, e asa de libélula eu escuto antes de ver. Precisando de olho aqui no Norte, é comigo. Só fala baixo.",
    next: "norte_varek"
  },

  norte_varek_ajudou: {
    district: "norte",
    bg: "../referencias/42_lugar_posto_varek.jpg",
    speaker: "Varek",
    portrait: "varek",
    pos: "right",
    text: "Valeu. Um conselho grátis: se um dia vir um Autômato abrindo aquelas asas de libélula madrepérola pra subir, sai da ponte na hora.",
    next: null
  },

  norte_automato: {
    district: "norte",
    bg: "../referencias/20_distrito_norte_setor_alto.jpg",
    speaker: "Narrador",
    portrait: null,
    text: "Uma figura sem cabeça vem avançando pela ponte de cordas, e no peito dela pulsa um azul frio que não combina com nada vivo. Ela não olha pra mim. Rezo pra continuar assim.",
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
      },
      {
        label: "Espiar pela fresta da escotilha do Casco Lacrado",
        cost: "-1 Carga Social · +1 Alerta",
        requires: { battery: 1, flagNot: "espiouCascoLacrado" },
        effects: { battery: -1, alert: 1, setFlag: "espiouCascoLacrado" },
        next: "norte_casco_lacrado_interior"
      },
      {
        label: "Dar outra espiada rápida no Casco Lacrado",
        cost: "Grátis",
        requires: { flag: "espiouCascoLacrado" },
        next: "norte_casco_lacrado_interior"
      }
    ]
  },

  norte_casco_lacrado_interior: {
    solo: true,
    district: "norte",
    bg: "../referencias/35_lugar_casco_lacrado.jpg",
    speaker: "Reshardy",
    portrait: "resh_tensa",
    pos: "left",
    text: "Silêncio de gelar a espinha. Nenhuma lanterna acesa, e o lugar tem cheiro de fechado há anos. Passo a mão numa mesa e ela volta cheia de poeira, menos num canto: alguém mexeu nesse caderno. Melhor recuar. O passo metálico do Autômato tá ecoando lá fora.",
    next: null
  },

  norte_automato_seguiu: {
    solo: true,
    district: "norte",
    bg: "../referencias/20_distrito_norte_setor_alto.jpg",
    speaker: "Reshardy",
    portrait: "resh_tensa",
    pos: "left",
    text: "Ele abriu os dois pares de asas madrepérola e subiu reto na direção dos 3 Colossos sem olhar pra trás... e quase me notou na última ponte. Na corda onde ele pousou ficou presa uma lasca da asa, brilhando mesmo na sombra. Guardei na bolsa, vai que serve pro mistério.",
    next: null
  },

  sul_rito_cilindro: {
    district: "sul",
    bg: "../referencias/43_lugar_casa_vizinha_sul.jpg",
    speaker: "Vizinha do Sul",
    portrait: "vizinha_sul",
    pos: "right",
    text: () => {
      if (!window.VN.state.flags.metVizinha) {
        return "Resh, entra, entra! Bem na hora: a casa tá cheia e eu tô com as duas mãos ocupadas!";
      }
      return "Resh, que bom que você passou! A vizinhança toda trouxe tubinhos de pasta verde salgada, bege e doce pra festa de casa nova e carregar o cilindro biológico do jovem que acabou de se mudar, mas o tubinho de pasta bege tá pingando na válvula!";
    },
    // Primeira visita: sem menu. A apresentação da festa e da vizinha é
    // obrigatória (next abaixo); o menu só existe depois que a Resh
    // conhece a casa (flag metVizinha, setada na intro).
    next: "sul_vizinha_intro_1",
    choices: () => {
      if (!window.VN.state.flags.metVizinha) return [];
      return [
      {
        label: "Consertar a válvula do cilindro",
        cost: "-1 Carga Social · -10% Ferramentas · +2 Favores",
        requires: { battery: 1, tools: 10, flagNot: "helpedSulToday" },
        effects: { battery: -1, tools: -10, favors: 2, setFlags: ["helpedSulToday", "ajudouSulUmaVez"], advancePeriod: true },
        next: "sul_rito_feito"
      },
      {
        label: "Pegar um Cogumelo Dourado da cesta da festa",
        cost: "Grátis · +1 Cogumelo Dourado (1x/dia)",
        requires: { flag: "ajudouSulUmaVez", flagNot: "pegouCogumeloHoje", bagNot: "cogumelo_dourado" },
        effects: { setFlag: "pegouCogumeloHoje", addBag: { id: "cogumelo_dourado", name: "Cogumelo Dourado", qty: 1 } },
        next: "sul_cogumelo_ganhou"
      },
      { label: "Depois eu passo aqui", next: null }
      ];
    }
  },

  sul_vizinha_intro_1: {
    district: "sul",
    bg: "../referencias/43_lugar_casa_vizinha_sul.jpg",
    speaker: "Vizinha do Sul",
    portrait: "vizinha_sul",
    pos: "right",
    text: "É a festa de casa nova do jovem que acabou de se mudar aqui pro Sul! A vizinhança inteira se juntou pra receber ele: cada um trouxe um tubinho de pasta pra carregar o cilindro biológico dele.",
    next: "sul_vizinha_intro_2"
  },

  sul_vizinha_intro_2: {
    district: "sul",
    bg: "../referencias/43_lugar_casa_vizinha_sul.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Ouvi falar dele lá no Centro, o Kessel me contou da mudança. Casa nova com cilindro próprio carregado é um começo de vida e tanto aqui no Sul.",
    next: "sul_vizinha_intro_3"
  },

  sul_vizinha_intro_3: {
    district: "sul",
    bg: "../referencias/43_lugar_casa_vizinha_sul.jpg",
    speaker: "Vizinha do Sul",
    portrait: "vizinha_sul",
    pos: "right",
    effects: { setFlag: "metVizinha" },
    text: "É o que eu digo! Quero essa festa perfeita, todo mundo alimentado e o cilindro dele cheio até a boca. Fica, Resh, você é de casa aqui no Sul.",
    next: "sul_rito_cilindro"
  },

  sul_cogumelo_ganhou: {
    district: "sul",
    bg: "../referencias/43_lugar_casa_vizinha_sul.jpg",
    speaker: "Vizinha do Sul",
    portrait: "vizinha_sul",
    pos: "right",
    text: "Pode levar sim, Resh! Você salvou a festa! Dizem que se levar um desses pro Kessel lá no Centro, ele faz um caldo especial de lamber os dedos!",
    next: null
  },

  sul_rito_feito: {
    district: "sul",
    bg: "../referencias/43_lugar_casa_vizinha_sul.jpg",
    speaker: "Vizinha do Sul",
    portrait: "vizinha_sul",
    pos: "right",
    effects: {
      hypEvidence: {
        id: "hyp_cilindro_sul",
        evId: "sul_valvula_ok",
        delta: 2,
        text: "Válvula de bronze estava torta na rosca — alinhei e parou de pingar.",
        note: "Era só a válvula empenada na rosca. Cilindro funcionando liso."
      }
    },
    text: "Salvou a festa de casa nova! Agora o cilindro novo dela vai carregar direitinho. Toma seus 2 Favores!",
    next: null
  },

  deposito_orin: {
    district: "deposito",
    bg: "../referencias/41_lugar_ferrovelho_orin.jpg",
    speaker: "Orin",
    portrait: "orin",
    pos: "left",
    text: () => {
      if (!window.VN.state.flags.metOrin) {
        return "Chega mais! Só desvia das redes estendidas, que a triagem de hoje tá espalhada pelo chão.";
      }
      return "Bem-vinda ao Largo da Sucata. Aqui quase não desce Autômato, dá pra trabalhar em paz. Precisa de peça pro Torno, quer ajudar na triagem ou olhar as esquisitices da prateleira?";
    },
    // Primeira visita: sem menu. A apresentação do Orin é obrigatória
    // (next abaixo); o menu só existe depois que a Resh o conhece
    // (flag metOrin, setada na intro).
    next: "deposito_orin_intro_1",
    choices: () => {
      if (!window.VN.state.flags.metOrin) return [];
      const order = window.VN.getDailyOrder();
      return [
        {
          label: "Ajudar o Orin na triagem das redes de sucata",
          cost: `-1 Carga Social · -10% Ferramentas · +1 Favor · +1 ${order.name}`,
          requires: { battery: 1, tools: 10, flagNot: "triagemOrinHoje" },
          effects: {
            battery: -1, tools: -10, favors: 1,
            addBag: { id: order.id, name: order.name, qty: 1 },
            setFlag: "triagemOrinHoje",
            advancePeriod: true
          },
          next: "deposito_orin_triagem"
        },
        {
          label: "Ver peças de ofício no balcão",
          cost: "Loja",
          next: "deposito_orin_loja"
        },
        {
          label: "Ver a prateleira de quinquilharias estranhas",
          cost: "Colecionáveis",
          next: "deposito_orin_quinquilharias"
        },
        {
          label: "Perguntar o que caiu nas redes ultimamente",
          cost: "Grátis",
          next: "deposito_orin_papo"
        },
        { label: "Encerrar papo", next: null }
      ];
    }
  },

  deposito_orin_triagem: {
    district: "deposito",
    bg: "../referencias/41_lugar_ferrovelho_orin.jpg",
    speaker: "Orin",
    portrait: "orin",
    pos: "left",
    text: () => {
      const order = window.VN.getDailyOrder();
      return `Valeu demais pela mão! Toma 1 Favor pelo serviço — e separa essa ${order.name} que saiu inteirinha do lote pro Sr. Torno.`;
    },
    next: "deposito_orin"
  },

  deposito_orin_loja: {
    district: "deposito",
    bg: "../referencias/41_lugar_ferrovelho_orin.jpg",
    speaker: "Orin",
    portrait: "orin",
    pos: "left",
    text: "Tudo medido e separado aqui no balcão. O que tá precisando?",
    choices: [
      {
        label: "Comprar Válvula de Bronze",
        cost: "-1 Favor · +1 Válvula de Bronze",
        requires: { favors: 1 },
        effects: { favors: -1, addBag: { id: "valvula_bronze", name: "Válvula de Bronze", qty: 1 } },
        next: "deposito_orin_comprou_peca"
      },
      {
        label: "Comprar Engrenagem Fina",
        cost: "-1 Favor · +1 Engrenagem Fina",
        requires: { favors: 1 },
        effects: { favors: -1, addBag: { id: "peca_fina", name: "Engrenagem Fina", qty: 1 } },
        next: "deposito_orin_comprou_peca"
      },
      {
        label: "Comprar Lente Reserva",
        cost: "-1 Favor · +1 Lente Reserva",
        requires: { favors: 1 },
        effects: { favors: -1, addBag: { id: "lente_reserva", name: "Lente Reserva", qty: 1 } },
        next: "deposito_orin_comprou_peca"
      },
      {
        label: "Comprar Cristal Carregado pequeno",
        cost: "-2 Favores · +1 Cristal Carregado",
        requires: { favors: 2 },
        effects: { favors: -2, addBag: { id: "cristal_bom", name: "Cristal Carregado", qty: 1 } },
        next: "deposito_orin_comprou"
      },
      { label: "Voltar ao balcão", next: "deposito_orin" }
    ]
  },

  deposito_orin_comprou_peca: {
    district: "deposito",
    bg: "../referencias/41_lugar_ferrovelho_orin.jpg",
    speaker: "Orin",
    portrait: "orin",
    pos: "left",
    text: "Peça boa, sem trinca. Só levar pro serviço!",
    next: "deposito_orin_loja"
  },

  deposito_orin_quinquilharias: {
    district: "deposito",
    bg: "../referencias/41_lugar_ferrovelho_orin.jpg",
    speaker: "Orin",
    portrait: "orin",
    pos: "left",
    text: () => {
      const f = window.VN.state.flags;
      if (f.pegou_bussola_ceu && f.pegou_ampulheta_cristal) {
        return "Você já levou as duas esquisitices que eu tinha separadas! Se cair mais coisa curiosa nas redes, guardo pra você.";
      }
      return "Coisa velha que não serve pra caldeira nem pra balão, mas é bonita demais pra derreter. Quer levar alguma?";
    },
    choices: [
      {
        label: "Comprar Bússola que Aponta pra Cima",
        cost: "-2 Favores · Colecionável",
        requires: { favors: 2, flagNot: "pegou_bussola_ceu" },
        effects: {
          favors: -2,
          setFlag: "pegou_bussola_ceu",
          addBag: { id: "bussola_ceu", name: "Bússola que Aponta pra Cima", qty: 1 }
        },
        next: "deposito_orin_comprou_bussola"
      },
      {
        label: "Comprar Ampulheta de Pó Cristalino",
        cost: "-2 Favores · Colecionável",
        requires: { favors: 2, flagNot: "pegou_ampulheta_cristal" },
        effects: {
          favors: -2,
          setFlag: "pegou_ampulheta_cristal",
          addBag: { id: "ampulheta_cristal", name: "Ampulheta de Pó Cristalino", qty: 1 }
        },
        next: "deposito_orin_comprou_ampulheta"
      },
      { label: "Voltar ao balcão", next: "deposito_orin" }
    ]
  },

  deposito_orin_comprou_bussola: {
    district: "deposito",
    bg: "../referencias/41_lugar_ferrovelho_orin.jpg",
    speaker: "Orin",
    cg: "assets/props/bussola_ceu.webp",
    cgEffect: "prop",
    text: "Agulha teimosa que só aponta pro céu! Já anota no caderno antes que esqueça onde achou.",
    next: "deposito_orin_quinquilharias"
  },

  deposito_orin_comprou_ampulheta: {
    district: "deposito",
    bg: "../referencias/41_lugar_ferrovelho_orin.jpg",
    speaker: "Orin",
    cg: "assets/props/ampulheta_cristal.webp",
    cgEffect: "prop",
    text: "Pó de madrepérola no lugar da areia — nunca vi outra igual. Já anota no caderno!",
    next: "deposito_orin_quinquilharias"
  },

  deposito_orin_comprou: {
    district: "deposito",
    bg: "../referencias/41_lugar_ferrovelho_orin.jpg",
    speaker: "Orin",
    portrait: "orin",
    pos: "left",
    text: "Esse tá com o brilho madrepérola inteiro ainda. Cuida bem dele.",
    next: "deposito_orin_loja"
  },

  deposito_orin_papo: {
    district: "deposito",
    bg: "../referencias/41_lugar_ferrovelho_orin.jpg",
    speaker: "Orin",
    portrait: "orin",
    pos: "left",
    text: "Caiu bastante carcaça fina e uns soquetes curvos de metal nessa rede da direita. Se quiser fuçar lá, fica à vontade — sempre sobra peça boa perdida no meio da sucata.",
    next: "deposito_orin"
  },

  deposito_orin_intro_1: {
    district: "deposito",
    bg: "../referencias/41_lugar_ferrovelho_orin.jpg",
    speaker: "Orin",
    portrait: "orin",
    pos: "left",
    text: "Pronto, caminho livre. Bem-vinda ao Ferro-Velho do Orin! Tudo que as redes puxam da beirada para aqui primeiro: peça boa, peça torta e esquisitice que ninguém sabe nomear.",
    next: "deposito_orin_intro_2"
  },

  deposito_orin_intro_2: {
    district: "deposito",
    bg: "../referencias/41_lugar_ferrovelho_orin.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Reshardy, faz-tudo do Leste. O Sr. Torno vive dizendo que metade da oficina dele saiu das tuas prateleiras, Orin.",
    next: "deposito_orin_intro_3"
  },

  deposito_orin_intro_3: {
    district: "deposito",
    bg: "../referencias/41_lugar_ferrovelho_orin.jpg",
    speaker: "Orin",
    portrait: "orin",
    pos: "left",
    effects: { setFlag: "metOrin" },
    text: "E a outra metade ele finge que não saiu! Precisando de peça, é aqui no balcão. Querendo fuçar a sucata, a pilha é logo ali. E as esquisitices eu guardo separadas, pra quem tem olho.",
    next: "deposito_orin"
  },

  deposito_garimpo: {
    solo: true,
    district: "deposito",
    bg: "../referencias/36_lugar_pilha_mecanismos.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: () => {
      if (window.VN.state.flags.garimpouHoje) {
        return "Já revirei bem essa bancada hoje. Amanhã quando a rede despejar sucata nova eu volto pra dar outra olhada.";
      }
      return "O garimpo do Depósito nunca repete o mesmo monte duas vezes: a rede despeja, e o que era lixo de alguém vira o conserto de outro. Sempre aparece peça boa, ou alguma esquisitice esquecida. E o melhor: sem Autômato fungando no cangote.";
    },
    choices: () => {
      const f = window.VN.state.flags;
      const order = window.VN.getDailyOrder();
      const list = [];
      if (!f.achouFragImplante) {
        list.push({
          label: "Garimpar restos de mecanismo de Cog na pilha",
          cost: "-1 Carga Social · -10% Ferramentas · +1 Fragmento de Implante",
          requires: { battery: 1, tools: 10, flagNot: "garimpouHoje" },
          effects: {
            battery: -1, tools: -10,
            addBag: { id: "frag_implante", name: "Fragmento de Implante (1/4 crânio)", qty: 1 },
            setFlags: ["garimpouHoje", "achouFragImplante"],
            hypEvidence: {
              id: "hyp_sabotagem",
              evId: "deposito_sem_arrombamento",
              delta: -2,
              onlyIfExists: true,
              text: "Soquetes do depósito têm desgaste natural, sem marca de ferramenta.",
              note: "Os soquetes descartados mostram desgaste natural de meia-vida — sem sinal de sabotagem manual."
            }
          },
          next: "deposito_garimpo_achou"
        });
      } else if (!f.pegou_chave_corda) {
        list.push({
          label: "Fuçar a pilha mais funda de peças de latão",
          cost: "-1 Carga Social · -10% Ferramentas · +1 Válvula de Bronze · +1 Colecionável",
          requires: { battery: 1, tools: 10, flagNot: "garimpouHoje" },
          effects: {
            battery: -1, tools: -10,
            addBag: { id: "valvula_bronze", name: "Válvula de Bronze", qty: 1 },
            setFlags: ["garimpouHoje", "pegou_chave_corda"]
          },
          next: "deposito_garimpo_chave"
        });
      } else if (!f.pegou_diapasao_mudo) {
        list.push({
          label: "Procurar algo fora do comum entre os restos finos",
          cost: "-1 Carga Social · -10% Ferramentas · +1 Colecionável",
          requires: { battery: 1, tools: 10, flagNot: "garimpouHoje" },
          effects: {
            battery: -1, tools: -10,
            addBag: { id: "diapasao_mudo", name: "Diapasão Mudo de Madrepérola", qty: 1 },
            setFlags: ["garimpouHoje", "pegou_diapasao_mudo"]
          },
          next: "deposito_garimpo_diapasao"
        });
      } else {
        list.push({
          label: `Procurar ${order.name} no lote de hoje`,
          cost: `-1 Carga Social · -10% Ferramentas · +1 ${order.name}`,
          requires: { battery: 1, tools: 10, flagNot: "garimpouHoje" },
          effects: {
            battery: -1, tools: -10,
            addBag: { id: order.id, name: order.name, qty: 1 },
            setFlag: "garimpouHoje"
          },
          next: "deposito_garimpo_peca"
        });
      }
      list.push({ label: "Voltar ao Depósito", gotoDistrict: "deposito" });
      return list;
    }
  },

  deposito_garimpo_achou: {
    solo: true,
    district: "deposito",
    bg: "../referencias/36_lugar_pilha_mecanismos.jpg",
    speaker: "Reshardy",
    portrait: "resh_seria",
    pos: "left",
    text: "Achei um soquete curvo de implante craniano! E não tem marca de arrombamento nenhum, é desgaste puro de fábrica. Já dá pra riscar sabotagem das minhas suspeitas.",
    next: null
  },

  deposito_garimpo_chave: {
    solo: true,
    district: "deposito",
    bg: "../referencias/36_lugar_pilha_mecanismos.jpg",
    speaker: "Reshardy",
    cg: "assets/props/chave_corda.webp",
    cgEffect: "prop",
    effects: {
      addBag: { id: "chave_corda", name: "Chave de Corda sem Fechadura", qty: 1 }
    },
    text: "Olha só: uma Válvula de Bronze novinha... e presa numa rede tinha uma chave de corda cheia de engrenagenzinhas! Não abre nada que eu conheça, mas vou guardar.",
    next: null
  },

  deposito_garimpo_diapasao: {
    solo: true,
    district: "deposito",
    bg: "../referencias/36_lugar_pilha_mecanismos.jpg",
    speaker: "Reshardy",
    cg: "assets/props/diapasao_mudo.webp",
    cgEffect: "prop",
    text: "Que estranho... um diapasão de latão com um cristal madrepérola na base. Bati na mesa e não fez som nenhum. Deve estar quebrado. Mesmo assim é lindo, vou guardar comigo.",
    next: null
  },

  deposito_garimpo_peca: {
    solo: true,
    district: "deposito",
    bg: "../referencias/36_lugar_pilha_mecanismos.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: () => {
      const order = window.VN.getDailyOrder();
      return `Garimpo rendeu! Achei 1 ${order.name} em bom estado, dá certinho pra encomenda do Sr. Torno hoje.`;
    },
    next: null
  },

  sul_casa_resh: {
    solo: true,
    district: "sul",
    bg: "../referencias/38_lugar_quarto_resh.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: () => {
      const s = window.VN.state;
      if (s.periodIndex === 2 || s.battery === 0) {
        return "Meu cantinho no casco do Sul. A lamparina tá baixa e a cama de retalhos tá chamando — já deu por hoje, ou ainda quero ajeitar alguma coisa?";
      }
      return "Empurro a porta do casco e o barulho de Korbia fica lá fora. Aqui dentro é só o rangido baixinho da minha casa balançando nas nuvens, sem ninguém puxando minha manga, sem ninguém chamando meu nome. Respiro fundo: cheguei.";
    },
    choices: [
      {
        label: "Dormir até amanhã",
        cost: "Recarrega Carga Social (5/5) · Próximo dia",
        next: "dormir_casa"
      },
      {
        label: "Respirar fundo olhando os balões pela escotilha",
        cost: "Grátis · +1 Carga Social (1x/dia)",
        requires: { batteryBelow: 5, flagNot: "respirouCasaHoje" },
        effects: { battery: 1, setFlag: "respirouCasaHoje" },
        next: "sul_casa_escotilha"
      },
      {
        label: "Carregar minha pasta nutritiva do dia nos cilindros",
        cost: "Grátis · +1 Pasta Nutritiva (dura 1 dia)",
        requires: { flagNot: "carregouPastaHoje" },
        effects: {
          setFlag: "carregouPastaHoje",
          addBag: { id: "pasta_nutritiva", name: "Carga de Pasta Nutritiva", qty: 1 }
        },
        next: "sul_casa_cilindros"
      },
      {
        label: "Comer minha pasta nutritiva aqui mesmo",
        cost: "-1 Pasta Nutritiva · Mata a fome (+0 energia)",
        requires: { bag: "pasta_nutritiva", flagNot: "comeuHoje" },
        effects: {
          removeBag: { id: "pasta_nutritiva", qty: 1 },
          setFlag: "comeuHoje"
        },
        next: "sul_casa_comeu_pasta"
      },
      { label: "Sair de casa", gotoDistrict: "sul" }
    ]
  },

  sul_casa_escotilha: {
    solo: true,
    district: "sul",
    bg: "../referencias/38_lugar_quarto_resh.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Apoio os cotovelos na borda de latão da escotilha e fico só escutando o vento passar pelos balões lá fora. Cinco minutos sem ninguém puxando minha manga já devolvem um pouco do fôlego.",
    next: null
  },

  sul_casa_cilindros: {
    solo: true,
    district: "sul",
    bg: "../referencias/38_lugar_quarto_resh.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Pego minha pasta do dia nos cilindros, como sempre. Se sobrar fome, troco num caldão quente lá no Kessel.",
    next: null
  },

  sul_casa_comeu_pasta: {
    solo: true,
    district: "sul",
    bg: "../referencias/38_lugar_quarto_resh.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Tiro a tampa do cilindro e mando a pasta nutritiva pra dentro. Mata a fome e segura o tranco, mas nem compara com o caldo quente do Kessel. Só lá que dá um ânimo de verdade.",
    next: null
  },

  // Quarto clicável (3a): os hotspots de objeto do interior casa_resh
  // abrem estes menus curtos. As escolhas repetem requires/effects/custos
  // idênticos aos do hub sul_casa_resh: nenhuma regra muda, só o caminho.
  sul_casa_cilindros_menu: {
    district: "sul",
    solo: true,
    bg: "../referencias/38_lugar_quarto_resh.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Os dois cilindros na prateleira: o da água limpa e o da pasta do dia.",
    choices: [
      {
        label: "Carregar minha pasta nutritiva do dia",
        cost: "Grátis · +1 Pasta Nutritiva (dura 1 dia)",
        requires: { flagNot: "carregouPastaHoje" },
        effects: {
          setFlag: "carregouPastaHoje",
          addBag: { id: "pasta_nutritiva", name: "Carga de Pasta Nutritiva", qty: 1 }
        },
        next: "sul_casa_cilindros"
      },
      {
        label: "Comer minha pasta nutritiva aqui mesmo",
        cost: "-1 Pasta Nutritiva · Mata a fome (+0 energia)",
        requires: { bag: "pasta_nutritiva", flagNot: "comeuHoje" },
        effects: {
          removeBag: { id: "pasta_nutritiva", qty: 1 },
          setFlag: "comeuHoje"
        },
        next: "sul_casa_comeu_pasta"
      },
      { label: "Voltar pro quarto", next: null }
    ]
  },

  sul_casa_janela: {
    district: "sul",
    solo: true,
    bg: "../referencias/38_lugar_quarto_resh.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "A escotilha redonda do casco: Korbia inteira balançando lá fora.",
    choices: [
      {
        label: "Respirar fundo olhando os balões",
        cost: "Grátis · +1 Carga Social (1x/dia)",
        requires: { batteryBelow: 5, flagNot: "respirouCasaHoje" },
        effects: { battery: 1, setFlag: "respirouCasaHoje" },
        next: "sul_casa_escotilha"
      },
      { label: "Só observar a cidade", next: "sul_casa_escotilha" },
      { label: "Voltar pro quarto", next: null }
    ]
  },

  dormir_casa: {
    solo: true,
    district: "sul",
    bg: "../referencias/38_lugar_quarto_resh.jpg",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    sleepTransition: true,
    text: () => {
      const f = window.VN.state.flags;
      if (!f.comeuHoje && window.VN.hasBag("pasta_nutritiva")) {
        return "Como a pasta nutritiva da bolsa antes de dormir, tiro as botas e o espartilho e me deito. Amanhã o corre por Korbia continua.";
      }
      if (!f.comeuHoje) {
        return "Dou uma golada na pasta antes de dormir, tiro as botas e o espartilho e me deito. Amanhã o corre por Korbia continua.";
      }
      return "Chego no meu casco no Sul, tiro as botas e o espartilho. Amanhã o corre por Korbia continua.";
    },
    next: () => (window.VN.state.flags.zoioNoZoio && !window.VN.state.flags.ato1Fechado) ? "fechamento_ato1_1" : "acordar_dia"
  },

  dormir_estrelas: {
    solo: true,
    district: "estrelas",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    sleepTransition: true,
    text: () => {
      const f = window.VN.state.flags;
      if (!f.comeuHoje && window.VN.hasBag("pasta_nutritiva")) {
        return "Resh come a pasta nutritiva da bolsa olhando as estrelas, estica a manta na passarela, tira a diadema e se deita. É aqui que o mundo finalmente para de falar.";
      }
      return "Estico a manta na Passarela das Estrelas, tiro a diadema e deixo o silêncio acima das nuvens limpar a cabeça. É aqui que o mundo finalmente para de falar.";
    },
    next: () => (window.VN.state.flags.zoioNoZoio && !window.VN.state.flags.ato1Fechado) ? "fechamento_ato1_1" : "acordar_dia"
  },

  fechamento_ato1_1: {
    solo: true,
    district: "leste",
    bg: "../referencias/39_lugar_oficina_torno.jpg",
    speaker: "Reshardy",
    portrait: "resh_seria",
    pos: "left",
    effects: { setFlag: "ato1Fechado" },
    text: "Não preguei o olho direito pensando naquele segundo de silêncio na ponte. Cheguei na oficina antes mesmo do Sr. Torno abrir a escotilha. Ele olhou direto nos meus olhos. E eu preciso saber por quê.",
    next: "fechamento_ato1_2"
  },

  fechamento_ato1_2: {
    district: "leste",
    bg: "../referencias/frame_oficina_aquarela.jpg",
    speaker: "Fim do Ato 1 · A Fissura",
    portrait: null,
    text: "Na bancada da oficina, Resh estuda em silêncio o brilho madrepérola de um cristal, sem conseguir pensar em outra coisa. A rotina de Korbia já não é mais a mesma. E ela sabe que não vai conseguir fingir que é.",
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
      return `Dia ${s.day} · Manhã. O cheiro de vapor e caldo quente já sobe pelas passarelas de Korbia.`;
    },
    next: null
  },

  // Encontros com Automáticos (dia a dia) — PROPOSTA aceita pelo Rui
  // em 02/jan/2027 (texto oficial, sem cortes).
  // O coração de toda variante é o beat dele: ele para na frente dela,
  // o cristal amplia o brilho e as engrenagens do peito aceleram (ela
  // sabe que ele está analisando ela); na frase seguinte, ele segue o
  // caminho dele, retirando ela gentilmente do caminho. O Automático
  // não fala: os beats são do Narrador, quem fala é a Resh.
  encontro_automato_passarela: {
    speaker: "Narrador",
    portrait: "automato",
    text: "Um Automático vem em marcha pela passarela, direto na direção dela. O poste no peito dele pulsa um azul frio, no ritmo dos passos.",
    next: "encontro_automato_passarela_2"
  },
  encontro_automato_passarela_2: {
    speaker: "Reshardy",
    portrait: "resh",
    text: "Ei, eu tô bem aqui no meio do caminho, colega. Desvia um tiquinho, vai.",
    next: "encontro_automato_passarela_3"
  },
  encontro_automato_passarela_3: {
    speaker: "Narrador",
    portrait: "automato",
    crystalPulse: true,
    text: "Ele não desvia. A um passo dela, ele para. O cristal no peito amplia o brilho, forte, e as engrenagens lá dentro aceleram, num zumbido curto. Resh sabe, sem ninguém dizer: ele está analisando ela.",
    next: "encontro_automato_passarela_4"
  },
  encontro_automato_passarela_4: {
    speaker: "Narrador",
    portrait: "automato",
    text: "Passa um segundo. Ele segue o caminho dele: uma das pinças pega Resh pelo antebraço com um cuidado impossível e a pousa dois passos pro lado, fora da rota. E continua em marcha, como se ela fosse só uma caixa no caminho.",
    choices: [
      { label: "Agradecer, mesmo sem resposta", next: "encontro_automato_passarela_fim" },
      { label: "Só sair do caminho e seguir o dia", next: null }
    ]
  },
  encontro_automato_passarela_fim: {
    speaker: "Reshardy",
    portrait: "resh",
    text: "Valeu, eu acho. Ninguém ouviu, mas valeu.",
    next: null
  },

  encontro_automato_casco: {
    speaker: "Narrador",
    portrait: "automato",
    text: "Na sombra de um casco ancorado, um Automático trabalha sozinho: ergue vigas com dois braços e aperta junções com o terceiro, sem pressa e sem pausa. Resh para no meio da rota de carga dele sem perceber.",
    next: "encontro_automato_casco_2"
  },
  encontro_automato_casco_2: {
    speaker: "Narrador",
    portrait: "automato",
    crystalPulse: true,
    text: "A viga desce na direção dela, e o Automático para na frente de Resh, entre ela e a carga. O cristal no peito amplia o brilho, forte, e as engrenagens lá dentro aceleram, num zumbido curto. Ela sabe, sem ninguém dizer: ele está analisando ela.",
    next: "encontro_automato_casco_3"
  },
  encontro_automato_casco_3: {
    speaker: "Narrador",
    portrait: "automato",
    text: "Passa um segundo. A viga segue parada no ar, e a pinça livre toca o ombro dela, guiando Resh pra fora da sombra da carga, gentil e sem pressa. Só então ele volta ao caminho dele, e a viga desce, milimetrada no encaixe.",
    next: "encontro_automato_casco_4"
  },
  encontro_automato_casco_4: {
    speaker: "Reshardy",
    portrait: "resh",
    text: "Ele me tirou do caminho como quem tira uma ferramenta da bancada. Com cuidado. Mas tira.",
    choices: [
      { label: "Observar o trabalho dele um pouco", next: "encontro_automato_casco_fim" },
      { label: "Seguir caminho", next: null }
    ]
  },
  encontro_automato_casco_fim: {
    speaker: "Narrador",
    portrait: "automato",
    text: "Resh fica um minuto olhando. Ele não olha de volta nenhuma vez. O poste pulsa, as pinças giram, e a viga seguinte já está no ar.",
    next: null
  },

  encontro_automato_carga: {
    speaker: "Narrador",
    portrait: "automato",
    text: "Um Automático cruza a rua de carga com um caixote enorme equilibrado em dois braços. O terceiro braço vai livre, varrendo o ar à frente, como quem tateia a rota.",
    next: "encontro_automato_carga_2"
  },
  encontro_automato_carga_2: {
    speaker: "Reshardy",
    portrait: "resh",
    text: "A gente se encontrou no meio da rua, eu e a caixa. Adivinha quem tinha preferência.",
    next: "encontro_automato_carga_3"
  },
  encontro_automato_carga_3: {
    speaker: "Narrador",
    portrait: "automato",
    crystalPulse: true,
    text: "O braço livre a encontra antes do caixote, e o Automático para na frente dela, no meio da rua. O cristal no peito amplia o brilho, forte, e as engrenagens lá dentro aceleram, num zumbido curto. Ela sabe, sem ninguém dizer: ele está analisando ela.",
    next: "encontro_automato_carga_4"
  },
  encontro_automato_carga_4: {
    speaker: "Narrador",
    portrait: "automato",
    text: "Passa um segundo. Ele segue o caminho dele: palma aberta no ombro dela, um empurrão gentil e firme pra calçada, retirando Resh da rota. O caixote nem balança. Ele passa.",
    choices: [
      { label: "Ficar vendo ele se afastar", next: "encontro_automato_carga_fim" },
      { label: "Seguir o dia", next: null }
    ]
  },
  encontro_automato_carga_fim: {
    speaker: "Narrador",
    portrait: "automato",
    text: "O caixote some na curva da passarela, no compasso exato dos passos dele. O pulso azul vai ficando fraco com a distância.",
    next: null
  }
};
