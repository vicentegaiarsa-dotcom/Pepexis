// ============================================================================
// NAVEGAÇÃO E INICIALIZAÇÃO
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

// ============================================================================
// SIDEBAR COLLAPSE
// ============================================================================
function toggleSection(btn) {
  const content = btn.nextElementSibling;
  btn.classList.toggle('collapsed');
  content.classList.toggle('collapsed');
  const sections = JSON.parse(localStorage.getItem('pepexis_sections') || '{}');
  const title = btn.querySelector('span:first-child').innerText;
  sections[title] = btn.classList.contains('collapsed');
  localStorage.setItem('pepexis_sections', JSON.stringify(sections));
}
function loadSectionStates() {
  const sections = JSON.parse(localStorage.getItem('pepexis_sections') || '{}');
  document.querySelectorAll('.sb-section-header').forEach(btn => {
    const title = btn.querySelector('span:first-child').innerText;
    if (sections[title]) {
      btn.classList.add('collapsed');
      btn.nextElementSibling.classList.add('collapsed');
    } else {
      btn.classList.remove('collapsed');
      btn.nextElementSibling.classList.remove('collapsed');
    }
  });
}

// ============================================================================
// SIDEBAR & THEME
// ============================================================================
function toggleSB() {
  const sb = document.getElementById('sb');
  const main = document.getElementById('main');
  if (window.innerWidth <= 720) {
    sb.classList.toggle('open');
  } else {
    sb.classList.toggle('closed');
    main.style.marginLeft = sb.classList.contains('closed') ? '0' : 'var(--sw)';
  }
}
function toggleTheme() {
  S.dark = !S.dark;
  document.body.classList.toggle('dark', S.dark);
  localStorage.setItem('pepexis_theme', S.dark ? 'dark' : 'light');
  const btn = document.getElementById('themeBtn');
  if (S.dark) btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  else btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
}
function loadTheme() {
  const t = localStorage.getItem('pepexis_theme') || localStorage.getItem('autonotion_theme');
  if (t === 'dark') { S.dark=true; document.body.classList.add('dark'); }
}

// ============================================================================
// MODAL HELPERS
// ============================================================================
function openModal(html) {
  closeModal();
  const ov = document.createElement('div');
  ov.className = 'ov'; ov.id = 'ov';
  ov.innerHTML = html;
  ov.addEventListener('click', e => { if (e.target === ov) closeModal(); });
  document.body.appendChild(ov);
}
function closeModal() {
  const ov = document.getElementById('ov'); if (ov) ov.remove();
}

// ============================================================================
// INICIALIZAÇÃO
// ============================================================================
function init() {
  loadTheme(); load();
  const b = getBase();
  if (b && b.items.length === 0) {
    b.items = [
      {id:b.nextId++,descricao:'Exemplo: Criar nova atividade',detalhes:'',dataInicio:new Date().toISOString().split('T')[0],entrega:'',local:'',status:'📝 Não iniciada',urgencia:URGENCIA.alta,notas:'Clique para editar, ou no + para criar'},
      {id:b.nextId++,descricao:'Exemplo: Em andamento',detalhes:'',dataInicio:'',entrega:'',local:'',status:'🔄 Em andamento',urgencia:URGENCIA.media,notas:''},
      {id:b.nextId++,descricao:'Exemplo: Já concluída',detalhes:'',dataInicio:'',entrega:'',local:'',status:'✅ Concluído',urgencia:URGENCIA.baixa,notas:''},
    ];
    save();
  }
  loadSectionStates();
  render();

  // Efeito de "pressionar" nos botões
  document.querySelectorAll('.btn, .ka, .icon-btn, .sbtn, .ltag, .nt-btn, .mat-card, .stat, .sb-item, .kcol').forEach(el => {
    el.addEventListener('click', function(e) {
      if (e.defaultPrevented) return;
      this.style.transform = 'scale(0.98)';
      setTimeout(() => {
        this.style.transform = '';
      }, 120);
    });
  });

  // Instalação do PWA
  let deferredPrompt;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const installBtn = document.getElementById('installAppBtn');
    if (installBtn) installBtn.style.display = 'inline-flex';
    installBtn.onclick = () => {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choice) => {
        if (choice.outcome === 'accepted') console.log('Instalação aceita');
        deferredPrompt = null;
        installBtn.style.display = 'none';
      });
    };
  });
}

// Inicializa
init();