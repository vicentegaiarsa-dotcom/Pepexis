// ============================================================================
// NAVEGAÇÃO E RENDERIZAÇÃO — sem flicker
// Estratégia:
//   - Páginas não-kanban: substituição direta sem transição CSS que causa flash
//   - Página kanban: patchKanban() — reconciliação cirúrgica sem recriar estrutura
//   - Nunca limpa innerHTML do #content desnecessariamente
// ============================================================================

// Guarda qual page estava ativa para decidir se precisa recriar ou só patchar
let _lastRenderedPage = null;
let _lastRenderedView = null;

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
  document.querySelectorAll('.sb-item[data-page]').forEach(b =>
    b.classList.toggle('active', b.dataset.page === S.page));
  document.querySelectorAll('.sb-item[data-view]').forEach(b =>
    b.classList.toggle('active', b.dataset.view === S.ativView && S.page === 'atividades'));
  const visualizarSection = document.getElementById('visualizarSection');
  if (visualizarSection)
    visualizarSection.style.display = S.page === 'atividades' ? '' : 'none';
}

function renderBC() {
  const labels = {atividades:'🗂️ Atividades', grade:'📅 Grade de Aulas', materiais:'📂 Materiais'};
  document.getElementById('bc').innerHTML = `<span class="cur">${labels[S.page]||S.page}</span>`;
}

function render() {
  renderSB();
  renderBC();

  const c = document.getElementById('content');
  if (!c) return;

  if (S.page === 'atividades') {
    if (S.ativView === 'kanban') {
      // Usa a presença real do .kg no DOM como critério de patch,
      // não as flags — isso é robusto mesmo após closeModal().
      const kanbanMounted = !!c.querySelector('.kg');
      const viewChanged   = _lastRenderedView !== 'kanban';

      if (kanbanMounted && !viewChanged) {
        // Kanban já existe e a view não mudou — patch cirúrgico.
        patchKanban();
      } else {
        // Primeira vez ou troca de view — renderiza do zero.
        c.innerHTML = _buildKanbanHTML();
      }
    } else {
      // Dashboard — sempre recria (é mais simples e não tem drag/drop)
      c.innerHTML = renderDashPage();
    }
  } else if (S.page === 'grade') {
    c.innerHTML = renderGradePage();
  } else if (S.page === 'materiais') {
    c.innerHTML = renderMateriaisPage();
  }

  _lastRenderedPage = S.page;
  _lastRenderedView = S.ativView;
}
