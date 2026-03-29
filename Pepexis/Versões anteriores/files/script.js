// ============================================================
// ICONS
// ============================================================
const IC = {
  check: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  x: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
  undo: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 00-9-9 9 9 0 00-6 2.3L3 13"/></svg>`,
  pencil: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  search: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>`,
  moon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  sun: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
};

// ============================================================
// STATE
// ============================================================
const KEY = 'pepexis_v1';
const URGENCIA = { alta: '🔴 Alta', media: '🟡 Média', baixa: '🟢 Baixa', nada: '⚪ Nada' };

let state = {
  darkMode: false,
  view: 'kanban',
  bases: [],
  baseId: null,
  search: '',
  statusFilter: 'all',
  sortBy: 'date', // 'date' | 'urgency' | 'alpha'
};

let dragId = null;

// ============================================================
// PERSISTENCE
// ============================================================
function save() {
  localStorage.setItem(KEY, JSON.stringify({ bases: state.bases, baseId: state.baseId }));
}

function load() {
  // Migrate from old autonotion key
  const oldV2 = localStorage.getItem('autonotion_app_v2');
  if (oldV2) {
    try {
      const p = JSON.parse(oldV2);
      state.bases = (p.bases || []).map(b => ({
        ...b,
        items: (b.items || []).map(i => ({ ...i, notas: i.notas || '' }))
      }));
      state.baseId = p.currentBaseId || (state.bases[0] && state.bases[0].id);
      save();
      localStorage.removeItem('autonotion_app_v2');
      showFeedback('✅ Dados do AutoNotion importados!');
    } catch(e) { console.warn(e); }
  }

  const raw = localStorage.getItem(KEY);
  if (raw) {
    try {
      const p = JSON.parse(raw);
      state.bases = p.bases || [];
      state.baseId = p.baseId || (state.bases[0] && state.bases[0].id);
    } catch(e) { console.warn(e); }
  }

  fixState();
}

function fixState() {
  if (!state.bases.length) {
    const id = 'base-' + Date.now();
    state.bases = [{ id, name: 'Atividades', icon: '📋', items: [], nextId: 1 }];
    state.baseId = id;
  }
  if (!state.bases.some(b => b.id === state.baseId)) {
    state.baseId = state.bases[0].id;
  }
  save();
}

function getBase() {
  return state.bases.find(b => b.id === state.baseId) || state.bases[0] || null;
}

function nextId() {
  const b = getBase();
  if (!b) return 1;
  const id = b.nextId++;
  save();
  return id;
}

// ============================================================
// FILTERS & SORT
// ============================================================
function filtered() {
  const b = getBase();
  if (!b) return [];
  const q = state.search.trim().toLowerCase();
  return b.items.filter(i => {
    if (q && !((i.descricao||'').toLowerCase().includes(q) || (i.local||'').toLowerCase().includes(q) || (i.notas||'').toLowerCase().includes(q))) return false;
    if (state.statusFilter !== 'all' && i.status !== state.statusFilter) return false;
    return true;
  });
}

function sorted(arr) {
  return [...arr].sort((a, b) => {
    if (state.sortBy === 'urgency') {
      const order = { [URGENCIA.alta]: 0, [URGENCIA.media]: 1, [URGENCIA.baixa]: 2, [URGENCIA.nada]: 3 };
      return (order[a.urgencia] ?? 4) - (order[b.urgencia] ?? 4);
    }
    if (state.sortBy === 'alpha') return (a.descricao||'').localeCompare(b.descricao||'');
    // date: sort by entrega asc, nulls last
    if (a.entrega && b.entrega) return a.entrega.localeCompare(b.entrega);
    if (a.entrega) return -1;
    if (b.entrega) return 1;
    return b.id - a.id;
  });
}

function isOverdue(item) {
  if (!item.entrega) return false;
  if (item.status === '✅ Concluído' || item.status === '❌ Cancelado') return false;
  return item.entrega < new Date().toISOString().split('T')[0];
}

// ============================================================
// RENDER CHROME
// ============================================================
function renderSidebar() {
  const el = document.getElementById('sidebarBases');
  if (!el) return;
  el.innerHTML = state.bases.map(b => `
    <div class="sidebar-item ${b.id === state.baseId ? 'active' : ''}">
      <div class="sidebar-item-inner" onclick="selectBase('${b.id}')">
        <span>${b.icon || '📋'}</span>
        <span>${esc(b.name)}</span>
      </div>
      <button class="sidebar-del" onclick="deleteBase('${b.id}')" title="Remover" aria-label="Remover base">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
      </button>
    </div>
  `).join('');
}

function renderBreadcrumbs() {
  const el = document.getElementById('breadcrumbs');
  if (!el) return;
  const b = getBase();
  const viewLabel = state.view === 'dashboard' ? 'Painel' : 'Quadro';
  el.innerHTML = `<span>${b ? esc(b.name) : '—'}</span><span class="sep">/</span><span class="cur">${viewLabel}</span>`;
}

function renderChrome() { renderSidebar(); renderBreadcrumbs(); }

function updateNavActive() {
  document.querySelectorAll('.nav-btn[data-view]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === state.view);
  });
}

// ============================================================
// RENDER CONTENT
// ============================================================
function render() {
  renderChrome();
  updateNavActive();
  if (state.view === 'kanban') renderKanban();
  else renderDashboard();
}

// ── Toolbar ──
function renderToolbar() {
  return `
  <div class="toolbar">
    <div class="search-box">
      ${IC.search}
      <input class="search-input" type="search" placeholder="Buscar atividades…"
        value="${escAttr(state.search)}" oninput="state.search=this.value;render()" aria-label="Buscar">
    </div>
    <select class="select-filter" onchange="state.statusFilter=this.value;render()" aria-label="Filtrar status">
      ${['all','📝 Pendente','🔄 Em Andamento','✅ Concluído','⏸️ Pausado','❌ Cancelado'].map(v =>
        `<option value="${escAttr(v)}" ${state.statusFilter===v?'selected':''}>${v==='all'?'Todos os status':v}</option>`
      ).join('')}
    </select>
    <div class="sort-btns">
      <button class="sort-btn ${state.sortBy==='date'?'active':''}" onclick="state.sortBy='date';render()">📅 Data</button>
      <button class="sort-btn ${state.sortBy==='urgency'?'active':''}" onclick="state.sortBy='urgency';render()">🎯 Urgência</button>
      <button class="sort-btn ${state.sortBy==='alpha'?'active':''}" onclick="state.sortBy='alpha';render()">🔤 A–Z</button>
    </div>
  </div>`;
}

// ── Kanban ──
function renderKanban() {
  const b = getBase();
  if (!b) { document.getElementById('content').innerHTML = '<p>Crie uma base na barra lateral.</p>'; return; }

  const items = sorted(filtered());
  const active = s => items.filter(i => i.status === s);
  const byUrg = (u, excl) => items.filter(i => i.urgencia === u && !excl.includes(i.status));

  const excluded = ['✅ Concluído', '❌ Cancelado', '⏸️ Pausado'];
  const alta   = byUrg(URGENCIA.alta, excluded);
  const media  = byUrg(URGENCIA.media, excluded);
  const baixa  = byUrg(URGENCIA.baixa, excluded);
  const nada   = byUrg(URGENCIA.nada, excluded);
  const concluidas = items.filter(i => i.status === '✅ Concluído');
  const canceladas = items.filter(i => i.status === '❌ Cancelado');
  const pausadas   = items.filter(i => i.status === '⏸️ Pausado');

  document.getElementById('content').innerHTML = `
    <div class="page-title-row">
      <div class="page-title"><span class="icon">${b.icon||'📋'}</span>${esc(b.name)}</div>
      <button class="btn btn-primary" onclick="showAddModal()">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Nova atividade
      </button>
    </div>
    ${renderToolbar()}

    <div class="kanban-grid">
      ${urgCol('alta','🔴 Alta','#c0392b', alta)}
      ${urgCol('media','🟡 Média','#b8860b', media)}
      ${urgCol('baixa','🟢 Baixa','#3b7a52', baixa)}
    </div>

    <div class="archived-grid">
      ${archCol('✅ Concluídas', '#3b7a52', concluidas, true)}
      ${archCol('❌ Canceladas', '#787774', canceladas, true)}
      ${archCol('⏸️ Pausadas', '#6c5ce7', pausadas, true)}
      ${archColDrop('⚪ Sem urgência','#9ca3af', nada)}
    </div>
  `;
}

function urgCol(key, title, color, list) {
  return `
  <div class="kanban-col" style="border-top: 3px solid ${color}">
    <div class="kanban-col-header">
      <span class="kanban-col-title">
        <span class="kanban-col-count" style="background:${color}">${list.length}</span>
        ${title}
      </span>
    </div>
    <div class="kanban-drop" data-urgency="${key}"
      ondragover="handleDragOver(event)" ondragleave="handleDragLeave(event)" ondrop="handleDrop(event)">
      ${list.length ? list.map(i => kCard(i)).join('') : `<div class="empty-col">Nenhuma atividade<br><small>Arraste cartões aqui</small></div>`}
    </div>
  </div>`;
}

function archColDrop(title, color, list) {
  return `
  <div class="arch-col">
    <div class="arch-col-header">
      <span>${title} <span class="kanban-col-count" style="background:${color};font-size:10px;">${list.length}</span></span>
    </div>
    <div class="kanban-drop" data-urgency="nada"
      ondragover="handleDragOver(event)" ondragleave="handleDragLeave(event)" ondrop="handleDrop(event)">
      ${list.length ? list.map(i => archCard(i)).join('') : `<div class="empty-col" style="font-size:11px;">Arraste cartões aqui</div>`}
    </div>
  </div>`;
}

function archCol(title, color, list, restore) {
  return `
  <div class="arch-col">
    <div class="arch-col-header">
      <span>${title} <span class="kanban-col-count" style="background:${color};font-size:10px;">${list.length}</span></span>
    </div>
    ${list.length ? list.map(i => archCard(i)).join('') : `<div class="empty-col" style="font-size:11px;">Nenhuma</div>`}
  </div>`;
}

function kCard(item) {
  const od = isOverdue(item);
  return `
  <div class="k-card ${od?'overdue':''}" data-item-id="${item.id}"
    draggable="true"
    ondragstart="handleDragStart(event)" ondragend="handleDragEnd()">
    <div class="k-card-top">
      <div class="k-card-body" onclick="openEditModal(${item.id})">
        <div class="k-card-id">#${item.id}</div>
        <div class="k-card-desc">${esc((item.descricao||'Sem descrição').substring(0,120))}</div>
        <div class="k-card-meta">
          ${item.local ? `<span class="k-tag">📍 ${esc(item.local)}</span>` : ''}
          ${item.entrega ? `<span class="k-tag ${od?'overdue-tag':''}">📅 ${item.entrega}</span>` : ''}
          ${od ? `<span class="k-tag overdue-tag">⚠️ Atrasada</span>` : ''}
        </div>
      </div>
      <div class="k-card-actions">
        <button class="k-action done" draggable="false" onclick="event.stopPropagation();confirmDone(${item.id})" title="Concluir">${IC.check}</button>
        <button class="k-action cancel" draggable="false" onclick="event.stopPropagation();confirmCancel(${item.id})" title="Cancelar">${IC.x}</button>
      </div>
    </div>
  </div>`;
}

function archCard(item) {
  return `
  <div class="arch-card" onclick="openEditModal(${item.id})">
    <div class="arch-card-info">
      <div class="arch-card-id">#${item.id}</div>
      <div class="arch-card-desc">${esc((item.descricao||'Sem descrição').substring(0,70))}</div>
    </div>
    <button class="k-action restore" onclick="event.stopPropagation();restoreItem(${item.id})" title="Restaurar">${IC.undo}</button>
  </div>`;
}

// ── Dashboard ──
function renderDashboard() {
  const b = getBase();
  if (!b) { document.getElementById('content').innerHTML = '<p>Crie uma base.</p>'; return; }

  const items = filtered();
  const total = items.length;
  const completed = items.filter(i => i.status === '✅ Concluído').length;
  const inProgress = items.filter(i => i.status === '🔄 Em Andamento').length;
  const pending = items.filter(i => i.status === '📝 Pendente').length;
  const paused = items.filter(i => i.status === '⏸️ Pausado').length;
  const today = new Date().toISOString().split('T')[0];
  const overdueArr = items.filter(i => i.entrega && i.entrega < today && i.status !== '✅ Concluído' && i.status !== '❌ Cancelado');
  const overdue = overdueArr.length;
  const pct = total ? Math.round(completed/total*100) : 0;

  const hItems = items.filter(i => i.urgencia === URGENCIA.alta);
  const mItems = items.filter(i => i.urgencia === URGENCIA.media);
  const lItems = items.filter(i => i.urgencia === URGENCIA.baixa);
  const nItems = items.filter(i => i.urgencia === URGENCIA.nada);

  // store refs for modal use
  window._dash = { total: items, completed: items.filter(i=>i.status==='✅ Concluído'), inProgress: items.filter(i=>i.status==='🔄 Em Andamento'), pending: items.filter(i=>i.status==='📝 Pendente'), paused: items.filter(i=>i.status==='⏸️ Pausado'), overdue: overdueArr, high: hItems, mid: mItems, low: lItems, none: nItems };

  document.getElementById('content').innerHTML = `
    <div class="page-title-row">
      <div class="page-title">📈 Painel — ${esc(b.name)}</div>
    </div>
    ${renderToolbar()}

    <div class="stats-grid">
      <div class="stat-card" onclick="showListModal('Total', window._dash.total)">
        <div class="stat-val">${total}</div><div class="stat-label">Total</div>
      </div>
      <div class="stat-card" onclick="showListModal('✅ Concluídas', window._dash.completed)">
        <div class="stat-val" style="color:var(--green)">${completed}</div><div class="stat-label">Concluídas</div>
      </div>
      <div class="stat-card" onclick="showListModal('🔄 Em andamento', window._dash.inProgress)">
        <div class="stat-val" style="color:var(--blue)">${inProgress}</div><div class="stat-label">Em andamento</div>
      </div>
      <div class="stat-card" onclick="showListModal('📝 Pendentes', window._dash.pending)">
        <div class="stat-val" style="color:var(--amber)">${pending}</div><div class="stat-label">Pendentes</div>
      </div>
      ${paused > 0 ? `<div class="stat-card" onclick="showListModal('⏸️ Pausadas', window._dash.paused)">
        <div class="stat-val" style="color:var(--purple)">${paused}</div><div class="stat-label">Pausadas</div>
      </div>` : ''}
      ${overdue > 0 ? `<div class="stat-card danger" onclick="showListModal('⚠️ Atrasadas', window._dash.overdue)">
        <div class="stat-val">${overdue}</div><div class="stat-label">⚠️ Atrasadas</div>
      </div>` : ''}
    </div>

    <div class="progress-card">
      <h3>Taxa de conclusão</h3>
      <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div class="progress-pct">${pct}% completo</div>
    </div>

    <div class="urgency-card">
      <h3>🎯 Por urgência</h3>
      <div class="urgency-row">
        <div class="urgency-cell" onclick="showListModal('🔴 Alta urgência', window._dash.high)">
          <div class="urgency-num" style="color:#c0392b">${hItems.length}</div>
          <div class="urgency-lbl">Alta</div>
        </div>
        <div class="urgency-cell" onclick="showListModal('🟡 Média urgência', window._dash.mid)">
          <div class="urgency-num" style="color:#b8860b">${mItems.length}</div>
          <div class="urgency-lbl">Média</div>
        </div>
        <div class="urgency-cell" onclick="showListModal('🟢 Baixa urgência', window._dash.low)">
          <div class="urgency-num" style="color:#3b7a52">${lItems.length}</div>
          <div class="urgency-lbl">Baixa</div>
        </div>
        <div class="urgency-cell" onclick="showListModal('⚪ Sem urgência', window._dash.none)">
          <div class="urgency-num" style="color:#9ca3af">${nItems.length}</div>
          <div class="urgency-lbl">Nada</div>
        </div>
      </div>
    </div>

    <div class="recent-card">
      <h3>📋 Últimas atividades</h3>
      <ul class="recent-list">
        ${items.slice(0,10).map(i => `
          <li class="recent-item" onclick="openEditModal(${i.id})">
            <span><strong style="font-family:var(--mono);font-size:11px">#${i.id}</strong> ${esc((i.descricao||'').substring(0,55))}</span>
            <span style="font-size:11px;color:var(--text2);white-space:nowrap">${i.status}</span>
          </li>`).join('')}
        ${items.length === 0 ? '<li class="recent-item" style="cursor:default;color:var(--text2)">Nenhuma atividade encontrada.</li>' : ''}
      </ul>
    </div>
  `;
}

// ============================================================
// DRAG & DROP
// ============================================================
function handleDragStart(e) {
  const card = e.target.closest('.k-card');
  if (!card) return;
  dragId = parseInt(card.dataset.itemId);
  e.dataTransfer.setData('text/plain', String(dragId));
  e.dataTransfer.effectAllowed = 'move';
  card.classList.add('dragging');
}

function handleDragEnd() {
  document.querySelectorAll('.k-card').forEach(c => c.classList.remove('dragging'));
  document.querySelectorAll('.kanban-drop').forEach(d => d.classList.remove('drag-over'));
  dragId = null;
}

function handleDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  e.currentTarget.classList.add('drag-over');
}

function handleDragLeave(e) {
  e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
  e.preventDefault();
  document.querySelectorAll('.kanban-drop').forEach(d => d.classList.remove('drag-over'));
  document.querySelectorAll('.k-card').forEach(c => c.classList.remove('dragging'));

  const drop = e.target.closest('.kanban-drop');
  if (!drop) { dragId = null; return; }

  const id = parseInt(e.dataTransfer.getData('text/plain'));
  dragId = null;
  if (!id) return;

  const item = getBase().items.find(i => i.id === id);
  if (!item) return;

  const key = drop.dataset.urgency;
  if (!key) return;

  if (key === 'nada') {
    if (item.urgencia !== URGENCIA.nada) {
      item.urgencia = URGENCIA.nada;
      save(); render();
      showFeedback(`Urgência → ${URGENCIA.nada}`);
    }
    return;
  }

  if (['✅ Concluído','❌ Cancelado','⏸️ Pausado'].includes(item.status)) {
    showFeedback('Restaure a atividade antes de mover para uma coluna de urgência.');
    return;
  }

  if (URGENCIA[key] && item.urgencia !== URGENCIA[key]) {
    item.urgencia = URGENCIA[key];
    save(); render();
    showFeedback(`Urgência → ${URGENCIA[key]}`);
  }
}

// ============================================================
// CRUD
// ============================================================
function confirmDone(id) {
  const item = getBase().items.find(i => i.id == id);
  if (!item) return;
  if (!confirm(`Concluir "#${id} — ${(item.descricao||'').substring(0,40)}"?`)) return;
  item.status = '✅ Concluído';
  save(); render();
  showFeedback(`✅ #${id} concluída.`);
}

