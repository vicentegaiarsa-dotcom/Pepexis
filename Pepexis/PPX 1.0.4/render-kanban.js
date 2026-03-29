// ============================================================================
// RENDERIZAÇÃO DO KANBAN E DASHBOARD
// ============================================================================

// ---------- Toolbar ----------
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

// ---------- Strings de card ----------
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

// ---------- Reconciliação cirúrgica de cards numa coluna ----------
// Atualiza o conteúdo da coluna sem recriar os elementos que não mudaram.
// cardFn    = função que gera o HTML do card (kCard ou aCard)
// items     = lista de itens que devem estar na coluna
// container = elemento .kdrop ou .acol (para estáticas)
function _reconcileCards(container, items, cardFn) {
  // Monta mapa dos cards existentes por id
  const existing = new Map();
  container.querySelectorAll('[data-item-id]').forEach(el => {
    existing.set(parseInt(el.dataset.itemId), el);
  });

  // IDs que devem estar presentes
  const newIds = new Set(items.map(i => i.id));

  // Remove cards que não devem mais existir
  existing.forEach((el, id) => {
    if (!newIds.has(id)) el.remove();
  });

  // Cria um fragment com a ordem correta
  const frag = document.createDocumentFragment();
  items.forEach(item => {
    if (existing.has(item.id)) {
      // Card já existe — atualiza o HTML interno se mudou
      const el = existing.get(item.id);
      const newHtml = cardFn(item);
      // Comparação simples: recria só se o HTML mudou
      const tmp = document.createElement('div');
      tmp.innerHTML = newHtml;
      const newEl = tmp.firstElementChild;
      if (el.outerHTML !== newEl.outerHTML) {
        el.replaceWith(newEl);
        frag.appendChild(newEl);
      } else {
        frag.appendChild(el);
      }
    } else {
      // Card novo — cria elemento
      const tmp = document.createElement('div');
      tmp.innerHTML = cardFn(item);
      frag.appendChild(tmp.firstElementChild);
    }
  });

  // Limpa placeholder e insere os cards
  const placeholder = container.querySelector('.empty-col');
  if (placeholder) placeholder.remove();

  if (items.length === 0) {
    const div = document.createElement('div');
    div.className = 'empty-col';
    const urgency = container.dataset.urgency;
    div.textContent = urgency === 'nada'
      ? 'Arraste aqui para urgência "Nada"'
      : (urgency ? 'Arraste ou crie uma atividade' : 'Nenhuma');
    container.appendChild(div);
  } else {
    container.appendChild(frag);
  }
}

// ---------- patchKanban — atualiza o Kanban sem recriar estrutura ----------
// Chamado no lugar de c.innerHTML = renderKanbanPage() quando a página já existe.
function patchKanban() {
  const content = document.getElementById('content');
  if (!content) return;

  // Verifica se o kanban já está montado
  const kg = content.querySelector('.kg');
  if (!kg) {
    // Primeira vez: renderiza completo
    content.innerHTML = _buildKanbanHTML();
    return;
  }

  const b = getBase(); if (!b) return;
  const items = sorted(filtered());
  const excl = ['✅ Concluído','❌ Cancelado','⏸️ Pausado'];
  const alta      = items.filter(i => i.urgencia===URGENCIA.alta  && !excl.includes(i.status));
  const media     = items.filter(i => i.urgencia===URGENCIA.media && !excl.includes(i.status));
  const baixa     = items.filter(i => i.urgencia===URGENCIA.baixa && !excl.includes(i.status));
  const nada      = items.filter(i => i.urgencia===URGENCIA.nada  && !excl.includes(i.status));
  const concluidas= items.filter(i => i.status==='✅ Concluído');
  const canceladas= items.filter(i => i.status==='❌ Cancelado');
  const pausadas  = items.filter(i => i.status==='⏸️ Pausado');

  // Atualiza nome da base se mudou
  const titleEl = content.querySelector('.ptitle');
  if (titleEl) titleEl.innerHTML = `<span>${b.icon||'🗂️'}</span>${esc(b.name)}`;

  // Reconcilia cada coluna de urgência (.kcol → .kdrop)
  const kcols = kg.querySelectorAll('.kcol');
  const urgGroups = [alta, media, baixa];
  kcols.forEach((col, i) => {
    const drop = col.querySelector('.kdrop');
    if (!drop) return;
    const group = urgGroups[i] || [];
    // Atualiza contador
    const badge = col.querySelector('.kcount');
    if (badge) badge.textContent = group.length;
    // Reconcilia cards
    _reconcileCards(drop, sorted(group), kCard);
  });

  // Reconcilia colunas do arquivo (.ag → .acol)
  const ag = content.querySelector('.ag');
  if (!ag) return;
  const acols = ag.querySelectorAll('.acol');
  // [0] = nada (drop), [1] = concluídas, [2] = canceladas, [3] = pausadas
  const archGroups = [nada, concluidas, canceladas, pausadas];
  acols.forEach((col, i) => {
    const group = archGroups[i] || [];
    const badge = col.querySelector('.kcount');
    if (badge) badge.textContent = group.length;

    if (i === 0) {
      // Coluna "nada" tem kdrop
      const drop = col.querySelector('.kdrop');
      if (drop) _reconcileCards(drop, group, kCard);
    } else {
      // Colunas estáticas — reconcilia direto na acol (excluindo o header)
      const hdr = col.querySelector('.acol-hdr');
      // Monta set de ids existentes
      const existing = new Map();
      col.querySelectorAll('[data-item-id]').forEach(el => {
        existing.set(parseInt(el.dataset.itemId), el);
      });
      const newIds = new Set(group.map(x => x.id));
      existing.forEach((el, id) => { if (!newIds.has(id)) el.remove(); });

      const frag = document.createDocumentFragment();
      group.forEach(item => {
        if (existing.has(item.id)) {
          const el = existing.get(item.id);
          const tmp = document.createElement('div');
          tmp.innerHTML = aCard(item);
          const newEl = tmp.firstElementChild;
          if (el.outerHTML !== newEl.outerHTML) { el.replaceWith(newEl); frag.appendChild(newEl); }
          else frag.appendChild(el);
        } else {
          const tmp = document.createElement('div');
          tmp.innerHTML = aCard(item);
          frag.appendChild(tmp.firstElementChild);
        }
      });

      // Remove placeholder se existir
      col.querySelectorAll('.empty-col').forEach(e => e.remove());
      if (group.length === 0) {
        const div = document.createElement('div');
        div.className = 'empty-col';
        div.style.fontSize = '11px';
        div.textContent = 'Nenhuma';
        col.appendChild(div);
      } else {
        col.appendChild(frag);
      }
    }
  });
}

