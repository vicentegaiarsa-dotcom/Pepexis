// ============================================================================
// main.js
// Funções centrais de navegação e estado que ainda não têm arquivo próprio.
// Nota: render(), nav(), renderSB(), renderBC() estão em render-pages.js
//       init(), toggleSB(), toggleTheme(), loadTheme(), openModal(), closeModal()
//       estão em init.js — main.js não duplica essas funções.
// ============================================================================

function setAtivView(v) {
  S.ativView = v;
  if (S.page !== 'atividades') nav('atividades');
  else render();
}

function addStudyItem() {
  const list = document.getElementById('studyChecklist');
  if (!list) return;
  const id = 'si-' + Date.now();
  const div = document.createElement('div');
  div.className = 'study-item';
  div.innerHTML = `<input type="checkbox" id="${id}"><label for="${id}" contenteditable="true" style="margin-left:6px;font-size:13px">Novo item</label>`;
  list.appendChild(div);
  div.querySelector('label').focus();
}
