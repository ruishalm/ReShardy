window.KORBIA_SCENES = {
  intro_1: {
    district: "leste",
    speaker: "Reshardy",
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
    effects: {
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
        cost: "-1 Carga Social · +1 em Cristal desgastado",
        requires: { battery: 1, flag: "zoioNoZoio", flagNot: "tornoTestedHyp" },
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
      { label: "Voltar ao distrito", next: null }
    ]
  },

  leste_torno_lentes: {
    district: "leste",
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
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Boto o fragmento que trouxe do Depósito embaixo das 3 lentes na bancada. Nenhuma marca de chave, alicate ou arrombamento — é desgaste natural puro. Dá pra riscar sabotagem do caderno.",
    next: null
  },

  leste_torno_nome_cog: {
    district: "leste",
    speaker: "Sr. Torno",
    portrait: "torno",
    pos: "right",
    text: "Ele... olhou mesmo? O nome dele era Daro, Resh. O melhor olho pra cristal que já passou por essa bancada antes dos Autômatos levarem ele... Se o Daro tá reagindo assim, será que os outros Cogs da passarela também estão? Toma cuidado se for testar isso.",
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
    speaker: "Kessel",
    portrait: "kessel",
    pos: "right",
    text: () => {
      if (!window.VN.state.flags.metKessel) {
        return "Só um segundinho, Resh! Tô explicando pro garoto aqui como funciona o balão.";
      }
      return "Oi, Resh! Vai querer o de sempre pelo de sempre, ou finalmente vai inovar?!";
    },
    choices: [
      {
        label: "Ouvir a conversa com o freguês jovem",
        cost: "Grátis",
        requires: { flagNot: "metKessel" },
        next: "centro_kessel_intro_1"
      },
      {
        label: "O de sempre pelo de sempre (2 porções de pasta + 1 Favor → 2 tigelas preparadas)",
        cost: "-1 Favor · +2 Carga Social · +1 Tigela pro Cog",
        requires: { flag: "metKessel", favors: 1, bagNot: "tigela_cog" },
        effects: { favors: -1, battery: 2, addBag: { id: "tigela_cog", name: "Tigela de Lámen Quente", qty: 1 } },
        next: "centro_kessel_comprou"
      },
      {
        label: "Perguntar o que tem pra 'inovar'",
        cost: "Grátis",
        requires: { flag: "metKessel" },
        effects: { setFlag: "kesselInovarHook" },
        next: "centro_kessel_inovar"
      },
      {
        label: "Só papear e ouvir as fofocas da praça",
        cost: "Grátis",
        requires: { flag: "metKessel" },
        next: "centro_kessel_papo"
      },
      { label: "Sair do Balão-Lámen", next: null }
    ]
  },

  centro_kessel_intro_1: {
    district: "centro",
    speaker: "Kessel",
    portrait: "kessel",
    pos: "right",
    text: "...pois é, garoto: se o teu cilindro já tá ativo lá no Sul, você traz suas porções de pasta nutritiva pra mim e, por mais 1 Favor, eu te dou as tigelas preparadas! Eu junto o que todo mundo traz — pasta verde, bege, doce — e faço um caldo bem mais gostoso usando um pouco de cada!",
    next: "centro_kessel_intro_2"
  },

  centro_kessel_intro_2: {
    district: "centro",
    speaker: "Kessel",
    portrait: "kessel",
    pos: "right",
    effects: { setFlag: "metKessel" },
    text: "Inclusive — oi, Resh! Garoto, essa aqui é quem você chama caso o teu cilindro quebre ou dê problema, tá ouvindo? E aí, Resh, o que eu posso te ajudar hoje — o de sempre pelo de sempre?",
    next: "centro_kessel_intro_3"
  },

  centro_kessel_intro_3: {
    district: "centro",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Oi, tio! Pode deixar comigo, garoto — se o cilindro novo engasgar lá no Sul, só me chamar!",
    next: "centro_kessel"
  },

  centro_kessel_inovar: {
    district: "centro",
    speaker: "Kessel",
    portrait: "kessel",
    pos: "right",
    text: "Aha! Já tá cansada do caldo de sempre, né? Quando você descolar cogumelo dourado daqueles cilindros raros — ou qualquer coisa diferente — traz aqui que eu invento um prato especial pra você.",
    next: null
  },

  centro_kessel_comprou: {
    district: "centro",
    speaker: "Reshardy",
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
    speaker: "Mina",
    portrait: "mina",
    pos: "left",
    text: () => {
      if (window.VN.state.flags.roupaRasgou && !window.VN.state.flags.minaCosturou) {
        return "Ui, Resh! Que rasguinho chato bem no cotovelo da manga — deixa eu ver isso aqui antes que abra mais.";
      }
      return "Oi, Resh! Tô remendando umas lonas rasgadas de balão menor. Se tiver alguma costura ou tirante solto da sua bolsa, me avisa.";
    },
    choices: [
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
      { label: "Voltar ao Cruzamento", next: null }
    ]
  },

  centro_mina_costura: {
    district: "centro",
    speaker: "Mina",
    portrait: "mina",
    pos: "left",
    effects: { setFlags: ["minaCosturou", "zoioArmed"] },
    text: "Deixa comigo, Resh, dois pontinhos e nem aparece! Sabe aquele Cog de casaco remendado que passou agora há pouco? Era o antigo aprendiz do Sr. Torno antes dos Autômatos levarem... Dá um aperto no peito ver ele assim.",
    next: null
  },

  centro_mina_cogs: {
    district: "centro",
    speaker: "Mina",
    portrait: "mina",
    pos: "left",
    text: "Aquele de casaco remendado que eu te falei... antes dele virar Cog, vivia descendo pro Depósito com o Sr. Torno. Ninguém nunca mais ouviu a voz dele.",
    next: null
  },

  centro_cog_ritual: {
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
        return "Um Cog de casaco remendado e implante de 1/4 do crânio bem gasto se aproxima devagar pela passarela...";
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
        label: "Comparar o implante dele usando as 3 lentes (Teste de Hipótese)",
        cost: "-1 Carga Social · -10% Ferramentas · +1 Alerta · +2 em Cristal desgastado",
        requires: { battery: 1, tools: 10, flag: "zoioNoZoio", flagNot: "confirmedCogCenter" },
        effects: {
          battery: -1, tools: -10, alert: 1, setFlag: "confirmedCogCenter",
          hypEvidence: {
            id: "hyp_cristal_gasto",
            evId: "lentes_centro_opaco",
            delta: 2,
            text: "Nas 3 lentes, o cristal do implante tá quase todo opaco, sem madrepérola.",
            note: "O cristal dentro do implante de 1/4 do crânio desse Cog perdeu o brilho madrepérola — está quase todo opaco!"
          }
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
    district: "centro",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    effects: { removeBag: { id: "tigela_cog", qty: 1 }, incFlag: "cogBowlsDelivered", decFlag: "zoioWait", advancePeriod: true },
    text: "Toma, pega algo melhor pra comer — todos merecem! Se eu um dia terminar assim, que ao menos continue comendo bem!",
    next: "cog_entrega_normal_2"
  },

  cog_entrega_normal_2: {
    district: "centro",
    speaker: "Cog",
    portrait: "cog",
    pos: "right",
    text: "... (Ele segura a tigela sem mudar um único músculo do rosto, senta encostado numa corda e come em silêncio absoluto.)",
    next: () => (!window.VN.state.flags.roupaRasgou ? "cog_entrega_rasgou" : null)
  },

  cog_entrega_rasgou: {
    district: "centro",
    speaker: "Reshardy",
    cg: "assets/cg/resh-rasgo-cotovelo.webp",
    cgEffect: "insert",
    effects: { setFlag: "roupaRasgou" },
    text: "Puts! Enroscou a manga no parafuso desse cano e rasgou bem no cotovelo... Vou levar lá na Mina pra costurar antes que abra mais.",
    next: null
  },

  evento_zoio_1: {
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
    district: "centro",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Observei e chamei de perto três outros Cogs na passarela. Nenhum piscou diferente, nenhum mudou o passo — olhar 100% vazio. Não é algo geral... foi só o Daro mesmo.",
    next: null
  },

  evento_zoio_5: {
    district: "centro",
    speaker: "Reshardy",
    portrait: "resh",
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
      focusHyp: "hyp_olhou_olho"
    },
    text: "Foi coisa da minha cabeça ou ele realmente me olhou nos olhos?! Que suspeita eu anoto no caderno pra investigar primeiro?",
    choices: [
      {
        label: "Anotar: o cristal do implante dele tá desgastado",
        effects: {
          addHyp: {
            id: "hyp_cristal_gasto",
            kind: "misterio",
            title: "Cristal do implante desgastado",
            score: 0,
            confirmAt: 3,
            discardAt: -2,
            note: "O implante de 1/4 do crânio parecia velho. Se o cristal perdeu a carga madrepérola, a diretiva pode estar falhando."
          },
          focusHyp: "hyp_cristal_gasto"
        },
        next: null
      },
      {
        label: "Anotar: alguém de baixo sabotou esse Cog",
        effects: {
          addHyp: {
            id: "hyp_sabotagem",
            kind: "misterio",
            title: "Alguém sabotou esse Cog?",
            score: 0,
            confirmAt: 3,
            discardAt: -2,
            note: "Será que alguém de baixo mexeu no implante dele com ferramentas? (Checar restos no Depósito.)"
          },
          focusHyp: "hyp_sabotagem"
        },
        next: null
      },
      {
        label: "Anotar as duas suspeitas no caderno",
        effects: {
          addHyp: {
            id: "hyp_cristal_gasto",
            kind: "misterio",
            title: "Cristal do implante desgastado",
            score: 0,
            confirmAt: 3,
            discardAt: -2,
            note: "O implante de 1/4 do crânio parecia velho. Se o cristal perdeu a carga madrepérola, a diretiva pode estar falhando."
          },
          addHyp2: {
            id: "hyp_sabotagem",
            kind: "misterio",
            title: "Alguém sabotou esse Cog?",
            score: 0,
            confirmAt: 3,
            discardAt: -2,
            note: "Será que alguém de baixo mexeu no implante dele com ferramentas? (Checar restos no Depósito.)"
          }
        },
        next: null
      }
    ]
  },

  evento_zoio_repeat_1: {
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
    speaker: "Narrador",
    cg: "assets/cg/zoio-olho-firme.webp",
    cgEffect: "stare",
    text: "De novo. Por um segundo longo demais, os olhos dele acendem e atravessam os seus — firmes, humanos, vivos.",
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
    district: "centro",
    speaker: "Reshardy",
    portrait: "resh",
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
    district: "centro",
    speaker: "Reshardy",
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
    speaker: "Reshardy",
    portrait: "automato",
    text: "Ele abriu os dois pares de asas madrepérola e subiu reto na direção dos 3 Colossos sem olhar pra trás... e quase me notou na última ponte. Na corda onde ele pousou ficou presa uma lasca da asa, brilhando mesmo na sombra. Guardei na bolsa, vai que serve pro mistério.",
    next: null
  },

  sul_rito_cilindro: {
    district: "sul",
    speaker: "Vizinha do Sul",
    portrait: "resh",
    text: "Resh, que bom que você passou! A vizinhança toda trouxe tubinhos de pasta — verde salgada, bege e doce — pro rito do cilindro biológico do jovem que acabou de se mudar, mas o tubinho de pasta bege tá pingando na válvula!",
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
    effects: {
      hypEvidence: {
        id: "hyp_cilindro_sul",
        evId: "sul_valvula_ok",
        delta: 2,
        text: "Válvula de bronze estava torta na rosca — alinhei e parou de pingar.",
        note: "Era só a válvula empenada na rosca. Cilindro funcionando liso."
      }
    },
    text: "Salvou o rito! Agora o cilindro novo dela vai carregar direitinho. Toma seus 2 Favores!",
    next: null
  },

  deposito_orin: {
    district: "deposito",
    speaker: "Orin",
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
    speaker: "Reshardy",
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
      },
      { label: "Voltar ao Depósito", next: null }
    ]
  },

  deposito_garimpo_achou: {
    district: "deposito",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    text: "Achei um soquete curvo de implante craniano! Não tem marca de arrombamento nenhum — é desgaste puro de fábrica. Já dá pra riscar sabotagem das minhas suspeitas.",
    next: null
  },

  dormir_casa: {
    district: "sul",
    speaker: "Reshardy",
    portrait: "resh",
    pos: "left",
    effects: { sleep: true },
    text: "Chego no meu casco no Sul, tiro as botas e o espartilho. Amanhã o corre por Korbia continua.",
    next: "acordar_dia"
  },

  dormir_estrelas: {
    district: "estrelas",
    speaker: "Reshardy",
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
