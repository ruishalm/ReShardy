window.KORBIA_WORLD = {
  portraits: {
    resh: "assets/sprites/resh.png",
    torno: "assets/sprites/torno.png",
    coletores: "assets/sprites/coletores.png",
    cog: "assets/sprites/cog.png",
    automato: "assets/sprites/automato.png",
    rebit: "assets/sprites/rebit.png",
    kessel: "assets/sprites/kessel.png",
    mina: "assets/sprites/mina.png",
    orin: "assets/sprites/orin.png",
    varek: "assets/sprites/varek.png"
  },
  districts: {
    mapa: {
      name: "Korbia · Mapa Cartográfico",
      bg: "../referencias/15_mapa_cartografico_cidade.jpg",
      lights: [],
      hotspots: [
        { label: "Centro · Cruzamento", x: 50, y: 50, action: { type: "goto", district: "centro" } },
        { label: "Leste · Oficinas", x: 75, y: 39, action: { type: "goto", district: "leste" } },
        { label: "Oeste · Ancoradouro", x: 24, y: 52, action: { type: "goto", district: "oeste" } },
        { label: "Norte · Setor Alto", x: 37, y: 24, action: { type: "goto", district: "norte" } },
        { label: "Sul · Residencial", x: 39, y: 62, action: { type: "goto", district: "sul" } },
        { label: "Depósito · Largo da Sucata", x: 71, y: 60, action: { type: "goto", district: "deposito" } },
        { label: "Passarela das Estrelas", x: 86, y: 62, kind: "sleep", action: { type: "goto", district: "estrelas" } }
      ]
    },
    leste: {
      name: "Leste · Cascos das Oficinas",
      bg: "../referencias/18_distrito_leste_oficinas.jpg",
      lights: [{ x: 79, y: 66 }, { x: 65, y: 68 }, { x: 18, y: 62 }],
      hotspots: [
        { label: "Sr. Torno (Oficina)", x: 81, y: 60, kind: "npc", action: { type: "scene", sceneId: "leste_torno" } },
        { label: "Rebit (Caldeiraria)", x: 60, y: 61, kind: "npc", action: { type: "scene", sceneId: "leste_rebit" } },
        { label: "Voltar ao Mapa", x: 8, y: 6, action: { type: "goto", district: "mapa" } }
      ]
    },
    centro: {
      name: "Centro · Cruzamento",
      bg: "../referencias/17_distrito_centro_cruzamento.jpg",
      lights: [{ x: 50, y: 52 }, { x: 32, y: 31 }, { x: 62, y: 37 }],
      hotspots: [
        { label: "Kessel (Balão-Lámen)", x: 50, y: 57, kind: "npc", action: { type: "scene", sceneId: "centro_kessel" } },
        { label: "Mina (Costureira)", x: 19, y: 49, kind: "npc", action: { type: "scene", sceneId: "centro_mina" } },
        { label: "Observar Cogs na Passarela", x: 37, y: 61, kind: "npc", action: { type: "scene", sceneId: "centro_cog_ritual" } },
        { label: "Voltar ao Mapa", x: 8, y: 6, action: { type: "goto", district: "mapa" } }
      ]
    },
    oeste: {
      name: "Oeste · Ancoradouro",
      bg: "../referencias/19_distrito_oeste_ancoradouro.jpg",
      lights: [{ x: 67, y: 49 }, { x: 77, y: 52 }],
      hotspots: [
        { label: "Biel & Brida (Doca)", x: 65, y: 58, kind: "npc", action: { type: "scene", sceneId: "oeste_coletores" } },
        { label: "Biblioteca do Velho Doido", x: 86, y: 44, kind: "npc", action: { type: "scene", sceneId: "oeste_velho_doido" } },
        { label: "Voltar ao Mapa", x: 8, y: 6, action: { type: "goto", district: "mapa" } }
      ]
    },
    norte: {
      name: "Norte · Setor Alto",
      bg: "../referencias/20b_distrito_norte_clicavel.jpg",
      lights: [{ x: 22, y: 55 }, { x: 64, y: 56 }],
      hotspots: [
        { label: "Varek (Posto de Vigia)", x: 22, y: 58, kind: "npc", action: { type: "scene", sceneId: "norte_varek" } },
        { label: "Casco Lacrado", x: 64, y: 54, kind: "npc", action: { type: "scene", sceneId: "norte_automato" } },
        { label: "Voltar ao Mapa", x: 8, y: 6, action: { type: "goto", district: "mapa" } }
      ]
    },
    sul: {
      name: "Sul · Residencial",
      bg: "../referencias/21_distrito_sul_residencial.jpg",
      lights: [{ x: 14, y: 44 }, { x: 74, y: 46 }],
      hotspots: [
        { label: "Bico: Rito do Cilindro", x: 79, y: 46, kind: "npc", action: { type: "scene", sceneId: "sul_rito_cilindro" } },
        { label: "Casa da Resh (Dormir)", x: 12, y: 52, kind: "sleep", action: { type: "scene", sceneId: "dormir_casa" } },
        { label: "Voltar ao Mapa", x: 8, y: 6, action: { type: "goto", district: "mapa" } }
      ]
    },
    deposito: {
      name: "Depósito · Largo da Sucata",
      bg: "../referencias/16_distrito_deposito_sucata.jpg",
      lights: [{ x: 45, y: 55 }],
      hotspots: [
        { label: "Orin (Ferro-Velho)", x: 24, y: 61, kind: "npc", action: { type: "scene", sceneId: "deposito_orin" } },
        { label: "Garimpar Mecanismos", x: 56, y: 56, kind: "npc", action: { type: "scene", sceneId: "deposito_garimpo" } },
        { label: "Passarela das Estrelas ▸", x: 86, y: 60, kind: "sleep", action: { type: "goto", district: "estrelas" } },
        { label: "Voltar ao Mapa", x: 8, y: 6, action: { type: "goto", district: "mapa" } }
      ]
    },
    estrelas: {
      name: "Passarela das Estrelas",
      bg: "../referencias/01c_cidade_noite_estrelas_passarela.jpg",
      lights: [{ x: 69, y: 76 }],
      hotspots: [
        { label: "Descansar / Dormir sob as Estrelas", x: 60, y: 56, kind: "sleep", action: { type: "scene", sceneId: "dormir_estrelas" } },
        { label: "Voltar ao Depósito", x: 20, y: 60, action: { type: "goto", district: "deposito" } },
        { label: "Voltar ao Mapa", x: 8, y: 6, action: { type: "goto", district: "mapa" } }
      ]
    }
  }
};
