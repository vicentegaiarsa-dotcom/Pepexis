// ============================================================================
// CONSTANTES E ESTADO GLOBAL
// ============================================================================
const KEY = 'pepexis_v2';
const URGENCIA = { alta:'🔴 Alta', media:'🟡 Média', baixa:'🟢 Baixa', nada:'⚪ Nada' };
const LOCAL_OPTS = ['Papel Impresso','Caderno de Português','Caderno de História','Caderno de Ciências','Caderno Preto e Branco','Piano','Flauta','Livro','Computador','Maquete','Atividade Em Sala','Aplicativo'];

let S = {
  dark: false,
  page: 'atividades',
  ativView: 'kanban',
  search: '',
  statusFilter: 'all',
  sortBy: 'date',
  bases: [],
  baseId: null,
  leitura: {
    livro: 'A Menina que Roubava Livros',
    totalPags: 554,
    pagAtual: 217,
    meta: 'Partes 5 e 6 completas até 28/03',
    partes: [
      {nome:'Prólogo', inicio:9, pags:14, prazo:'', status:'done'},
      {nome:'Parte 1', inicio:23, pags:52, prazo:'', status:'done'},
      {nome:'Parte 2', inicio:75, pags:40, prazo:'', status:'done'},
      {nome:'Parte 3', inicio:115, pags:42, prazo:'', status:'done'},
      {nome:'Parte 4', inicio:157, pags:60, prazo:'', status:'done'},
      {nome:'Parte 5', inicio:217, pags:54, prazo:'2026-03-26', status:'reading'},
      {nome:'Parte 6', inicio:271, pags:39, prazo:'2026-03-26', status:'pending'},
    ],
    log: [],
    partsCollapsed: false
  },
  grade: {
    epoca: 'Ciências',
    horarios: [
      {slot:'1º horário', seg:'📖 Matemática', ter:'📖 Matemática', qua:'📖 Matemática', qui:'📖 Matemática', sex:'📖 Matemática'},
      {slot:'2º horário', seg:'📖 Matemática', ter:'🌍 Geo/História', qua:'📖 Matemática', qui:'📖 Matemática', sex:'📖 Matemática'},
      {slot:'3º horário', seg:'📖 Matemática', ter:'🎵 Música', qua:'📖 Matemática', qui:'📖 Matemática', sex:'📖 Matemática'},
      {slot:'4º horário', seg:'📖 Matemática', ter:'🇬🇧 Inglês', qua:'📖 Matemática', qui:'📖 Matemática', sex:'📖 Matemática'},
      {slot:'Tarde (13h–17h)', seg:'Aulas cont.', ter:'—', qua:'Aulas cont.', qui:'—', sex:'—'},
    ]
  },
  materiais: {
    pastas: [
      {id:'resumos', icon:'📝', nome:'Resumos', notas:[]},
      {id:'caderno', icon:'💻', nome:'Caderno Digital', notas:[]},
      {id:'pesquisas', icon:'🔍', nome:'Pesquisas', notas:[]},
      {id:'mandarim', icon:'🇨🇳', nome:'Mandarim', notas:[]},
      {id:'programacao', icon:'💻', nome:'Programação — JS', notas:[]},
      {id:'biografias', icon:'📖', nome:'Biografias', notas:[
        {id:'bob', titulo:'Bob Marley — Biografia', conteudo:`# Bob Marley — Biografia\n\nBob Marley viveu 36 anos (1945-1981) | Dividido em 5 setênios\n\n## Visão Geral dos Setênios\n\n| Setênio | Período | Idade | Prazo |\n|---------|--------|-------|-------|\n| 1º Setênio | 1945–1952 | 0–7 anos | 06/04 |\n| 2º Setênio | 1952–1959 | 7–14 anos | — |\n| 3º Setênio | 1959–1966 | 14–21 anos | — |\n| 4º Setênio | 1966–1973 | 21–28 anos | — |\n| 5º Setênio | 1973–1981 | 28–36 anos | — |\n\n### 1º Setênio — Infância (1945–1952)\n- [ ] Minhas anotações\n\n### 2º Setênio — Juventude (1952–1959)\n- [ ] Minhas anotações\n\n### 3º Setênio — Início na música (1959–1966)\n- [ ] Minhas anotações\n\n### 4º Setênio — Ascensão mundial (1966–1973)\n- [ ] Minhas anotações\n\n### 5º Setênio — Legado (1973–1981)\n- [ ] Minhas anotações\n\n## Conclusão\nEscreva aqui sua conclusão ao terminar a biografia:\n`, editado: '26/03/2026'}
      ]}
    ],
    pastaAtual: null,
    notaAtual: null,
  }
};
let dragId = null;

// Funções de persistência
function save() {
  localStorage.setItem(KEY, JSON.stringify({
    bases: S.bases, baseId: S.baseId,
    leitura: S.leitura, grade: S.grade, materiais: S.materiais
  }));
}

function load() {
  const oldKey = 'pepexis_v1';
  const old = localStorage.getItem(oldKey);
  if (old) {
    try {
      const p = JSON.parse(old);
      S.bases = p.bases || [];
      S.baseId = p.baseId || null;
      localStorage.removeItem(oldKey);
      showFB('✅ Dados anteriores importados!');
    } catch(e){}
  }
  const raw = localStorage.getItem(KEY);
  if (raw) {
    try {
      const p = JSON.parse(raw);
      if (p.bases) S.bases = p.bases;
      if (p.baseId) S.baseId = p.baseId;
      if (p.leitura) S.leitura = {...S.leitura, ...p.leitura};
      if (p.grade) S.grade = {...S.grade, ...p.grade};
      if (p.materiais) S.materiais = {...S.materiais, ...p.materiais};
    } catch(e){}
  }
  fixBases();
}

function fixBases() {
  if (!S.bases.length) {
    const id = 'base-' + Date.now();
    S.bases = [{id, name:'Atividades', icon:'🗂️', items:[], nextId:1}];
    S.baseId = id;
  }
  if (!S.bases.some(b => b.id === S.baseId)) S.baseId = S.bases[0].id;
}

function getBase() {
  return S.bases.find(b => b.id === S.baseId) || S.bases[0] || null;
}

function nextId() {
  const b = getBase(); if (!b) return 1;
  const id = b.nextId++; save(); return id;
}