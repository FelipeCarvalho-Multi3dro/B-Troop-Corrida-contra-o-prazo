window.BTroop = window.BTroop || {};

BTroop.DATA = {
  characters: [
    {
      id: 'morgan',
      name: 'Morgan',
      title: 'O Patriarca do Código',
      role: 'Desenvolvedor Sênior',
      description: '10 anos de empresa e praticamente um dos donos. O mais alto da squad e guardião dos sistemas legados. Arquirrival de Bia.',
      abilityName: 'Senioridade Suprema',
      abilityDesc: 'Dispara linhas de código que destroem os obstáculos à sua frente.',
      cooldown: 7.5,
      color: '#38bdf8',
      heightScale: 1.18,
      quotes: [
        'Isso aí já foi discutido uns oito anos atrás.',
        'Na minha época era diferente.',
        'Eu avisei que isso ia dar problema.',
        'Deve ser alguma coisa no legado.'
      ],
      rivalId: 'bia'
    },
    {
      id: 'bia',
      name: 'Bia',
      title: 'A Arauta do Caos',
      role: 'Product Owner',
      description: 'Baixinha, elétrica e capaz de falar sobre cinco assuntos ao mesmo tempo. Mestre em sumir misteriosamente das reuniões. Arquirrival de Morgan.',
      abilityName: 'Saí da Reunião',
      abilityDesc: 'Desaparece temporariamente, ficando imune aos obstáculos.',
      cooldown: 8.5,
      color: '#a3e635',
      heightScale: 0.84,
      quotes: [
        'Ah, aproveitando, tem outra coisinha...',
        'Rapidinho, gente.',
        'Preciso entrar em outra reunião.',
        'Morgan, não é bem assim.'
      ],
      rivalId: 'morgan'
    },
    {
      id: 'cesar',
      name: 'Cesar',
      title: 'O Gladiador do Multiplayer',
      role: 'Product Owner',
      description: 'Piadista nato e inimigo declarado de jogos single-player. Ainda não superou a falta de co-op aqui.',
      abilityName: 'Enterrada Suprema',
      abilityDesc: 'Executa um superpulo e destrói obstáculos próximos ao aterrissar.',
      cooldown: 7.5,
      color: '#60a5fa',
      heightScale: 1.12,
      quotes: [
        'Mas esse jogo tem multiplayer?',
        'Single-player não dá.',
        'Isso aí era uma enterrada fácil.',
        'Foi mal, não resisti à piada.'
      ]
    },
    {
      id: 'manza',
      name: 'Manza',
      title: 'O Jovem Ancião',
      role: 'Consultor Funcional',
      description: 'Jovem na carteira de identidade, idoso na coluna. Sempre bem-humorado e com uma história improvável sobre saúde para contar.',
      abilityName: 'Atestado Médico',
      abilityDesc: 'Ativa proteção para sobreviver a uma colisão fatal e continuar correndo.',
      cooldown: 11,
      color: '#f87171',
      heightScale: 0.96,
      quotes: [
        'Minha coluna não aguenta mais.',
        'Rapaz, vocês não sabem o que aconteceu comigo.',
        'Acho que vou precisar marcar um médico.',
        'Na minha idade é complicado.'
      ]
    },
    {
      id: 'felipe',
      name: 'Felipe',
      title: 'O Guardião da Roça',
      role: 'Desenvolvedor',
      description: 'Mineiro tranquilo do interior e o mais calado da squad. Resolve o caos no silêncio enquanto toma um cafezinho passado na hora.',
      abilityName: 'Sossego Mineiro',
      abilityDesc: 'Desacelera temporariamente o cenário e os obstáculos, facilitando desvios.',
      cooldown: 9,
      color: '#facc15',
      heightScale: 0.98,
      quotes: [
        'Uai.',
        'Trem complicado, sô.',
        'Aqui na roça não tem disso, não.',
        'Uai, já resolvi aqui.',
        'Vou ali tomar um café.'
      ]
    },
    {
      id: 'lins',
      name: 'Lins',
      title: 'O Berserker da Insatisfação',
      role: 'Consultor Funcional',
      description: 'Direto ao ponto e com paciência negativa para demandas absurdas. Sua força cresce junto com a indignação.',
      abilityName: 'Fúria do Cliente',
      abilityDesc: 'Entra em modo fúria, ficando invulnerável e destruindo tudo pela frente.',
      cooldown: 9.5,
      color: '#fb923c',
      heightScale: 1.04,
      quotes: [
        'Cara, não é possível.',
        'O cliente pediu isso mesmo?',
        'Que projeto desgraçado.',
        'Eu falei que isso ia dar problema.',
        'Lá vem mais uma demanda.'
      ]
    },
    {
      id: 'bruninha',
      name: 'Bruninha',
      title: 'A Comandante Suprema',
      role: 'Líder da Squad',
      description: 'Baixinha e incansável, mãe de gêmeas e gestora de outras oito crianças no trabalho. Mantém a B-Troop longe do colapso.',
      abilityName: 'Deixa Que Eu Resolvo',
      abilityDesc: 'Emite uma onda de autoridade que remove todos os obstáculos da tela.',
      cooldown: 10,
      color: '#2dd4bf',
      heightScale: 0.85,
      quotes: [
        'Gente, vamos focar.',
        'Deixa que eu resolvo.',
        'Precisamos alinhar isso.',
        'Não vamos criar mais problemas, por favor.',
        'Tenho duas bebês em casa e oito crianças no trabalho.'
      ]
    },
    {
      id: 'lucao',
      name: 'Lucão',
      title: 'O Bardo da Madrugada',
      role: 'Consultor Funcional',
      description: 'Roqueiro, imitador nato e movido a paçoca às 4h da manhã. Ninguém sabe quando ele dorme, mas o código sai.',
      abilityName: 'Overdose de Paçoca',
      abilityDesc: 'Fica invulnerável com som de guitarra e multiplica a pontuação por 2x.',
      cooldown: 10,
      color: '#c084fc',
      heightScale: 1.05,
      quotes: [
        'Terminei isso umas quatro da manhã.',
        'Alguém tem uma paçoca aí?',
        'Bora colocar um rock.',
        'Ainda tá cedo.',
        'Quer que eu imite quem?'
      ]
    }
  ],

  phases: [
    {
      id: 'planning',
      name: 'Planning',
      minScore: 0,
      speedMult: 1.0,
      skyTop: '#bae6fd',
      skyBottom: '#e0f2fe',
      wallColor: '#f1f5f9',
      wallStripe: '#cbd5e1',
      floorTop: '#64748b',
      floorBody: '#475569',
      accent: '#38bdf8',
      badgeBg: '#4ade80',
      message: 'Planning tranquila! Post-its alinhados e café quentinho.'
    },
    {
      id: 'dev',
      name: 'Desenvolvimento',
      minScore: 500,
      speedMult: 1.16,
      skyTop: '#7dd3fc',
      skyBottom: '#fef3c7',
      wallColor: '#e2e8f0',
      wallStripe: '#94a3b8',
      floorTop: '#475569',
      floorBody: '#334155',
      accent: '#facc15',
      badgeBg: '#facc15',
      message: 'Sprint em Dev! Fones ligados e café no modo automático.'
    },
    {
      id: 'qa',
      name: 'Homologação',
      minScore: 1000,
      speedMult: 1.32,
      skyTop: '#fb923c',
      skyBottom: '#fde68a',
      wallColor: '#ddd6fe',
      wallStripe: '#a78bfa',
      floorTop: '#581c87',
      floorBody: '#3b0764',
      accent: '#f97316',
      badgeBg: '#fb923c',
      message: 'Homologação! "Na minha máquina funcionava!"'
    },
    {
      id: 'deploy',
      name: 'Deploy',
      minScore: 2000,
      speedMult: 1.5,
      skyTop: '#1e1b4b',
      skyBottom: '#7f1d1d',
      wallColor: '#1f2937',
      wallStripe: '#374151',
      floorTop: '#450a0a',
      floorBody: '#1c1917',
      accent: '#ef4444',
      badgeBg: '#f87171',
      message: 'DEPLOY! Quem aprovou esse PR sem teste?!'
    },
    {
      id: 'friday',
      name: 'Sexta, 17h59',
      minScore: 3000,
      speedMult: 1.72,
      skyTop: '#09071a',
      skyBottom: '#4c1d95',
      wallColor: '#1e1b4b',
      wallStripe: '#312e81',
      floorTop: '#3b0764',
      floorBody: '#0f172a',
      accent: '#f472b6',
      badgeBg: '#e879f9',
      message: 'SEXTA 17h59! Caos corporativo absoluto! SEGURA!'
    }
  ],

  obstacles: [
    { id: 'bug', name: 'Bug Gigante', type: 'ground', width: 42, height: 34, speedBonus: 0, minPhase: 0 },
    { id: 'tickets', name: 'Pilha de Chamados', type: 'ground', width: 38, height: 50, speedBonus: 0, minPhase: 0 },
    { id: 'scope', name: 'Demanda Fora do Escopo', type: 'ground', width: 44, height: 38, speedBonus: 25, minPhase: 0 },
    { id: 'teams', name: 'Notificação do Teams', type: 'air', width: 56, height: 36, airHeight: 54, speedBonus: 20, minPhase: 0 },
    { id: 'meeting', name: 'Reunião Voadora', type: 'air', width: 58, height: 34, airHeight: 62, bob: true, speedBonus: 15, minPhase: 1 },
    { id: 'client', name: 'Cliente Enfurecido', type: 'ground', width: 40, height: 54, speedBonus: 45, minPhase: 1 },
    { id: 'docs', name: 'Documentação Desatualizada', type: 'air', width: 54, height: 34, airHeight: 56, bob: true, speedBonus: 10, minPhase: 1 },
    { id: 'deploy', name: 'Erro de Deploy', type: 'ground', width: 46, height: 42, speedBonus: 10, minPhase: 2 },
    { id: 'server', name: 'Servidor em Chamas', type: 'ground', width: 42, height: 58, speedBonus: 0, minPhase: 2 },
    { id: 'deadline', name: 'Prazo Impossível', type: 'ground', width: 44, height: 40, speedBonus: 95, minPhase: 2 }
  ],

  events: [
    { id: 'daily', name: 'Daily Infinita', desc: 'O cenário desacelerou... ninguém sabe quando acaba.', duration: 6, color: '#38bdf8' },
    { id: 'scope_change', name: 'Mudança de Escopo', desc: 'Novos obstáculos surgindo fora do combinado!', duration: 6.5, color: '#fb923c' },
    { id: 'approved', name: 'Cliente Aprovou!', desc: 'Pausa nos obstáculos. Aproveite esse milagre!', duration: 4.5, color: '#4ade80' },
    { id: 'prod_bug', name: 'Bug em Produção', desc: 'Dificuldade aumentada! Correria total!', duration: 6, color: '#ef4444' },
    { id: 'coffee', name: 'Hora do Café', desc: 'Habilidade especial recarregada imediatamente!', duration: 2.5, color: '#fbbf24' },
    { id: 'bruninha_in', name: 'Bruninha entrou na reunião', desc: 'Todos os obstáculos desapareceram por respeito!', duration: 3.5, color: '#2dd4bf' },
    { id: 'pacoca', name: 'Lucão encontrou uma paçoca', desc: 'Pontuação em DOBRO temporariamente!', duration: 6.5, color: '#c084fc' },
    { id: 'morgan_bia', name: 'Morgan e Bia discutindo!', desc: 'Caos visual no escritório! Segure firme!', duration: 5.5, color: '#f472b6' }
  ],

  getCharacter(id) {
    return this.characters.find((c) => c.id === id) || this.characters[0];
  },

  getPhase(score) {
    let active = this.phases[0];
    for (const p of this.phases) {
      if (score >= p.minScore) active = p;
    }
    return active;
  }
};
