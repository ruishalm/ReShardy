window.KORBIA_WORLD = {
  portraits: {
    resh: "assets/sprites/resh.png",
    resh_seria: "assets/sprites/resh_seria.png",
    resh_tensa: "assets/sprites/resh_tensa.png",
    torno: "assets/sprites/torno.png",
    coletores: "assets/sprites/coletores.png",
    cog: "assets/sprites/cog.png",
    automato: "assets/sprites/automato.png",
    rebit: "assets/sprites/rebit.png",
    kessel: "assets/sprites/kessel.png",
    mina: "assets/sprites/mina.png",
    orin: "assets/sprites/orin.png",
    varek: "assets/sprites/varek.png",
    velho_doido: "assets/sprites/velho_doido.png",
    vizinha_sul: "assets/sprites/vizinha_sul.png",
    jovem_kessel: "assets/sprites/jovem_kessel.png"
  },
  // Arte de rosto dedicada pros monólogos (cenas com solo: true): no
  // solo, o engine exibe este asset no lugar do sprite de torso. Os
  // rostos foram recortados em resolução nativa das artes originais
  // (o rosto dentro do sprite de torso tinha só ~110×140 px úteis).
  portraitFaceAsset: {
    resh: "assets/sprites/rosto_resh.png",
    resh_seria: "assets/sprites/rosto_resh_seria.png",
    resh_tensa: "assets/sprites/rosto_resh_tensa.png"
  },
  // Enquadramento de rosto pros monólogos: a arte de rosto já vem
  // enquadrada na cabeça, então o zoom CSS é só um respiro de ajuste.
  // scale = zoom da ampliação; x/y = centro do rosto em % da arte.
  // Só pros retratos da Resh: monólogo em que o retrato em cena é de
  // outro personagem (ex.: o Cog em centro_cog_ritual) segue de torso.
  portraitFace: {
    resh: { scale: 1.1, x: 50, y: 42 },
    resh_seria: { scale: 0.74, x: 50, y: 10 },
    resh_tensa: { scale: 0.76, x: 50, y: 8 }
  },
  portraitFacing: {
    resh: "front",
    resh_seria: "left",
    resh_tensa: "left",
    torno: "right",
    coletores: "front",
    cog: "front",
    automato: "left",
    rebit: "front",
    kessel: "right",
    mina: "right",
    orin: "right",
    varek: "right",
    velho_doido: "right",
    vizinha_sul: "right",
    jovem_kessel: "left"
  },
  districts: {
    mapa: {
      name: "Korbia · Mapa Cartográfico",
      bg: "../referencias/15_mapa_cartografico_cidade.jpg",
      lights: [],
      hotspots: [
        { label: "Centro · Cruzamento", x: 50, y: 50, poly: "37,37 63,36 64,64 36,64", action: { type: "goto", district: "centro" } },
        { label: "Leste · Oficinas", x: 75, y: 39, poly: "60,24 85,20 84,52 63,54 58,36", action: { type: "goto", district: "leste" } },
        { label: "Oeste · Ancoradouro", x: 24, y: 52, poly: "12,41 33,40 34,66 15,67 11,53", action: { type: "goto", district: "oeste" } },
        { label: "Norte · Setor Alto", x: 37, y: 24, poly: "27,16 49,14 50,33 31,37 26,26", action: { type: "goto", district: "norte" } },
        { label: "Sul · Residencial", x: 39, y: 76, poly: "30,66 50,66 51,92 31,92", action: { type: "goto", district: "sul" } },
        { label: "Depósito · Largo da Sucata", x: 71, y: 70, poly: "56,57 86,58 88,91 55,83", action: { type: "goto", district: "deposito" } }
      ]
    },
    leste: {
      name: "Leste · Cascos das Oficinas",
      bg: "../referencias/18_distrito_leste_oficinas.jpg",
      lights: [
        { x: 64.85, y: 69.14, r: 14.2 }, { x: 96.27, y: 31.15, r: 11.7 },
        { x: 4.2, y: 71.25, r: 10.4 }, { x: 97.76, y: 30.83, r: 9.9 },
        { x: 55.96, y: 69.11, r: 9.8 }, { x: 81.99, y: 59.52, r: 9.4 },
        { x: 92.7, y: 33.47, r: 9.0 }, { x: 70.54, y: 39.01, r: 6.1 },
        { x: 91.52, y: 58.58, r: 6.1 }, { x: 59.38, y: 60.71, r: 6.1 },
        { x: 16.67, y: 66.01, r: 6.1 }, { x: 87.33, y: 68.97, r: 6.1 },
        { x: 85.19, y: 68.72, r: 5.2 }, { x: 86.07, y: 69.08, r: 5.2 },
        { x: 17.56, y: 32.13, r: 3.4 }, { x: 6.03, y: 48.15, r: 3.4 },
        { x: 75.82, y: 75.0, r: 3.4 }, { x: 65.78, y: 40.98, r: 3.3 },
        { x: 34.45, y: 49.06, r: 3.3 }, { x: 7.52, y: 71.81, r: 3.3 },
        { x: 73.36, y: 45.93, r: 3.2 }
      ],
      hotspots: [
        { label: "Sr. Torno · Oficina", x: 81, y: 70, kind: "npc", poly: "68,47 95,45 96,86 70,86", action: { type: "interior", interior: "torno" } },
        { label: "Rebit · Caldeiraria", x: 60, y: 71, kind: "npc", poly: "50,50 69,48 69,85 51,83", action: { type: "interior", interior: "rebit" } },
        { label: "← Voltar ao Mapa", nav: true, action: { type: "goto", district: "mapa" } }
      ]
    },
    centro: {
      name: "Centro · Cruzamento",
      bg: "../referencias/17_distrito_centro_cruzamento.jpg",
      lights: [
        { x: 21.07, y: 19.28, r: 15.7 }, { x: 93.67, y: 43.72, r: 12.4 },
        { x: 47.91, y: 52.0, r: 12.2 }, { x: 87.77, y: 27.56, r: 12.0 },
        { x: 96.72, y: 43.6, r: 11.5 }, { x: 60.33, y: 29.18, r: 11.4 },
        { x: 39.47, y: 50.73, r: 11.4 }, { x: 10.55, y: 27.63, r: 11.3 },
        { x: 60.38, y: 49.61, r: 11.2 }, { x: 61.75, y: 24.64, r: 10.0 },
        { x: 49.72, y: 33.51, r: 9.1 }, { x: 77.7, y: 12.67, r: 8.2 },
        { x: 46.32, y: 50.53, r: 8.2 }, { x: 31.43, y: 19.18, r: 7.0 },
        { x: 72.84, y: 19.38, r: 7.0 }, { x: 13.32, y: 41.34, r: 7.0 },
        { x: 10.12, y: 42.92, r: 6.9 }, { x: 29.43, y: 17.65, r: 6.7 },
        { x: 15.22, y: 40.81, r: 6.7 }, { x: 85.45, y: 41.2, r: 6.7 },
        { x: 3.68, y: 42.53, r: 6.7 }, { x: 85.86, y: 56.22, r: 4.8 },
        { x: 89.33, y: 57.01, r: 4.5 }, { x: 21.87, y: 29.89, r: 4.2 },
        { x: 89.73, y: 42.18, r: 4.2 }, { x: 65.78, y: 38.37, r: 4.1 },
        { x: 91.22, y: 43.51, r: 4.1 }, { x: 23.07, y: 52.01, r: 4.0 }
      ],
      hotspots: [
        { label: "Kessel · Balão-Lámen", x: 50, y: 57, kind: "npc", poly: "37,39 63,39 62,74 38,74", action: { type: "interior", interior: "kessel" } },
        { label: "Mina · Costureira", x: 15, y: 46, kind: "npc", poly: "2,30 28,32 25,60 2,58", action: { type: "interior", interior: "mina" } },
        { label: "Passarela dos Cogs", x: 35, y: 75, kind: "npc", poly: "25,60 44,58 43,92 25,92", action: { type: "scene", sceneId: "centro_cog_ritual" } },
        { label: "← Voltar ao Mapa", nav: true, action: { type: "goto", district: "mapa" } }
      ]
    },
    oeste: {
      name: "Oeste · Ancoradouro",
      bg: "../referencias/19_distrito_oeste_ancoradouro.jpg",
      lights: [
        { x: 59.88, y: 62.08, r: 14.9 }, { x: 93.88, y: 76.08, r: 8.7 },
        { x: 94.88, y: 76.45, r: 8.6 }, { x: 79.13, y: 44.29, r: 8.3 },
        { x: 87.92, y: 47.95, r: 8.1 }, { x: 58.56, y: 28.31, r: 6.5 },
        { x: 61.65, y: 49.48, r: 5.5 }, { x: 21.9, y: 75.99, r: 5.5 },
        { x: 50.44, y: 46.03, r: 5.3 }, { x: 64.74, y: 49.87, r: 5.3 },
        { x: 45.42, y: 26.63, r: 5.2 }, { x: 49.78, y: 38.75, r: 5.2 },
        { x: 89.14, y: 19.17, r: 5.1 }, { x: 38.63, y: 24.07, r: 5.1 },
        { x: 49.0, y: 27.58, r: 4.7 }, { x: 47.28, y: 27.16, r: 4.6 },
        { x: 71.65, y: 37.04, r: 2.6 }, { x: 74.55, y: 46.3, r: 2.6 },
        { x: 86.09, y: 48.81, r: 2.6 }
      ],
      hotspots: [
        { label: "Biel & Brida · Doca", x: 64, y: 63, kind: "npc", poly: "45,46 82,45 81,82 47,78", action: { type: "interior", interior: "coletores" } },
        { label: "Biblioteca do Velho Doido", x: 86, y: 42, kind: "npc", poly: "75,26 98,25 99,58 76,55", action: { type: "interior", interior: "velho" } },
        { label: "← Voltar ao Mapa", nav: true, action: { type: "goto", district: "mapa" } }
      ]
    },
    norte: {
      name: "Norte · Setor Alto",
      bg: "../referencias/20b_distrito_norte_clicavel.jpg",
      lights: [
        { x: 19.46, y: 75.0, r: 9.5 }, { x: 22.4, y: 73.84, r: 8.3 },
        { x: 87.05, y: 62.68, r: 5.6 }, { x: 68.82, y: 49.06, r: 5.3 },
        { x: 60.04, y: 49.21, r: 5.3 }, { x: 34.38, y: 86.26, r: 5.2 },
        { x: 61.99, y: 86.65, r: 5.1 }, { x: 25.83, y: 95.26, r: 5.1 },
        { x: 43.23, y: 65.47, r: 5.0 }, { x: 29.17, y: 67.85, r: 5.0 },
        { x: 27.39, y: 93.94, r: 5.0 }, { x: 28.63, y: 92.46, r: 4.9 },
        { x: 62.28, y: 61.39, r: 4.8 }, { x: 9.01, y: 87.53, r: 4.6 },
        { x: 6.44, y: 60.71, r: 4.1 }, { x: 34.67, y: 68.72, r: 4.1 },
        { x: 5.25, y: 60.78, r: 3.7 }, { x: 33.82, y: 69.11, r: 3.7 },
        { x: 27.64, y: 84.85, r: 3.7 }, { x: 75.04, y: 88.03, r: 3.7 },
        { x: 17.67, y: 88.43, r: 3.7 }, { x: 78.98, y: 91.47, r: 3.7 },
        { x: 8.74, y: 80.89, r: 2.8 }
      ],
      hotspots: [
        { label: "Varek · Posto de Vigia", x: 20, y: 64, kind: "npc", poly: "6,48 33,48 31,84 8,84", action: { type: "interior", interior: "varek" } },
        { label: "Casco Lacrado", x: 64, y: 60, kind: "npc", poly: "52,48 76,47 75,74 53,73", action: { type: "scene", sceneId: "norte_automato" } },
        { label: "← Voltar ao Mapa", nav: true, action: { type: "goto", district: "mapa" } }
      ]
    },
    sul: {
      name: "Sul · Residencial",
      bg: "../referencias/21_distrito_sul_cogumelos_dourados.jpg",
      lights: [
        { x: 5.06, y: 22.3, r: 14.4 }, { x: 5.95, y: 60.15, r: 12.1 },
        { x: 73.12, y: 52.91, r: 11.1 }, { x: 77.87, y: 54.22, r: 10.7 },
        { x: 75.85, y: 84.15, r: 9.4 }, { x: 14.84, y: 26.41, r: 8.5 },
        { x: 90.77, y: 42.6, r: 8.5 }, { x: 10.22, y: 58.84, r: 8.5 },
        { x: 12.92, y: 57.26, r: 8.4 }, { x: 22.47, y: 20.77, r: 8.2 },
        { x: 92.34, y: 33.86, r: 8.2 }, { x: 80.88, y: 35.99, r: 8.1 },
        { x: 16.51, y: 73.15, r: 8.0 }, { x: 35.49, y: 74.62, r: 7.9 },
        { x: 75.62, y: 34.96, r: 7.5 }, { x: 65.61, y: 64.28, r: 6.8 },
        { x: 77.38, y: 23.79, r: 6.7 }, { x: 96.18, y: 19.7, r: 6.6 },
        { x: 59.19, y: 81.08, r: 6.4 }, { x: 91.82, y: 13.89, r: 6.2 },
        { x: 33.79, y: 33.06, r: 6.0 }, { x: 66.72, y: 88.94, r: 5.9 },
        { x: 95.08, y: 35.62, r: 5.8 }, { x: 33.88, y: 85.42, r: 5.4 },
        { x: 42.89, y: 27.71, r: 4.7 }, { x: 35.53, y: 15.41, r: 4.6 },
        { x: 55.54, y: 40.81, r: 4.4 }, { x: 61.32, y: 51.97, r: 4.3 },
        { x: 37.09, y: 38.36, r: 4.1 }, { x: 59.67, y: 51.39, r: 4.1 },
        { x: 36.46, y: 59.72, r: 4.1 }, { x: 59.49, y: 62.43, r: 4.1 },
        { x: 41.74, y: 81.94, r: 4.1 }, { x: 39.25, y: 83.73, r: 4.1 },
        { x: 32.33, y: 36.31, r: 3.7 }, { x: 33.59, y: 37.63, r: 3.7 },
        { x: 34.93, y: 38.16, r: 3.7 }, { x: 36.12, y: 38.43, r: 3.7 },
        { x: 62.98, y: 41.6, r: 3.7 }, { x: 33.59, y: 50.2, r: 3.7 },
        { x: 35.83, y: 52.45, r: 3.7 }, { x: 40.59, y: 58.8, r: 3.7 },
        { x: 39.25, y: 59.06, r: 3.7 }, { x: 63.28, y: 63.69, r: 3.7 },
        { x: 43.34, y: 65.54, r: 3.7 }, { x: 45.24, y: 38.36, r: 3.4 },
        { x: 55.43, y: 56.88, r: 3.4 }, { x: 57.22, y: 57.28, r: 3.4 },
        { x: 88.92, y: 22.35, r: 3.3 }, { x: 90.4, y: 23.18, r: 3.2 },
        { x: 46.6, y: 54.19, r: 1.8 }, { x: 55.06, y: 73.54, r: 1.3 },
        { x: 56.03, y: 73.81, r: 1.3 }
      ],
      hotspots: [
        { label: "Festa de Casa Nova", x: 80, y: 44, kind: "npc", poly: "66,30 96,26 96,58 67,56", action: { type: "interior", interior: "vizinha" } },
        { label: "Casa da Resh", x: 10, y: 42, kind: "sleep", poly: "1,12 18,16 17,64 1,64", action: { type: "interior", interior: "casa_resh" } },
        { label: "← Voltar ao Mapa", nav: true, action: { type: "goto", district: "mapa" } }
      ]
    },
    deposito: {
      name: "Depósito · Largo da Sucata",
      bg: "../referencias/16_distrito_deposito_sucata.jpg",
      lights: [
        { x: 77.97, y: 24.62, r: 3.7 },
        { x: 48.21, y: 27.58, r: 3.7 },
        { x: 64.71, y: 29.0, r: 5.7 },
        { x: 17.37, y: 43.32, r: 3.4 },
        { x: 40.74, y: 45.22, r: 5.2 },
        { x: 3.33, y: 58.4, r: 4.0 },
        { x: 56.58, y: 95.3, r: 3.9 }
      ],
      hotspots: [
        { label: "Orin · Ferro-Velho", x: 26, y: 77, kind: "npc", poly: "5,55 50,62 46,96 4,94", action: { type: "interior", interior: "orin" } },
        { label: "Garimpar Mecanismos", x: 63, y: 55, kind: "npc", poly: "52,43 76,43 75,66 53,65", action: { type: "interior", interior: "garimpo" } },
        { label: "Passarela das Estrelas ▸", x: 82, y: 72, kind: "sleep", onlyNight: true, poly: "67,61 98,70 96,82 65,70", action: { type: "goto", district: "estrelas" } },
        { label: "← Voltar ao Mapa", nav: true, action: { type: "goto", district: "mapa" } }
      ]
    },
    estrelas: {
      name: "Passarela das Estrelas",
      bg: "../referencias/01c_cidade_noite_estrelas_passarela.jpg",
      lights: [
        { x: 68.71, y: 88.3, r: 24.7 },
        { x: 18.0, y: 38.41, r: 11.7 },
        { x: 99.73, y: 27.55, r: 9.9 },
        { x: 15.48, y: 44.2, r: 6.1 },
        { x: 20.39, y: 44.42, r: 6.1 },
        { x: 6.18, y: 45.11, r: 3.4 },
        { x: 28.12, y: 48.94, r: 3.4 },
        { x: 6.7, y: 54.1, r: 3.4 },
        { x: 17.81, y: 66.4, r: 3.6 }
      ],
      hotspots: [
        { label: "Descansar / Dormir sob as Estrelas", x: 61, y: 68, kind: "sleep", poly: "40,42 86,52 84,96 36,92", action: { type: "scene", sceneId: "dormir_estrelas" } },
        { label: "← Voltar ao Depósito", x: 22, y: 60, poly: "10,48 34,54 32,76 10,66", action: { type: "goto", district: "deposito" } },
        { label: "← Voltar ao Mapa", nav: true, action: { type: "goto", district: "mapa" } }
      ]
    }
  },
  interiors: {
    torno: {
      name: "Oficina do Sr. Torno",
      bg: "../referencias/39_lugar_oficina_torno.jpg",
      district: "leste",
      entryScene: "leste_torno",
      hotspots: [
        { label: "Sr. Torno · Oficina", x: 50, y: 55, kind: "npc", poly: "18,15 82,15 82,88 18,88", action: { type: "scene", sceneId: "leste_torno" } },
        { label: "← Sair · Leste", nav: true, action: { type: "goto", district: "leste" } }
      ]
    },
    rebit: {
      name: "Caldeiraria do Rebit",
      bg: "../referencias/32_lugar_caldeiraria_rebit.jpg",
      district: "leste",
      entryScene: "leste_rebit",
      hotspots: [
        { label: "Rebit · Caldeiraria", x: 50, y: 55, kind: "npc", poly: "18,15 82,15 82,88 18,88", action: { type: "scene", sceneId: "leste_rebit" } },
        { label: "← Sair · Leste", nav: true, action: { type: "goto", district: "leste" } }
      ]
    },
    kessel: {
      name: "Balão-Lámen do Kessel",
      bg: "../referencias/30_lugar_balao_lamen.jpg",
      district: "centro",
      entryScene: "centro_kessel",
      hotspots: [
        { label: "Kessel · Balão-Lámen", x: 62, y: 55, kind: "npc", poly: "28,12 96,12 96,88 28,88", action: { type: "scene", sceneId: "centro_kessel" } },
        { label: "← Sair · Centro", nav: true, action: { type: "goto", district: "centro" } }
      ]
    },
    mina: {
      name: "Ateliê da Mina",
      bg: "../referencias/40_lugar_atelie_mina.jpg",
      district: "centro",
      entryScene: "centro_mina",
      hotspots: [
        { label: "Mina · Ateliê", x: 50, y: 55, kind: "npc", poly: "18,15 82,15 82,88 18,88", action: { type: "scene", sceneId: "centro_mina" } },
        { label: "← Sair · Centro", nav: true, action: { type: "goto", district: "centro" } }
      ]
    },
    coletores: {
      name: "Doca de Biel & Brida",
      bg: "../referencias/33_lugar_doca_coletores.jpg",
      district: "oeste",
      entryScene: "oeste_coletores",
      hotspots: [
        { label: "Biel & Brida · Doca", x: 50, y: 55, kind: "npc", poly: "18,15 82,15 82,88 18,88", action: { type: "scene", sceneId: "oeste_coletores" } },
        { label: "← Sair · Oeste", nav: true, action: { type: "goto", district: "oeste" } }
      ]
    },
    velho: {
      name: "Biblioteca do Velho Guardião",
      bg: "../referencias/31_lugar_biblioteca_velho_doido.jpg",
      district: "oeste",
      entryScene: "oeste_velho_doido",
      hotspots: [
        { label: "Velho Guardião · Biblioteca", x: 55, y: 50, kind: "npc", poly: "18,12 88,12 88,88 18,88", action: { type: "scene", sceneId: "oeste_velho_doido" } },
        { label: "← Sair · Oeste", nav: true, action: { type: "goto", district: "oeste" } }
      ]
    },
    varek: {
      name: "Posto do Varek",
      bg: "../referencias/42_lugar_posto_varek.jpg",
      district: "norte",
      entryScene: "norte_varek",
      hotspots: [
        { label: "Varek · Posto de Vigia", x: 50, y: 55, kind: "npc", poly: "18,15 82,15 82,88 18,88", action: { type: "scene", sceneId: "norte_varek" } },
        { label: "← Sair · Norte", nav: true, action: { type: "goto", district: "norte" } }
      ]
    },
    vizinha: {
      name: "Casa da Vizinha do Sul",
      bg: "../referencias/43_lugar_casa_vizinha_sul.jpg",
      district: "sul",
      entryScene: "sul_rito_cilindro",
      hotspots: [
        { label: "Festa de Casa Nova", x: 55, y: 55, kind: "npc", poly: "18,15 88,15 88,88 18,88", action: { type: "scene", sceneId: "sul_rito_cilindro" } },
        { label: "← Sair · Sul", nav: true, action: { type: "goto", district: "sul" } }
      ]
    },
    casa_resh: {
      name: "Casa da Resh",
      bg: "../referencias/38_lugar_quarto_resh.jpg",
      district: "sul",
      // Quarto tratado como lugar, não como lista: cada objeto da arte é
      // um hotspot com a ação dele (cilindros = pasta, cama = dormir,
      // escotilha = olhar a cidade). As cenas e regras são as que já
      // existiam no hub sul_casa_resh, que fica nos dados como fallback.
      hotspots: [
        { label: "Cilindros de pasta", x: 81, y: 47, kind: "object", poly: "71,27 91,27 91,67 72,66", action: { type: "scene", sceneId: "sul_casa_cilindros_menu" } },
        { label: "Escotilha · Olhar a cidade", x: 57, y: 41, kind: "object", poly: "47,20 68,20 68,62 47,62", action: { type: "scene", sceneId: "sul_casa_janela" } },
        { label: "Cama · Dormir", x: 28, y: 68, kind: "sleep", poly: "11,50 46,44 47,92 13,95", action: { type: "scene", sceneId: "dormir_casa" } },
        { label: "← Sair · Sul", nav: true, action: { type: "goto", district: "sul" } }
      ]
    },
    orin: {
      name: "Ferro-Velho do Orin",
      bg: "../referencias/41_lugar_ferrovelho_orin.jpg",
      district: "deposito",
      entryScene: "deposito_orin",
      hotspots: [
        { label: "Orin · Ferro-Velho", x: 45, y: 58, kind: "npc", poly: "12,15 80,15 80,90 12,90", action: { type: "scene", sceneId: "deposito_orin" } },
        { label: "← Sair · Depósito", nav: true, action: { type: "goto", district: "deposito" } }
      ]
    },
    garimpo: {
      name: "Pilha de Mecanismos",
      bg: "../referencias/36_lugar_pilha_mecanismos.jpg",
      district: "deposito",
      hotspots: [
        { label: "Garimpar na Pilha", x: 50, y: 55, kind: "npc", poly: "15,12 85,12 85,88 15,88", action: { type: "scene", sceneId: "deposito_garimpo" } },
        { label: "← Sair · Depósito", nav: true, action: { type: "goto", district: "deposito" } }
      ]
    }
  },
  interiorLights: {
    "../referencias/30_lugar_balao_lamen.jpg": [
      { x: 39.57, y: 29.15, r: 28.3 }, { x: 53.24, y: 31.94, r: 22.3 },
      { x: 66.03, y: 35.78, r: 18.3 }, { x: 59.52, y: 34.66, r: 16.9 },
      { x: 30.42, y: 65.19, r: 11.2 }, { x: 26.87, y: 54.87, r: 9.3 },
      { x: 29.26, y: 65.51, r: 8.3 }, { x: 28.47, y: 66.1, r: 6.8 },
      { x: 31.57, y: 65.81, r: 6.3 }, { x: 24.19, y: 54.02, r: 6.1 },
      { x: 29.65, y: 54.28, r: 6.1 }
    ],
    "../referencias/31_lugar_biblioteca_velho_doido.jpg": [
      { x: 72.03, y: 22.25, r: 20.4 }, { x: 58.11, y: 24.05, r: 17.0 },
      { x: 56.44, y: 35.38, r: 13.3 }, { x: 73.77, y: 36.17, r: 13.3 }
    ],
    "../referencias/32_lugar_caldeiraria_rebit.jpg": [
      { x: 39.23, y: 54.97, r: 25.7 }, { x: 31.21, y: 25.1, r: 18.2 },
      { x: 71.99, y: 24.38, r: 16.7 }, { x: 53.02, y: 36.98, r: 11.3 },
      { x: 73.92, y: 37.1, r: 11.3 }
    ],
    "../referencias/33_lugar_doca_coletores.jpg": [
      { x: 20.62, y: 25.77, r: 16.6 }, { x: 43.77, y: 57.76, r: 12.8 },
      { x: 54.28, y: 34.99, r: 8.3 }
    ],
    "../referencias/34_lugar_casa_coletores.jpg": [
      { x: 55.1, y: 26.35, r: 23.3 }
    ],
    "../referencias/36_lugar_pilha_mecanismos.jpg": [
      { x: 6.72, y: 11.04, r: 37.2 }, { x: 46.15, y: 27.89, r: 15.4 },
      { x: 92.22, y: 30.03, r: 9.8 }
    ],
    "../referencias/38_lugar_quarto_resh.jpg": [
      { x: 50.14, y: 19.16, r: 25.0 }, { x: 86.79, y: 43.79, r: 8.3 },
      { x: 79.63, y: 42.16, r: 5.8 }, { x: 81.1, y: 41.2, r: 5.0 },
      { x: 84.08, y: 42.26, r: 4.0 }, { x: 75.52, y: 41.14, r: 3.9 }
    ],
    "../referencias/39_lugar_oficina_torno.jpg": [
      { x: 53.46, y: 16.48, r: 25.9 }, { x: 42.58, y: 20.72, r: 25.7 },
      { x: 61.8, y: 40.8, r: 5.7 }, { x: 82.93, y: 85.07, r: 3.7 },
      { x: 93.51, y: 78.9, r: 3.3 }, { x: 77.41, y: 87.2, r: 3.1 },
      { x: 83.26, y: 77.93, r: 3.0 }, { x: 93.0, y: 80.54, r: 2.7 },
      { x: 83.03, y: 74.22, r: 2.4 }, { x: 81.45, y: 86.99, r: 2.4 },
      { x: 78.93, y: 92.36, r: 2.4 }, { x: 86.69, y: 85.68, r: 2.3 },
      { x: 79.78, y: 80.22, r: 2.2 }, { x: 91.77, y: 82.94, r: 2.2 },
      { x: 88.22, y: 83.58, r: 2.2 }, { x: 92.99, y: 83.9, r: 2.2 },
      { x: 84.11, y: 76.26, r: 1.8 }, { x: 79.17, y: 77.99, r: 1.8 },
      { x: 78.64, y: 80.6, r: 1.8 }, { x: 85.52, y: 83.38, r: 1.8 },
      { x: 90.8, y: 92.14, r: 1.8 }
    ],
    "../referencias/40_lugar_atelie_mina.jpg": [
      { x: 66.79, y: 17.01, r: 21.0 }, { x: 52.8, y: 19.46, r: 19.4 },
      { x: 52.65, y: 30.34, r: 14.9 }, { x: 85.82, y: 46.35, r: 2.2 },
      { x: 76.76, y: 47.14, r: 2.0 }, { x: 81.69, y: 53.65, r: 2.0 }
    ],
    "../referencias/41_lugar_ferrovelho_orin.jpg": [
      { x: 26.48, y: 28.75, r: 17.4 }, { x: 75.19, y: 28.29, r: 16.1 },
      { x: 32.03, y: 65.87, r: 13.4 }, { x: 66.65, y: 34.7, r: 12.2 },
      { x: 34.27, y: 34.76, r: 11.5 }
    ],
    "../referencias/42_lugar_posto_varek.jpg": [
      { x: 21.41, y: 38.65, r: 23.0 }, { x: 82.74, y: 38.24, r: 20.6 },
      { x: 7.06, y: 29.94, r: 6.1 }, { x: 92.75, y: 44.14, r: 4.9 }
    ],
    "../referencias/43_lugar_casa_vizinha_sul.jpg": [
      { x: 48.59, y: 17.0, r: 23.4 }, { x: 70.16, y: 17.81, r: 21.0 },
      { x: 11.56, y: 61.25, r: 19.2 }, { x: 19.78, y: 58.33, r: 14.3 },
      { x: 25.22, y: 56.25, r: 13.1 }, { x: 88.67, y: 45.38, r: 3.0 },
      { x: 86.48, y: 35.86, r: 2.9 }, { x: 76.79, y: 39.54, r: 2.8 },
      { x: 56.74, y: 43.32, r: 2.6 }, { x: 82.17, y: 46.09, r: 2.6 },
      { x: 82.71, y: 46.35, r: 2.6 }
    ]
  },
  // Âncoras nomeadas do quarto da Resh: a grade de pontos onde os
  // colecionáveis vão pousar quando roomProps for preenchido. Medidas
  // sobre a arte atual do quarto (38): prateleiras da esquerda, cama,
  // chão sob a escotilha e a bancada dos cilindros. Em renderRoomProps,
  // um prop pode usar { anchor: "prateleira" } em vez de x/y/h soltos.
  roomPropAnchors: {
    "../referencias/38_lugar_quarto_resh.jpg": {
      prateleira_alta: { x: 27, y: 30, h: 9 },
      prateleira: { x: 27, y: 44, h: 9 },
      pe_cama: { x: 40, y: 78, h: 11 },
      chao_janela: { x: 58, y: 84, h: 12 },
      bancada_cilindros: { x: 81, y: 62, h: 10 }
    }
  },
  roomProps: {}
};
