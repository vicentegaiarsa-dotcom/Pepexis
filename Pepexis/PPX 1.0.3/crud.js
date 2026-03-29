// ============================================================================
// CRUD ATIVIDADES
// ============================================================================

// Helper central — chama patchKanban() se estiver no kanban,
// render() se estiver em outra view (dashboard, etc.).
// Nunca chama render() global desnecessariamente dentro do kanban.
function _refreshUI() {
  if (S.page === 'atividades' && S.ativView === 'kanban') {
    patchKanban();
  } else {
    render();
  }
}

function cfmDone(id) {
  const i = getBase().items.find(x=>x.id==id); if (!i) return;
  showConfirm(`Concluir "#${id} — ${(i.descricao||'').substring(0,40)}"?`, () => {
    i.status = '✅ Concluído'; save(); _refreshUI(); showFB(`✅ #${id} concluída.`);
  });
}

function cfmCancel(id) {
  const i = getBase().items.find(x=>x.id==id); if (!i) return;
  showConfirm(`Cancelar "#${id}"?`, () => {
    i.status = '❌ Cancelado'; save(); _refreshUI(); showFB(`❌ #${id} cancelada.`);
  });
}

function restoreAtiv(id) {
  const i = getBase().items.find(x=>x.id==id); if (!i) return;
  i.status = '📝 Não iniciada'; save(); _refreshUI(); showFB(`↩️ #${id} restaurada.`);
}

function deleteAtiv(id) {
  showConfirm(`Excluir permanentemente #${id}?`, () => {
    getBase().items = getBase().items.filter(i=>i.id!==id);
    save(); closeModal(); _refreshUI(); showFB(`🗑️ #${id} excluída.`);
  });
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
    save(); closeModal(); _refreshUI(); showFB('✅ Atividade criada.');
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
    save(); closeModal(); _refreshUI(); showFB('✅ Atividade atualizada.');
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