function confirmCancel(id) {
  const item = getBase().items.find(i => i.id == id);
  if (!item) return;
  if (!confirm(`Cancelar "#${id} — ${(item.descricao||'').substring(0,40)}"?`)) return;
  item.status = '❌ Cancelado';
  save(); render();
  showFeedback(`❌ #${id} cancelada.`);
}

function restoreItem(id) {
  const item = getBase().items.find(i => i.id == id);
  if (!item) return;
  item.status = '📝 Pendente';
  save(); render();
  showFeedback(`↩️ #${id} restaurada.`);
}

// ============================================================
// MODALS
// ============================================================
function openModal(html) {
  closeModal();
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'modalOverlay';
  overlay.innerHTML = html;
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  document.body.appendChild(overlay);
}

function closeModal() {
  const m = document.getElementById('modalOverlay');
  if (m) m.remove();
}

// ── Add ──
function showAddModal() {
  openModal(`
  <div class="modal">
    <div class="modal-header">
      <span class="modal-title">➕ Nova atividade</span>
      <button class="modal-close" onclick="closeModal()">✕</button>
    </div>
    <form id="addForm">
      <div class="form-grid">
        <div class="form-group full">
          <label class="form-label">Descrição *</label>
          <textarea class="form-textarea" id="f-desc" required placeholder="O que precisa ser feito?"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Data de início</label>
          <input class="form-input" type="date" id="f-inicio">
        </div>
        <div class="form-group">
          <label class="form-label">Data de entrega</label>
          <input class="form-input" type="date" id="f-entrega">
        </div>
        <div class="form-group">
          <label class="form-label">Local</label>
          <input class="form-input" type="text" id="f-local" placeholder="Casa, escola, escritório…">
        </div>
        <div class="form-group">
          <label class="form-label">Status</label>
          <select class="form-select" id="f-status">
            <option>📝 Pendente</option>
            <option>🔄 Em Andamento</option>
            <option>✅ Concluído</option>
            <option>⏸️ Pausado</option>
            <option>❌ Cancelado</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Urgência</label>
          <select class="form-select" id="f-urg">
            <option value="${URGENCIA.alta}">🔴 Alta</option>
            <option value="${URGENCIA.media}" selected>🟡 Média</option>
            <option value="${URGENCIA.baixa}">🟢 Baixa</option>
            <option value="${URGENCIA.nada}">⚪ Nada</option>
          </select>
        </div>
        <div class="form-group full">
          <label class="form-label">Notas / Observações</label>
          <textarea class="form-textarea" id="f-notas" placeholder="Links, detalhes, anotações livres…" style="min-height:60px"></textarea>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">Criar atividade</button>
      </div>
    </form>
  </div>`);

  document.getElementById('f-inicio').value = new Date().toISOString().split('T')[0];

  document.getElementById('addForm').addEventListener('submit', e => {
    e.preventDefault();
    const item = {
      id: nextId(),
      descricao: document.getElementById('f-desc').value,
      dataInicio: document.getElementById('f-inicio').value,
      entrega: document.getElementById('f-entrega').value,
      local: document.getElementById('f-local').value,
      status: document.getElementById('f-status').value,
      urgencia: document.getElementById('f-urg').value,
      notas: document.getElementById('f-notas').value,
    };
    getBase().items.push(item);
    save(); closeModal(); render();
    showFeedback(`✅ Atividade #${item.id} criada.`);
  });
}

