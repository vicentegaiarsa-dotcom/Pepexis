// ============================================================================
// DRAG & DROP — sem re-render global
// ============================================================================
function handleDS(e) {
  const card = e.target.closest('.kc'); if (!card) return;
  dragId = parseInt(card.dataset.itemId);
  e.dataTransfer.setData('text/plain', String(dragId));
  e.dataTransfer.effectAllowed = 'move';
  card.classList.add('dragging');
}
function handleDE() {
  document.querySelectorAll('.kc').forEach(c => c.classList.remove('dragging'));
  document.querySelectorAll('.kdrop').forEach(d => d.classList.remove('drag-over'));
  dragId = null;
}
function handleDO(e) { e.preventDefault(); e.currentTarget.classList.add('drag-over'); }
function handleDL(e) { e.currentTarget.classList.remove('drag-over'); }

function handleDrop(e) {
  e.preventDefault();
  document.querySelectorAll('.kdrop').forEach(d => d.classList.remove('drag-over'));
  document.querySelectorAll('.kc').forEach(c => c.classList.remove('dragging'));

  const drop = e.target.closest('.kdrop'); if (!drop) { dragId = null; return; }
  const id = parseInt(e.dataTransfer.getData('text/plain')); dragId = null;
  if (!id) return;

  const item = getBase().items.find(i => i.id === id); if (!item) return;
  const key = drop.dataset.urgency; if (!key) return;

  if (['✅ Concluído','❌ Cancelado','⏸️ Pausado'].includes(item.status)) {
    showFB('Restaure a atividade antes de mover.'); return;
  }

  const newUrgencia = URGENCIA[key];
  if (!newUrgencia || item.urgencia === newUrgencia) return;

  // Atualiza o estado
  item.urgencia = newUrgencia;
  save();

  // Move o card no DOM sem re-render
  const cardEl = document.querySelector(`.kc[data-item-id="${id}"]`);
  if (cardEl) {
    const emptyPlaceholder = drop.querySelector('.empty-col');
    if (emptyPlaceholder) emptyPlaceholder.remove();
    drop.appendChild(cardEl);
    _checkEmptyColumns();
    _updateColumnCounters();
  } else {
    // Fallback: card não encontrado no DOM, faz patch cirúrgico
    patchKanban();
  }

  showFB(`Urgência → ${newUrgencia}`);
}

// Verifica todas as colunas kdrop e sincroniza placeholders de "vazio"
function _checkEmptyColumns() {
  document.querySelectorAll('.kdrop').forEach(drop => {
    const hasCards = drop.querySelector('.kc, .acard');
    const placeholder = drop.querySelector('.empty-col');
    if (!hasCards && !placeholder) {
      const div = document.createElement('div');
      div.className = 'empty-col';
      const urgency = drop.dataset.urgency;
      div.textContent = urgency === 'nada'
        ? 'Arraste aqui para urgência "Nada"'
        : 'Arraste ou crie uma atividade';
      drop.appendChild(div);
    } else if (hasCards && placeholder) {
      placeholder.remove();
    }
  });
}

// Atualiza badges de contagem sem re-render
function _updateColumnCounters() {
  document.querySelectorAll('.kcol').forEach(col => {
    const drop = col.querySelector('.kdrop');
    if (!drop) return;
    const count = drop.querySelectorAll('.kc').length;
    const badge = col.querySelector('.kcount');
    if (badge) badge.textContent = count;
  });
  document.querySelectorAll('.acol').forEach(col => {
    const cards = col.querySelectorAll('.kc, .acard');
    const badge = col.querySelector('.kcount');
    if (badge) badge.textContent = cards.length;
  });
}
