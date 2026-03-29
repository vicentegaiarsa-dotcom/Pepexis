// ============================================================================
// ICONS (mantidos)
// ============================================================================
const IC = {
  check: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  x: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
  undo: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 00-9-9 9 9 0 00-6 2.3L3 13"/></svg>`,
  pencil: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  search: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>`,
  trash: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  plus: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  book: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  camera: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
};

// ============================================================================
// STATE (mantido)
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

// ============================================================================
// STORAGE & UTILS (mantidos)
// ============================================================================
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

// ============================================================================
// NAVIGATION (corrigido)
// ============================================================================
function nav(page) {
  S.page = page;
  renderSB();
  renderBC();
  render();
}

function setAtivView(v) {
  S.ativView = v;
  if (S.page !== 'atividades') nav('atividades');
  else render();
}

function renderSB() {
  document.querySelectorAll('.sb-item[data-page]').forEach(b => b.classList.toggle('active', b.dataset.page === S.page));
  document.querySelectorAll('.sb-item[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === S.ativView && S.page === 'atividades'));
  const visualizarSection = document.getElementById('visualizarSection');
  if (visualizarSection) {
    visualizarSection.style.display = S.page === 'atividades' ? '' : 'none';
  }
}

function renderBC() {
  const labels = {atividades:'🗂️ Atividades', grade:'📅 Grade de Aulas', materiais:'📂 Materiais'};
  document.getElementById('bc').innerHTML = `<span class="cur">${labels[S.page]||S.page}</span>`;
}

// Função de transição suave do conteúdo
function transitionContent() {
  const content = document.getElementById('content');
  if (!content) return;
  content.style.opacity = '0';
  content.style.transform = 'translateY(8px)';
  setTimeout(() => {
    content.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
    content.style.opacity = '';
    content.style.transform = '';
    setTimeout(() => {
      content.style.transition = '';
    }, 200);
  }, 50);
}

function render() {
  renderSB(); renderBC();
  transitionContent(); // animação de entrada
  const c = document.getElementById('content');
  if (S.page === 'atividades') {
    if (S.ativView === 'kanban') c.innerHTML = renderKanbanPage();
    else c.innerHTML = renderDashPage();
  } else if (S.page === 'grade') {
    c.innerHTML = renderGradePage();
  } else if (S.page === 'materiais') {
    c.innerHTML = renderMateriaisPage();
  }
}

// ============================================================================
// FILTERS (mantidos)
// ============================================================================
function filtered() {
  const b = getBase(); if (!b) return [];
  const q = S.search.trim().toLowerCase();
  return b.items.filter(i => {
    if (q && !((i.descricao||'').toLowerCase().includes(q)||(i.local||'').toLowerCase().includes(q)||(i.notas||'').toLowerCase().includes(q))) return false;
    if (S.statusFilter !== 'all' && i.status !== S.statusFilter) return false;
    return true;
  });
}

function sorted(arr) {
  return [...arr].sort((a,b) => {
    if (S.sortBy==='urgency') {
      const o={[URGENCIA.alta]:0,[URGENCIA.media]:1,[URGENCIA.baixa]:2,[URGENCIA.nada]:3};
      return (o[a.urgencia]??4)-(o[b.urgencia]??4);
    }
    if (S.sortBy==='alpha') return (a.descricao||'').localeCompare(b.descricao||'');
    if (a.entrega && b.entrega) return a.entrega.localeCompare(b.entrega);
    if (a.entrega) return -1; if (b.entrega) return 1;
    return b.id - a.id;
  });
}

function isOverdue(i) {
  if (!i.entrega) return false;
  if (i.status==='✅ Concluído'||i.status==='❌ Cancelado') return false;
  return i.entrega < new Date().toISOString().split('T')[0];
}

// ============================================================================
// KANBAN e DASHBOARD (mantidos, apenas ajuste de nome de função)
// ============================================================================
function renderKanbanPage() {
  const b = getBase(); if (!b) return '<p>Nenhuma base disponível.</p>';
  const items = sorted(filtered());
  const excl = ['✅ Concluído','❌ Cancelado','⏸️ Pausado'];
  const alta  = items.filter(i => i.urgencia===URGENCIA.alta  && !excl.includes(i.status));
  const media = items.filter(i => i.urgencia===URGENCIA.media && !excl.includes(i.status));
  const baixa = items.filter(i => i.urgencia===URGENCIA.baixa && !excl.includes(i.status));
  const nada  = items.filter(i => i.urgencia===URGENCIA.nada  && !excl.includes(i.status));
  const concluidas = items.filter(i => i.status==='✅ Concluído');
  const canceladas = items.filter(i => i.status==='❌ Cancelado');
  const pausadas   = items.filter(i => i.status==='⏸️ Pausado');
  return `
  <div class="ptrow">
    <div class="ptitle"><span>${b.icon||'🗂️'}</span>${esc(b.name)}</div>
    <button class="btn btn-p" onclick="showAddAtiv()">${IC.plus} Nova atividade</button>
  </div>
  ${renderToolbar()}
  <div class="kg">
    ${urgCol('alta','🔴 Alta','#c0392b',alta)}
    ${urgCol('media','🟡 Média','#b8860b',media)}
    ${urgCol('baixa','🟢 Baixa','#3b7a52',baixa)}
  </div>
  <div class="ag">
    ${archColDrop('⚪ Sem urgência','#9ca3af',nada)}
    ${archColStatic('✅ Concluídas','#3b7a52',concluidas)}
    ${archColStatic('❌ Canceladas','#787774',canceladas)}
    ${archColStatic('⏸️ Pausadas','#6c5ce7',pausadas)}
  </div>`;
}

function renderToolbar() {
  return `<div class="toolbar">
    <div class="sbox">${IC.search}
      <input class="sinput" type="search" placeholder="Buscar…" value="${escA(S.search)}" oninput="S.search=this.value;render()" aria-label="Buscar">
    </div>
    <select class="fsel" onchange="S.statusFilter=this.value;render()">
      ${['all','📝 Não iniciada','🔄 Em andamento','✅ Concluído','⏸️ Pausado','❌ Cancelado'].map(v =>
        `<option value="${escA(v)}" ${S.statusFilter===v?'selected':''}>${v==='all'?'Todos':v}</option>`).join('')}
    </select>
    <div class="sort-btns">
      <button class="sbtn ${S.sortBy==='date'?'active':''}" onclick="S.sortBy='date';render()">📅 Data</button>
      <button class="sbtn ${S.sortBy==='urgency'?'active':''}" onclick="S.sortBy='urgency';render()">🎯 Urgência</button>
      <button class="sbtn ${S.sortBy==='alpha'?'active':''}" onclick="S.sortBy='alpha';render()">A–Z</button>
    </div>
  </div>`;
}

function urgCol(key,title,color,list) {
  return `<div class="kcol" style="border-top:3px solid ${color}">
    <div class="kcol-hdr">
      <span class="kcol-title"><span class="kcount" style="background:${color}">${list.length}</span>${title}</span>
    </div>
    <div class="kdrop" data-urgency="${key}" ondragover="handleDO(event)" ondragleave="handleDL(event)" ondrop="handleDrop(event)">
      ${list.length ? sorted(list).map(i=>kCard(i)).join('') : `<div class="empty-col">Arraste ou crie uma atividade</div>`}
    </div>
  </div>`;
}

function archColDrop(title,color,list) {
  return `<div class="acol">
    <div class="acol-hdr"><span>${title}</span><span class="kcount" style="background:${color};font-size:10px">${list.length}</span></div>
    <div class="kdrop" data-urgency="nada" ondragover="handleDO(event)" ondragleave="handleDL(event)" ondrop="handleDrop(event)">
      ${list.length ? list.map(i=>aCard(i)).join('') : `<div class="empty-col" style="font-size:11px">Arraste aqui para urgência "Nada"</div>`}
    </div>
  </div>`;
}

function archColStatic(title,color,list) {
  return `<div class="acol">
    <div class="acol-hdr"><span>${title}</span><span class="kcount" style="background:${color};font-size:10px">${list.length}</span></div>
    ${list.length ? list.map(i=>aCard(i)).join('') : `<div class="empty-col" style="font-size:11px">Nenhuma</div>`}
  </div>`;
}

function kCard(item) {
  const od = isOverdue(item);
  const hasPhoto = item.hasPhoto || (item.notas && item.notas.includes('📸'));
  return `<div class="kc ${od?'overdue':''}" data-item-id="${item.id}" draggable="true" ondragstart="handleDS(event)" ondragend="handleDE()">
    <div class="kc-top">
      <div class="kc-body" onclick="openEditAtiv(${item.id})">
        <div class="kc-id">#${item.id} ${hasPhoto?'📸':''}</div>
        <div class="kc-desc">${esc((item.descricao||'Sem descrição').substring(0,120))}</div>
        <div class="kc-meta">
          ${item.local?`<span class="kt">📍 ${esc(item.local)}</span>`:''}
          ${item.entrega?`<span class="kt ${od?'od':''}">📅 ${item.entrega}</span>`:''}
          ${od?`<span class="kt od">⚠️ Atrasada</span>`:''}
        </div>
      </div>
      <div class="kc-acts">
        <button class="ka done" draggable="false" onclick="event.stopPropagation();cfmDone(${item.id})" title="Concluir">${IC.check}</button>
        <button class="ka cancel" draggable="false" onclick="event.stopPropagation();cfmCancel(${item.id})" title="Cancelar">${IC.x}</button>
        <button class="ka photo" draggable="false" onclick="event.stopPropagation();attachPhotoToActivity(${item.id})" title="Adicionar foto">${IC.camera}</button>
      </div>
    </div>
  </div>`;
}

function aCard(item) {
  const hasPhoto = item.hasPhoto || (item.notas && item.notas.includes('📸'));
  return `<div class="acard" onclick="openEditAtiv(${item.id})">
    <div class="acard-info">
      <div class="acard-id">#${item.id} ${hasPhoto?'📸':''}</div>
      <div class="acard-desc">${esc((item.descricao||'Sem descrição').substring(0,70))}</div>
    </div>
    <div class="kc-acts">
      <button class="ka restore" onclick="event.stopPropagation();restoreAtiv(${item.id})" title="Restaurar">${IC.undo}</button>
      <button class="ka photo" onclick="event.stopPropagation();attachPhotoToActivity(${item.id})" title="Adicionar foto">${IC.camera}</button>
    </div>
  </div>`;
}

// DASHBOARD
function renderDashPage() {
  const b = getBase(); if (!b) return '';
  const items = filtered();
  const total = items.length;
  const done  = items.filter(i=>i.status==='✅ Concluído').length;
  const prog  = items.filter(i=>i.status==='🔄 Em andamento').length;
  const pend  = items.filter(i=>i.status==='📝 Não iniciada').length;
  const paus  = items.filter(i=>i.status==='⏸️ Pausado').length;
  const today = new Date().toISOString().split('T')[0];
  const overdueArr = items.filter(i=>i.entrega&&i.entrega<today&&i.status!=='✅ Concluído'&&i.status!=='❌ Cancelado');
  const pct = total ? Math.round(done/total*100) : 0;
  window._d={total:items,done:items.filter(i=>i.status==='✅ Concluído'),prog:items.filter(i=>i.status==='🔄 Em andamento'),pend:items.filter(i=>i.status==='📝 Não iniciada'),paus:items.filter(i=>i.status==='⏸️ Pausado'),overdue:overdueArr,alta:items.filter(i=>i.urgencia===URGENCIA.alta),media:items.filter(i=>i.urgencia===URGENCIA.media),baixa:items.filter(i=>i.urgencia===URGENCIA.baixa),nada:items.filter(i=>i.urgencia===URGENCIA.nada)};
  return `
  <div class="ptrow">
    <div class="ptitle">📈 Painel — ${esc(b.name)}</div>
  </div>
  ${renderToolbar()}
  <div class="stats-grid">
    <div class="stat" onclick="showListModal('Total',window._d.total)"><div class="stat-v">${total}</div><div class="stat-l">Total</div></div>
    <div class="stat" onclick="showListModal('✅ Concluídas',window._d.done)"><div class="stat-v" style="color:var(--green)">${done}</div><div class="stat-l">Concluídas</div></div>
    <div class="stat" onclick="showListModal('🔄 Em andamento',window._d.prog)"><div class="stat-v" style="color:var(--blue)">${prog}</div><div class="stat-l">Em andamento</div></div>
    <div class="stat" onclick="showListModal('📝 Não iniciadas',window._d.pend)"><div class="stat-v" style="color:var(--amber)">${pend}</div><div class="stat-l">Não iniciadas</div></div>
    ${paus?`<div class="stat" onclick="showListModal('⏸️ Pausadas',window._d.paus)"><div class="stat-v" style="color:var(--purple)">${paus}</div><div class="stat-l">Pausadas</div></div>`:''}
    ${overdueArr.length?`<div class="stat danger" onclick="showListModal('⚠️ Atrasadas',window._d.overdue)"><div class="stat-v">${overdueArr.length}</div><div class="stat-l">⚠️ Atrasadas</div></div>`:''}
  </div>
  <div class="prog-card">
    <h3>Taxa de conclusão</h3>
    <div class="pbar"><div class="pfill" style="width:${pct}%"></div></div>
    <div class="ppct">${pct}% completo (${done} de ${total})</div>
  </div>
  <div class="section-card">
    <h3>🎯 Por urgência</h3>
    <div style="display:flex;gap:12px;flex-wrap:wrap">
      ${[['🔴 Alta','#c0392b','alta'],['🟡 Média','#b8860b','media'],['🟢 Baixa','#3b7a52','baixa'],['⚪ Nada','#9ca3af','nada']].map(([l,c,k])=>`
      <div style="flex:1;min-width:80px;text-align:center;cursor:pointer;padding:10px 6px;border-radius:var(--r)" onclick="showListModal('${l}',window._d.${k})">
        <div style="font-size:22px;font-weight:700;color:${c}">${window._d[k].length}</div>
        <div style="font-size:11px;color:var(--t2)">${l}</div>
      </div>`).join('')}
    </div>
  </div>
  <div class="section-card">
    <h3>📋 Últimas atividades</h3>
    ${items.slice(0,8).map(i=>`
    <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);cursor:pointer;font-size:13px" onclick="openEditAtiv(${i.id})">
      <span><span style="font-family:var(--mono);font-size:11px;color:var(--t2)">#${i.id}</span> ${esc((i.descricao||'').substring(0,55))}</span>
      <span style="font-size:11px;color:var(--t2);white-space:nowrap;margin-left:8px">${i.status}</span>
    </div>`).join('')}
    ${!items.length?`<div style="color:var(--t2);font-size:13px;padding:10px 0">Nenhuma atividade.</div>`:''}
  </div>`;
}

// ============================================================================
// DRAG & DROP (mantido)
// ============================================================================
function handleDS(e) {
  const card = e.target.closest('.kc'); if (!card) return;
  dragId = parseInt(card.dataset.itemId);
  e.dataTransfer.setData('text/plain', String(dragId));
  e.dataTransfer.effectAllowed = 'move';
  card.classList.add('dragging');
}
function handleDE() {
  document.querySelectorAll('.kc').forEach(c=>c.classList.remove('dragging'));
  document.querySelectorAll('.kdrop').forEach(d=>d.classList.remove('drag-over'));
  dragId = null;
}
function handleDO(e) { e.preventDefault(); e.currentTarget.classList.add('drag-over'); }
function handleDL(e) { e.currentTarget.classList.remove('drag-over'); }
function handleDrop(e) {
  e.preventDefault();
  document.querySelectorAll('.kdrop').forEach(d=>d.classList.remove('drag-over'));
  document.querySelectorAll('.kc').forEach(c=>c.classList.remove('dragging'));
  const drop = e.target.closest('.kdrop'); if (!drop) { dragId=null; return; }
  const id = parseInt(e.dataTransfer.getData('text/plain')); dragId = null;
  if (!id) return;
  const item = getBase().items.find(i=>i.id===id); if (!item) return;
  const key = drop.dataset.urgency;
  if (!key) return;
  if (['✅ Concluído','❌ Cancelado','⏸️ Pausado'].includes(item.status)) {
    showFB('Restaure a atividade antes de mover.'); return;
  }
  if (URGENCIA[key] && item.urgencia !== URGENCIA[key]) {
    item.urgencia = URGENCIA[key]; save(); render();
    showFB(`Urgência → ${URGENCIA[key]}`);
  }
}

// ============================================================================
// CRUD ATIVIDADES (mantido)
// ============================================================================
function cfmDone(id) {
  const i = getBase().items.find(x=>x.id==id); if (!i) return;
  if (!confirm(`Concluir "#${id} — ${(i.descricao||'').substring(0,40)}"?`)) return;
  i.status = '✅ Concluído'; save(); render(); showFB(`✅ #${id} concluída.`);
}
function cfmCancel(id) {
  const i = getBase().items.find(x=>x.id==id); if (!i) return;
  if (!confirm(`Cancelar "#${id}"?`)) return;
  i.status = '❌ Cancelado'; save(); render(); showFB(`❌ #${id} cancelada.`);
}
function restoreAtiv(id) {
  const i = getBase().items.find(x=>x.id==id); if (!i) return;
  i.status = '📝 Não iniciada'; save(); render(); showFB(`↩️ #${id} restaurada.`);
}
function deleteAtiv(id) {
  if (!confirm(`Excluir permanentemente #${id}?`)) return;
  getBase().items = getBase().items.filter(i=>i.id!==id);
  save(); closeModal(); render(); showFB(`🗑️ #${id} excluída.`);
}
function showAddAtiv() {
  openModal(`<div class="modal">
    <div class="mhdr"><span class="mtitle">${IC.plus} Nova atividade</span><button class="mclose" onclick="closeModal()">✕</button></div>
    <form id="addForm">
      <div class="fgrid">
        <div class="fg full"><label class="flbl">Descrição / Nome *</label>
          <input class="fi" id="f-nome" required placeholder="O que precisa ser feito?">
        </div>
        <div class="fg full"><label class="flbl">Descrição longa (opcional)</label>
          <textarea class="fta" id="f-desc" placeholder="Detalhes…"></textarea>
        </div>
        <div class="fg"><label class="flbl">Data de início</label><input class="fi" type="date" id="f-inicio"></div>
        <div class="fg"><label class="flbl">Data de entrega</label><input class="fi" type="date" id="f-entrega"></div>
        <div class="fg full"><label class="flbl">Local / Material</label>
          <div class="local-tags" id="localTags">
            ${LOCAL_OPTS.map(l=>`<button type="button" class="ltag" onclick="toggleLocal(this,'${esc(l)}')">${esc(l)}</button>`).join('')}
          </div>
          <input class="fi" type="text" id="f-local" placeholder="Ou digite outro local…" style="margin-top:6px">
        </div>
        <div class="fg"><label class="flbl">Status</label>
          <select class="fs" id="f-status">
            <option>📝 Não iniciada</option><option>🔄 Em andamento</option>
            <option>✅ Concluído</option><option>⏸️ Pausado</option><option>❌ Cancelado</option>
          </select>
        </div>
        <div class="fg"><label class="flbl">Urgência</label>
          <select class="fs" id="f-urg">
            <option value="${URGENCIA.alta}">🔴 Alta</option>
            <option value="${URGENCIA.media}" selected>🟡 Média</option>
            <option value="${URGENCIA.baixa}">🟢 Baixa</option>
            <option value="${URGENCIA.nada}">⚪ Nada</option>
          </select>
        </div>
        <div class="fg full"><label class="flbl">Notas</label>
          <textarea class="fta" id="f-notas" placeholder="Links, observações…" style="min-height:50px"></textarea>
        </div>
      </div>
      <div class="mfooter">
        <button type="button" class="btn btn-g" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn btn-p">Criar</button>
      </div>
    </form>
  </div>`);
  document.getElementById('f-inicio').value = new Date().toISOString().split('T')[0];
  document.getElementById('addForm').addEventListener('submit', e => {
    e.preventDefault();
    const local = document.getElementById('f-local').value ||
      [...document.querySelectorAll('#localTags .ltag.sel')].map(b=>b.textContent).join(', ');
    getBase().items.push({
      id: nextId(),
      descricao: document.getElementById('f-nome').value,
      detalhes: document.getElementById('f-desc').value,
      dataInicio: document.getElementById('f-inicio').value,
      entrega: document.getElementById('f-entrega').value,
      local,
      status: document.getElementById('f-status').value,
      urgencia: document.getElementById('f-urg').value,
      notas: document.getElementById('f-notas').value,
    });
    save(); closeModal(); render(); showFB('✅ Atividade criada.');
  });
}