// ── Edit ──
function openEditModal(id) {
  const b = getBase();
  const item = b && b.items.find(i => i.id == id);
  if (!item) return;

  const sel = (val, opt) => val === opt ? 'selected' : '';

  openModal(`
  <div class="modal">
    <div class="modal-header">
      <span class="modal-title">✏️ Editar #${item.id}</span>
      <button class="modal-close" onclick="closeModal()">✕</button>
    </div>
    <form id="editForm">
      <div class="form-grid">
        <div class="form-group full">
          <label class="form-label">Descrição</label>
          <textarea class="form-textarea" id="e-desc">${esc(item.descricao||'')}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Data de início</label>
          <input class="form-input" type="date" id="e-inicio" value="${item.dataInicio||''}">
        </div>
        <div class="form-group">
          <label class="form-label">Data de entrega</label>
          <input class="form-input" type="date" id="e-entrega" value="${item.entrega||''}">
        </div>
        <div class="form-group">
          <label class="form-label">Local</label>
          <input class="form-input" type="text" id="e-local" value="${esc(item.local||'')}">
        </div>
        <div class="form-group">
          <label class="form-label">Status</label>
          <select class="form-select" id="e-status">
            <option ${sel(item.status,'📝 Pendente')}>📝 Pendente</option>
            <option ${sel(item.status,'🔄 Em Andamento')}>🔄 Em Andamento</option>
            <option ${sel(item.status,'✅ Concluído')}>✅ Concluído</option>
            <option ${sel(item.status,'⏸️ Pausado')}>⏸️ Pausado</option>
            <option ${sel(item.status,'❌ Cancelado')}>❌ Cancelado</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Urgência</label>
          <select class="form-select" id="e-urg">
            <option value="${URGENCIA.alta}" ${sel(item.urgencia,URGENCIA.alta)}>🔴 Alta</option>
            <option value="${URGENCIA.media}" ${sel(item.urgencia,URGENCIA.media)}>🟡 Média</option>
            <option value="${URGENCIA.baixa}" ${sel(item.urgencia,URGENCIA.baixa)}>🟢 Baixa</option>
            <option value="${URGENCIA.nada}" ${sel(item.urgencia,URGENCIA.nada)}>⚪ Nada</option>
          </select>
        </div>
        <div class="form-group full">
          <label class="form-label">Notas / Observações</label>
          <textarea class="form-textarea" id="e-notas" style="min-height:60px">${esc(item.notas||'')}</textarea>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-danger" onclick="deleteItem(${item.id})">Excluir</button>
        <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">Salvar</button>
      </div>
    </form>
  </div>`);

  document.getElementById('editForm').addEventListener('submit', e => {
    e.preventDefault();
    item.descricao  = document.getElementById('e-desc').value;
    item.dataInicio = document.getElementById('e-inicio').value;
    item.entrega    = document.getElementById('e-entrega').value;
    item.local      = document.getElementById('e-local').value;
    item.status     = document.getElementById('e-status').value;
    item.urgencia   = document.getElementById('e-urg').value;
    item.notas      = document.getElementById('e-notas').value;
    save(); closeModal(); render();
    showFeedback(`✅ #${item.id} atualizada.`);
  });
}

