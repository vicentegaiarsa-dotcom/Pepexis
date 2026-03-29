// ============================================================================
// RENDERIZAÇÃO DO KANBAN E DASHBOARD
// ============================================================================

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

function urgCol(key, title, color, list) {
  return `<div class="kcol" style="border-top:3px solid ${color}">
    <div class="kcol-hdr">
      <span class="kcol-title"><span class="kcount" style="background:${color}">${list.length}</span>${title}</span>
    </div>
    <div class="kdrop" data-urgency="${key}" ondragover="handleDO(event)" ondragleave="handleDL(event)" ondrop="handleDrop(event)">
      ${list.length ? sorted(list).map(i=>kCard(i)).join('') : `<div class="empty-col">Arraste ou crie uma atividade</div>`}
    </div>
  </div>`;
}

function archColDrop(title, color, list) {
  return `<div class="acol">
    <div class="acol-hdr"><span>${title}</span><span class="kcount" style="background:${color};font-size:10px">${list.length}</span></div>
    <div class="kdrop" data-urgency="nada" ondragover="handleDO(event)" ondragleave="handleDL(event)" ondrop="handleDrop(event)">
      ${list.length ? list.map(i=>aCard(i)).join('') : `<div class="empty-col" style="font-size:11px">Arraste aqui para urgência "Nada"</div>`}
    </div>
  </div>`;
}

function archColStatic(title, color, list) {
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