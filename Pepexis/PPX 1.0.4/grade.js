// ============================================================================
// GRADE DE AULAS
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
        <thead>发展<th>Horário</th>${diasLabel.map(d=>`<th>${d}</th>`).join('')}</thead>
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