function deleteItem(id) {
  if (!confirm(`Excluir permanentemente a atividade #${id}? Esta ação não pode ser desfeita.`)) return;
  const b = getBase();
  b.items = b.items.filter(i => i.id !== id);
  save(); closeModal(); render();
  showFeedback(`🗑️ #${id} excluída.`);
}

// ── New Base ──
function showNewBaseModal() {
  openModal(`
  <div class="modal" style="max-width:360px">
    <div class="modal-header">
      <span class="modal-title">📁 Nova base</span>
      <button class="modal-close" onclick="closeModal()">✕</button>
    </div>
    <form id="baseForm">
      <div class="form-group" style="margin-bottom:12px">
        <label class="form-label">Nome *</label>
        <input class="form-input" id="b-name" required placeholder="Ex.: Trabalho, Estudos…" maxlength="80">
      </div>
      <div class="form-group">
        <label class="form-label">Ícone (emoji)</label>
        <input class="form-input" id="b-icon" placeholder="📋" maxlength="4">
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">Criar</button>
      </div>
    </form>
  </div>`);

  document.getElementById('baseForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('b-name').value.trim();
    const icon = (document.getElementById('b-icon').value.trim() || '📋').slice(0, 4);
    const id = 'base-' + Date.now();
    state.bases.push({ id, name, icon, items: [], nextId: 1 });
    state.baseId = id;
    save(); closeModal(); render();
    showFeedback(`Base "${name}" criada.`);
  });
}