function openEditAtiv(id) {
  const item = getBase().items.find(i=>i.id==id); if (!item) return;
  const sel = (v,o) => v===o?'selected':'';
  openModal(`<div class="modal">
    <div class="mhdr"><span class="mtitle">✏️ Editar #${item.id}</span><button class="mclose" onclick="closeModal()">✕</button></div>
    <form id="editForm">
      <div class="fgrid">
        <div class="fg full"><label class="flbl">Nome</label>
          <input class="fi" id="e-nome" value="${escA(item.descricao||'')}">
        </div>
        <div class="fg full"><label class="flbl">Descrição longa</label>
          <textarea class="fta" id="e-desc">${esc(item.detalhes||'')}</textarea>
        </div>
        <div class="fg"><label class="flbl">Data de início</label><input class="fi" type="date" id="e-inicio" value="${item.dataInicio||''}"></div>
        <div class="fg"><label class="flbl">Data de entrega</label><input class="fi" type="date" id="e-entrega" value="${item.entrega||''}"></div>
        <div class="fg full"><label class="flbl">Local / Material</label>
          <div class="local-tags" id="eLocalTags">
            ${LOCAL_OPTS.map(l=>`<button type="button" class="ltag ${(item.local||'').includes(l)?'sel':''}" onclick="toggleLocalE(this,'${esc(l)}')">${esc(l)}</button>`).join('')}
          </div>
          <input class="fi" type="text" id="e-local" value="${escA(item.local||'')}" style="margin-top:6px" placeholder="Ou digite outro…">
        </div>
        <div class="fg"><label class="flbl">Status</label>
          <select class="fs" id="e-status">
            <option ${sel(item.status,'📝 Não iniciada')}>📝 Não iniciada</option>
            <option ${sel(item.status,'🔄 Em andamento')}>🔄 Em andamento</option>
            <option ${sel(item.status,'✅ Concluído')}>✅ Concluído</option>
            <option ${sel(item.status,'⏸️ Pausado')}>⏸️ Pausado</option>
            <option ${sel(item.status,'❌ Cancelado')}>❌ Cancelado</option>
          </select>
        </div>
        <div class="fg"><label class="flbl">Urgência</label>
          <select class="fs" id="e-urg">
            <option value="${URGENCIA.alta}" ${sel(item.urgencia,URGENCIA.alta)}>🔴 Alta</option>
            <option value="${URGENCIA.media}" ${sel(item.urgencia,URGENCIA.media)}>🟡 Média</option>
            <option value="${URGENCIA.baixa}" ${sel(item.urgencia,URGENCIA.baixa)}>🟢 Baixa</option>
            <option value="${URGENCIA.nada}" ${sel(item.urgencia,URGENCIA.nada)}>⚪ Nada</option>
          </select>
        </div>
        <div class="fg full"><label class="flbl">Notas</label>
          <textarea class="fta" id="e-notas" style="min-height:50px">${esc(item.notas||'')}</textarea>
        </div>
      </div>
      <div class="mfooter">
        <button type="button" class="btn btn-d" onclick="deleteAtiv(${item.id})">${IC.trash} Excluir</button>
        <button type="button" class="btn btn-g" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn btn-p">Salvar</button>
      </div>
    </form>
  </div>`);
  document.getElementById('editForm').addEventListener('submit', e => {
    e.preventDefault();
    const local = document.getElementById('e-local').value ||
      [...document.querySelectorAll('#eLocalTags .ltag.sel')].map(b=>b.textContent).join(', ');
    item.descricao = document.getElementById('e-nome').value;
    item.detalhes  = document.getElementById('e-desc').value;
    item.dataInicio= document.getElementById('e-inicio').value;
    item.entrega   = document.getElementById('e-entrega').value;
    item.local     = local;
    item.status    = document.getElementById('e-status').value;
    item.urgencia  = document.getElementById('e-urg').value;
    item.notas     = document.getElementById('e-notas').value;
    save(); closeModal(); render(); showFB('✅ Atividade atualizada.');
  });
}

