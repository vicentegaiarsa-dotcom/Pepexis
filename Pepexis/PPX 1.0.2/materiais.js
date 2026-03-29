// ============================================================================
// MATERIAIS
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

function openPasta(i) { S.materiais.pastaAtual = i; S.materiais.notaAtual = null; render(); }
function openNota(pi, ni) { S.materiais.pastaAtual = pi; S.materiais.notaAtual = ni; render(); }
function newNota(pi) { const id = Date.now().toString(); S.materiais.pastas[pi].notas.push({id, titulo:'', conteudo:'', editado: new Date().toLocaleDateString('pt-BR')}); S.materiais.notaAtual = S.materiais.pastas[pi].notas.length - 1; save(); render(); }
function saveNota() { const m = S.materiais; const nota = m.pastas[m.pastaAtual].notas[m.notaAtual]; nota.titulo = document.getElementById('nota-titulo').value; nota.conteudo = document.getElementById('nota-conteudo').value; nota.editado = new Date().toLocaleDateString('pt-BR'); save(); showFB('💾 Nota salva!'); }
function deleteNota(pi, ni) { if (!confirm('Excluir esta nota?')) return; S.materiais.pastas[pi].notas.splice(ni, 1); save(); render(); }
function deletePasta(idx) { const pasta = S.materiais.pastas[idx]; if (pasta.id === 'leitura') { showFB('A pasta Leitura não pode ser excluída.'); return; } if (!confirm(`Excluir a pasta "${pasta.nome}"? Todas as notas serão perdidas.`)) return; S.materiais.pastas.splice(idx, 1); if (S.materiais.pastaAtual === idx) S.materiais.pastaAtual = null; if (S.materiais.notaAtual !== null) S.materiais.notaAtual = null; save(); render(); showFB('Pasta removida.'); }
function backToMateriais() { S.materiais.pastaAtual = null; S.materiais.notaAtual = null; render(); }
function fmtNote(before, after) { const ta = document.getElementById('nota-conteudo'); if (!ta) return; const s = ta.selectionStart, e = ta.selectionEnd; const sel = ta.value.substring(s,e); ta.value = ta.value.substring(0,s) + before + sel + after + ta.value.substring(e); ta.selectionStart = s + before.length; ta.selectionEnd = e + before.length; ta.focus(); }
function showNewPasta() { openModal(`<div class="modal" style="max-width:360px"><div class="mhdr"><span class="mtitle">📁 Nova pasta</span><button class="mclose" onclick="closeModal()">✕</button></div><div class="fgrid"><div class="fg full"><label class="flbl">Nome</label><input class="fi" id="p-nome" required placeholder="Ex.: Biologia, Inglês…"></div><div class="fg"><label class="flbl">Emoji (ícone)</label><input class="fi" id="p-icon" placeholder="📁" maxlength="4"></div></div><div class="mfooter"><button class="btn btn-g" onclick="closeModal()">Cancelar</button><button class="btn btn-p" onclick="savePasta()">Criar</button></div></div>`); }
function savePasta() { const nome = document.getElementById('p-nome').value.trim(); if (!nome) return; const icon = document.getElementById('p-icon').value.trim() || '📁'; S.materiais.pastas.push({id: Date.now().toString(), icon, nome, notas:[]}); save(); closeModal(); render(); showFB(`Pasta "${nome}" criada.`); }