// ── List modal (dashboard) ──
function showListModal(title, items) {
  if (!items || !items.length) {
    showFeedback(`📭 Nenhum item em "${title}".`);
    return;
  }
  openModal(`
  <div class="modal wide">
    <div class="modal-header">
      <span class="modal-title">${esc(title)}</span>
      <button class="modal-close" onclick="closeModal()">✕</button>
    </div>
    <div style="max-height:55vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px;">
      ${items.map(i => `
      <div class="arch-card" onclick="closeModal();openEditModal(${i.id})">
        <div class="arch-card-info">
          <div class="arch-card-id">#${i.id}</div>
          <div class="arch-card-desc">${esc(i.descricao||'—')}</div>
          <div style="display:flex;gap:5px;margin-top:3px">
            <span class="k-tag">${i.status}</span>
            <span class="k-tag">${i.urgencia}</span>
            ${i.entrega?`<span class="k-tag">📅 ${i.entrega}</span>`:''}
          </div>
        </div>
        ${IC.pencil}
      </div>`).join('')}
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal()">Fechar</button>
    </div>
  </div>`);
}

// ============================================================
// BASE ACTIONS
// ============================================================
function selectBase(id) {
  state.baseId = id;
  save(); render();
}

function deleteBase(id) {
  if (state.bases.length === 1) { showFeedback('Crie outra base antes de remover esta.'); return; }
  const b = state.bases.find(b => b.id === id);
  if (!b) return;
  if (!confirm(`Excluir base "${b.name}"? Todas as atividades serão apagadas.`)) return;
  state.bases = state.bases.filter(b => b.id !== id);
  if (state.baseId === id) state.baseId = state.bases[0].id;
  save(); render();
  showFeedback(`Base removida.`);
}

