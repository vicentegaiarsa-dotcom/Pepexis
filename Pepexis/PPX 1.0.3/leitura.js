// ============================================================================
// LEITURA (dentro de Materiais)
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
          <thead>发展<th>Parte</th><th>Começa na p.</th><th>Páginas</th><th>Prazo</th><th>Status</th></thead>
          <tbody>
            ${l.partes.map((p,i)=>`
            <tr>
              <td style="font-weight:${p.status==='reading'?'700':'400'}">${esc(p.nome)}</td>
              <td>${p.inicio}</td>
              <td>${p.pags} pág</td>
              <td>${p.prazo||'—'}</td>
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