function toggleLocal(btn, val) {
  btn.classList.toggle('sel');
  const sel = [...document.querySelectorAll('#localTags .ltag.sel')].map(b=>b.textContent).join(', ');
  document.getElementById('f-local').value = sel;
}

function toggleLocalE(btn, val) {
  btn.classList.toggle('sel');
  const sel = [...document.querySelectorAll('#eLocalTags .ltag.sel')].map(b=>b.textContent).join(', ');
  document.getElementById('e-local').value = sel;
}

function showListModal(title, items) {
  if (!items||!items.length) { showFB(`📭 Nenhum item em "${title}".`); return; }
  openModal(`<div class="modal wide">
    <div class="mhdr"><span class="mtitle">${esc(title)}</span><button class="mclose" onclick="closeModal()">✕</button></div>
    <div style="max-height:55vh;overflow-y:auto;display:flex;flex-direction:column;gap:5px">
      ${items.map(i=>`
      <div class="acard" onclick="closeModal();openEditAtiv(${i.id})">
        <div class="acard-info">
          <div class="acard-id">#${i.id} · ${i.status}</div>
          <div class="acard-desc">${esc(i.descricao||'—')}</div>
          <div style="display:flex;gap:4px;margin-top:3px">
            ${i.local?`<span class="kt">📍 ${esc(i.local)}</span>`:''}
            ${i.entrega?`<span class="kt">📅 ${i.entrega}</span>`:''}
            <span class="kt">${i.urgencia}</span>
          </div>
        </div>
      </div>`).join('')}
    </div>
    <div class="mfooter"><button class="btn btn-g" onclick="closeModal()">Fechar</button></div>
  </div>`);
}