// ---------- Gerador HTML inicial do Kanban (usado na primeira renderização) ----------
function _buildKanbanHTML() {
  const b = getBase(); if (!b) return '<p>Nenhuma base disponível.</p>';
  const items = sorted(filtered());
  const excl = ['✅ Concluído','❌ Cancelado','⏸️ Pausado'];
  const alta      = items.filter(i => i.urgencia===URGENCIA.alta  && !excl.includes(i.status));
  const media     = items.filter(i => i.urgencia===URGENCIA.media && !excl.includes(i.status));
  const baixa     = items.filter(i => i.urgencia===URGENCIA.baixa && !excl.includes(i.status));
  const nada      = items.filter(i => i.urgencia===URGENCIA.nada  && !excl.includes(i.status));
  const concluidas= items.filter(i => i.status==='✅ Concluído');
  const canceladas= items.filter(i => i.status==='❌ Cancelado');
  const pausadas  = items.filter(i => i.status==='⏸️ Pausado');

  const urgColHTML = (key, title, color, list) =>
    `<div class="kcol" style="border-top:3px solid ${color}">
      <div class="kcol-hdr">
        <span class="kcol-title"><span class="kcount" style="background:${color}">${list.length}</span>${title}</span>
      </div>
      <div class="kdrop" data-urgency="${key}" ondragover="handleDO(event)" ondragleave="handleDL(event)" ondrop="handleDrop(event)">
        ${list.length ? sorted(list).map(i=>kCard(i)).join('') : `<div class="empty-col">Arraste ou crie uma atividade</div>`}
      </div>
    </div>`;

  const archDropHTML = (title, color, list) =>
    `<div class="acol">
      <div class="acol-hdr"><span>${title}</span><span class="kcount" style="background:${color};font-size:10px">${list.length}</span></div>
      <div class="kdrop" data-urgency="nada" ondragover="handleDO(event)" ondragleave="handleDL(event)" ondrop="handleDrop(event)">
        ${list.length ? list.map(i=>kCard(i)).join('') : `<div class="empty-col" style="font-size:11px">Arraste aqui para urgência "Nada"</div>`}
      </div>
    </div>`;

  const archStaticHTML = (title, color, list) =>
    `<div class="acol">
      <div class="acol-hdr"><span>${title}</span><span class="kcount" style="background:${color};font-size:10px">${list.length}</span></div>
      ${list.length ? list.map(i=>aCard(i)).join('') : `<div class="empty-col" style="font-size:11px">Nenhuma</div>`}
    </div>`;

  return `
  <div class="ptrow">
    <div class="ptitle"><span>${b.icon||'🗂️'}</span>${esc(b.name)}</div>
    <button class="btn btn-p" onclick="showAddAtiv()">${IC.plus} Nova atividade</button>
  </div>
  ${renderToolbar()}
  <div class="kg">
    ${urgColHTML('alta','🔴 Alta','#c0392b',alta)}
    ${urgColHTML('media','🟡 Média','#b8860b',media)}
    ${urgColHTML('baixa','🟢 Baixa','#3b7a52',baixa)}
  </div>
  <div class="ag">
    ${archDropHTML('⚪ Sem urgência','#9ca3af',nada)}
    ${archStaticHTML('✅ Concluídas','#3b7a52',concluidas)}
    ${archStaticHTML('❌ Canceladas','#787774',canceladas)}
    ${archStaticHTML('⏸️ Pausadas','#6c5ce7',pausadas)}
  </div>`;
}

// Mantido por compatibilidade — outros arquivos podem chamar renderKanbanPage()
function renderKanbanPage() {
  return _buildKanbanHTML();
}

// ---------- Dashboard ----------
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