// ============================================================
// NAVIGATION
// ============================================================
function setView(v) { state.view = v; render(); }

function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  const main = document.getElementById('main');
  const isMobile = window.innerWidth <= 720;
  if (isMobile) {
    sb.classList.toggle('open');
    document.getElementById('sidebarOverlay').style.display = sb.classList.contains('open') ? 'block' : 'none';
  } else {
    sb.classList.toggle('closed');
    main.style.marginLeft = sb.classList.contains('closed') ? '0' : 'var(--sidebar-w)';
  }
}

function closeSidebarMobile() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').style.display = 'none';
}

// ============================================================
// THEME
// ============================================================
function toggleTheme() {
  state.darkMode = !state.darkMode;
  document.body.classList.toggle('dark', state.darkMode);
  localStorage.setItem('pepexis_theme', state.darkMode ? 'dark' : 'light');
  document.getElementById('themeBtn').innerHTML = state.darkMode ? IC.sun : IC.moon;
}

function loadTheme() {
  const saved = localStorage.getItem('pepexis_theme') || localStorage.getItem('autonotion_theme');
  if (saved === 'dark') {
    state.darkMode = true;
    document.body.classList.add('dark');
    const btn = document.getElementById('themeBtn');
    if (btn) btn.innerHTML = IC.sun;
  }
}