// ============================================================================
// FOTO (mantido)
// ============================================================================
let currentPhotoActivityId = null;
let photoDataUrl = null;

function attachPhotoToActivity(activityId) {
  currentPhotoActivityId = activityId;
  photoDataUrl = null;
  openModal(`<div class="modal">
    <div class="mhdr"><span class="mtitle">📸 Adicionar foto à atividade #${activityId}</span><button class="mclose" onclick="closeModal()">✕</button></div>
    <div>
      <div class="photo-actions">
        <button class="btn btn-g" onclick="openCameraInput()">📷 Tirar foto / Selecionar</button>
      </div>
      <input type="file" id="cameraInput" accept="image/*" capture="environment" style="display:none" onchange="previewPhotoImage(this)">
      <div id="photoPreview" class="photo-preview"></div>
      <div class="paste-hint">💡 Dica: Cole uma imagem aqui (Ctrl+V) ou use o botão acima.</div>
    </div>
    <div class="mfooter">
      <button class="btn btn-g" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-p" onclick="savePhotoToActivity()">Salvar foto</button>
    </div>
  </div>`);
  const modalEl = document.querySelector('.modal');
  if (modalEl) {
    modalEl.addEventListener('paste', handlePasteImage);
  }
}

function openCameraInput() {
  const input = document.getElementById('cameraInput');
  if (input) input.click();
}

function previewPhotoImage(input) {
  const preview = document.getElementById('photoPreview');
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      photoDataUrl = e.target.result;
      preview.innerHTML = `<img src="${photoDataUrl}" alt="Pré-visualização">`;
    };
    reader.readAsDataURL(input.files[0]);
  } else {
    preview.innerHTML = '';
    photoDataUrl = null;
  }
}

function handlePasteImage(e) {
  const items = (e.clipboardData || e.originalEvent.clipboardData).items;
  for (const item of items) {
    if (item.type.indexOf('image') === 0) {
      const blob = item.getAsFile();
      const reader = new FileReader();
      reader.onload = function(ev) {
        photoDataUrl = ev.target.result;
        const preview = document.getElementById('photoPreview');
        if (preview) preview.innerHTML = `<img src="${photoDataUrl}" alt="Pré-visualização">`;
      };
      reader.readAsDataURL(blob);
      break;
    }
  }
}

