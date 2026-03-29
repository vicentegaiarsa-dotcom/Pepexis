// ============================================================================
// NAVEGAÇÃO E RENDERIZAÇÃO DE PÁGINAS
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
  transitionContent();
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