// ============================================================
// FEEDBACK
// ============================================================
function showFeedback(msg) {
  const el = document.getElementById('feedback');
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(showFeedback._t);
  showFeedback._t = setTimeout(() => el.style.display = 'none', 3000);
}

// ============================================================
// UTILS
// ============================================================
function esc(s) {
  if (!s) return '';
  return String(s).replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
}
function escAttr(s) { return esc(s); }

// Keyboard shortcuts
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ============================================================
// INIT
// ============================================================
function init() {
  loadTheme();
  load();

  const b = getBase();
  // Sample data for empty first base
  if (b && b.items.length === 0) {
    b.items = [
      { id: b.nextId++, descricao: 'Exemplo: Criar nova tarefa aqui', dataInicio: new Date().toISOString().split('T')[0], entrega: '', local: '', status: '📝 Pendente', urgencia: URGENCIA.alta, notas: 'Clique em mim para editar ou no + para criar!' },
      { id: b.nextId++, descricao: 'Exemplo: Tarefa em andamento', dataInicio: '', entrega: '', local: '', status: '🔄 Em Andamento', urgencia: URGENCIA.media, notas: '' },
      { id: b.nextId++, descricao: 'Exemplo: Tarefa concluída', dataInicio: '', entrega: '', local: '', status: '✅ Concluído', urgencia: URGENCIA.baixa, notas: '' },
    ];
    save();
  }

  render();
}

init();