function savePhotoToActivity() {
  if (!photoDataUrl) {
    showFB('Nenhuma imagem selecionada.');
    return;
  }
  const base = getBase();
  const activity = base.items.find(i => i.id == currentPhotoActivityId);
  if (!activity) {
    showFB('Atividade não encontrada.');
    closeModal();
    return;
  }
  const imgMarkdown = `\n\n![Foto](${photoDataUrl})`;
  activity.notas = (activity.notas || '') + imgMarkdown;
  activity.hasPhoto = true;
  save();
  closeModal();
  render();
  showFB(`📸 Foto adicionada à atividade #${currentPhotoActivityId}.`);
}

// ============================================================================
// GRADE DE AULAS (mantido)
// ============================================================================
function renderGradePage() {
  const g = S.grade;
  const dias = ['seg','ter','qua','qui','sex'];
  const diasLabel = ['Segunda','Terça','Quarta','Quinta','Sexta'];
  return `
  <div class="ptrow">
    <div>
      <div class="ptitle">📅 Grade de Aulas</div>
      <div class="ptitle-sub">Semana escolar — horários atuais</div>
    </div>
    <button class="btn btn-p btn-sm" onclick="showEditEpoca()">${IC.pencil} Editar época</button>
  </div>
  <div class="epoch-badge">🔬 Época atual: <strong>${esc(g.epoca)}</strong></div>
  <div class="section-card">
    <h3>🗓️ Horários da semana</h3>
    <div style="overflow-x:auto">
      <table class="schedule-table">
        <thead><tr><th>Horário</th>${diasLabel.map(d=>`<th>${d}</th>`).join('')}</tr></thead>
        <tbody>
          ${g.horarios.map((row,ri)=>`<tr><td>${esc(row.slot)}</td>${dias.map(d=>`<td ondblclick="editGradeCell(${ri},'${d}')" style="cursor:pointer">${esc(row[d]||'—')}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
    </div>
    <p style="font-size:11.5px;color:var(--t2);margin-top:8px">💡 Duplo clique em uma célula para editar. Segunda e Quarta são dias longos (7h–17h) — sem estudos em casa nesses dias.</p>
  </div>

  <div class="section-card">
    <h3>📚 Estudos em Casa — Terça, Quinta e Sexta (14h–15h30)</h3>
    <p style="font-size:13px;margin-bottom:6px">Faça total por 1h a 1h30 — sem distrações!</p>
    <ol class="study-steps">
      <li><div class="step-num">1</div><span>Descansar 30–40 min após chegar</span></li>
      <li><div class="step-num">2</div><span>Fazer atividade impressa (e qualquer outra que quiser adicionar)</span></li>
      <li><div class="step-num">3</div><span>Revisar caderno e atividades de classe</span></li>
      <li><div class="step-num">4</div><span>Parar até as 15h30</span></li>
    </ol>
    <div style="margin-top:12px">
      <p style="font-weight:500;font-size:12px">📝 O que vou revisar hoje?</p>
      <div id="studyChecklist" class="study-list"></div>
      <button class="btn btn-g btn-sm" onclick="addStudyItem()" style="margin-top:6px">+ Adicionar item</button>
    </div>
  </div>

  <div class="section-card">
    <h3>📋 Tipos de Estudo</h3>
    <div class="study-type-row">
      ${[['🔍 Pesquisar','Buscar informações sobre o conteúdo da aula','Quando quiser aprofundar um tema'],
        ['💻 Digitalizar','Passar as anotações do caderno para o computador','Após aulas importantes'],
        ['📝 Fazer resumo','Escrever os pontos principais do conteúdo','Antes da prova ou ao fim da turma'],
        ['📋 Atividade impressa','Resolver a atividade passada pela escola','Terça, Quinta e Sexta'],
        ['➕ Outros','Adicionar outras atividades quando surgirem','Quando necessário']].map(([t,d,q])=>`
      <div class="study-type"><div class="s-title">${t}</div><div class="s-desc">${d}</div><div class="s-desc" style="font-size:10px;color:var(--t2)">${q}</div></div>`).join('')}
    </div>
  </div>`;
}

function editGradeCell(rowIdx, dia) {
  const row = S.grade.horarios[rowIdx];
  const val = row[dia] || '';
  openModal(`<div class="modal" style="max-width:360px">
    <div class="mhdr"><span class="mtitle">Editar célula</span><button class="mclose" onclick="closeModal()">✕</button></div>
    <div class="fg" style="margin-bottom:12px"><label class="flbl">${esc(row.slot)} — ${dia.charAt(0).toUpperCase()+dia.slice(1)}</label>
      <input class="fi" id="cell-val" value="${escA(val)}" placeholder="Ex.: 🔬 Ciências">
    </div>
    <div class="mfooter">
      <button class="btn btn-g" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-p" onclick="saveGradeCell(${rowIdx},'${dia}')">Salvar</button>
    </div>
  </div>`);
  setTimeout(()=>document.getElementById('cell-val')?.focus(),50);
}
function saveGradeCell(ri, dia) {
  S.grade.horarios[ri][dia] = document.getElementById('cell-val').value;
  save(); closeModal(); render(); showFB('Grade atualizada.');
}
function showEditEpoca() {
  openModal(`<div class="modal" style="max-width:360px">
    <div class="mhdr"><span class="mtitle">Época atual</span><button class="mclose" onclick="closeModal()">✕</button></div>
    <div class="fg" style="margin-bottom:12px"><label class="flbl">Matéria principal desta época</label>
      <input class="fi" id="ep-val" value="${escA(S.grade.epoca)}" placeholder="Ex.: Ciências">
    </div>
    <div class="mfooter">
      <button class="btn btn-g" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-p" onclick="saveEpoca()">Salvar</button>
    </div>
  </div>`);
}
function saveEpoca() {
  S.grade.epoca = document.getElementById('ep-val').value.trim() || S.grade.epoca;
  save(); closeModal(); render(); showFB('Época atualizada.');
}

// ============================================================================
// LEITURA (dentro de Materiais) - mantido
// ============================================================================
function renderLeituraPage() {
  const l = S.leitura;
  const pct = Math.round(l.pagAtual / l.totalPags * 100);
  const statusBadge = s => {
    if (s==='done') return `<span class="status-badge badge-done">✅ Concluída</span>`;
    if (s==='reading') return `<span class="status-badge badge-reading">📖 Lendo…</span>`;
    return `<span class="status-badge badge-pending">⏳ A ler</span>`;
  };
  const partsCollapsed = l.partsCollapsed ? 'collapsed' : '';
  const partsStyle = l.partsCollapsed ? 'display:none' : '';
  return `
  <div style="margin-bottom:12px">
    <span style="font-size:12px;color:var(--t2);cursor:pointer" onclick="backToMateriais()">← Materiais</span>
  </div>
  <div class="ptrow">
    <div>
      <div class="ptitle">📖 Leitura</div>
      <div class="ptitle-sub">${esc(l.livro)}</div>
    </div>
    <button class="btn btn-p btn-sm" onclick="showEditLivro()">${IC.pencil} Atualizar progresso</button>
  </div>
  <div class="book-meta">
    <div class="bm-row">🎯 <strong>Meta:</strong> ${esc(l.meta)}</div>
    <div class="bm-row">
      <strong>Página atual:</strong>
      <input type="number" class="fi" style="width:90px;padding:4px 6px" id="pagAtualInput" value="${l.pagAtual}" min="1" max="${l.totalPags}" onchange="updatePagAtual(this.value)">
      <span>/ ${l.totalPags}</span>
    </div>
    <div class="bm-row" style="gap:10px;flex-wrap:wrap">
      <div class="pbar" style="flex:1;min-width:150px"><div class="pfill" style="width:${pct}%"></div></div>
      <span style="font-weight:600;color:var(--accent)">${pct}%</span>
    </div>
  </div>

  <div class="section-card">
    <div class="parts-header ${partsCollapsed}" onclick="togglePartsTable()">
      <span>📚 Partes do livro</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
    </div>
    <div class="parts-wrapper" style="${partsStyle}">
      <div style="overflow-x:auto">
        <table class="parts-table">
          <thead><tr><th>Parte</th><th>Começa na p.</th><th>Páginas</th><th>Prazo</th><th>Status</th></tr></thead>
          <tbody>
            ${l.partes.map((p,i)=>`<tr>
              <td style="font-weight:${p.status==='reading'?'700':'400'}">${esc(p.nome)}</td>
              <td>${p.inicio}</td><td>${p.pags} pág</td><td>${p.prazo||'—'}</td>
              <td>${statusBadge(p.status)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <button class="btn btn-g btn-sm" style="margin-top:10px" onclick="showEditPartes()">✏️ Editar partes</button>
    </div>
  </div>

  <div class="section-card">
    <h3>${IC.plus} Registrar leitura de hoje</h3>
    <div class="reading-log-form">
      <div class="fg"><label class="flbl">Dia</label><input class="fi" type="text" id="rl-dia" placeholder="Ex.: Segunda 24/03"></div>
      <div class="fg"><label class="flbl">Pág. Inicial</label><input class="fi" type="number" id="rl-pi" placeholder="217" min="1"></div>
      <div class="fg"><label class="flbl">Pág. Final</label><input class="fi" type="number" id="rl-pf" placeholder="231" min="1"></div>
      <div class="fg"><label class="flbl">Meta do dia</label><input class="fi" type="number" id="rl-meta" placeholder="14" min="1"></div>
      <div class="fg"><label class="flbl">Data</label><input class="fi" type="date" id="rl-data"></div>
      <div class="fg" style="justify-content:flex-end"><button class="btn btn-p" onclick="addLeituraLog()">Registrar</button></div>
    </div>
  </div>

  ${l.log.length ? `<div class="section-card">
    <h3>📊 Histórico de leitura (${l.log.length} dias)</h3>
    ${[...l.log].reverse().map(entry => {
      const pages = (entry.pf||0)-(entry.pi||0);
      const meta = entry.meta || 14;
      const ok = pages >= meta;
      return `<div class="reading-log-entry">
        <span class="rl-day">${esc(entry.dia||'—')}</span>
        <span class="rl-pages">p. ${entry.pi} → ${entry.pf} <strong style="color:${ok?'var(--green)':'var(--red)'}">(${pages} pág)</strong></span>
        <span class="rl-badge" style="background:${ok?'var(--gs)':'var(--rs)'};color:${ok?'var(--green)':'var(--red)'}">${ok?`✅ Meta (${meta}) atingida`:`⚠️ Meta (${meta}) não atingida`}</span>
        <button class="ka" onclick="removeLeituraLog('${entry.id}')" title="Remover" style="margin-left:8px">${IC.trash}</button>
      </div>`;
    }).join('')}
  </div>` : ''}`;
}

function togglePartsTable() {
  S.leitura.partsCollapsed = !S.leitura.partsCollapsed;
  save();
  renderLeituraPage();
}

function updatePagAtual(val) {
  const page = parseInt(val);
  if (isNaN(page)) return;
  if (page < 1 || page > S.leitura.totalPags) return;
  S.leitura.pagAtual = page;
  save();
  renderLeituraPage();
}

function bindLeituraForm() {
  const el = document.getElementById('rl-data');
  if (el) el.value = new Date().toISOString().split('T')[0];
}

function addLeituraLog() {
  const dia  = document.getElementById('rl-dia').value.trim();
  const pi   = parseInt(document.getElementById('rl-pi').value);
  const pf   = parseInt(document.getElementById('rl-pf').value);
  const meta = parseInt(document.getElementById('rl-meta').value) || 14;
  const data = document.getElementById('rl-data').value;
  if (!pi || !pf || pf < pi) { showFB('⚠️ Preencha páginas inicial e final corretamente.'); return; }
  S.leitura.log.push({id: Date.now().toString(), dia: dia || data, pi, pf, meta, data});
  if (pf > S.leitura.pagAtual) S.leitura.pagAtual = pf;
  save(); renderLeituraPage(); bindLeituraForm(); showFB(`📖 +${pf-pi} páginas registradas!`);
}

function removeLeituraLog(id) {
  S.leitura.log = S.leitura.log.filter(l=>l.id!==id);
  save(); renderLeituraPage(); bindLeituraForm();
}

function showEditLivro() {
  openModal(`<div class="modal">
    <div class="mhdr"><span class="mtitle">📖 Atualizar progresso</span><button class="mclose" onclick="closeModal()">✕</button></div>
    <div class="fgrid">
      <div class="fg full"><label class="flbl">Nome do livro</label><input class="fi" id="lv-nome" value="${escA(S.leitura.livro)}"></div>
      <div class="fg"><label class="flbl">Página atual</label><input class="fi" type="number" id="lv-pag" value="${S.leitura.pagAtual}" min="1"></div>
      <div class="fg"><label class="flbl">Total de páginas</label><input class="fi" type="number" id="lv-total" value="${S.leitura.totalPags}" min="1"></div>
      <div class="fg full"><label class="flbl">Meta atual</label><input class="fi" id="lv-meta" value="${escA(S.leitura.meta)}"></div>
    </div>
    <div class="mfooter">
      <button class="btn btn-g" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-p" onclick="saveLivro()">Salvar</button>
    </div>
  </div>`);
}
function saveLivro() {
  S.leitura.livro    = document.getElementById('lv-nome').value.trim() || S.leitura.livro;
  S.leitura.pagAtual = parseInt(document.getElementById('lv-pag').value) || S.leitura.pagAtual;
  S.leitura.totalPags= parseInt(document.getElementById('lv-total').value) || S.leitura.totalPags;
  S.leitura.meta     = document.getElementById('lv-meta').value.trim() || S.leitura.meta;
  save(); closeModal(); renderLeituraPage(); bindLeituraForm(); showFB('Progresso atualizado!');
}

function showEditPartes() {
  openModal(`<div class="modal wide">
    <div class="mhdr"><span class="mtitle">✏️ Editar partes</span><button class="mclose" onclick="closeModal()">✕</button></div>
    <div style="max-height:60vh;overflow-y:auto">
      ${S.leitura.partes.map((p,i)=>`
      <div style="display:grid;grid-template-columns:1fr 70px 70px 110px 110px;gap:8px;align-items:center;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid var(--border)">
        <input class="fi" style="font-size:12px" value="${escA(p.nome)}" oninput="S.leitura.partes[${i}].nome=this.value;save()">
        <input class="fi" style="font-size:12px" type="number" value="${p.inicio}" oninput="S.leitura.partes[${i}].inicio=+this.value;save()" placeholder="Pág.">
        <input class="fi" style="font-size:12px" type="number" value="${p.pags}" oninput="S.leitura.partes[${i}].pags=+this.value;save()" placeholder="Págs">
        <input class="fi" style="font-size:12px" type="date" value="${p.prazo||''}" oninput="S.leitura.partes[${i}].prazo=this.value;save()">
        <select class="fs" style="font-size:12px" onchange="S.leitura.partes[${i}].status=this.value;save()">
          <option value="done" ${p.status==='done'?'selected':''}>✅ Concluída</option>
          <option value="reading" ${p.status==='reading'?'selected':''}>📖 Lendo</option>
          <option value="pending" ${p.status==='pending'?'selected':''}>⏳ A ler</option>
        </select>
      </div>`).join('')}
    </div>
    <div class="mfooter">
      <button class="btn btn-g btn-sm" onclick="addParte()">+ Adicionar parte</button>
      <button class="btn btn-p" onclick="closeModal();renderLeituraPage();bindLeituraForm();showFB('Partes salvas.')">OK</button>
    </div>
  </div>`);
}
function addParte() {
  S.leitura.partes.push({nome:'Nova parte', inicio:0, pags:0, prazo:'', status:'pending'});
  save(); closeModal(); showEditPartes();
}

// ============================================================================
// MATERIAIS (mantido)
// ============================================================================
function renderMateriaisPage() {
  const m = S.materiais;
  if (m.notaAtual !== null) return renderNoteEditor();
  if (m.pastaAtual !== null) {
    const pasta = m.pastas[m.pastaAtual];
    if (pasta.id === 'leitura') {
      return renderLeituraPage();
    }
    return renderPastaView();
  }
  return renderMateriaisHome();
}

function renderMateriaisHome() {
  const m = S.materiais;
  let leituraPasta = m.pastas.find(p => p.id === 'leitura');
  if (!leituraPasta) {
    leituraPasta = {id:'leitura', icon:'📖', nome:'Leitura', notas:[], isLeitura:true};
    m.pastas.push(leituraPasta);
    save();
  }
  return `
  <div class="ptrow">
    <div class="ptitle">📂 Meus Materiais</div>
    <button class="btn btn-p btn-sm" onclick="showNewPasta()">${IC.plus} Nova pasta</button>
  </div>
  <p style="font-size:13px;color:var(--t2);margin-bottom:16px">Clique em uma pasta para ver e editar seu conteúdo.</p>
  <div class="materials-grid">
    ${m.pastas.map((p,i)=>`
    <div class="mat-card ${p.id==='leitura'?'leitura-card':''}" onclick="openPasta(${i})">
      <div class="mat-icon">${p.icon||'📁'}</div>
      <div class="mat-name">${esc(p.nome)}</div>
      <div class="mat-count">${p.notas.length} nota${p.notas.length!==1?'s':''}</div>
      ${p.id !== 'leitura' ? `<button class="mat-delete" onclick="event.stopPropagation();deletePasta(${i})" title="Excluir pasta">${IC.trash}</button>` : ''}
    </div>`).join('')}
  </div>`;
}

function renderPastaView() {
  const m = S.materiais;
  const pasta = m.pastas[m.pastaAtual];
  return `
  <div class="ptrow">
    <div>
      <div style="font-size:12px;color:var(--t2);cursor:pointer;margin-bottom:4px" onclick="S.materiais.pastaAtual=null;render()">← Materiais</div>
      <div class="ptitle">${pasta.icon} ${esc(pasta.nome)}</div>
    </div>
    <button class="btn btn-p btn-sm" onclick="newNota(${m.pastaAtual})">${IC.plus} Nova nota</button>
  </div>
  ${pasta.notas.length===0 ? `<p style="color:var(--t2);font-size:13px">Nenhuma nota ainda. Crie uma!</p>` : ''}
  <div style="display:flex;flex-direction:column;gap:8px">
    ${pasta.notas.map((n,ni)=>`
    <div class="section-card" style="cursor:pointer" onclick="openNota(${m.pastaAtual},${ni})">
      <div style="display:flex;align-items:center;justify-content:space-between">
        <div>
          <div style="font-weight:600;font-size:14px;margin-bottom:2px">${esc(n.titulo||'Sem título')}</div>
          <div style="font-size:12px;color:var(--t2)">${esc((n.conteudo||'').substring(0,80))}${n.conteudo&&n.conteudo.length>80?'…':''}</div>
          <div style="font-size:11px;color:var(--t2);margin-top:3px">Editado: ${n.editado||'—'}</div>
        </div>
        <button class="btn btn-d btn-sm" onclick="event.stopPropagation();deleteNota(${m.pastaAtual},${ni})" title="Excluir">${IC.trash}</button>
      </div>
    </div>`).join('')}
  </div>`;
}

function renderNoteEditor() {
  const m = S.materiais;
  const pasta = m.pastas[m.pastaAtual];
  const nota = pasta.notas[m.notaAtual];
  return `
  <div style="margin-bottom:12px">
    <span style="font-size:12px;color:var(--t2);cursor:pointer" onclick="S.materiais.notaAtual=null;render()">← ${pasta.icon} ${esc(pasta.nome)}</span>
  </div>
  <div class="note-editor">
    <div class="note-toolbar">
      <button class="nt-btn" onclick="fmtNote('**','**')"><b>B</b></button>
      <button class="nt-btn" onclick="fmtNote('*','*')"><i>I</i></button>
      <button class="nt-btn" onclick="fmtNote('\`','\`')">code</button>
      <button class="nt-btn" onclick="fmtNote('# ','')">H1</button>
      <button class="nt-btn" onclick="fmtNote('## ','')">H2</button>
      <button class="nt-btn" onclick="fmtNote('- ','')">Lista</button>
      <button class="nt-btn" onclick="fmtNote('> ','')">Citação</button>
      <div style="flex:1"></div>
      <button class="btn btn-p btn-sm" onclick="saveNota()">💾 Salvar</button>
    </div>
    <input class="note-title-input" id="nota-titulo" placeholder="Título da nota…" value="${escA(nota.titulo||'')}">
    <textarea class="note-content" id="nota-conteudo" placeholder="Escreva aqui… (suporta Markdown básico)">${esc(nota.conteudo||'')}</textarea>
  </div>`;
}

function openPasta(i) {
  S.materiais.pastaAtual = i;
  S.materiais.notaAtual = null;
  render();
}
function openNota(pi, ni) {
  S.materiais.pastaAtual = pi;
  S.materiais.notaAtual = ni;
  render();
}
function newNota(pi) {
  const id = Date.now().toString();
  S.materiais.pastas[pi].notas.push({id, titulo:'', conteudo:'', editado: new Date().toLocaleDateString('pt-BR')});
  S.materiais.notaAtual = S.materiais.pastas[pi].notas.length - 1;
  save(); render();
}
function saveNota() {
  const m = S.materiais;
  const nota = m.pastas[m.pastaAtual].notas[m.notaAtual];
  nota.titulo   = document.getElementById('nota-titulo').value;
  nota.conteudo = document.getElementById('nota-conteudo').value;
  nota.editado  = new Date().toLocaleDateString('pt-BR');
  save(); showFB('💾 Nota salva!');
}
function deleteNota(pi, ni) {
  if (!confirm('Excluir esta nota?')) return;
  S.materiais.pastas[pi].notas.splice(ni, 1);
  save(); render();
}
function deletePasta(idx) {
  const pasta = S.materiais.pastas[idx];
  if (pasta.id === 'leitura') { showFB('A pasta Leitura não pode ser excluída.'); return; }
  if (!confirm(`Excluir a pasta "${pasta.nome}"? Todas as notas serão perdidas.`)) return;
  S.materiais.pastas.splice(idx, 1);
  if (S.materiais.pastaAtual === idx) S.materiais.pastaAtual = null;
  if (S.materiais.notaAtual !== null) S.materiais.notaAtual = null;
  save(); render(); showFB('Pasta removida.');
}
function backToMateriais() {
  S.materiais.pastaAtual = null;
  S.materiais.notaAtual = null;
  render();
}
function fmtNote(before, after) {
  const ta = document.getElementById('nota-conteudo');
  if (!ta) return;
  const s = ta.selectionStart, e = ta.selectionEnd;
  const sel = ta.value.substring(s,e);
  ta.value = ta.value.substring(0,s) + before + sel + after + ta.value.substring(e);
  ta.selectionStart = s + before.length;
  ta.selectionEnd = e + before.length;
  ta.focus();
}
function showNewPasta() {
  openModal(`<div class="modal" style="max-width:360px">
    <div class="mhdr"><span class="mtitle">📁 Nova pasta</span><button class="mclose" onclick="closeModal()">✕</button></div>
    <div class="fgrid">
      <div class="fg full"><label class="flbl">Nome</label><input class="fi" id="p-nome" required placeholder="Ex.: Biologia, Inglês…"></div>
      <div class="fg"><label class="flbl">Emoji (ícone)</label><input class="fi" id="p-icon" placeholder="📁" maxlength="4"></div>
    </div>
    <div class="mfooter">
      <button class="btn btn-g" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-p" onclick="savePasta()">Criar</button>
    </div>
  </div>`);
}
function savePasta() {
  const nome = document.getElementById('p-nome').value.trim();
  if (!nome) return;
  const icon = document.getElementById('p-icon').value.trim() || '📁';
  S.materiais.pastas.push({id: Date.now().toString(), icon, nome, notas:[]});
  save(); closeModal(); render(); showFB(`Pasta "${nome}" criada.`);
}

// ============================================================================
// MODAL HELPERS (mantidos)
// ============================================================================
function openModal(html) {
  closeModal();
  const ov = document.createElement('div');
  ov.className = 'ov'; ov.id = 'ov';
  ov.innerHTML = html;
  ov.addEventListener('click', e => { if (e.target === ov) closeModal(); });
  document.body.appendChild(ov);
}
function closeModal() {
  const ov = document.getElementById('ov'); if (ov) ov.remove();
}

// ============================================================================
// SIDEBAR COLLAPSE (mantido)
// ============================================================================
function toggleSection(btn) {
  const content = btn.nextElementSibling;
  btn.classList.toggle('collapsed');
  content.classList.toggle('collapsed');
  const sections = JSON.parse(localStorage.getItem('pepexis_sections') || '{}');
  const title = btn.querySelector('span:first-child').innerText;
  sections[title] = btn.classList.contains('collapsed');
  localStorage.setItem('pepexis_sections', JSON.stringify(sections));
}
function loadSectionStates() {
  const sections = JSON.parse(localStorage.getItem('pepexis_sections') || '{}');
  document.querySelectorAll('.sb-section-header').forEach(btn => {
    const title = btn.querySelector('span:first-child').innerText;
    if (sections[title]) {
      btn.classList.add('collapsed');
      btn.nextElementSibling.classList.add('collapsed');
    } else {
      btn.classList.remove('collapsed');
      btn.nextElementSibling.classList.remove('collapsed');
    }
  });
}

// ============================================================================
// SIDEBAR & THEME (mantido)
// ============================================================================
function toggleSB() {
  const sb = document.getElementById('sb');
  const main = document.getElementById('main');
  if (window.innerWidth <= 720) {
    sb.classList.toggle('open');
  } else {
    sb.classList.toggle('closed');
    main.style.marginLeft = sb.classList.contains('closed') ? '0' : 'var(--sw)';
  }
}
function toggleTheme() {
  S.dark = !S.dark;
  document.body.classList.toggle('dark', S.dark);
  localStorage.setItem('pepexis_theme', S.dark ? 'dark' : 'light');
  const btn = document.getElementById('themeBtn');
  if (S.dark) btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  else btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
}
function loadTheme() {
  const t = localStorage.getItem('pepexis_theme') || localStorage.getItem('autonotion_theme');
  if (t === 'dark') { S.dark=true; document.body.classList.add('dark'); }
}

// ============================================================================
// FEEDBACK & UTILS (mantido)
// ============================================================================
function showFB(msg) {
  const el = document.getElementById('fb');
  el.textContent = msg; el.style.display = 'block';
  clearTimeout(showFB._t);
  showFB._t = setTimeout(() => el.style.display = 'none', 3000);
}
function esc(s) {
  if (!s) return '';
  return String(s).replace(/[&<>"]/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
}
function escA(s) { return esc(s); }

document.addEventListener('keydown', e => { if (e.key==='Escape') closeModal(); });

// ============================================================================
// INIT (corrigido)
// ============================================================================
function init() {
  loadTheme(); load();
  const b = getBase();
  if (b && b.items.length === 0) {
    b.items = [
      {id:b.nextId++,descricao:'Exemplo: Criar nova atividade',detalhes:'',dataInicio:new Date().toISOString().split('T')[0],entrega:'',local:'',status:'📝 Não iniciada',urgencia:URGENCIA.alta,notas:'Clique para editar, ou no + para criar'},
      {id:b.nextId++,descricao:'Exemplo: Em andamento',detalhes:'',dataInicio:'',entrega:'',local:'',status:'🔄 Em andamento',urgencia:URGENCIA.media,notas:''},
      {id:b.nextId++,descricao:'Exemplo: Já concluída',detalhes:'',dataInicio:'',entrega:'',local:'',status:'✅ Concluído',urgencia:URGENCIA.baixa,notas:''},
    ];
    save();
  }
  loadSectionStates();
  render();

  // Efeito de "pressionar" nos botões (micro-interação)
  document.querySelectorAll('.btn, .ka, .icon-btn, .sbtn, .ltag, .nt-btn, .mat-card, .stat, .sb-item, .kcol').forEach(el => {
    el.addEventListener('click', function(e) {
      if (e.defaultPrevented) return;
      this.style.transform = 'scale(0.98)';
      setTimeout(() => {
        this.style.transform = '';
      }, 120);
    });
  });
}
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const installBtn = document.getElementById('installAppBtn');
  if (installBtn) installBtn.style.display = 'inline-flex';
  installBtn.onclick = () => {
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choice) => {
      if (choice.outcome === 'accepted') console.log('Instalação aceita');
      deferredPrompt = null;
      installBtn.style.display = 'none';
    });
  };
});
init();