(() => {
  const SAVE_KEY = "reshardy_vn_save_v1";

  // Máscara de runas (spec fechada com o Rui no protótipo v7): o texto
  // de verdade do jogo continua sendo o português; a runa é uma
  // máscara VISUAL aplicada na renderização, nunca no conteúdo —
  // nenhum arquivo de história muda. A escrita do mundo (texto da
  // caixa de diálogo e o conteúdo escrito do livrinho) nasce em runa
  // e a tradução troca cada caractere pra letra normal NO LUGAR.
  // Sistema nunca usa máscara: botões, escolhas, menus, HUD, tags de
  // falante e títulos ficam sempre limpos.
  // A tabela abaixo é a do protótipo aprovado (letra→runa simples,
  // acento dobra pra runa base, ç→ᛋ, dígito/pontuação intactos) e
  // mora SÓ nesta constante: quando a tabela definitiva pelas regras
  // de conversão do Grimorium vier, troca-se aqui e mais nada.
  const RUNE_MAP = {
    a: "ᚨ", b: "ᛒ", c: "ᚲ", d: "ᛞ", e: "ᛖ", f: "ᚠ", g: "ᚷ", h: "ᚺ",
    i: "ᛁ", j: "ᛁ", k: "ᚲ", l: "ᛚ", m: "ᛗ", n: "ᚾ", o: "ᛟ", p: "ᛈ",
    q: "ᚲ", r: "ᚱ", s: "ᛋ", t: "ᛏ", u: "ᚢ", v: "ᚹ", w: "ᚹ", x: "ᛪ",
    y: "ᚤ", z: "ᛉ", "ç": "ᛋ"
  };
  const RUNE_ACC = {
    "á": "ᚨ", "à": "ᚨ", "â": "ᚨ", "ã": "ᚨ", "é": "ᛖ", "ê": "ᛖ",
    "í": "ᛁ", "ó": "ᛟ", "ô": "ᛟ", "õ": "ᛟ", "ú": "ᚢ", "ü": "ᚢ"
  };
  const RUNE_WINDOW = 4;
  const LETTER_RE = /[A-Za-zÀ-ÿçÇ]/;

  function maskChar(ch) {
    if (ch === " " || ch === "\n") return ch;
    const low = ch.toLowerCase();
    if (RUNE_ACC[low]) return RUNE_ACC[low];
    if (RUNE_MAP[low]) return RUNE_MAP[low];
    return ch;
  }

  function maskText(t) {
    let s = "";
    for (let i = 0; i < t.length; i++) s += maskChar(t[i]);
    return s;
  }

  function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  // Preferência da máscara: mora numa chave própria de preferências,
  // separada do save — reiniciar o Dia 1 não desliga a opção do
  // jogador, e o formato do save não muda. Padrão: ligada.
  // Reduced-motion ativo: a máscara não anima nada — o texto aparece
  // direto no final, em português normal.
  const PREFS_KEY = "reshardy_vn_prefs_v1";
  let runeMaskOn = true;
  try {
    const rawPrefs = localStorage.getItem(PREFS_KEY);
    if (rawPrefs) {
      const prefs = JSON.parse(rawPrefs);
      if (typeof prefs.runeMask === "boolean") runeMaskOn = prefs.runeMask;
    }
  } catch (_) {}
  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ runeMask: runeMaskOn }));
    } catch (_) {}
  }
  function runeActive() {
    return runeMaskOn && !reducedMotion();
  }

  const defaultState = () => ({
    day: 1,
    periodIndex: 0, // 0: manha, 1: tarde, 2: noite
    district: "sul",
    battery: 5,
    favors: 2,
    tools: 100,
    alert: 0,
    tension: 0,
    gaugesUnlocked: false,
    trustColetores: 0,
    bag: [],
    interior: null,
    hypotheses: [],
    focusedHypId: null,
    flags: {},
    log: [],
    currentScene: "abertura_1"
  });

  const PERIODS = [
    { id: "manha", label: "Manhã" },
    { id: "tarde", label: "Tarde" },
    { id: "noite", label: "Noite" }
  ];

  const DAILY_ORDERS = [
    { id: "valvula_bronze", name: "Válvula de Bronze" },
    { id: "peca_fina", name: "Engrenagem Fina" },
    { id: "lente_reserva", name: "Lente Reserva" }
  ];

  function getDailyOrder() {
    const idx = Math.max(0, (state.day - 1) % DAILY_ORDERS.length);
    return DAILY_ORDERS[idx];
  }

  const state = defaultState();

  const els = {
    app: document.getElementById("app"),
    stage: document.getElementById("stage"),
    hudDay: document.getElementById("hud-day"),
    hudPeriod: document.getElementById("hud-period"),
    hudPeriodIcon: document.getElementById("hud-period-icon"),
    hudBattery: document.getElementById("hud-battery"),
    hudAlertNum: document.getElementById("hud-alert-num"),
    hudAlertNeedle: document.getElementById("hud-alert-needle"),
    hudTensionNum: document.getElementById("hud-tension-num"),
    hudTensionNeedle: document.getElementById("hud-tension-needle"),
    hudAlertGauge: document.getElementById("hud-alert-gauge"),
    hudTensionGauge: document.getElementById("hud-tension-gauge"),
    riskGauges: document.querySelector(".risk-gauges"),
    gaugeReveal: document.getElementById("gauge-reveal"),
    gaugeRevealNeedle: document.getElementById("gauge-reveal-needle"),
    nixieRack: document.getElementById("nixie-rack"),
    gearSet: document.getElementById("gear-set"),
    hypCount: document.getElementById("hyp-count"),
    favorsCount: document.getElementById("favors-count"),
    hudFocusPill: document.getElementById("hud-focus-pill"),
    btnPouch: document.getElementById("btn-pouch"),
    bookHypCount: document.getElementById("book-hyp-count"),
    btnBook: document.getElementById("btn-book"),
    bookOverlay: document.getElementById("book-overlay"),
    bookContent: document.getElementById("book-content"),
    btnLog: document.getElementById("btn-log"),
    logOverlay: document.getElementById("log-overlay"),
    logContent: document.getElementById("log-content"),
    escOverlay: document.getElementById("esc-overlay"),
    escMsg: document.getElementById("esc-msg"),
    sleepCurtain: document.getElementById("sleep-curtain"),
    sleepCurtainText: document.getElementById("sleep-curtain-text"),
    titleScreen: document.getElementById("title-screen"),
    titleContinue: document.getElementById("title-continue"),
    titleNew: document.getElementById("title-new"),
    sceneBg: document.getElementById("scene-bg"),
    tripLayer: document.getElementById("trip-layer"),
    tripFrame: document.getElementById("trip-frame"),
    tripMap: document.getElementById("trip-map"),
    tripRing: document.getElementById("trip-ring"),
    roomProps: document.getElementById("room-props"),
    cgLayer: document.getElementById("cg-layer"),
    cgImg: document.getElementById("cg-img"),
    nightLights: document.getElementById("night-lights"),
    hotspotsLayer: document.getElementById("hotspots-layer"),
    portraitLayer: document.getElementById("portrait-layer"),
    portraitImg: document.getElementById("portrait-img"),
    dialogueBox: document.getElementById("dialogue-box"),
    speakerTag: document.getElementById("speaker-tag"),
    dialogueText: document.getElementById("dialogue-text"),
    choicesList: document.getElementById("choices-list"),
    btnContinue: document.getElementById("btn-continue")
  };

  function hasBag(id) {
    const item = state.bag.find((x) => x.id === id);
    return item && item.qty > 0;
  }

  function addBag(item) {
    const existing = state.bag.find((x) => x.id === item.id);
    if (existing) existing.qty += item.qty;
    else state.bag.push({ ...item });
  }

  function removeBag(item) {
    const existing = state.bag.find((x) => x.id === item.id);
    if (!existing) return;
    existing.qty = Math.max(0, existing.qty - item.qty);
    state.bag = state.bag.filter((x) => x.qty > 0);
  }

  function recomputeHypStage(h) {
    const confirmAt = typeof h.confirmAt === "number" ? h.confirmAt : (h.kind === "oficio" ? 2 : 3);
    const discardAt = typeof h.discardAt === "number" ? h.discardAt : -2;
    if (h.score >= confirmAt) h.stage = "confirmed";
    else if (h.score <= discardAt) h.stage = "discarded";
    else if (h.score > 0 || (h.evidences && h.evidences.length > 0 && h.score !== 0)) h.stage = h.score > 0 ? "tested" : "supposition";
    else h.stage = "supposition";
  }

  function upsertHypothesis(h) {
    const existing = state.hypotheses.find((x) => x.id === h.id);
    if (existing) {
      if (h.title) existing.title = h.title;
      if (h.kind) existing.kind = h.kind;
      if (typeof h.confirmAt === "number") existing.confirmAt = h.confirmAt;
      if (typeof h.discardAt === "number") existing.discardAt = h.discardAt;
      if (h.note) existing.note = h.note;
      if (typeof h.score === "number") existing.score = h.score;
      if (h.stage) existing.stage = h.stage;
      // Vínculo de família (desdobramento): saves antigos não têm os
      // campos; quando a cena do desdobramento redeclara a hipótese,
      // ela ganha o parentesco sem perder score nem evidências.
      if (h.parent) existing.parent = h.parent;
      if (h.rivalGroup) existing.rivalGroup = h.rivalGroup;
      if (!existing.evidences) existing.evidences = [];
      if (typeof h.score === "number" && !h.stage) recomputeHypStage(existing);
      applyRivalDiscard(existing);
    } else {
      const kind = h.kind || "misterio";
      const entry = {
        id: h.id,
        title: h.title || h.id,
        kind,
        score: typeof h.score === "number" ? h.score : 0,
        confirmAt: typeof h.confirmAt === "number" ? h.confirmAt : (kind === "oficio" ? 2 : 3),
        discardAt: typeof h.discardAt === "number" ? h.discardAt : -2,
        stage: h.stage || "supposition",
        note: h.note || "",
        evidences: h.evidences ? h.evidences.map((e) => ({ ...e })) : [],
        parent: h.parent || null,
        rivalGroup: h.rivalGroup || null
      };
      if (!h.stage) recomputeHypStage(entry);
      state.hypotheses.push(entry);
      applyRivalDiscard(entry);
    }
  }

  // Única regra nova do desdobramento: provar uma rival descarta as
  // irmãs abertas do mesmo grupo (mesma mãe, mesmo rivalGroup), com a
  // anotação dela no topo da lista de evidências da descartada.
  // Descarte por evidência NÃO dispara isto — só confirmação dispara.
  // Filha sem rivalGroup nunca entra na regra, nem como gatilho.
  function applyRivalDiscard(winner) {
    if (!winner || !winner.rivalGroup || winner.stage !== "confirmed") return;
    let discardedAny = false;
    state.hypotheses.forEach((s) => {
      if (s.id === winner.id) return;
      if (!s.rivalGroup || s.rivalGroup !== winner.rivalGroup) return;
      if ((s.parent || null) !== (winner.parent || null)) return;
      if (s.stage === "confirmed" || s.stage === "discarded") return;
      if (!s.evidences) s.evidences = [];
      if (!s.evidences.some((e) => e.evId === "rival_descartada")) {
        s.evidences.unshift({ evId: "rival_descartada", delta: 0, text: "Descartada: a outra explicação se provou." });
      }
      s.score = typeof s.discardAt === "number" ? s.discardAt : -2;
      s.stage = "discarded";
      discardedAny = true;
    });
    // Resolução sem CG: só o pulso do ícone do livrinho, como nas
    // atualizações de hipótese.
    if (discardedAny) pulseBookIcon();
  }

  function addHypEvidence(ev) {
    if (!ev || !ev.id) return;
    let h = state.hypotheses.find((x) => x.id === ev.id);
    if (!h) {
      if (ev.onlyIfExists) return;
      upsertHypothesis({ id: ev.id, title: ev.title || ev.id, kind: ev.kind, note: ev.note });
      h = state.hypotheses.find((x) => x.id === ev.id);
    }
    if (!h.evidences) h.evidences = [];
    const evId = typeof ev.evId === "function" ? ev.evId() : ev.evId;
    if (evId && h.evidences.some((x) => x.evId === evId)) return;
    const delta = typeof ev.delta === "number" ? ev.delta : 0;
    h.evidences.push({ evId: evId || null, delta, text: ev.text || "" });
    if (ev.note) h.note = ev.note;
    const minScore = typeof h.discardAt === "number" ? h.discardAt : -2;
    const maxScore = typeof h.confirmAt === "number" ? h.confirmAt : 3;
    h.score = Math.max(minScore, Math.min(maxScore, (h.score || 0) + delta));
    recomputeHypStage(h);
    applyRivalDiscard(h);
  }

  // Alerta/Tensão form a single HUD block that only exists once Resh starts
  // investigating the Cog (story effect unlockGauges, fired at evento_zoio_5,
  // when she writes the first Cog hypothesis in her notebook). Before that
  // she is a regular citizen and neither gauge is a concern of hers. Once
  // unlocked, the block stays visible for good (persisted in the save).
  let gaugeRevealPlaying = false;

  function hasInvestigationMarkers() {
    const cogHyps = ["hyp_olhou_olho", "hyp_cristal_gasto", "hyp_outros_cogs", "hyp_sabotagem"];
    if (state.hypotheses.some((h) => cogHyps.includes(h.id))) return true;
    // Saves made with the short-lived per-gauge reveal also count as unlocked.
    if (state.gaugesRevealed && (state.gaugesRevealed.alert || state.gaugesRevealed.tension)) return true;
    return Boolean(state.flags.tornoTestedHyp || state.flags.confirmedCogCenter || state.flags.velhoFalouCog);
  }

  function updateGaugeUnlock() {
    if (!state.gaugesUnlocked && hasInvestigationMarkers()) state.gaugesUnlocked = true;
  }

  // Reveal moment: a big gauge sweeps up through the color zones and back
  // to green, then the card shrinks toward the gauges' corner of the HUD
  // and the real block appears in place. Reduced motion: no overlay at
  // all, the block simply shows up in the HUD.
  function playGaugeReveal() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      renderHud();
      return;
    }
    gaugeRevealPlaying = true;
    renderHud();
    const ov = els.gaugeReveal;
    const needle = els.gaugeRevealNeedle;
    ov.classList.remove("hidden", "settling");
    needle.style.animation = "none";
    void needle.offsetWidth;
    needle.style.animation = "";
    setTimeout(() => {
      ov.classList.add("settling");
      setTimeout(() => {
        ov.classList.add("hidden");
        ov.classList.remove("settling");
        gaugeRevealPlaying = false;
        renderHud();
      }, 700);
    }, 1700);
  }

  // CG dela anotando (3d): hipótese NOVA levantada mostra a Resh
  // anotando no livrinho. A CG entra sobre a cena, fecha como um
  // caderno, encolhe e voa até o ícone do livrinho, e termina no pulso
  // do ícone. Dispara só na CRIAÇÃO de hipótese; atualizar hipótese que
  // já existe (evidência nova, mudança de score) não chama.
  // A expressão varia com o tom da hipótese (família de artes 49e que
  // o Rui aprovou): ligada ao Cog/Zóio (o olhar dela) → assustada;
  // os outros Cogs → séria; criada já confirmada → sorriso; já
  // descartada → triste; investigação comum e ofício → base
  // concentrada. Sem repetir a mesma expressão duas vezes seguidas
  // (cai pra base). O mapeamento fino espera um campo de tom nos dados
  // das hipóteses; por enquanto a regra lê id/kind/stage, que é o
  // sinal que existe. Se a cena atual já tem CG própria (Zóio, props),
  // a anotação não disputa a camada: fica só o pulso.
  // prefers-reduced-motion: sem CG voando — só o pulso.
  const NOTE_CG = {
    base: "assets/cg/resh-anotando.webp",
    seria: "assets/cg/resh-anotando-seria.webp",
    assustada: "assets/cg/resh-anotando-assustada.webp",
    triste: "assets/cg/resh-anotando-triste.webp",
    sorriso: "assets/cg/resh-anotando-sorriso.webp"
  };
  let lastNoteExpression = null;
  let noteCgPlaying = false;
  let noteCgPortraitSnapshot = null;
  let noteCgSceneId = null;

  function noteExpressionFor(h) {
    if (!h) return "base";
    if (h.stage === "confirmed") return "sorriso";
    if (h.stage === "discarded") return "triste";
    if (h.id === "hyp_olhou_olho") return "assustada";
    if (h.id === "hyp_outros_cogs") return "seria";
    return "base";
  }

  function pulseBookIcon() {
    els.btnBook.classList.remove("hyp-pulse");
    void els.btnBook.offsetWidth;
    els.btnBook.classList.add("hyp-pulse");
    setTimeout(() => els.btnBook.classList.remove("hyp-pulse"), 1750);
  }

  function onNewHypothesis(h, exprOverride) {
    // Hipótese de ofício é serviço que alguém entregou na mão dela, não
    // descoberta: entra quieta no livrinho, só com o pulso do ícone.
    // A CG de anotar é pras hipóteses que ela levanta investigando.
    if (!h || h.kind === "oficio") { pulseBookIcon(); return; }
    playNoteCg(h, pulseBookIcon, exprOverride);
  }

  function playNoteCg(h, done, exprOverride) {
    const scene = window.KORBIA_SCENES[state.currentScene];
    if (noteCgPlaying || (scene && scene.cg)) { done(); return; }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { done(); return; }
    let expr = exprOverride || noteExpressionFor(h);
    if (expr === lastNoteExpression && expr !== "base") expr = "base";
    lastNoteExpression = expr;
    noteCgPlaying = true;
    // A exibição espera o fim da renderização da cena atual: quem chama
    // é o applyEffects, e o startScene ainda vai mexer na camada de CG
    // depois dele (esconderia a anotação recém-aberta). Também espera a
    // revelação dos gauges terminar quando os dois beats caem na mesma
    // cena (evento_zoio_5 levanta a hipótese e destrava os gauges).
    let noteCgWaited = 0;
    const noteCgShow = () => {
      if (gaugeRevealPlaying && noteCgWaited < 4000) {
        noteCgWaited += 250;
        setTimeout(noteCgShow, 250);
        return;
      }
      if (noteCgSceneBusy()) { noteCgPlaying = false; done(); return; }
      noteCgSceneId = state.currentScene;
      noteCgPortraitSnapshot = {
        layerClass: els.portraitLayer.className,
        imgSrc: els.portraitImg.src,
        imgClass: els.portraitImg.className,
        faceScale: els.portraitImg.style.getPropertyValue("--face-scale"),
        faceX: els.portraitImg.style.getPropertyValue("--face-x"),
        faceY: els.portraitImg.style.getPropertyValue("--face-y")
      };
      els.portraitLayer.className = "hidden";
      els.cgImg.src = NOTE_CG[expr];
      els.cgLayer.classList.remove("hidden", "cg-stare", "cg-insert", "cg-prop", "cg-enter");
      void els.cgLayer.offsetWidth;
      // Formato cartão (cg-insert): o mesmo padrão da CG do rasguinho,
      // quadradinho emoldurado sobre a cena, não a CG dramática de tela
      // cheia. O fechar-e-voar usa o retângulo real da imagem, então a
      // animação parte do cartão sem ajuste.
      els.cgLayer.classList.add("cg-enter", "cg-insert");
      // Segura o beat da anotação, fecha como um caderno e voa pro ícone.
      setTimeout(() => {
        if (noteCgSceneBusy()) { resetNoteCg(); done(); return; }
        els.cgImg.classList.add("cg-note-close");
        setTimeout(() => flyNoteCgToBook(done), 400);
      }, 1500);
    };
    setTimeout(noteCgShow, 60);
  }

  function noteCgSceneBusy() {
    const scene = window.KORBIA_SCENES[state.currentScene];
    return Boolean(scene && scene.cg);
  }

  function resetNoteCg() {
    els.cgLayer.classList.remove("cg-insert");
    els.cgImg.classList.remove("cg-note-close");
    els.cgImg.style.transition = "";
    els.cgImg.style.transform = "";
    els.cgImg.style.opacity = "";
    noteCgPlaying = false;
    // Devolve o retrato da cena, se ainda for a mesma cena: a anotação
    // o esconde durante a exibição, como as CGs de cena fazem.
    if (noteCgPortraitSnapshot && state.currentScene === noteCgSceneId) {
      const snap = noteCgPortraitSnapshot;
      els.portraitImg.src = snap.imgSrc;
      els.portraitImg.className = snap.imgClass;
      els.portraitImg.style.setProperty("--face-scale", snap.faceScale);
      els.portraitImg.style.setProperty("--face-x", snap.faceX);
      els.portraitImg.style.setProperty("--face-y", snap.faceY);
      els.portraitLayer.className = snap.layerClass;
    }
    noteCgPortraitSnapshot = null;
    noteCgSceneId = null;
  }

  function flyNoteCgToBook(done) {
    const img = els.cgImg;
    const a = img.getBoundingClientRect();
    const b = els.btnBook.getBoundingClientRect();
    const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    const scale = Math.max(0.04, Math.min(b.width / a.width, b.height / a.height));
    img.style.transition = "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.7s ease";
    img.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
    img.style.opacity = "0.25";
    setTimeout(() => {
      els.cgLayer.classList.add("hidden");
      els.cgLayer.classList.remove("cg-enter");
      resetNoteCg();
      done();
    }, 720);
  }

  function applyEffects(eff) {
    if (!eff) return;
    const hypIdsBefore = new Set(state.hypotheses.map((h) => h.id));
    if (typeof eff.battery === "number") {
      state.battery = Math.max(0, Math.min(5, state.battery + eff.battery));
    }
    if (typeof eff.favors === "number") {
      state.favors = Math.max(0, state.favors + eff.favors);
    }
    if (typeof eff.tools === "number") {
      state.tools = Math.max(0, Math.min(100, state.tools + eff.tools));
    }
    if (typeof eff.setTools === "number") {
      state.tools = eff.setTools;
    }
    if (typeof eff.alert === "number") {
      state.alert = Math.max(0, Math.min(3, state.alert + eff.alert));
    }
    if (typeof eff.tension === "number") {
      state.tension = Math.max(0, Math.min(3, state.tension + eff.tension));
    }
    if (eff.unlockGauges && !state.gaugesUnlocked) {
      state.gaugesUnlocked = true;
      playGaugeReveal();
    }
    if (typeof eff.trustColetores === "number") {
      state.trustColetores += eff.trustColetores;
    }
    if (eff.addBag) addBag(eff.addBag);
    if (eff.removeBag) removeBag(eff.removeBag);
    if (eff.setFlag) state.flags[eff.setFlag] = true;
    if (Array.isArray(eff.setFlags)) {
      eff.setFlags.forEach((f) => { state.flags[f] = true; });
    }
    if (eff.incFlag) state.flags[eff.incFlag] = (state.flags[eff.incFlag] || 0) + 1;
    if (eff.decFlag) state.flags[eff.decFlag] = Math.max(0, (state.flags[eff.decFlag] || 0) - 1);
    if (eff.setZoioWaitRandom) {
      state.flags.zoioWait = 1 + Math.floor(Math.random() * 3);
    }
    if (eff.addHyp) upsertHypothesis(eff.addHyp);
    if (eff.addHyp2) upsertHypothesis(eff.addHyp2);
    if (eff.addHyp3) upsertHypothesis(eff.addHyp3);
    if (eff.advanceHyp) upsertHypothesis(eff.advanceHyp);
    if (eff.hypEvidence) addHypEvidence(eff.hypEvidence);
    if (Array.isArray(eff.hypEvidences)) {
      eff.hypEvidences.forEach((ev) => addHypEvidence(ev));
    }
    if (eff.focusHyp) state.focusedHypId = eff.focusHyp;
    const newHyps = state.hypotheses.filter((h) => !hypIdsBefore.has(h.id));
    if (newHyps.length > 0) {
      // Se nasceu alguma hipótese de descoberta, a CG é dela; serviço
      // de ofício sozinho entra quieto (só o pulso, via onNewHypothesis
      // com a de ofício ou direto).
      // Desdobramento: as filhas rivais nascem juntas, no mesmo
      // instante — é UMA CG só, com expressão séria (ela está pesando
      // duas explicações), e a regra de não repetir a expressão
      // anterior continua valendo dentro do playNoteCg.
      const splitChild = newHyps.find((h) => h.rivalGroup);
      const discovery = splitChild || newHyps.find((h) => h.kind !== "oficio");
      if (discovery) onNewHypothesis(discovery, splitChild ? "seria" : undefined);
      else pulseBookIcon();
    }
    if (eff.advancePeriod && state.periodIndex < 2) {
      state.periodIndex += 1;
    }
    if (eff.sleep) {
      state.day += 1;
      state.periodIndex = 0;
      state.battery = 5;
      // Reset daily flags
      delete state.flags.helpedRebitToday;
      delete state.flags.helpedColetoresToday;
      delete state.flags.helpedVarekToday;
      delete state.flags.helpedSulToday;
      delete state.flags.garimpouHoje;
      delete state.flags.respirouCasaHoje;
      delete state.flags.carregouPastaHoje;
      delete state.flags.comeuHoje;
      delete state.flags.entregouPecaHoje;
      delete state.flags.triagemOrinHoje;
      delete state.flags.pegouCogumeloHoje;
      removeBag({ id: "pasta_nutritiva", qty: 99 });
    }
  }

  // Visibility gate: hide choices whose narrative/item/hypothesis prerequisites
  // aren't met yet (prevents spoilers and "Já feito" clutter).
  function isChoiceVisible(req) {
    if (!req) return true;
    if (req.flag && !state.flags[req.flag]) return false;
    if (req.flagNot && state.flags[req.flagNot]) return false;
    if (req.bag && !hasBag(req.bag)) return false;
    if (req.batteryBelow && state.battery >= req.batteryBelow) return false;
    if (req.toolsBelow && state.tools >= req.toolsBelow) return false;
    if (req.hypConfirmed) {
      const h = state.hypotheses.find((x) => x.id === req.hypConfirmed);
      if (!h || h.stage !== "confirmed") return false;
    }
    if (req.hypDiscarded) {
      const h = state.hypotheses.find((x) => x.id === req.hypDiscarded);
      if (!h || h.stage !== "discarded") return false;
    }
    if (req.hypExists && !state.hypotheses.some((x) => x.id === req.hypExists)) return false;
    if (req.hypNotExists && state.hypotheses.some((x) => x.id === req.hypNotExists)) return false;
    if (req.hypNotResolved) {
      const h = state.hypotheses.find((x) => x.id === req.hypNotResolved);
      if (!h || h.stage === "confirmed" || h.stage === "discarded") return false;
    }
    return true;
  }

  // Resource gate: keep visible, disabled with a hint when out of resources.
  function meetsRequires(req) {
    if (!req) return { ok: true };
    if (req.battery && state.battery < req.battery) {
      return { ok: false, reason: "Sem carga social (0/5)" };
    }
    if (req.favors && state.favors < req.favors) {
      return { ok: false, reason: `Precisa ${req.favors} Favor(es)` };
    }
    if (req.tools && state.tools < req.tools) {
      return { ok: false, reason: "Ferramentas gastas · conserte no Rebit" };
    }
    if (req.bagNot && hasBag(req.bagNot)) {
      return {
        ok: false,
        reason: req.bagNot === "tigela_cog" ? "Você já tem uma tigela pro Cog" : "Você já tem esse item na bolsa"
      };
    }
    return { ok: true };
  }

  // Carga Social nos tubos de verdade: o par de tubos nixie em
  // aquarela da folha 37 de elementos de UI (um aceso, um apagado),
  // recortado da arte do Rui. O número continua sendo "quantos tubos
  // acesos" (0–5), sem dígitos — o par casado da folha é justamente
  // os dois estados. Os <img> são reaproveitados entre renders pra
  // troca de estado animar (brilho/opacidade) em vez de piscar seco.
  const NIXIE_ON = "assets/ui/tubo-nixie-aceso.webp";
  const NIXIE_OFF = "assets/ui/tubo-nixie-apagado.webp";

  function renderNixie(container, value, max) {
    if (container.childElementCount !== max) {
      container.innerHTML = "";
      for (let i = 0; i < max; i++) {
        const img = document.createElement("img");
        img.className = "nixie-tube-img";
        img.alt = "";
        img.src = NIXIE_OFF;
        container.appendChild(img);
      }
    }
    Array.from(container.children).forEach((img, i) => {
      const on = i < value;
      const src = on ? NIXIE_ON : NIXIE_OFF;
      if (img.getAttribute("src") !== src) img.src = src;
      img.classList.toggle("on", on);
    });
  }

  // Needle sweep: green on the left, yellow on top, red on the right,
  // empty quarter at the bottom. Position reads even without color.
  function needleAngle(value) {
    return -105 + Math.max(0, Math.min(3, value)) * 70;
  }


  let lastBattery = null;
  let seenHypotheses = 0;

  function renderHud() {
    const period = PERIODS[state.periodIndex];
    const icons = {
      manha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 18h16M6 18a6 6 0 0 1 12 0M12 6V3M5.6 8.6 3.8 6.8M18.4 8.6l1.8-1.8"/></svg>',
      tarde: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/></svg>',
      noite: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/></svg>'
    };
    els.app.className = `period-${period.id}`;
    els.hudDay.textContent = `Dia ${state.day} · ${period.label}`;
    els.hudPeriodIcon.innerHTML = icons[period.id] || icons.tarde;
    const dist = window.KORBIA_WORLD.districts[state.district];
    els.hudPeriod.textContent = dist ? dist.name : state.district;
    const focusedHyp = state.focusedHypId
      ? state.hypotheses.find((x) => x.id === state.focusedHypId && x.stage !== "confirmed" && x.stage !== "discarded")
      : null;
    els.btnBook.title = focusedHyp ? `Livrinho · Seguindo: ${focusedHyp.title}` : "Livrinho, caderno da Resh";
    if (focusedHyp) {
      els.hudFocusPill.innerHTML = `<span class="focus-star">★</span><span class="focus-text">${focusedHyp.title}</span>`;
      els.hudFocusPill.classList.remove("hidden");
      els.hudFocusPill.classList.toggle("exploring", els.stage.classList.contains("exploring"));
    } else {
      els.hudFocusPill.classList.add("hidden");
      els.hudFocusPill.classList.remove("exploring");
    }
    renderNixie(els.hudBattery, state.battery, 5);
    if (lastBattery !== null && lastBattery !== state.battery) {
      els.nixieRack.classList.remove("charge-changed");
      void els.nixieRack.offsetWidth;
      els.nixieRack.classList.add("charge-changed");
      els.gearSet.classList.toggle("burst");
    }
    lastBattery = state.battery;
    els.hudAlertNum.textContent = String(state.alert);
    els.hudAlertNeedle.style.transform = `rotate(${needleAngle(state.alert)}deg)`;
    els.hudTensionNum.textContent = String(state.tension);
    els.hudTensionNeedle.style.transform = `rotate(${needleAngle(state.tension)}deg)`;
    updateGaugeUnlock();
    const gaugesVisible = state.gaugesUnlocked && !gaugeRevealPlaying;
    els.hudAlertGauge.classList.toggle("hidden", !gaugesVisible);
    els.hudTensionGauge.classList.toggle("hidden", !gaugesVisible);
    els.riskGauges.classList.toggle("hidden", !gaugesVisible);

    els.favorsCount.textContent = String(state.favors);
    els.btnPouch.setAttribute("aria-label", `Favores: ${state.favors}. Abrir os inventários`);
    els.btnPouch.title = `Favores: ${state.favors}`;
    els.hypCount.textContent = String(state.hypotheses.length);
    els.bookHypCount.textContent = String(state.hypotheses.length);
    els.bookHypCount.classList.toggle("hidden", state.hypotheses.length === 0);
    els.btnBook.classList.toggle("has-new", state.hypotheses.length > seenHypotheses);
  }

  let typeTimer = null;
  let fullText = "";
  let isTyping = false;
  let typeDoneCallback = null;

  function stopTyping(onDone) {
    if (typeTimer) {
      clearInterval(typeTimer);
      typeTimer = null;
    }
    if (isTyping) {
      isTyping = false;
      els.dialogueText.textContent = fullText;
      els.dialogueText.scrollTop = els.dialogueText.scrollHeight;
      const cb = onDone || typeDoneCallback;
      typeDoneCallback = null;
      if (cb) cb();
    }
  }

  function escHtmlChar(ch) {
    if (ch === "&") return "&amp;";
    if (ch === "<") return "&lt;";
    if (ch === ">") return "&gt;";
    return ch;
  }

  // Digitação com a máscara: cada letra nasce em runa e fica uma
  // janela de RUNE_WINDOW caracteres em runa na frente da onda, na
  // mesma velocidade da digitação; quando a onda passa, o caractere
  // troca pra letra normal no lugar (substituição posição a posição,
  // nunca apagar e redigitar). Sem máscara ou com reduced-motion,
  // cai pro textContent de sempre. Completar a frase (clique) cai no
  // stopTyping, que entrega o texto final já traduzido.
  function renderTyped(upto) {
    if (!runeActive()) {
      els.dialogueText.textContent = fullText.slice(0, upto);
      // Se o texto rola dentro da caixa (tela baixa), a digitação fica no fim.
      els.dialogueText.scrollTop = els.dialogueText.scrollHeight;
      return;
    }
    let html = "";
    for (let i = 0; i < upto; i++) {
      const ch = fullText[i];
      if (i >= upto - RUNE_WINDOW && LETTER_RE.test(ch)) {
        html += `<span class="rune">${maskChar(ch)}</span>`;
      } else {
        html += escHtmlChar(ch);
      }
    }
    els.dialogueText.innerHTML = html;
    els.dialogueText.scrollTop = els.dialogueText.scrollHeight;
  }

  // O clique que ABRE uma cena (escolha, Continuar, hotspot) sobe pelo
  // #stage/#dialogue-box no mesmo evento em que o typeText da cena nova
  // começa — sem guarda, esse mesmo clique completava a digitação
  // recém-nascida na hora, e o efeito só se via no primeiro texto do
  // jogo (aberto pelo botão do título, fora do palco). A guarda cobre
  // a janela do evento atual: o borbulhar é síncrono, então quando um
  // clique de verdade do jogador chega, ela já caiu.
  let typeClickGuard = false;

  function typeText(text, onDone) {
    if (typeTimer) clearInterval(typeTimer);
    // Pagina ANTES de digitar: a medição deixa o texto da última página
    // candidata no elemento, então o estado se monta do zero abaixo.
    const pages = paginateText(text);
    pageState = null;
    const finishAll = () => { if (onDone) onDone(); };
    if (pages.length > 1) {
      pageState = { pages, idx: 0, finalCb: finishAll, sceneContinue: els.btnContinue.onclick };
    }
    const typePage = (pageText, isLast) => {
      fullText = pageText;
      const pageDone = () => {
        if (!isLast && pageState) {
          // Página intermediária: o Continuar vira "próxima página".
          els.btnContinue.onclick = () => {
            pageState.idx += 1;
            const p = pageState.pages[pageState.idx];
            els.btnContinue.classList.add("hidden");
            typePage(p, pageState.idx >= pageState.pages.length - 1);
          };
          els.btnContinue.classList.remove("hidden");
        } else {
          if (pageState) {
            els.btnContinue.onclick = pageState.sceneContinue;
            pageState = null;
          }
          finishAll();
        }
      };
      typeDoneCallback = pageDone;
      // Reduced-motion: sem digitação — a página inteira aparece direto.
      if (reducedMotion()) {
        isTyping = false;
        els.dialogueText.textContent = pageText;
        const cb = typeDoneCallback;
        typeDoneCallback = null;
        if (cb) cb();
        return;
      }
      isTyping = true;
      els.dialogueText.textContent = "";
      typeClickGuard = true;
      setTimeout(() => { typeClickGuard = false; }, 0);
      let idx = 0;
      // Metade da velocidade antiga (era 2 letras a cada 18ms): a
      // digitação agora corre o jogo inteiro, então ela respira.
      typeTimer = setInterval(() => {
        idx += 2;
        if (idx >= fullText.length) {
          stopTyping(pageDone);
        } else {
          renderTyped(idx);
        }
      }, 36);
    };
    typePage(pages[0], pages.length <= 1);
  }

  // Paginação automática (pedido do Rui, 02/jan/2027): se a fala não cabe
  // na caixa, ela se parte em páginas na fronteira das frases — a caixa
  // nunca cresce, nada rola por dentro e nenhuma linha fica cortada no
  // meio. O Continuar vira "próxima página" até a última, quando devolve
  // o fluxo normal da cena (escolhas ou avanço). A medição usa o próprio
  // #dialogue-text já montado pra cena: síncrona, sem pintura no meio.
  let pageState = null;

  function textFits(t) {
    els.dialogueText.textContent = t;
    return els.dialogueText.scrollHeight <= els.dialogueText.clientHeight + 1;
  }

  function splitLongChunk(chunk, pages) {
    // Uma frase maior que a caixa inteira: parte por palavras (e, no
    // limite, por caracteres) até caber.
    let cur = "";
    const push = () => { if (cur.trim()) pages.push(cur.trim()); cur = ""; };
    for (const word of chunk.split(/\s+/).filter(Boolean)) {
      const cand = cur ? cur + " " + word : word;
      if (textFits(cand)) { cur = cand; continue; }
      push();
      if (textFits(word)) { cur = word; continue; }
      let w = "";
      for (const ch of word) {
        if (textFits(w + ch)) { w += ch; continue; }
        if (w) pages.push(w);
        w = ch;
      }
      cur = w;
    }
    push();
  }

  function paginateText(text) {
    // Mede com o Continuar visível: é o estado do fim de cada página, e
    // o botão fora do layout (display:none) deixaria a área de texto
    // maior na medição do que na exibição — a página "que cabia" rolava.
    const contWasHidden = els.btnContinue.classList.contains("hidden");
    if (contWasHidden) els.btnContinue.classList.remove("hidden");
    const pages = paginateMeasured(text);
    if (contWasHidden) els.btnContinue.classList.add("hidden");
    return pages;
  }

  function paginateMeasured(text) {
    if (textFits(text)) return [text];
    const sentences = text.match(/[^.!?…]+(?:[.!?…]+["»')\]]*)?\s*|.+$/g) || [text];
    const pages = [];
    let cur = "";
    for (const s of sentences) {
      const cand = cur + s;
      if (textFits(cand)) { cur = cand; continue; }
      if (cur.trim()) { pages.push(cur.trim()); cur = ""; }
      if (textFits(s)) { cur = s; continue; }
      splitLongChunk(s.trim(), pages);
    }
    if (cur.trim()) pages.push(cur.trim());
    return pages.length ? pages : [text];
  }

  // Clique em qualquer parte da caixa de diálogo ou do palco durante a
  // digitação: completa a frase na hora, sem avançar. O avanço continua
  // sendo pelo Continuar/escolhas, depois do texto completo. O clique
  // que iniciou a cena atual não conta (ver typeClickGuard acima).
  const completeTypingOnClick = () => {
    if (typeClickGuard) return;
    if (isTyping) stopTyping();
  };
  els.dialogueBox.addEventListener("click", completeTypingOnClick);
  els.stage.addEventListener("click", completeTypingOnClick);

  // Ambient Canvas 2D Particles (dust motes / steam / spores)
  function initParticles() {
    const canvas = document.getElementById("fx-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const motes = Array.from({ length: 38 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1.2 + Math.random() * 2.2,
      vx: -0.15 + Math.random() * 0.3,
      vy: -0.25 - Math.random() * 0.35,
      alpha: 0.25 + Math.random() * 0.45
    }));

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isNight = state.periodIndex === 2;
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -10) { m.y = canvas.height + 10; m.x = Math.random() * canvas.width; }
        if (m.x < -10) m.x = canvas.width + 10;
        if (m.x > canvas.width + 10) m.x = -10;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = isNight
          ? `rgba(140, 235, 255, ${m.alpha})`
          : `rgba(255, 232, 175, ${m.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  let bgRequestId = 0;
  let activePortraitKey = null;
  let portraitExitTimer = null;
  let isTransitioning = false;

  function setSceneBg(src) {
    if (!src) return;
    if (els.sceneBg.getAttribute("src") === src && els.sceneBg.style.opacity !== "0") return;
    const reqId = ++bgRequestId;
    els.sceneBg.style.opacity = "0";
    const preload = new Image();
    const swap = () => {
      if (reqId !== bgRequestId) return;
      els.sceneBg.src = src;
      requestAnimationFrame(() => {
        if (reqId === bgRequestId) els.sceneBg.style.opacity = "1";
      });
    };
    preload.onload = swap;
    preload.onerror = swap;
    preload.src = src;
    if (preload.complete) setTimeout(swap, 140);
  }

  function runSleepTransition(nextSceneId) {
    if (isTransitioning) return;
    isTransitioning = true;
    stopTyping();
    els.sleepCurtainText.textContent = `Dia ${state.day + 1} · Manhã`;
    els.sleepCurtain.classList.add("active");
    setTimeout(() => {
      applyEffects({ sleep: true });
      activePortraitKey = null;
      startScene(nextSceneId);
    }, 950);
    setTimeout(() => {
      els.sleepCurtain.classList.remove("active");
    }, 1150);
    setTimeout(() => {
      isTransitioning = false;
    }, 2100);
  }

  function renderNightLights(lights, { alwaysLit = false, isInterior = false } = {}) {
    els.nightLights.classList.remove("hidden");
    els.nightLights.innerHTML = "";
    els.nightLights.classList.toggle("always-lit", alwaysLit);
    els.nightLights.classList.toggle("interior-lights", isInterior);
    (lights || []).forEach((pt, idx) => {
      const glow = document.createElement("div");
      glow.className = "light-glow";
      const r = pt.r || 8;
      const sizePct = isInterior
        ? Math.max(2.2, Math.min(18, r * 0.48))
        : Math.max(2.4, r * 0.72);
      const intensity = isInterior
        ? Math.max(0.22, Math.min(0.62, 0.18 + (r / 28) * 0.44))
        : Math.max(0.35, Math.min(1, 0.28 + (r / 14) * 0.72));
      glow.style.width = `${sizePct}%`;
      glow.style.left = `${pt.x}%`;
      glow.style.top = `${pt.y}%`;
      glow.style.setProperty("--light-alpha", intensity.toFixed(2));
      glow.style.transitionDelay = `${((idx % 8) * 0.08).toFixed(2)}s`;
      glow.style.animationDelay = `${((idx * 0.43) % 2.4).toFixed(2)}s`;
      els.nightLights.appendChild(glow);
    });
  }

  function renderRoomProps(bgSrc) {
    els.roomProps.classList.remove("hidden");
    els.roomProps.innerHTML = "";
    const props = (window.KORBIA_WORLD.roomProps && window.KORBIA_WORLD.roomProps[bgSrc]) || [];
    const anchors = (window.KORBIA_WORLD.roomPropAnchors && window.KORBIA_WORLD.roomPropAnchors[bgSrc]) || {};
    const extraGlows = [];
    props.forEach((p) => {
      if (!hasBag(p.id)) return;
      const pos = (p.anchor && anchors[p.anchor]) || p;
      const img = document.createElement("img");
      img.className = "room-prop";
      img.src = p.src;
      img.alt = p.name || p.id;
      img.style.left = `${pos.x}%`;
      img.style.top = `${pos.y}%`;
      img.style.height = `${pos.h}%`;
      els.roomProps.appendChild(img);
      if (p.nightGlow) extraGlows.push(p.nightGlow);
    });
    return extraGlows;
  }

  function renderDistrict(districtId) {
    // O marcador "estou aqui" do mapa aponta pro último distrito
    // de verdade onde ela estava (o mapa em si não é um lugar).
    if (districtId === "mapa" && state.district && state.district !== "mapa") {
      lastRealDistrict = state.district;
    }
    state.interior = null;
    renderExploration(window.KORBIA_WORLD.districts[districtId], districtId, false);
    maybeAutomatoEncounter(lastLocationKey, `distrito:${districtId}`, districtId);
    lastLocationKey = `distrito:${districtId}`;
  }

  // Encontros com Automáticos no dia a dia: é assim que o jogo os
  // apresenta, andando pela cidade, sem parágrafo expositivo. Ao entrar
  // ou sair de algum lugar (troca de distrito, entrada ou saída de
  // interior), às vezes um deles para na frente dela: o cristal do
  // peito amplia o brilho, as engrenagens aceleram (ela sabe que ele
  // está analisando ela) e então ele segue o caminho dele, retirando
  // ela gentilmente do caminho. Automático não tem falas; os beats são
  // do Narrador com o retrato dele, e quem fala e reage é a Resh.
  // Frequência (regra do Rui): base de 1 encontro a cada 2 dias, e ela
  // sobe junto com o Alerta dela (o "Alerta dos Autômatos" da HUD):
  //   Alerta 0 → no máx. 1 por janela de 2 dias · chance 25%/transição
  //   Alerta 1 → no máx. 1 por dia              · chance 30%/transição
  //   Alerta 2 → no máx. 2 por dia              · chance 35%/transição
  //   Alerta 3 → no máx. 3 por dia              · chance 40%/transição
  // Travas: nunca em transições seguidas, nunca a mesma variante duas
  // vezes seguidas, nunca no mapa (o encontro é ao CHEGAR no lugar),
  // nunca no meio de cena (só dispara na exploração; fim de conversa
  // volta pro mesmo lugar e o guarda de chave igual barra). A contagem
  // mora em state.flags, então sobrevive ao save.
  const AUTOMATO_BUDGET = [
    { maxPerDay: 1, minGapDays: 2, chance: 0.25 },
    { maxPerDay: 1, minGapDays: 0, chance: 0.30 },
    { maxPerDay: 2, minGapDays: 0, chance: 0.35 },
    { maxPerDay: 3, minGapDays: 0, chance: 0.40 }
  ];
  const AUTOMATO_VARIANTS = [
    "encontro_automato_passarela",
    "encontro_automato_casco",
    "encontro_automato_carga"
  ];
  let lastLocationKey = null;
  let lastRealDistrict = "sul";
  let transitionsSinceEncounter = 99;

  function automatoBudget() {
    return AUTOMATO_BUDGET[Math.max(0, Math.min(3, state.alert))];
  }

  function automatoEncountersToday() {
    return state.flags.automatoDia === state.day ? (state.flags.automatoHoje || 0) : 0;
  }

  function maybeAutomatoEncounter(prevKey, nextKey, nextDistrict) {
    if (!prevKey || prevKey === nextKey) return;
    // Trava da abertura: encontro só depois que a exploração livre
    // começa, ou seja, depois da intro_2 do Torno (que marca a flag
    // openingDone e entrega as hipóteses de ofício). O fluxo novo
    // inteiro (casa, viagem de câmera, oficina) fica antes desse marco.
    // A checagem pela hipótese cobre saves antigos que já passaram da
    // intro_2 sem a flag existir.
    const openingFinished = state.flags.openingDone
      || state.hypotheses.some((h) => h.id === "hyp_cilindro_sul");
    if (!openingFinished) return;
    // A primeira transição elegível depois da abertura só arma o
    // contador: nada de encontro logo na primeira andada livre.
    if (!state.flags.automatoArmed) {
      state.flags.automatoArmed = true;
      transitionsSinceEncounter = 0;
      return;
    }
    transitionsSinceEncounter += 1;
    if (nextDistrict === "mapa") return;
    if (transitionsSinceEncounter < 2) return;
    const budget = automatoBudget();
    if (automatoEncountersToday() >= budget.maxPerDay) return;
    if (budget.minGapDays > 0
        && state.flags.automatoUltimoDia
        && state.day - state.flags.automatoUltimoDia < budget.minGapDays) return;
    if (Math.random() >= budget.chance) return;
    state.flags.automatoDia = state.day;
    state.flags.automatoHoje = automatoEncountersToday() + 1;
    state.flags.automatoUltimoDia = state.day;
    transitionsSinceEncounter = 0;
    let idx = Math.floor(Math.random() * AUTOMATO_VARIANTS.length);
    if (AUTOMATO_VARIANTS.length > 1 && idx === state.flags.automatoUltimaVariante) {
      idx = (idx + 1) % AUTOMATO_VARIANTS.length;
    }
    state.flags.automatoUltimaVariante = idx;
    startScene(AUTOMATO_VARIANTS[idx]);
  }

  function renderInterior(interiorId, opts) {
    const interior = window.KORBIA_WORLD.interiors && window.KORBIA_WORLD.interiors[interiorId];
    if (!interior) {
      renderDistrict(state.district);
      return;
    }
    state.interior = interiorId;
    state.district = interior.district;
    renderExploration({
      name: interior.name,
      bg: interior.bg,
      lights: (window.KORBIA_WORLD.interiorLights && window.KORBIA_WORLD.interiorLights[interior.bg]) || [],
      hotspots: interior.hotspots
    }, null, true);
    // Manhã da abertura: o quarto se apresenta com a missão do beat,
    // não com a frase genérica de exploração.
    if (state.flags.opening && interiorId === "casa_resh") {
      els.dialogueText.textContent = "Me ajeitar, pegar o que eu precisar e sair. A oficina do Sr. Torno fica lá no Leste.";
      // É fala dela na caixa, fora de cena: entra na folha como as outras.
      logSceneLine("Reshardy", els.dialogueText.textContent);
      // Pré-carrega a arte do mapa: a viagem de câmera da saída abre
      // a camada por cima dela, sem esperar a imagem chegar.
      const preTrip = new Image();
      preTrip.src = window.KORBIA_WORLD.districts.mapa.bg;
    }
    // Lugar com dono não é lugar fantasma (regra do Rui): entrar num
    // interior com personagem residente já começa o papo com ele — a
    // cena-hub (entryScene nos dados) roteia pra intro na primeira
    // visita e pro menu normal nas seguintes. O quarto da Resh não
    // tem entryScene: continua abrindo como área clicável. O retorno
    // de fim de cena (fromReturn) NÃO recomeça o papo — é ele que
    // devolve a Resh pra tela do lugar quando a conversa acaba. Com
    // auto-início, o encontro com Automático não dispara por cima:
    // ele espera a próxima transição de verdade.
    if (interior.entryScene && !(opts && opts.fromReturn)) {
      lastLocationKey = `interior:${interiorId}`;
      startScene(interior.entryScene);
      return;
    }
    maybeAutomatoEncounter(lastLocationKey, `interior:${interiorId}`, interior.district);
    lastLocationKey = `interior:${interiorId}`;
  }

  // Viagem de câmera da abertura (decisão do Rui): ao sair da casa dela
  // na manhã do dia 1, o mapa cartográfico abre aproximado na casa
  // (Sul), abre pro mapa inteiro, viaja e aproxima na oficina (Leste),
  // e o fade entrega a cena do Torno já dentro da oficina. É
  // cinematográfico: câmera sobre a arte do mapa, sem sprite dela
  // andando. Clicar pula direto pro destino; com redução de movimento
  // é corte seco. Acontece só nesta abertura (flag "opening") e não
  // passa por renderDistrict/renderInterior, então nenhum encontro
  // com Automático pode disparar no caminho.
  let openingTripTimers = [];
  let openingTripActive = false;

  function startOpeningTrip() {
    if (openingTripActive) return;
    if (reducedMotion() || !els.tripLayer) { finishOpeningTrip(); return; }
    openingTripActive = true;
    const sulPt = { x: 39, y: 76 };
    const lestePt = { x: 75, y: 39 };
    const zoomAt = (p, s) => `translate(${50 - p.x * s}%, ${50 - p.y * s}%) scale(${s})`;
    els.tripMap.src = window.KORBIA_WORLD.districts.mapa.bg;
    els.tripRing.style.left = `${sulPt.x}%`;
    els.tripRing.style.top = `${sulPt.y}%`;
    els.tripRing.style.opacity = "1";
    els.tripFrame.style.transition = "none";
    els.tripFrame.style.transform = zoomAt(sulPt, 2.6);
    els.tripLayer.classList.remove("hidden", "trip-fade");
    els.stage.classList.add("tripping");
    els.hotspotsLayer.innerHTML = "";
    void els.tripFrame.offsetWidth;
    const step = (ms, fn) => openingTripTimers.push(setTimeout(fn, ms));
    const ease = "transform 1.5s cubic-bezier(0.45, 0, 0.2, 1)";
    step(1150, () => {
      els.tripFrame.style.transition = ease;
      els.tripFrame.style.transform = zoomAt({ x: 50, y: 50 }, 1);
    });
    step(3350, () => {
      els.tripFrame.style.transition = "transform 1.7s cubic-bezier(0.45, 0, 0.2, 1)";
      els.tripFrame.style.transform = zoomAt(lestePt, 2.6);
      els.tripRing.style.opacity = "0";
    });
    step(5650, finishOpeningTrip);
  }

  let openingTripFinishing = false;

  function finishOpeningTrip() {
    if (openingTripFinishing) return;
    openingTripFinishing = true;
    openingTripTimers.forEach((t) => clearTimeout(t));
    openingTripTimers = [];
    openingTripActive = false;
    delete state.flags.opening;
    state.interior = "torno";
    state.district = "leste";
    lastLocationKey = "interior:torno";
    lastRealDistrict = "leste";
    // A cena do Torno só começa DEPOIS que a camada da viagem some
    // por completo: antes ela renderizava (e digitava) embaixo do
    // fade de 560ms do mapa, e o jogador via a oficina nascer
    // borrada através da viagem fechando — um flash ilegível antes
    // do Torno entrar. Agora a viagem fecha, e aí a cena entra limpa.
    const arrive = () => {
      openingTripFinishing = false;
      startScene("intro_2");
    };
    if (els.tripLayer && !els.tripLayer.classList.contains("hidden")) {
      els.tripLayer.classList.add("trip-fade");
      setTimeout(() => {
        els.tripLayer.classList.add("hidden");
        els.tripLayer.classList.remove("trip-fade");
        els.stage.classList.remove("tripping");
        arrive();
      }, 560);
    } else {
      if (els.stage) els.stage.classList.remove("tripping");
      arrive();
    }
  }

  if (els.tripLayer) {
    els.tripLayer.addEventListener("click", () => {
      if (openingTripActive) finishOpeningTrip();
    });
  }

  // HUD da Resh em cena de diálogo (decisão do Rui): Carga Social,
  // saquinho e livrinho NÃO recolhem junto da caixa — em cena eles ficam
  // fixos nas bordas da tela, nas mesmas posições da exploração. Como a
  // caixa tem transform (e transform em ancestral vira a referência do
  // position:fixed dos filhos), em cena os três elementos são
  // reparentados pro #stage com a classe hud-pinned; na exploração
  // voltam pros lugares de origem dentro da caixa.
  const hudHome = { nixie: null, pouch: null, book: null, log: null };
  function pinHudToStage() {
    if (!hudHome.nixie) {
      hudHome.nixie = els.nixieRack.parentElement;
      hudHome.pouch = els.btnPouch.parentElement;
      hudHome.book = els.btnBook.parentElement;
      hudHome.log = els.btnLog.parentElement;
    }
    for (const el of [els.nixieRack, els.btnPouch, els.btnBook, els.btnLog]) {
      el.classList.add("hud-pinned");
      if (el.parentElement !== els.stage) els.stage.appendChild(el);
    }
  }
  function restoreHudToBox() {
    if (!hudHome.nixie) return;
    els.nixieRack.classList.remove("hud-pinned");
    els.btnPouch.classList.remove("hud-pinned");
    els.btnBook.classList.remove("hud-pinned");
    els.btnLog.classList.remove("hud-pinned");
    if (els.nixieRack.parentElement !== hudHome.nixie) hudHome.nixie.appendChild(els.nixieRack);
    if (els.btnPouch.parentElement !== hudHome.pouch) hudHome.pouch.appendChild(els.btnPouch);
    if (els.btnBook.parentElement !== hudHome.book) hudHome.book.appendChild(els.btnBook);
    if (els.btnLog.parentElement !== hudHome.log) hudHome.log.appendChild(els.btnLog);
  }

  function renderExploration(dist, districtId, isInteriorPlace) {
    stopTyping();
    logReplayGuard = false;
    if (!isInteriorPlace) state.district = districtId;
    state.currentScene = null;
    setSceneBg(dist.bg);

    els.roomProps.innerHTML = "";
    if (isInteriorPlace) renderRoomProps(dist.bg);
    renderNightLights(dist.lights, { alwaysLit: districtId === "estrelas", isInterior: Boolean(isInteriorPlace) });

    // Interactive SVG glow/steam zones (name appears only on hover) + rectangular nav button
    els.hotspotsLayer.innerHTML = "";
    els.hotspotsLayer.classList.remove("reveal-zones");
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "zones-svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    const defs = document.createElementNS(svgNS, "defs");
    const filter = document.createElementNS(svgNS, "filter");
    filter.setAttribute("id", "zone-glow");
    filter.setAttribute("x", "-10%");
    filter.setAttribute("y", "-10%");
    filter.setAttribute("width", "120%");
    filter.setAttribute("height", "120%");
    const blur = document.createElementNS(svgNS, "feGaussianBlur");
    blur.setAttribute("stdDeviation", "1.4");
    filter.appendChild(blur);
    defs.appendChild(filter);
    svg.appendChild(defs);
    els.hotspotsLayer.appendChild(svg);

    const tooltip = document.createElement("div");
    tooltip.id = "zone-tooltip";
    els.hotspotsLayer.appendChild(tooltip);

    const triggerHotspot = (hs) => {
      // Manhã da abertura, dentro da casa dela: sair de casa não é um
      // goto comum, é o começo da viagem de câmera até a oficina; e a
      // cama não dorme o dia, ela recusa e segue o beat.
      if (state.flags.opening && state.interior === "casa_resh") {
        if (hs.action.type === "goto") { startOpeningTrip(); return; }
        if (hs.action.type === "scene" && hs.action.sceneId === "dormir_casa") {
          startScene("casa_manha_cama");
          return;
        }
      }
      if (hs.action.type === "goto") renderDistrict(hs.action.district);
      else if (hs.action.type === "interior") renderInterior(hs.action.interior);
      else if (hs.action.type === "scene") startScene(hs.action.sceneId);
    };

    dist.hotspots.forEach((hs) => {
      if (hs.onlyNight && state.periodIndex !== 2) return;
      if (hs.nav) {
        const navBtn = document.createElement("button");
        navBtn.className = "hotspot-nav";
        navBtn.textContent = (state.flags.opening && state.interior === "casa_resh" && hs.action.type === "goto")
          ? "Sair de casa · ir à oficina do Sr. Torno ▸"
          : hs.label;
        navBtn.addEventListener("click", () => triggerHotspot(hs));
        els.hotspotsLayer.appendChild(navBtn);
        return;
      }

      if (hs.poly) {
        const g = document.createElementNS(svgNS, "g");
        g.setAttribute("class", "zone-hit" + (hs.kind === "sleep" ? " zone-sleep" : ""));
        g.setAttribute("role", "button");
        g.setAttribute("tabindex", "0");
        g.setAttribute("aria-label", hs.label);
        g.setAttribute("data-label", hs.label);

        const aura = document.createElementNS(svgNS, "polygon");
        aura.setAttribute("class", "zone-aura");
        aura.setAttribute("points", hs.poly);
        aura.setAttribute("filter", "url(#zone-glow)");

        const shape = document.createElementNS(svgNS, "polygon");
        shape.setAttribute("class", "zone-shape");
        shape.setAttribute("points", hs.poly);

        g.appendChild(aura);
        g.appendChild(shape);
        svg.appendChild(g);

        const marker = document.createElement("div");
        marker.className = "zone-marker" + (hs.kind === "sleep" ? " is-sleep" : "");
        marker.style.left = `${hs.x}%`;
        marker.style.top = `${hs.y}%`;
        marker.innerHTML =
          `<span class="zone-halo"></span>` +
          `<span class="zone-beacon"></span>` +
          `<span class="zone-steam" style="--sx:-10px"></span>` +
          `<span class="zone-steam s2" style="--sx:14px"></span>` +
          `<span class="zone-steam s3" style="--sx:-3px"></span>` +
          `<span class="zone-spark" style="--ox:-28px;--sx:-42px"></span>` +
          `<span class="zone-spark sp2" style="--ox:24px;--sx:36px"></span>` +
          `<span class="zone-spark sp3" style="--ox:-8px;--sx:10px"></span>` +
          `<span class="zone-spark sp4" style="--ox:34px;--sx:18px"></span>`;
        els.hotspotsLayer.appendChild(marker);

        let maskImg = null;
        if (hs.mask) {
          maskImg = document.createElement("img");
          maskImg.className = "zone-mask-img";
          maskImg.src = hs.mask;
          maskImg.alt = "";
          els.hotspotsLayer.appendChild(maskImg);
        }

        const showHover = () => {
          marker.classList.add("is-hovered");
          if (maskImg) maskImg.classList.add("is-hovered");
          tooltip.textContent = hs.label;
          tooltip.style.left = `${hs.x}%`;
          tooltip.style.top = `${Math.max(18, hs.y - 6)}%`;
          tooltip.className = "visible" + (hs.kind === "sleep" ? " is-sleep" : "");
        };
        const hideHover = () => {
          marker.classList.remove("is-hovered");
          if (maskImg) maskImg.classList.remove("is-hovered");
          tooltip.className = "";
        };

        g.addEventListener("mouseenter", showHover);
        g.addEventListener("mouseleave", hideHover);
        g.addEventListener("focus", showHover);
        g.addEventListener("blur", hideHover);
        g.addEventListener("click", () => {
          hideHover();
          triggerHotspot(hs);
        });
        g.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            hideHover();
            triggerHotspot(hs);
          }
        });
      }
    });

    // Marcador "estou aqui": peça do mapa, não da HUD. Um token
    // redondo com o rostinho dela sobre o distrito onde ela está, com
    // um brilho leve, no lugar das coordenadas que o mapa já usa pros
    // distritos. Passarela das Estrelas não está no mapa grande, então
    // lá o marcador simplesmente não aparece.
    if (districtId === "mapa") {
      const here = dist.hotspots.find((h) => h.action && h.action.district === lastRealDistrict);
      if (here) {
        const marker = document.createElement("div");
        marker.className = "you-are-here";
        marker.style.left = `${here.x}%`;
        marker.style.top = `${here.y}%`;
        marker.innerHTML =
          `<span class="yah-token"><img src="${window.KORBIA_WORLD.portraits.resh}" alt="" /></span>` +
          `<span class="yah-label">estou aqui</span>`;
        els.hotspotsLayer.appendChild(marker);
      }
    }

    // Hide CG & fade portrait out smoothly; stage enters exploration mode
    els.cgLayer.classList.add("hidden");
    els.cgLayer.classList.remove("cg-stare", "cg-insert", "cg-prop", "cg-enter");
    activePortraitKey = null;
    if (!els.portraitLayer.classList.contains("hidden")) {
      els.portraitLayer.classList.add("portrait-exit");
      if (portraitExitTimer) clearTimeout(portraitExitTimer);
      portraitExitTimer = setTimeout(() => {
        els.portraitLayer.classList.add("hidden");
        els.portraitLayer.classList.remove("portrait-exit");
      }, 260);
    }
    els.dialogueBox.classList.remove("box-enter");
    els.stage.classList.add("exploring");
    els.dialogueBox.classList.add("console-only");
    els.dialogueBox.classList.remove("speaker-narrador");
    els.stage.classList.remove("narration-mode");
    restoreHudToBox();
    // No mapa cartográfico some a UX da Resh (placa de local, Carga Social,
    // gauges, saquinho e livrinho): o mapa é o ambiente, não o console dela.
    // Cenas (inclusive a narração de abertura sobre a arte de Korbia) nunca
    // passam por aqui, então o texto roda inteiro antes do mapa limpar.
    els.dialogueBox.classList.toggle("map-mode", districtId === "mapa");
    els.speakerTag.textContent = dist.name;
    els.dialogueText.textContent = districtId === "mapa"
      ? "Escolha um distrito no mapa para viajar até lá."
      : "Toque num lugar da arte para ir até lá.";
    els.dialogueText.onclick = null;
    els.choicesList.innerHTML = "";
    els.btnContinue.classList.add("hidden");
    renderHud();
  }

  // Backlog (folha solta): registro corrido de tudo que foi dito, na
  // ordem em que apareceu — falas com o nome de quem falou, narração
  // sem dono, e a escolha FEITA como linha de decisão ("▸ Decidi: ...");
  // opção não escolhida nunca aconteceu e não entra. Quando o contexto
  // muda (dia, período ou lugar), um separador manuscrito abre o trecho
  // novo. O registro vive no estado e viaja no save (campo "log" de
  // reshardy_vn_save_v1); save antigo sem o campo começa com a folha
  // vazia. Só leitura: nada aqui volta à cena (veto do Rui).
  function logPlace() {
    if (state.interior) {
      const it = window.KORBIA_WORLD.interiors && window.KORBIA_WORLD.interiors[state.interior];
      if (it) return { key: `int:${state.interior}`, name: it.name };
    }
    const d = window.KORBIA_WORLD.districts[state.district];
    return { key: `dist:${state.district}`, name: d ? d.name : "Korbia" };
  }
  function pushLog(entry) {
    if (!Array.isArray(state.log)) state.log = [];
    const place = logPlace();
    const ctx = `${state.day}|${state.periodIndex}|${place.key}`;
    const last = state.log[state.log.length - 1];
    if (!last || last.ctx !== ctx) {
      const per = PERIODS[state.periodIndex] || PERIODS[0];
      state.log.push({ t: "sep", ctx, text: `Dia ${state.day} · ${per.label} — ${place.name}` });
    }
    entry.ctx = ctx;
    state.log.push(entry);
  }
  // Carregar um save reexibe a cena atual (startScene de novo): sem a
  // guarda, a fala dela entraria duplicada na folha. A guarda cobre uma
  // única exibição — a do replay do load — e cai em qualquer navegação.
  let logReplayGuard = false;
  function logSceneLine(speaker, text) {
    if (logReplayGuard) { logReplayGuard = false; return; }
    if (!text) return;
    const isNarration = speaker === "Narrador" || speaker === "Korbia";
    pushLog({ t: "line", who: isNarration ? null : speaker, text: String(text) });
  }
  function logChoice(label) {
    if (!label) return;
    pushLog({ t: "choice", text: String(label) });
  }

  function startScene(sceneId) {
    if (!sceneId) {
      // Fim de interação: se a Resh está dentro de um lugar, volta pra tela
      // do lugar (interior), não pra rua. Sair do lugar é pelo hotspot de
      // saída do interior. O fromReturn impede o auto-início do papo do
      // dono disparar de novo no mesmo instante (ver renderInterior).
      if (state.interior) renderInterior(state.interior, { fromReturn: true });
      else renderDistrict(state.district);
      return;
    }
    const scene = window.KORBIA_SCENES[sceneId];
    if (!scene) return;
    state.currentScene = sceneId;

    const wasExploring = els.stage.classList.contains("exploring");
    if (portraitExitTimer) {
      clearTimeout(portraitExitTimer);
      portraitExitTimer = null;
    }

    const prevDistrict = state.district;
    if (scene.district) {
      state.district = scene.district;
    }
    const targetBg = scene.bg || (window.KORBIA_WORLD.districts[state.district] && window.KORBIA_WORLD.districts[state.district].bg);
    if (targetBg) {
      setSceneBg(targetBg);
    }
    if (scene.effects) applyEffects(scene.effects);

    const isCardCg = scene.cg && (scene.cgEffect === "insert" || scene.cgEffect === "prop");
    if (scene.cg && !isCardCg) {
      els.nightLights.classList.add("hidden");
      els.roomProps.classList.add("hidden");
    } else if (scene.bg) {
      const propGlows = renderRoomProps(scene.bg);
      const intLights = (window.KORBIA_WORLD.interiorLights && window.KORBIA_WORLD.interiorLights[scene.bg]) || [];
      renderNightLights([...intLights, ...propGlows], { alwaysLit: false, isInterior: true });
    } else {
      els.roomProps.innerHTML = "";
      if (scene.district !== prevDistrict || els.nightLights.classList.contains("interior-lights")) {
        const d = window.KORBIA_WORLD.districts[state.district];
        renderNightLights(d ? d.lights : [], { alwaysLit: state.district === "estrelas", isInterior: false });
      } else {
        els.nightLights.classList.remove("hidden");
      }
    }

    els.hotspotsLayer.innerHTML = "";
    if (scene.cg) {
      const wasHidden = els.cgLayer.classList.contains("hidden");
      els.cgImg.src = scene.cg;
      els.cgLayer.classList.remove("hidden");
      els.cgLayer.classList.toggle("cg-stare", scene.cgEffect === "stare");
      els.cgLayer.classList.toggle("cg-insert", scene.cgEffect === "insert");
      els.cgLayer.classList.toggle("cg-prop", scene.cgEffect === "prop");
      if (wasHidden) {
        els.cgLayer.classList.remove("cg-enter");
        void els.cgLayer.offsetWidth;
        els.cgLayer.classList.add("cg-enter");
      }
      activePortraitKey = null;
      els.portraitLayer.className = "hidden";
    } else {
      els.cgLayer.classList.add("hidden");
      els.cgLayer.classList.remove("cg-stare", "cg-insert", "cg-prop", "cg-enter");
      const portraitSrc = scene.portrait && window.KORBIA_WORLD.portraits[scene.portrait];
      if (portraitSrc) {
        const pos = scene.pos || "center";
        const facing = (window.KORBIA_WORLD.portraitFacing && window.KORBIA_WORLD.portraitFacing[scene.portrait]) || "front";
        const shouldFlip = typeof scene.flip === "boolean"
          ? scene.flip
          : (pos === "right" && facing === "right") || (pos === "left" && facing === "left");
        // Monólogo (solo: true nos dados da cena): pensamento pede rosto,
        // não torso. Havendo arte de rosto dedicada pra esse retrato
        // (portraitFaceAsset no world.js), ela entra no lugar do sprite
        // de torso; o zoom/origem CSS vêm de portraitFace no world.js.
        const faceFrame = scene.solo
          ? (window.KORBIA_WORLD.portraitFace && window.KORBIA_WORLD.portraitFace[scene.portrait])
          : null;
        const faceAsset = faceFrame
          ? (window.KORBIA_WORLD.portraitFaceAsset && window.KORBIA_WORLD.portraitFaceAsset[scene.portrait])
          : null;
        const nextKey = `${scene.portrait}|${pos}|${shouldFlip}|${faceFrame ? "face" : "torso"}`;
        els.portraitImg.src = faceAsset || portraitSrc;
        els.portraitImg.classList.toggle("flipped", shouldFlip);
        if (nextKey !== activePortraitKey || els.portraitLayer.classList.contains("hidden")) {
          activePortraitKey = nextKey;
          els.portraitLayer.className = `pos-${pos} sprite-enter`;
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              els.portraitLayer.classList.remove("sprite-enter");
            });
          });
        } else {
          els.portraitLayer.className = `pos-${pos}`;
        }
        els.portraitLayer.classList.toggle("crystal-pulse", Boolean(scene.crystalPulse));
        els.portraitLayer.classList.toggle("solo-face", Boolean(faceFrame));
        if (faceFrame) {
          els.portraitImg.style.setProperty("--face-scale", faceFrame.scale);
          els.portraitImg.style.setProperty("--face-x", `${faceFrame.x}%`);
          els.portraitImg.style.setProperty("--face-y", `${faceFrame.y}%`);
        }
      } else {
        activePortraitKey = null;
        els.portraitLayer.className = "hidden";
      }
    }

    els.stage.classList.remove("exploring");
    els.dialogueBox.classList.remove("console-only");
    els.dialogueBox.classList.remove("map-mode");
    pinHudToStage();
    if (wasExploring) {
      els.dialogueBox.classList.remove("box-enter");
      void els.dialogueBox.offsetWidth;
      els.dialogueBox.classList.add("box-enter");
    }
    const distNow = window.KORBIA_WORLD.districts[state.district];
    els.speakerTag.textContent = scene.speaker || (distNow ? distNow.name : "Korbia");
    // Narração não tem dono (decisão do Rui): sem plaquinha de nome e com
    // o texto centralizado na caixa — a classe speaker-narrador resolve
    // as duas coisas no CSS. "Korbia" é a mesma voz narrativa da abertura.
    const isNarration = scene.speaker === "Narrador" || scene.speaker === "Korbia";
    els.dialogueBox.classList.toggle("speaker-narrador", isNarration);
    // Narração limpa (correção do Rui): durante a narração a HUD da Resh
    // some — Carga Social, saquinho e livrinho ocultos; em diálogo com
    // personagem eles voltam. Os três vivem reparentados no #stage, então
    // o sinal vai numa classe do stage e o CSS resolve a ocultação.
    els.stage.classList.toggle("narration-mode", isNarration);

    const txt = typeof scene.text === "function" ? scene.text() : scene.text;
    // A fala entra na folha solta no momento em que é exibida, inteira
    // de uma vez — o typewriter é só a tinta chegando no palco.
    logSceneLine(scene.speaker || (distNow ? distNow.name : "Korbia"), txt);
    els.choicesList.innerHTML = "";
    els.choicesList.classList.remove("revealed");
    els.choicesList.style.opacity = "0";
    els.btnContinue.classList.add("hidden");

    const rawChoices = typeof scene.choices === "function" ? scene.choices() : (scene.choices || []);
    const visibleChoices = rawChoices.filter((ch) => isChoiceVisible(ch.requires));

    const revealControls = () => {
      if (visibleChoices.length > 0) {
        els.choicesList.style.opacity = "1";
        requestAnimationFrame(() => els.choicesList.classList.add("revealed"));
      } else {
        els.btnContinue.classList.remove("hidden");
      }
    };

    // Sem callback explícito: quem manda é o typeDoneCallback da
    // digitação, que na fala paginada completa a PÁGINA atual (e não a
    // cena inteira); sem paginação, ele é o próprio revealControls.
    els.dialogueText.onclick = () => stopTyping();

    if (visibleChoices.length > 0) {
      visibleChoices.forEach((ch, idx) => {
        const check = meetsRequires(ch.requires);
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        btn.style.transitionDelay = `${idx * 45}ms`;
        btn.disabled = !check.ok;

        const labelSpan = document.createElement("span");
        labelSpan.textContent = ch.label;
        btn.appendChild(labelSpan);

        const costSpan = document.createElement("span");
        costSpan.className = "choice-cost";
        costSpan.textContent = check.ok ? (ch.cost || "") : check.reason;
        btn.appendChild(costSpan);

        btn.addEventListener("click", () => {
          logChoice(ch.label);
          if (ch.effects) applyEffects(ch.effects);
          if (ch.gotoDistrict) {
            renderDistrict(ch.gotoDistrict);
            return;
          }
          const nextId = typeof ch.next === "function" ? ch.next() : ch.next;
          startScene(nextId);
        });
        els.choicesList.appendChild(btn);
      });
    } else {
      els.btnContinue.onclick = () => {
        const nextId = typeof scene.next === "function" ? scene.next() : scene.next;
        if (scene.sleepTransition) runSleepTransition(nextId);
        else if (scene.gotoInterior) renderInterior(scene.gotoInterior);
        else startScene(nextId);
      };
    }

    typeText(txt, revealControls);

    renderHud();
  }

  // Livrinho: Mapa, Hipóteses e Inventários moram no caderno.
  // No mapa, cada distrito é o croqui simplificado que a Resh rabiscou
  // de memória, com o nome do lugar escrito à mão embaixo.
  let bookTab = "mapa";

  const SKETCHES = [
    { id: "centro", name: "Centro", sub: "balão-lámen do Kessel", alt: "Croqui da barraquinha de lámen com balão e passarelas cruzando" },
    { id: "leste", name: "Leste", sub: "oficinas do Torno", alt: "Croqui de cascos de oficina com chaminés, guindaste e balões" },
    { id: "oeste", name: "Oeste", sub: "ancoradouro", alt: "Croqui de balões ancorados, rede de carga e torre da biblioteca" },
    { id: "norte", name: "Norte", sub: "setor alto", alt: "Croqui do posto de vigia, casco lacrado e os três grandes ao longe" },
    { id: "sul", name: "Sul", sub: "casinhas", alt: "Croqui de casinhas num casco, cogumelos dourados e cilindro" },
    { id: "deposito", name: "Depósito", sub: "largo da sucata", alt: "Croqui de pilha de sucata com engrenagens e gancho de guindaste" },
    { id: "estrelas", name: "Passarela", sub: "das estrelas", alt: "Croqui da passarela sob a lua, nuvens embaixo" },
    { id: "mapa", name: "Korbia inteira", sub: "mapa grande", alt: "Croqui da cidade inteira, cascos ligados por pontes e balões" }
  ];


  // Inventários em rabisco: ela desenha o que tem. Favor ganho vira
  // risquinho no tally, favor gasto apaga o risquinho. As coisas
  // estranhas do mistério moram nas páginas seguintes da bolsa, e o
  // caderno ganha dupla de páginas nova quando elas passam de seis.
  let invSpread = 0;

  const ITEM_META = {
    pasta_doce: { sketch: "pasta", note: "doce. emergência." },
    pasta_nutritiva: { sketch: "pasta", note: "só dura um dia, mas vou comer antes disso..." },
    tigela_cog: { sketch: "tigela", note: "pro Cog. não deixar esfriar!" },
    peca_fina: { sketch: "engrenagem", note: "da rede dos coletores" },
    valvula_bronze: { sketch: "valvula", name: "Válvula de Bronze", note: "rosca fina. serve em cilindro e caldeira." },
    lente_reserva: { sketch: "lente", name: "Lente Reserva", note: "vidro limpo pra bancada do Torno." },
    cogumelo_dourado: { sketch: "cogumelo", name: "Cogumelo Dourado", note: "cheiro bom! o Kessel disse que inventa prato especial com isso." },
    cristal_gasto: { sketch: "cristal_opaco", kind: "estranho", note: "quase opaco. comparar com os outros." },
    cristal_bom: { sketch: "cristal_bom", kind: "estranho", note: "madrepérola inteira ainda" },
    frag_implante: { sketch: "frag", kind: "estranho", name: "Fragmento de Implante", note: "sem marca de ferramenta. desgaste puro." },
    pergaminho_trapo: { sketch: "pergaminho", kind: "estranho", note: "três grandes e um feixe, desenhados torto" },
    lasca_asa: { sketch: "lasca", kind: "estranho", note: "madrepérola. brilha até na sombra." },
    diapasao_mudo: { img: "assets/sketches/prop_diapasao_mudo.webp", kind: "estranho", name: "Diapasão Mudo de Madrepérola", note: "bate e não faz som nenhum... mas às vezes vibra perto de cristal." },
    bussola_ceu: { img: "assets/sketches/prop_bussola_ceu.webp", kind: "estranho", name: "Bússola que Aponta pra Cima", note: "agulha teimosa. sempre pro céu, nunca pro norte." },
    dirigivel_garrafa: { img: "assets/sketches/prop_dirigivel_garrafa.webp", kind: "estranho", name: "Mini-Dirigível em Garrafa", note: "como enfiaram o balão lá dentro sem furar?!" },
    chave_corda: { img: "assets/sketches/prop_chave_corda.webp", kind: "estranho", name: "Chave de Corda sem Fechadura", note: "gira sozinha quando bate vento forte." },
    cogumelo_pote: { img: "assets/sketches/prop_cogumelo_pote.webp", kind: "estranho", name: "Cogumelo Dourado no Pote", note: "brilha baixinho no escuro." },
    ampulheta_cristal: { img: "assets/sketches/prop_ampulheta_cristal.webp", kind: "estranho", name: "Ampulheta de Pó Cristalino", note: "pó de madrepérola no lugar da areia." }
  };
  const itemMeta = (item) => ITEM_META[item.id] || { sketch: "generico", note: "" };
  const invSpreads = () => {
    const estranhos = state.bag.filter((item) => itemMeta(item).kind === "estranho").length;
    return 1 + Math.max(1, Math.ceil(estranhos / 6));
  };

  // Croqui de nanquim de cada coisa, traço solto igual ao do mapa,
  // mas com mão de quem trabalha com mecanismo fino: linha de centro
  // traço-ponto, cota com número rabiscado, hachura onde pega.
  function sketchSVG(kind) {
    const open = '<svg class="sketch-svg" viewBox="0 0 120 90" fill="none" stroke="#2b2118" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    const wash = (d, fill) => `<path d="${d}" fill="${fill}" stroke="none"/>`;
    const center = (d) => `<path d="${d}" stroke-width="1" stroke-dasharray="9 3 2 3" opacity="0.45"/>`;
    const thin = (d) => `<path d="${d}" stroke-width="1.1" opacity="0.6"/>`;
    const note = (x, y, s, size) => `<text x="${x}" y="${y}" font-family="Caveat, cursive" font-size="${size || 12}" font-weight="700" fill="#5c4938" stroke="none">${s}</text>`;
    let body = "";
    if (kind === "saquinho") {
      body = wash("M46 27 C37 36 30 46 32 59 C34 75 47 83 61 83 C77 83 89 73 88 56 C87 44 79 35 72 27 Z", "rgba(176,125,60,0.28)")
        + '<path d="M54 25 C49 15 40 10 32 14 C27 17 29 23 36 24 C42 25 49 24 54 25 M66 25 C71 14 81 9 89 13 C94 16 92 22 85 23 C78 24 71 24 66 25"/>'
        + '<path d="M46 27 C38 36 31 46 33 59 C35 74 47 82 60 82 C75 82 87 72 87 56 C86 44 79 35 72 27"/>'
        + '<path d="M44 26 C52 31 68 31 76 26 M44 32 C53 36 67 36 76 32" stroke-width="2"/>'
        + '<path d="M48 34 C45 44 44 54 46 66 M72 34 C75 44 76 54 74 66" stroke-width="1.7"/>'
        + '<path d="M76 30 C84 34 88 40 89 47 M44 30 C37 35 34 41 33 48" stroke-width="1.8"/>'
        + '<circle cx="90" cy="50" r="2.6"/><circle cx="32" cy="51" r="2.6"/>'
        + '<path d="M49 54 l20-2 2 17-20 2 Z" stroke-width="2"/>'
        + '<path d="M52 57 l15-1.5 1.4 11-15 1.5 Z" stroke-width="1.4" stroke-dasharray="3.5 2.5"/>'
        + '<circle cx="60" cy="62.5" r="4.6" stroke-width="1.8"/><circle cx="60" cy="62.5" r="1.6" stroke-width="1.5"/>'
        + '<path d="M60 55.5 v3 M60 66.5 v3 M52.5 62.5 h3 M64.5 62.5 h3 M54.7 57.2 l2.1 2.1 M63.2 65.7 l2.1 2.1 M65.3 57.2 l-2.1 2.1 M56.8 65.7 l-2.1 2.1" stroke-width="1.6"/>'
        + '<path d="M38 72 c4 4 9 6 15 7 M70 79 c5-1 9-4 12-8" stroke-width="1.6"/>';
    } else if (kind === "pasta") {
      // Cilindro alto de vidro, igual fusível daqueles antigos:
      // tubo reto, tampinha de metal estriada em cada ponta e a
      // pasta doce âmbar dentro, com graduação do lado e cota da
      // altura. Ela mede até o doce.
      body = center("M60 3 V87")
        + thin("M38 8 V82 M34 12 l4-4 4 4 M34 78 l4 4 4-4")
        + '<text x="29" y="50" font-family="Caveat, cursive" font-size="12" font-weight="700" fill="#5c4938" stroke="none" transform="rotate(-90 29 50)" text-anchor="middle">6 cm</text>'
        + wash("M51.5 40 C56 36 60 42 64 39 C66 38 67.5 38.5 68.5 40 L68.5 69 C63 71.5 56 71.5 51.5 69 Z", "rgba(224,150,55,0.5)")
        + '<path d="M49 19 V71 M71 19 V71"/>'
        + '<path d="M49 19 C54 22 66 22 71 19 M49 71 C54 74 66 74 71 71" stroke-width="1.8"/>'
        + '<path d="M51.5 40 C56 36 60 42 64 39 C66 38 67.5 38.5 68.5 40" stroke-width="2.1"/>'
        + '<path d="M53 54 c4-3 8 2 13-1 M54 63 c3.5-2.5 7 1.5 11-1" stroke-width="1.8"/>'
        + '<circle cx="57" cy="47" r="1.6" stroke-width="1.3"/><circle cx="64" cy="58" r="1.3" stroke-width="1.3"/><circle cx="59" cy="67" r="1.1" stroke-width="1.2"/>'
        + '<path d="M53.5 25 V64" stroke-width="1.6" opacity="0.55"/>'
        + '<path d="M46 7 h28 a2.5 2.5 0 0 1 2.5 2.5 V17 a2.5 2.5 0 0 1-2.5 2.5 H46 A2.5 2.5 0 0 1 43.5 17 V9.5 A2.5 2.5 0 0 1 46 7 Z" fill="rgba(176,125,60,0.35)"/>'
        + '<path d="M46 70.5 h28 a2.5 2.5 0 0 1 2.5 2.5 v7.5 a2.5 2.5 0 0 1-2.5 2.5 H46 a2.5 2.5 0 0 1-2.5-2.5 V73 a2.5 2.5 0 0 1 2.5-2.5 Z" fill="rgba(176,125,60,0.35)"/>'
        + '<path d="M49 9.5 v7.5 M54.5 9.5 v7.5 M60 9.5 v7.5 M65.5 9.5 v7.5 M71 9.5 v7.5 M49 73 v7.5 M54.5 73 v7.5 M60 73 v7.5 M65.5 73 v7.5 M71 73 v7.5" stroke-width="1.5"/>'
        + thin("M78 30 h6 M78 42 h6 M78 54 h6 M78 66 h6")
        + note(87, 34, "4", 11) + note(87, 46, "3", 11) + note(87, 58, "2", 11) + note(87, 70, "1", 11);
    } else if (kind === "tigela") {
      // Tigelinha do Kessel em esboço técnico: borda em elipse,
      // pé anelar, macarrão levantado no hashi, ovo e redemoinho
      // no caldo, cota do diâmetro e a temperatura anotada.
      body = center("M60 5 V82")
        + thin("M20 52 V86 M100 52 V86")
        + wash("M20 42 C35 50 85 50 100 42 C96 64 82 76 68 78 L52 78 C38 76 24 64 20 42 Z", "rgba(87,181,201,0.20)")
        + '<path d="M36 29 c-6-6 5-8 0-15 M50 30 c-5-5 4-7 0-13" stroke-width="2.1"/>'
        + thin("M40 18 L27 11") + note(6, 14, "90°", 13)
        + '<path d="M75 37 L103 9 M84 39 L109 15"/>'
        + '<path d="M73 37 c-3 6 3 8 0 14 M79 38 c-3 6 3 8 0 13 M85 39 c-3 5 3 7 1 12" stroke-width="2"/>'
        + '<path d="M20 42 C35 34 85 34 100 42"/>'
        + '<path d="M27 44 c5-4 9 2 14-1 M56 47 c5-3 9 2 13-1" stroke-width="1.9"/>'
        + '<ellipse cx="41" cy="44" rx="9" ry="4.6" stroke-width="2"/><circle cx="41" cy="44" r="2.4" stroke-width="1.8"/>'
        + '<circle cx="64" cy="45" r="4.6" stroke-width="2"/><path d="M64 42.5 a2.5 2.5 0 1 1-2.5 2.5" stroke-width="1.6"/>'
        + '<path d="M20 42 C35 50 85 50 100 42 C96 64 82 76 68 78 H52 C38 76 24 64 20 42 Z"/>'
        + '<path d="M27 57 C45 65 75 65 93 57" stroke-width="1.7"/>'
        + '<circle cx="60" cy="68" r="3.6" stroke-width="1.7"/><circle cx="60" cy="68" r="1.2" stroke-width="1.4"/>'
        + '<path d="M60 62.5 v2.4 M60 71 v2.4 M54.5 68 h2.4 M63 68 h2.4" stroke-width="1.5"/>'
        + '<path d="M48 78 h24 l2 5 H46 Z"/>'
        + thin("M20 87 H100 M20 84 l5 3-5 3 M100 84 l-5 3 5 3")
        + note(77, 86, "Ø18", 11);
    } else if (kind === "engrenagem") {
      // Engrenagem de verdade: dente trapezoidal, furo com chaveta,
      // furos de alívio, linhas de centro e cota do diâmetro.
      let outline = "";
      const teethN = 10, cx = 60, cy = 41, rRoot = 19, rTip = 27;
      for (let i = 0; i < teethN; i++) {
        const a = (i / teethN) * Math.PI * 2 + 0.31;
        const step = (Math.PI * 2) / teethN;
        const pt = (ang, r) => `${(cx + Math.cos(ang) * r).toFixed(1)} ${(cy + Math.sin(ang) * r).toFixed(1)}`;
        outline += (i === 0 ? "M" : "L") + pt(a, rRoot)
          + "L" + pt(a + step * 0.18, rTip)
          + "L" + pt(a + step * 0.42, rTip)
          + "L" + pt(a + step * 0.6, rRoot)
          + "A" + rRoot + " " + rRoot + " 0 0 1 " + pt(a + step, rRoot);
      }
      body = center("M60 4 V78 M22 41 H98")
        + wash(outline + "Z", "rgba(176,125,60,0.22)")
        + `<path d="${outline}Z"/>`
        + '<circle cx="60" cy="41" r="13.5" stroke-width="1.7"/>'
        + '<circle cx="50.8" cy="31.8" r="3.2" stroke-width="1.8"/><circle cx="69.2" cy="31.8" r="3.2" stroke-width="1.8"/>'
        + '<circle cx="50.8" cy="50.2" r="3.2" stroke-width="1.8"/><circle cx="69.2" cy="50.2" r="3.2" stroke-width="1.8"/>'
        + '<circle cx="60" cy="41" r="7.5"/>'
        + '<path d="M57 34.5 v-4 h6 v4" stroke-width="2"/>'
        + thin("M33 72 V85 M87 72 V85 M33 82 H87 M33 79 l5 3-5 3 M87 79 l-5 3 5 3")
        + note(51, 79, "Ø54", 11);
    } else if (kind === "valvula") {
      body = center("M60 6 V84 M20 50 H100")
        + wash("M36 40 H84 V60 H36 Z", "rgba(176,125,60,0.28)")
        + '<path d="M26 42 h10 v16 H26 Z M84 42 h10 v16 H84 Z M36 39 h48 v22 H36 Z"/>'
        + '<circle cx="60" cy="50" r="8" stroke-width="2"/><path d="M57 42 V24 h6 v18"/>'
        + '<ellipse cx="60" cy="21" rx="22" ry="6" stroke-width="2.4"/><path d="M38 21 h44 M54 16 l6 5 6-5" stroke-width="1.6"/>'
        + thin("M26 66 h10 M84 66 h10 M28 70 l6-4 M86 70 l6-4") + note(49, 77, "3/4\"", 11);
    } else if (kind === "lente") {
      body = center("M60 6 V84 M20 44 H100")
        + wash("M60 18 A26 26 0 1 1 59.9 18 Z", "rgba(87,181,201,0.24)")
        + '<circle cx="60" cy="44" r="26"/><circle cx="60" cy="44" r="21" stroke-width="1.8"/>'
        + '<path d="M47 32 a18 18 0 0 1 14-8" stroke-width="2.1"/>'
        + '<path d="M60 70 v12" stroke-width="3"/><circle cx="60" cy="83" r="3" stroke-width="1.8"/>'
        + note(84, 24, "×5", 13);
    } else if (kind === "cogumelo") {
      body = center("M60 8 V82")
        + wash("M24 44 C26 20 94 20 96 44 C82 52 38 52 24 44 Z", "rgba(228,170,66,0.42)")
        + '<path d="M52 47 C50 60 51 70 55 77 H65 C69 70 67 60 66 47"/>'
        + '<path d="M24 44 C26 19 94 19 96 44 C82 51 38 51 24 44 Z"/>'
        + '<path d="M33 46 c2-3 4-4 6-4 M44 48 c1-3 3-4 4-4 M76 48 c-1-3-3-4-4-4 M87 46 c-2-3-4-4-6-4" stroke-width="1.4" opacity="0.65"/>'
        + '<circle cx="44" cy="31" r="2.2" stroke-width="1.4"/><circle cx="71" cy="29" r="1.8" stroke-width="1.3"/><circle cx="58" cy="25" r="1.6" stroke-width="1.2"/>'
        + thin("M102 22 V78 M98 26 l4-4 4 4 M98 74 l4 4 4-4") + note(96, 86, "4 cm", 10);
    } else if (kind === "cristal_opaco" || kind === "cristal_bom") {
      const bom = kind === "cristal_bom";
      body = wash("M60 9 L79 35 L70 79 L48 79 L40 36 Z", bom ? "rgba(87,181,201,0.30)" : "rgba(92,73,56,0.20)")
        + '<path d="M60 9 L79 35 L70 79 L48 79 L40 36 Z M60 9 L58 79 M40 36 H79 M58 47 L70 79"/>'
        + (bom
          ? '<path d="M27 18 v13 M20 24 h14 M94 30 v11 M88 35 h12 M88 62 v9 M83 66 h10"/>'
          : '<path d="M48 52 l9 5 M50 63 l8 4 M63 58 l7 4" stroke-width="2"/>');
    } else if (kind === "frag") {
      body = wash("M27 68 C33 34 62 19 95 29 L89 47 C64 38 46 49 42 71 Z", "rgba(139,90,43,0.25)")
        + '<path d="M27 68 C33 34 62 19 95 29 L89 47 C64 38 46 49 42 71 Z"/>'
        + '<circle cx="48" cy="52" r="3.4"/><circle cx="68" cy="38" r="3.4"/><circle cx="84" cy="38" r="3"/>'
        + '<path d="M56 60 l7-9-4-6" stroke-width="2"/>';
    } else if (kind === "pergaminho") {
      body = wash("M34 18 C51 14 74 16 89 20 L87 71 C70 67 48 68 33 73 Z", "rgba(226,210,181,0.55)")
        + '<path d="M34 18 C51 14 74 16 89 20 L87 71 C70 67 48 68 33 73 Z"/>'
        + '<path d="M34 18 c-7 1-8 12-1 14 M89 20 c7 1 7 11-1 13"/>'
        + '<path d="M46 58 V38 l6-6 6 6 v20 M66 58 V34 l5-5 5 5 v24" stroke-width="2.2"/>'
        + '<path d="M42 62 C56 50 70 40 84 28" stroke-width="2" stroke-dasharray="5 4"/>';
    } else if (kind === "lasca") {
      body = wash("M29 75 C43 40 72 19 99 13 C93 45 70 69 37 79 Z", "rgba(87,181,201,0.28)")
        + '<path d="M29 75 C43 40 72 19 99 13 C93 45 70 69 37 79 Z"/>'
        + '<path d="M33 75 C55 52 78 31 97 15"/>'
        + '<path d="M48 60 l-9 2 M60 48 l-10 1 M72 37 l-10 0 M55 55 l3 9 M68 43 l4 9" stroke-width="2"/>'
        + '<path d="M24 24 v10 M19 29 h10"/>';
    } else {
      body = '<path d="M38 34 C30 48 34 72 52 79 C72 86 90 70 86 50 C83 35 68 26 54 29 C46 31 41 31 38 34 Z"/>'
        + '<path d="M54 44 c0-7 13-7 13 1 c0 6-7 6-7 12 M60 66 h.1"/>';
    }
    return open + body + "</svg>";
  }

  // Tally dos Favores: risquinho por favor, grupo de cinco com o
  // risco atravessado. Gastou, o risquinho some da página.
  function tallyHTML(n) {
    if (n <= 0) return '<span class="tally-empty">nenhum…</span>';
    const tilts = [-3, 2, -1, 3, -2, 1, -3, 2];
    let groups = "";
    for (let start = 0; start < n; start += 5) {
      const inGroup = Math.min(5, n - start);
      let strokes = "";
      for (let i = 0; i < Math.min(4, inGroup); i++) {
        const h = 27 + ((start + i) * 7) % 6;
        strokes += `<i style="left:${2 + i * 9}px;height:${h}px;transform:rotate(${tilts[(start + i) % tilts.length]}deg)"></i>`;
      }
      if (inGroup === 5) strokes += '<i class="diag"></i>';
      groups += `<span class="tally-group">${strokes}</span>`;
    }
    return groups;
  }

  // Ferramentas desenhadas: chave combinada, alicate e as lentes.
  // Esboço técnico de quem trabalha com mecanismo fino, mas cada
  // uma reconhecível de relance: boca aberta e anel fechado na
  // chave, bico cruzando no pivô do alicate, lentes em leque no
  // mesmo parafuso. Linha de centro traço-ponto, medida anotada,
  // hachura onde a mão pega. Quanto mais gastas, mais entortam e
  // menos risquinhos sobram.
  function toolsHTML() {
    const wear = (100 - state.tools) / 100;
    const bend = (deg, cx, cy) => `transform="rotate(${(deg * wear).toFixed(1)} ${cx} ${cy})"`;
    const nicks = state.tools < 70
      ? '<path d="M60 18 l-7 3 M112 78 l8 3" stroke-width="1.8"/>' : "";
    const crack = state.tools < 40
      ? '<path d="M178 21 l6 9-7 4 8 7" stroke-width="1.8"/>' : "";
    const note = state.tools >= 80 ? "afiadas, tinindo"
      : state.tools >= 50 ? "começando a cegar…"
      : state.tools >= 25 ? "cegas. coitadas."
      : "quase inúteis!";
    const full = Math.floor(state.tools / 10);
    const half = state.tools % 10 >= 5;
    let ticks = "";
    for (let i = 0; i < full; i++) {
      ticks += `<i style="transform:rotate(${[-3, 2, -1, 3][i % 4]}deg)"></i>`;
    }
    if (half) ticks += '<i class="half"></i>';
    return `
      <div class="tools-sketch" role="img" aria-label="Ferramentas em ${state.tools}%">
        <svg viewBox="0 0 260 112" fill="none" stroke="#2b2118" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <g ${bend(11, 50, 55)}>
            <!-- chave combinada: boca aberta em cima, com faces
                 planas e garganta sextavada, anel fechado embaixo -->
            <g transform="rotate(-7 50 55)">
              <path d="M50 2 V106" stroke-width="1" stroke-dasharray="10 3 2 3" opacity="0.45"/>
              <path d="M43 10 L43 24 L46.5 31.5 H53.5 L57 24 L57 10 A20 20 0 0 1 61.5 45.4 C59 51 57 54 56.5 59 L56.5 76.7 A13 13 0 1 1 43.5 76.7 L43.5 59 C43 54 41 51 38.5 45.4 A20 20 0 0 1 43 10 Z"/>
              <circle cx="50" cy="88" r="7.4" stroke-width="1.7"/>
              <path d="M56 88 L53 93.2 L47 93.2 L44 88 L47 82.8 L53 82.8 Z" stroke-width="1.8"/>
              <path d="M46 63 l8-2.5 M46 69.5 l8-2.5 M46 76 l8-2.5" stroke-width="1.4" opacity="0.75"/>
              <path d="M44.5 15 v7 M55.5 15 v7" stroke-width="1.4" opacity="0.7"/>
            </g>
            <path d="M26 18 L38 15" stroke-width="1.1" opacity="0.65"/>
            <text x="7" y="23" font-family="Caveat, cursive" font-size="15" font-weight="700" fill="#5c4938" stroke="none">14</text>
          </g>
          <g ${bend(-13, 129, 55)}>
            <!-- alicate de bico fino: cada metade cruza no pivô,
                 bico serrilhado por dentro, mola entre os cabos -->
            <path d="M129 2 V106" stroke-width="1" stroke-dasharray="10 3 2 3" opacity="0.4"/>
            <path d="M116 10 L122 8 L128 40 C136 56 144 72 149 90 C150 96 142 98 140 92 C136 76 130 62 122 50 C117 38 115 24 116 10 Z" fill="#f4eedc" fill-opacity="0.9"/>
            <path d="M142 10 L136 8 L130 40 C122 56 114 72 109 90 C108 96 116 98 118 92 C122 76 128 62 136 50 C141 38 143 24 142 10 Z" fill="#f4eedc" fill-opacity="0.9"/>
            <path d="M123 16 l-3.5.6 M124.2 22 l-3.5.6 M125.4 28 l-3.5.6 M126.6 34 l-3.5.6 M135 16 l3.5.6 M133.8 22 l3.5.6 M132.6 28 l3.5.6 M131.4 34 l3.5.6" stroke-width="1.4"/>
            <path d="M118 70 C124 62 134 62 140 70 M119 75 C125 68 133 68 139 75" stroke-width="1.7"/>
            <path d="M112 82 l7-3 M114 88 l7-3 M116 94 l6-2.5 M146 82 l-7-3 M144 88 l-7-3 M142 94 l-6-2.5" stroke-width="1.4" opacity="0.75"/>
            <circle cx="129" cy="48" r="9" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
            <circle cx="129" cy="48" r="5.4" fill="#f4eedc"/>
            <path d="M125.4 48 h7.2 M129 44.4 v7.2" stroke-width="1.6"/>
          </g>
          <g ${bend(7, 210, 50)}>
            <!-- três lentes em leque, cada aro inteiro à vista,
                 articuladas no mesmo parafuso, ampliação anotada -->
            <path d="M198 46 L207 78 M190 50 L213 79 M222 39 L215 78 M231 35 L219 77 M234 61 L217 80 M243 63 L221 82" stroke-width="2"/>
            <circle cx="186" cy="33" r="18" fill="#f4eedc" fill-opacity="0.9"/>
            <circle cx="186" cy="33" r="14.6" stroke-width="1.6"/>
            <circle cx="221" cy="25" r="14" fill="#f4eedc" fill-opacity="0.9"/>
            <circle cx="221" cy="25" r="11" stroke-width="1.6"/>
            <circle cx="241" cy="53" r="10.5" fill="#f4eedc" fill-opacity="0.9"/>
            <circle cx="241" cy="53" r="7.8" stroke-width="1.5"/>
            <path d="M177 24 a12 12 0 0 1 8-6 M214 18 a9 9 0 0 1 6-4 M235 47 a7 7 0 0 1 5-3" stroke-width="1.8"/>
            <path d="M186 27 v12 M180 33 h12 M221 20 v10 M216 25 h10 M241 49 v8 M237 53 h8" stroke-width="0.9" stroke-dasharray="4 2.5" opacity="0.5"/>
            <circle cx="214" cy="82" r="5" fill="#f4eedc"/>
            <path d="M210.6 82 h6.8 M214 78.6 v6.8" stroke-width="1.5"/>
            <path d="M211 87 C207 94 200 98 193 99" stroke-width="1.7"/>
            <circle cx="190" cy="99" r="2.6" stroke-width="1.6"/>
            <text x="164" y="65" font-family="Caveat, cursive" font-size="15" font-weight="700" fill="#5c4938" stroke="none">×3</text>
            <text x="238" y="19" font-family="Caveat, cursive" font-size="15" font-weight="700" fill="#5c4938" stroke="none">×5</text>
            <text x="243" y="79" font-family="Caveat, cursive" font-size="15" font-weight="700" fill="#5c4938" stroke="none">×8</text>
          </g>
          <!-- sombra hachurada embaixo de cada uma -->
          <path d="M28 104 l7-4 M42 105 l7-4 M56 105 l7-4 M104 105 l7-4 M118 106 l7-4 M132 106 l7-4 M146 105 l7-4 M184 104 l7-4 M198 105 l7-4 M212 104 l7-4" stroke-width="1.3" opacity="0.5"/>
          ${nicks}${crack}
        </svg>
      </div>
      <div class="tools-ticks" aria-hidden="true">${ticks}</div>
      <p class="tools-note">${note}<small><u>Rebit conserta por 1 favor</u></small></p>`;
  }

  function scribbleItem(item, idx, big) {
    const meta = itemMeta(item);
    const tilts = [-1.1, 0.8, -0.6, 1.2];
    return `
      <div class="scribble-item${big ? " big" : ""}" style="--tilt:${tilts[idx % tilts.length]}deg">
        ${meta.img ? `<img class="scribble-img" src="${meta.img}" alt="" />` : sketchSVG(meta.sketch)}
        <div>
          <div class="scribble-name">${meta.name || item.name}<span class="scribble-qty">×${item.qty}</span></div>
          ${meta.note ? `<div class="scribble-note">${meta.note}</div>` : ""}
        </div>
      </div>`;
  }

  function renderBook() {
    els.bookContent.classList.toggle("inv-mode", bookTab === "inventarios");
    document.querySelectorAll(".book-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.tab === bookTab);
    });
    if (bookTab === "mapa") {
      const card = (sk) => {
        const locked = sk.id === "estrelas" && state.periodIndex !== 2;
        const badge = locked
          ? '<span class="sketch-lock">só à noite</span>'
          : (sk.id === state.district ? '<span class="sketch-here">tô aqui!</span>' : "");
        return `
        <button class="sketch-card${locked ? " sketch-locked" : ""}" data-district="${sk.id}"${locked ? ' disabled title="A Passarela das Estrelas só abre à noite"' : ` title="Ir para ${sk.name}"`}>
          ${badge}
          <img src="assets/sketches/${sk.id}.svg" alt="${sk.alt}" />
          <span class="sketch-name">${sk.name}</span>
          <span class="sketch-sub">${sk.sub}</span>
        </button>`;
      };
      const byId = Object.fromEntries(SKETCHES.map((sk) => [sk.id, sk]));
      const page = (ids) => `<div class="sketch-grid">${ids.map((id) => card(byId[id])).join("")}</div>`;
      els.bookContent.innerHTML = `
        <section class="book-page">
          <div class="book-head">
            <h3>Mapa de Korbia</h3>
          </div>
          ${page(["centro", "leste", "sul", "deposito"])}
        </section>
        <section class="book-page">
          <div class="book-head" aria-hidden="true"></div>
          ${page(["oeste", "norte", "estrelas", "mapa"])}
        </section>`;
      els.bookContent.querySelectorAll(".sketch-card:not(:disabled)").forEach((cardEl) => {
        cardEl.addEventListener("click", () => {
          closeBook();
          renderDistrict(cardEl.dataset.district);
        });
      });
    } else if (bookTab === "hipoteses") {
      const dailyPadHTML = () => {
        const order = getDailyOrder();
        const f = state.flags;
        const tasks = [
          { label: "Pegar pasta do dia no quarto do Sul", done: Boolean(f.carregouPastaHoje || hasBag("pasta_nutritiva") || f.comeuHoje) },
          { label: "Comer hoje no Balão-Lámen · +2 de Carga Social", done: Boolean(f.comeuHoje) },
          { label: `Encomenda do Sr. Torno: ${order.name}`, done: Boolean(f.entregouPecaHoje) },
          { label: "Um bico pela cidade", done: Boolean(f.helpedRebitToday || f.helpedColetoresToday || f.helpedVarekToday || f.helpedSulToday || f.triagemOrinHoje) }
        ];
        return `
          <div class="daily-pad">
            <div class="daily-pad-title">Hoje · Dia ${state.day}</div>
            <ul class="daily-list">
              ${tasks.map((t) => `<li class="${t.done ? "done" : ""}"><span class="daily-check">${t.done ? "✓" : "☐"}</span> ${t.label}</li>`).join("")}
            </ul>
          </div>`;
      };
      if (state.hypotheses.length === 0) {
        els.bookContent.innerHTML = `
          <section class="book-page">
            <div class="book-head"><h3>Hipóteses</h3></div>
            ${dailyPadHTML()}
            <p class="book-note">nada ainda. segue a rotina que uma hora algo chama atenção.</p>
          </section>
          <section class="book-page"><div class="book-head" aria-hidden="true"></div></section>`;
      } else {
        const labels = { supposition: "Suposição", tested: "Ganhando força", confirmed: "Confirmada", discarded: "Descartada" };
        const kindLabels = { oficio: "Ofício", misterio: "Mistério" };
        const hypCard = (h, opts = {}) => {
          const score = typeof h.score === "number" ? h.score : 0;
          const min = typeof h.discardAt === "number" ? h.discardAt : -2;
          const max = typeof h.confirmAt === "number" ? h.confirmAt : (h.kind === "oficio" ? 2 : 3);
          const ticks = [];
          for (let v = min; v <= max; v++) {
            const cls = ["hyp-tick"];
            if (v === 0) cls.push("origin");
            if (v > 0 && score >= v) cls.push("filled-pro");
            if (v < 0 && score <= v) cls.push("filled-con");
            if (v === score) cls.push("current");
            ticks.push(`<span class="${cls.join(" ")}" title="${v > 0 ? `+${v}` : v}"></span>`);
          }
          const scoreLabel = score > 0 ? `+${score}` : String(score);
          const scoreCls = score > 0 ? "pro" : (score < 0 ? "con" : "");
          const evs = Array.isArray(h.evidences) && h.evidences.length
            ? `<ul class="hyp-ev-list">${h.evidences.map((e) => {
                const sign = e.delta > 0 ? `+${e.delta}` : (e.delta < 0 ? String(e.delta) : "•");
                const ec = e.delta >= 0 ? "hyp-ev-pro" : "hyp-ev-con";
                return `<li class="${ec}"><b>${sign}</b> ${e.text}</li>`;
              }).join("")}</ul>`
            : "";
          const kind = h.kind || "misterio";
          const resolved = h.stage === "confirmed" || h.stage === "discarded";
          const isFocused = !resolved && state.focusedHypId === h.id;
          // Depois que a mãe desdobra, o Seguir mora nas filhas: o
          // cartão da mãe perde o botão (ela persegue uma explicação,
          // não a pergunta que ramificou).
          const followBtn = resolved || opts.isMother
            ? ""
            : `<div class="hyp-actions"><button class="hyp-follow-btn${isFocused ? " active" : ""}" data-hyp="${h.id}">${isFocused ? "★ Seguindo" : "Seguir"}</button></div>`;
          const splitLine = opts.isMother ? `<p class="hyp-split-note">se abriu em duas suspeitas</p>` : "";
          const familyCls = opts.isMother ? " hyp-mother" : (opts.isChildCard ? " hyp-child" : "");
          return `
          <div class="hyp-card hyp-${h.stage}${isFocused ? " hyp-focused" : ""}${familyCls}">
            <div class="hyp-meta">
              <span class="hyp-stage">${labels[h.stage] || h.stage}</span>
              <span class="hyp-kind hyp-kind-${kind}">${kindLabels[kind] || kind}</span>
            </div>
            <strong>${h.title}</strong>
            <div class="hyp-meter" aria-label="Medidor da hipótese: ${scoreLabel}">
              <div class="hyp-ticks">${ticks.join("")}</div>
              <span class="hyp-score ${scoreCls}">${scoreLabel}</span>
            </div>
            <p>${h.note}</p>
            ${splitLine}
            ${evs}
            ${followBtn}
          </div>`;
        };
        // Família em bloco: a mãe aparece com as filhas recuadas logo
        // abaixo, ligadas por traço; entre filhas rivais do mesmo grupo,
        // um "ou" manuscrito. Filha cuja mãe não está na lista (não
        // acontece no Ato 1) cai de volta pra cartão solto.
        const childrenOf = (id) => state.hypotheses.filter((x) => (x.parent || null) === id);
        const isOrphanChild = (h) => Boolean(h.parent) && !state.hypotheses.some((x) => x.id === h.parent);
        const blocks = [];
        state.hypotheses.forEach((h) => {
          if (h.parent && !isOrphanChild(h)) return; // sai dentro do bloco da mãe
          const kids = childrenOf(h.id);
          if (kids.length === 0) {
            blocks.push({ size: 1, html: hypCard(h) });
            return;
          }
          let html = `<div class="hyp-family">${hypCard(h, { isMother: true })}`;
          kids.forEach((k, i) => {
            const prev = kids[i - 1];
            if (i > 0 && prev && prev.rivalGroup && k.rivalGroup && prev.rivalGroup === k.rivalGroup) {
              html += `<div class="hyp-ou" aria-hidden="true">ou</div>`;
            }
            html += hypCard(k, { isChildCard: true });
          });
          html += `</div>`;
          blocks.push({ size: 1 + kids.length, html });
        });
        // Quebra de página por bloco: família não se separa entre as
        // páginas; os blocos enchem a esquerda até perto da metade dos
        // cartões e o resto vai pra direita.
        const totalCards = blocks.reduce((n, b) => n + b.size, 0);
        const target = Math.ceil(totalCards / 2);
        const leftBlocks = [];
        const rightBlocks = [];
        let leftCount = 0;
        blocks.forEach((b) => {
          if (leftCount === 0 || leftCount + b.size <= target) {
            leftBlocks.push(b);
            leftCount += b.size;
          } else {
            rightBlocks.push(b);
          }
        });
        els.bookContent.innerHTML = `
          <section class="book-page">
            <div class="book-head"><h3>Hipóteses</h3></div>
            ${dailyPadHTML()}
            ${leftBlocks.map((b) => b.html).join("")}
          </section>
          <section class="book-page">
            <div class="book-head" aria-hidden="true"></div>
            ${rightBlocks.map((b) => b.html).join("")}
          </section>`;
        els.bookContent.querySelectorAll(".hyp-follow-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const id = btn.dataset.hyp;
            state.focusedHypId = state.focusedHypId === id ? null : id;
            renderHud();
            renderBook();
          });
        });
      }
    } else {
      const bolsa = state.bag.filter((item) => itemMeta(item).kind !== "estranho");
      const estranhos = state.bag.filter((item) => itemMeta(item).kind === "estranho");
      const spreads = invSpreads();
      invSpread = Math.max(0, Math.min(spreads - 1, invSpread));
      const flip = `
        <div class="inv-flip">
          <button class="inv-prev${invSpread === 0 ? " ghost" : ""}" title="Página anterior">← volta</button>
          <span class="inv-pagenum">${invSpread + 1} de ${spreads}</span>
          <button class="inv-next${invSpread >= spreads - 1 ? " ghost" : ""}" title="Próxima página">vira →</button>
        </div>`;
      if (invSpread === 0) {
        els.bookContent.innerHTML = `
          <section class="book-page">
            <div class="book-head"><h3>Inventários</h3></div>
            <div class="inv-favors">
              ${sketchSVG("saquinho")}
              <div class="tally" role="img" aria-label="${state.favors} favores no saquinho">${tallyHTML(state.favors)}</div>
            </div>
            <div class="inv-title">Ferramentas</div>
            ${toolsHTML()}
          </section>
          <section class="book-page">
            <div class="book-head"><div class="inv-title">Na bolsa</div></div>
            ${bolsa.length
              ? `<div class="scribble-list">${bolsa.map((item, i) => scribbleItem(item, i, false)).join("")}</div>`
              : `<p class="book-note">a bolsa tá vazia.</p>`}
          </section>
          ${flip}`;
      } else {
        const pageItems = estranhos.slice((invSpread - 1) * 6, invSpread * 6);
        const left = pageItems.slice(0, 3);
        const right = pageItems.slice(3, 6);
        const title = invSpread === 1 ? "Coisas estranhas" : "mais coisas estranhas";
        els.bookContent.innerHTML = `
          <section class="book-page">
            <div class="book-head"><div class="inv-title">${title}</div></div>
            ${left.length
              ? `<div class="scribble-list">${left.map((item, i) => scribbleItem(item, i, true)).join("")}</div>`
              : `<div class="inv-blank">?</div><p class="book-note">nada ainda.</p>`}
          </section>
          <section class="book-page">
            <div class="book-head" aria-hidden="true"></div>
            ${right.length
              ? `<div class="scribble-list">${right.map((item, i) => scribbleItem(item, i + 1, true)).join("")}</div>`
              : ""}
          </section>
          ${flip}`;
      }
      const prev = els.bookContent.querySelector(".inv-prev");
      const next = els.bookContent.querySelector(".inv-next");
      if (prev) prev.addEventListener("click", () => { invSpread -= 1; renderBook(); });
      if (next) next.addEventListener("click", () => { invSpread += 1; renderBook(); });
    }
    prepareBookMask();
  }

  // Máscara de runas no livrinho: com ele aberto, o texto escrito dela
  // aparece TODO em runas, parado, sem animação de abertura; depois de
  // uma pausa curta, uma varredura rápida substitui letra por letra no
  // lugar (janela de RUNE_WINDOW, passo rápido) e os blocos varrem
  // SIMULTANEAMENTE, cada um na sua linha — do jeito que o Rui aprovou
  // no protótipo. Roda a cada abertura e a cada re-render do caderno
  // (troca de aba, seguir hipótese, virar página do inventário).
  // Só o texto escrito entra: botões do caderno (seguir, virar página,
  // cartões do mapa), os desenhos em SVG e os símbolos de controle
  // (✓/☐ do bloco do dia, número de página) ficam de fora — sistema
  // não usa máscara. Desligada ou reduced-motion: texto normal direto.
  // A varredura é a mesma pra qualquer folha escrita do mundo: o
  // livrinho e a folha solta do backlog usam o mecanismo com timers
  // próprios (um objeto de varredura pra cada superfície).
  function makeSweep() { return { timer: null, delay: null }; }
  function cancelSweep(sw) {
    if (sw.timer) { clearInterval(sw.timer); sw.timer = null; }
    if (sw.delay) { clearTimeout(sw.delay); sw.delay = null; }
  }
  const bookSweep = makeSweep();

  function cancelBookSweep() { cancelSweep(bookSweep); }

  function maskTextNodes(root) {
    const skipped = (node) => {
      let el = node.parentElement;
      while (el && el !== root) {
        // Os cartões do mapa são <button> por fora, mas o nome e a
        // legenda são a caligrafia dela no croqui — escrita do mundo,
        // entram na máscara como o resto do caderno. Os demais botões
        // (Seguir, virar página) são sistema e ficam de fora.
        if (el.classList && el.classList.contains("sketch-card")) return false;
        if (el.tagName === "BUTTON" || el.tagName === "SVG") return true;
        if (el.classList.contains("daily-check") || el.classList.contains("inv-flip")) return true;
        el = el.parentElement;
      }
      return false;
    };
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return skipped(node) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    return nodes;
  }

  function prepareMask(root, overlay, sw) {
    cancelSweep(sw);
    if (!runeActive() || overlay.classList.contains("hidden")) return;
    const blocks = [];
    maskTextNodes(root).forEach((node) => {
      const full = node.nodeValue;
      // As letras mascaradas moram num invólucro inline único por nó
      // de texto: sem ele, cada letra vira um item flex solto dentro
      // de pais flex (a lista do dia, por exemplo) e a linha não
      // quebra — o texto estourava a página e cortava no meio da
      // frase. Dentro do invólucro as letras são texto corrido e
      // quebram de linha normalmente.
      const wrap = document.createElement("span");
      wrap.className = "rune-mask-text";
      const spans = [];
      for (let i = 0; i < full.length; i++) {
        const s = document.createElement("span");
        if (LETTER_RE.test(full[i])) {
          s.className = "rune";
          s.textContent = maskChar(full[i]);
        } else {
          s.textContent = full[i];
        }
        spans.push({ el: s, ch: full[i] });
        wrap.appendChild(s);
      }
      node.parentNode.replaceChild(wrap, node);
      blocks.push(spans);
    });
    if (!blocks.length) return;
    const maxLen = Math.max.apply(null, blocks.map((b) => b.length));
    let i = 0;
    sw.delay = setTimeout(() => {
      sw.delay = null;
      sw.timer = setInterval(() => {
        blocks.forEach((spans) => {
          const from = Math.max(0, i - RUNE_WINDOW);
          const to = Math.min(spans.length, i);
          for (let k = from; k < to; k++) {
            spans[k].el.className = "";
            spans[k].el.textContent = spans[k].ch;
          }
        });
        i += 2;
        if (i - RUNE_WINDOW >= maxLen) cancelSweep(sw);
      }, 16);
    }, 550);
  }

  function prepareBookMask() { prepareMask(els.bookContent, els.bookOverlay, bookSweep); }

  function openBook(tab) {
    if (tab) bookTab = tab;
    if (bookTab === "inventarios") invSpread = 0;
    seenHypotheses = state.hypotheses.length;
    els.btnBook.classList.remove("has-new");
    renderBook();
    els.bookOverlay.classList.remove("hidden");
    prepareBookMask();
  }

  function closeBook() {
    cancelBookSweep();
    els.bookOverlay.classList.add("hidden");
  }

  els.btnBook.addEventListener("click", () => {
    openBook(state.hypotheses.length > seenHypotheses ? "hipoteses" : bookTab);
  });
  els.btnPouch.addEventListener("click", () => openBook("inventarios"));
  els.hudFocusPill.addEventListener("click", () => openBook("hipoteses"));
  document.querySelectorAll(".book-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      bookTab = tab.dataset.tab;
      renderBook();
    });
  });
  document.getElementById("book-close").addEventListener("click", closeBook);
  els.bookOverlay.addEventListener("click", (e) => {
    if (e.target === els.bookOverlay) closeBook();
  });

  // Folha solta do backlog: desliza de debaixo do livrinho com o
  // registro corrido da conversa. Abre já rolada pro fim (é onde o
  // jogador sempre quer estar) e traduz na varredura de runas, que
  // nem as outras escritas do mundo. Fechar desliza de volta.
  const logSweep = makeSweep();
  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }
  function renderLog() {
    const entries = Array.isArray(state.log) ? state.log : [];
    if (!entries.length) {
      els.logContent.innerHTML = `<p class="log-empty">A folha ainda está em branco.</p>`;
      return;
    }
    els.logContent.innerHTML = entries.map((e) => {
      if (e.t === "sep") return `<div class="log-sep"><span>${escHtml(e.text)}</span></div>`;
      if (e.t === "choice") return `<p class="log-choice">▸ Decidi: ${escHtml(e.text)}</p>`;
      if (e.who) return `<p class="log-line"><span class="log-who">${escHtml(e.who)}:</span> ${escHtml(e.text)}</p>`;
      return `<p class="log-line log-narration">${escHtml(e.text)}</p>`;
    }).join("");
  }
  function openLog() {
    if (logCloseTimer) { clearTimeout(logCloseTimer); logCloseTimer = null; }
    renderLog();
    els.logOverlay.classList.remove("hidden", "closing");
    prepareMask(els.logContent, els.logOverlay, logSweep);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        els.logContent.scrollTop = els.logContent.scrollHeight;
      });
    });
  }
  let logCloseTimer = null;
  function closeLog() {
    cancelSweep(logSweep);
    if (els.logOverlay.classList.contains("hidden")) return;
    els.logOverlay.classList.add("closing");
    if (logCloseTimer) clearTimeout(logCloseTimer);
    logCloseTimer = setTimeout(() => {
      els.logOverlay.classList.add("hidden");
      els.logOverlay.classList.remove("closing");
      logCloseTimer = null;
    }, 230);
  }
  els.btnLog.addEventListener("click", openLog);
  document.getElementById("log-close").addEventListener("click", closeLog);
  els.logOverlay.addEventListener("click", (e) => {
    if (e.target === els.logOverlay) closeLog();
  });

  // Menu do ESC: salvar, carregar, reiniciar
  function openEsc() {
    els.escMsg.textContent = "";
    refreshRunesBtn();
    els.escOverlay.classList.remove("hidden");
  }
  function closeEsc() {
    els.escOverlay.classList.add("hidden");
  }
  document.getElementById("btn-menu").addEventListener("click", openEsc);
  document.getElementById("esc-resume").addEventListener("click", closeEsc);
  els.escOverlay.addEventListener("click", (e) => {
    if (e.target === els.escOverlay) closeEsc();
  });
  // Opção da máscara de runas, no menu do ESC junto das outras coisas
  // de sistema. Vale na hora pros próximos textos e aberturas do
  // livrinho, e fica salva nas preferências (não no save do jogo).
  const btnRunes = document.getElementById("do-runes");
  function refreshRunesBtn() {
    if (btnRunes) btnRunes.textContent = runeMaskOn ? "Máscara de runas: Ligada" : "Máscara de runas: Desligada";
  }
  if (btnRunes) {
    btnRunes.addEventListener("click", () => {
      runeMaskOn = !runeMaskOn;
      savePrefs();
      refreshRunesBtn();
      els.escMsg.textContent = runeMaskOn ? "Máscara de runas ligada." : "Máscara de runas desligada.";
    });
    refreshRunesBtn();
  }
  document.getElementById("do-save").addEventListener("click", () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    els.escMsg.textContent = "Progresso salvo!";
  });
  document.getElementById("do-load").addEventListener("click", () => {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      els.escMsg.textContent = "Nenhum save encontrado.";
      return;
    }
    const parsedSave = JSON.parse(raw);
    Object.assign(state, parsedSave);
    // Save antigo (sem o campo "log") não sobrescreve o array via
    // assign — sem este corte, a folha herdaria a abertura exibida
    // no boot, atrás da tela de título. Folha de save antigo = vazia.
    if (!Array.isArray(parsedSave.log)) state.log = [];
    seenHypotheses = state.hypotheses.length;
    closeEsc();
    if (state.currentScene) { logReplayGuard = true; startScene(state.currentScene); }
    else renderDistrict(state.district);
  });
  function showTitleScreen() {
    let saved = null;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (_) {
      saved = null;
    }
    if (saved && saved.day) {
      const per = PERIODS[saved.periodIndex] || PERIODS[0];
      els.titleContinue.title = `Dia ${saved.day} · ${per.label}`;
      els.titleContinue.classList.remove("hidden");
    } else {
      els.titleContinue.title = "";
      els.titleContinue.classList.add("hidden");
    }
    els.titleScreen.classList.remove("hidden", "closing");
  }

  function hideTitleScreen() {
    els.titleScreen.classList.add("closing");
    setTimeout(() => {
      if (els.titleScreen.classList.contains("closing")) {
        els.titleScreen.classList.add("hidden");
      }
    }, 780);
  }

  els.titleNew.addEventListener("click", () => {
    Object.assign(state, defaultState());
    seenHypotheses = 0;
    hideTitleScreen();
    startScene("abertura_1");
  });

  els.titleContinue.addEventListener("click", () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsedSave = JSON.parse(raw);
        Object.assign(state, parsedSave);
        if (!Array.isArray(parsedSave.log)) state.log = [];
        seenHypotheses = state.hypotheses.length;
      }
    } catch (_) {}
    hideTitleScreen();
    if (state.currentScene) { logReplayGuard = true; startScene(state.currentScene); }
    else renderDistrict(state.district);
  });

  document.getElementById("do-title").addEventListener("click", () => {
    closeEsc();
    showTitleScreen();
  });

  document.getElementById("do-reset").addEventListener("click", () => {
    Object.assign(state, defaultState());
    seenHypotheses = 0;
    closeEsc();
    startScene("abertura_1");
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Tab" || e.key === "Alt") && els.stage.classList.contains("exploring")) {
      els.hotspotsLayer.classList.add("reveal-zones");
    }
    if (bookTab === "inventarios" && !els.bookOverlay.classList.contains("hidden")) {
      if (e.key === "ArrowRight" && invSpread < invSpreads() - 1) { invSpread += 1; renderBook(); return; }
      if (e.key === "ArrowLeft" && invSpread > 0) { invSpread -= 1; renderBook(); return; }
    }
    if (e.key !== "Escape") return;
    if (!els.titleScreen.classList.contains("hidden")) return;
    if (!els.escOverlay.classList.contains("hidden")) closeEsc();
    else if (!els.logOverlay.classList.contains("hidden")) closeLog();
    else if (!els.bookOverlay.classList.contains("hidden")) closeBook();
    else openEsc();
  });
  document.addEventListener("keyup", (e) => {
    if (e.key === "Tab" || e.key === "Alt") {
      els.hotspotsLayer.classList.remove("reveal-zones");
    }
  });
  window.addEventListener("blur", () => els.hotspotsLayer.classList.remove("reveal-zones"));

  // Preload CG frames so cuts (e.g. cabisbaixo -> olho-firme -> cabisbaixo) are instant
  [
    "assets/cg/resh-anotando.webp",
    "assets/cg/resh-anotando-seria.webp",
    "assets/cg/resh-anotando-assustada.webp",
    "assets/cg/resh-anotando-triste.webp",
    "assets/cg/resh-anotando-sorriso.webp",
    "assets/cg/zoio-entrega.webp",
    "assets/cg/zoio-cabisbaixo.webp",
    "assets/cg/zoio-olho-firme.webp",
    "assets/cg/resh-rasgo-cotovelo.webp",
    "assets/ui/tubo-nixie-aceso.webp",
    "assets/ui/tubo-nixie-apagado.webp"
  ].forEach((src) => {
    const img = new Image();
    img.src = src;
  });

  window.VN = {
    state,
    hasBag,
    getDailyOrder,
    renderDistrict,
    renderInterior,
    startScene,
    openLog,
    setPeriod: (i) => {
      state.periodIndex = Math.max(0, Math.min(2, i));
      if (!state.currentScene) renderDistrict(state.district);
      else renderHud();
    }
  };
  initParticles();
  startScene("abertura_1");
  showTitleScreen();
})();
